import {
  INITIAL_UNITS,
  INITIAL_WORDS,
  getPrefixSuggestions,
  lookupWordMeanings
} from './dictionary.js?v=8';
import { renderMascotSVG, getMascotDialogue } from './mascot.js?v=8';
import {
  fireworks,
  unlockAudioOnGesture,
  speakEnglishWord,
  playSoundEffect
} from './effects.js?v=8';

const STORAGE_KEY = 'pop_english_voca_v1';
const CLOUD_LINKED_KEY = 'pop_english_voca_cloud_linked_v1';
const SUPABASE_REST_URL = 'https://okkzybrluxbkygifjjuv.supabase.co/rest/v1/vocab_books';
const SUPABASE_PUB_KEY = 'sb_publishable_PyyAASBiPrg8nqu32G_sKA_tacjxe8I';
const SHARED_BOOK_KEY = 'coco-chang8292-family-v1';
const HOME_PAGE_KEY = 'pop_english_voca_active_page_v1';

const UNIT_EMOJIS = ['🍎', '🐶', '🏫', '🌟', '🚀', '🎨', '⚽', '🎵', '🌈', '🍔', '🧸', '📘'];
const UNIT_COLORS = ['coral', 'mint', 'sky', 'lavender', 'sunshine'];

const state = {
  units: [],
  words: [],
  settings: {
    quizSize: 6,
    mixOtherUnits: true,
    slowTts: false,
    sfxEnabled: true
  },
  currentView: 'home', // 'home' | 'unit' | 'quiz'
  activeUnitId: null,
  activePageId: null,
  unitFilter: 'all', // 'all' | 'wrong' | 'mastered'
  hideMeaning: false,
  hideWord: false,

  // 단어 추가/수정 모달 상태
  wordModal: {
    editingWordId: null,
    candidates: [],
    selectedMeanings: [],
    selectedPos: '뜻',
    lookupSeq: 0,
    debounceTimer: null
  },

  // 단원 추가/수정 모달 상태
  unitModal: {
    editingUnitId: null,
    emoji: '🍎',
    color: 'coral'
  },

  // 반복 숏퀴즈 세션 상태
  quiz: {
    baseUnitId: null, // unitId or 'all'
    round: 1,
    deck: [],
    index: 0,
    streak: 0,
    hintUsed: false,
    phase: 'answering', // 'answering' | 'feedback' | 'finished'
    history: [],
    sessionMissedIds: new Set(),
    lastRoundMissedIds: [],
    autoNextTimer: null
  }
};

// DOM 참조 헬퍼
const $ = (id) => document.getElementById(id);

function uid(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// 데이터 로드 & 저장
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.units)) {
        state.units = parsed.units;
      } else {
        state.units = structuredClone(INITIAL_UNITS);
      }
      if (Array.isArray(parsed.words)) {
        state.words = parsed.words;
      } else {
        state.words = structuredClone(INITIAL_WORDS);
      }
      if (parsed.settings) {
        state.settings = { ...state.settings, ...parsed.settings };
      }
      return;
    }
  } catch (_) {}

  state.units = structuredClone(INITIAL_UNITS);
  state.words = structuredClone(INITIAL_WORDS);
  // 중요: 새 브라우저 초기 로드 시 절대로 saveState()로 클라우드를 덮어쓰지 않음!
  writeLocalCache();
}

function writeLocalCache() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        units: state.units,
        words: state.words,
        settings: state.settings
      })
    );
  } catch (_) {}
}

// 주어진 units/words가 손대지 않은 기본 샘플(3단원 18단어) 그대로인지 판별
function isStarterDataOnly(units, words) {
  if (!Array.isArray(units) || !Array.isArray(words)) return true;
  if (units.length !== INITIAL_UNITS.length || words.length !== INITIAL_WORDS.length) return false;
  const initWordIds = new Set(INITIAL_WORDS.map((w) => w.id));
  const initUnitIds = new Set(INITIAL_UNITS.map((u) => u.id));
  if (units.some((u) => !initUnitIds.has(u.id))) return false;
  if (
    words.some(
      (w) => !initWordIds.has(w.id) || (w.correctCount || 0) > 0 || (w.wrongCount || 0) > 0
    )
  ) {
    return false;
  }
  return true;
}

// 기본 초기 샘플에서 사용자가 추가/수정한 내역이 있는지 판별
function hasCustomLocalData() {
  return !isStarterDataOnly(state.units, state.words);
}

// 기존 기기에만 저장돼 있던 단어를 클라우드 데이터와 안전하게 병합 (최초 1회)
function mergeLocalIntoCloudData(cloudUnits, cloudWords) {
  const mergedUnits = structuredClone(cloudUnits);
  const mergedWords = structuredClone(cloudWords);
  const unitIdMap = new Map();

  for (const lu of state.units) {
    const matchById = mergedUnits.find((cu) => cu.id === lu.id);
    const matchByName = mergedUnits.find((cu) => cu.name.trim() === lu.name.trim());
    if (matchById) {
      unitIdMap.set(lu.id, matchById.id);
    } else if (matchByName) {
      unitIdMap.set(lu.id, matchByName.id);
    } else {
      mergedUnits.push(structuredClone(lu));
      unitIdMap.set(lu.id, lu.id);
    }
  }

  for (const lw of state.words) {
    const mappedUnitId = unitIdMap.get(lw.unitId) || lw.unitId;
    const exists = mergedWords.find(
      (cw) =>
        cw.unitId === mappedUnitId &&
        cw.word.trim().toLowerCase() === lw.word.trim().toLowerCase()
    );
    if (!exists) {
      mergedWords.push({ ...structuredClone(lw), unitId: mappedUnitId });
    }
  }

  return { mergedUnits, mergedWords };
}

let cloudSaveTimer = null;
let hasPendingCloudPush = false;

function setCloudBadge(status, label) {
  const pill = $('btn-drive-sync');
  if (!pill) return;
  pill.classList.remove('hidden', 'saving', 'saved');
  if (status) pill.classList.add(status);
  pill.textContent = label;
}

function supabaseHeaders(extra = {}) {
  return {
    apikey: SUPABASE_PUB_KEY,
    Authorization: `Bearer ${SUPABASE_PUB_KEY}`,
    'x-book-key': SHARED_BOOK_KEY,
    ...extra
  };
}

async function syncFromCloud(showFeedback = false) {
  if (hasPendingCloudPush) {
    await pushToCloudImmediate();
    return;
  }

  setCloudBadge('saving', '☁️ 동기화 중...');
  try {
    const res = await fetch(
      `${SUPABASE_REST_URL}?select=units,words,settings,updated_at&limit=1`,
      {
        method: 'GET',
        headers: supabaseHeaders(),
        cache: 'no-store'
      }
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const rows = await res.json();
    const alreadyLinked = localStorage.getItem(CLOUD_LINKED_KEY) === '1';

    if (Array.isArray(rows) && rows.length > 0) {
      const remote = rows[0];
      const remoteUnits = Array.isArray(remote.units) ? remote.units : [];
      const remoteWords = Array.isArray(remote.words) ? remote.words : [];

      // 안전 복구: 클라우드가 기본 샘플로 초기화된 상태인데 이 기기에 실제 단어장이 남아 있으면 자동 복구 업로드!
      if (isStarterDataOnly(remoteUnits, remoteWords) && hasCustomLocalData() && state.units.length > 0) {
        localStorage.setItem(CLOUD_LINKED_KEY, '1');
        await pushToCloudImmediate();
        showToast('이 기기에 남아 있던 단어장을 클라우드로 자동 복구했어요! ☁️✨');
        return;
      }

      // 클라우드 연결 이전 기기에 추가해 둔 단어가 있다면 유실 없이 병합 후 업로드!
      if (!alreadyLinked && hasCustomLocalData()) {
        const { mergedUnits, mergedWords } = mergeLocalIntoCloudData(remoteUnits, remoteWords);
        state.units = mergedUnits;
        state.words = mergedWords;
        if (remote.settings) {
          state.settings = { ...state.settings, ...remote.settings };
        }
        localStorage.setItem(CLOUD_LINKED_KEY, '1');
        writeLocalCache();
        syncSettingsUI();
        if (state.currentView === 'home') renderHomeView();
        else if (state.currentView === 'unit') renderUnitView();
        await pushToCloudImmediate();
        if (showFeedback) showToast('이 기기의 단어까지 합쳐서 클라우드에 저장했어요! ☁️');
        return;
      }

      state.units = remoteUnits;
      state.words = remoteWords;
      if (remote.settings) {
        state.settings = { ...state.settings, ...remote.settings };
      }
      localStorage.setItem(CLOUD_LINKED_KEY, '1');
      writeLocalCache();
      syncSettingsUI();
      if (state.currentView === 'home') renderHomeView();
      else if (state.currentView === 'unit') renderUnitView();
      setCloudBadge('saved', '☁️ 연동됨 ✓');
      if (showFeedback) showToast('최신 단어장을 불러왔어요! ☁️');
    } else {
      // 클라우드가 아직 비어 있는 경우: 이 기기에 추가한 단어가 있으면 즉시 첫 업로드!
      localStorage.setItem(CLOUD_LINKED_KEY, '1');
      if (hasCustomLocalData()) {
        await pushToCloudImmediate();
      } else {
        setCloudBadge('saved', '☁️ 연동됨 ✓');
      }
    }
  } catch (_) {
    setCloudBadge('', '☁️ 오프라인 (기기저장)');
  }
}

async function pushToCloudImmediate({ keepalive = false } = {}) {
  clearTimeout(cloudSaveTimer);
  hasPendingCloudPush = false;
  setCloudBadge('saving', '☁️ 저장 중...');

  const body = JSON.stringify({
    book_key: SHARED_BOOK_KEY,
    units: state.units,
    words: state.words,
    settings: state.settings,
    updated_at: new Date().toISOString()
  });

  try {
    const res = await fetch(`${SUPABASE_REST_URL}?on_conflict=book_key`, {
      method: 'POST',
      headers: supabaseHeaders({
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal'
      }),
      body,
      keepalive
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    localStorage.setItem(CLOUD_LINKED_KEY, '1');
    setCloudBadge('saved', '☁️ 저장됨 ✓');
  } catch (_) {
    hasPendingCloudPush = true;
    setCloudBadge('', '☁️ 재연결 대기');
  }
}

function saveState() {
  writeLocalCache();
  hasPendingCloudPush = true;
  setCloudBadge('saving', '☁️ 저장 중...');
  clearTimeout(cloudSaveTimer);
  cloudSaveTimer = setTimeout(() => {
    pushToCloudImmediate();
  }, 350);
}

// 토스트 메시지
let toastTimer = null;
function showToast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2200);
}

// 마스코트 코코 표정 & 말풍선 업데이트
function setMascot(mood, text) {
  const avatar = $('mascot-avatar');
  avatar.innerHTML = renderMascotSVG(mood);

  const bubble = $('speech-bubble');
  const textEl = $('speech-text');
  textEl.textContent = text;

  // 말풍선 팝 애니메이션 재트리거
  bubble.style.animation = 'none';
  void bubble.offsetWidth;
  bubble.style.animation = '';
}

// 화면 전환
function switchView(viewName) {
  state.currentView = viewName;
  const shell = $('app-shell');
  shell.classList.toggle('quiz-mode', viewName === 'quiz');

  $('view-home').classList.toggle('hidden', viewName !== 'home');
  $('view-unit').classList.toggle('hidden', viewName !== 'unit');
  $('view-quiz').classList.toggle('hidden', viewName !== 'quiz');

  const backBtn = $('btn-nav-back');
  if (viewName === 'home') {
    backBtn.classList.add('hidden');
    clearQuizAutoTimer();
    renderHomeView();
    setMascot('normal', getMascotDialogue('home'));
  } else if (viewName === 'unit') {
    backBtn.classList.remove('hidden');
    backBtn.textContent = '← 단원 목록';
    clearQuizAutoTimer();
    renderUnitView();
  } else if (viewName === 'quiz') {
    backBtn.classList.remove('hidden');
    backBtn.textContent = '✕ 시험 종료';
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 상위 책갈피 페이지 보장 (기존 단원들은 자동으로 1번 책갈피에 소속)
function ensureBookmarkPages() {
  if (!Array.isArray(state.settings.pages) || state.settings.pages.length === 0) {
    state.settings.pages = [{ id: 'page-1', name: '1권 책갈피', color: 'coral' }];
  }
  const pages = state.settings.pages;
  const pageIds = new Set(pages.map((p) => p.id));
  const fallbackPageId = pages[0].id;

  state.units.forEach((u) => {
    if (!u.pageId || !pageIds.has(u.pageId)) {
      u.pageId = fallbackPageId;
    }
  });

  if (!state.activePageId || !pageIds.has(state.activePageId)) {
    let saved = null;
    try {
      saved = localStorage.getItem(HOME_PAGE_KEY);
    } catch (_) {}
    state.activePageId = saved && pageIds.has(saved) ? saved : fallbackPageId;
  }
  return pages;
}

function selectBookmarkPage(pageId, direction = 0) {
  const pages = ensureBookmarkPages();
  if (!pages.some((p) => p.id === pageId) || pageId === state.activePageId) return;
  state.activePageId = pageId;
  try {
    localStorage.setItem(HOME_PAGE_KEY, pageId);
  } catch (_) {}
  renderHomeView();
  const body = document.querySelector('.bm-notebook-body');
  if (body) body.classList.add(direction < 0 ? 'flip-prev' : 'flip-next');
  playSoundEffect('pop', state.settings.sfxEnabled);
}

function createBookmarkPage() {
  const pages = ensureBookmarkPages();
  const nextNum = pages.length + 1;
  const newPage = {
    id: uid('page'),
    name: `${nextNum}권 책갈피`,
    color: UNIT_COLORS[(nextNum - 1) % UNIT_COLORS.length]
  };
  pages.push(newPage);
  state.activePageId = newPage.id;
  try {
    localStorage.setItem(HOME_PAGE_KEY, newPage.id);
  } catch (_) {}
  saveState();
  renderHomeView();
  playSoundEffect('pop', state.settings.sfxEnabled);
  showToast(`📑 ${nextNum}번 책갈피 페이지를 만들었어요!`);
}

function renameBookmarkPage(pageId) {
  const pages = ensureBookmarkPages();
  const page = pages.find((p) => p.id === pageId);
  if (!page) return;
  const nextName = window.prompt('책갈피 페이지 이름을 입력하세요:', page.name);
  if (nextName === null) return;
  const trimmed = nextName.trim();
  if (!trimmed) return;
  page.name = trimmed;
  saveState();
  renderHomeView();
  showToast('책갈피 이름을 바꿨어요! ✨');
}

function deleteBookmarkPage(pageId) {
  const pages = ensureBookmarkPages();
  if (pages.length <= 1) {
    showToast('최소 1개의 책갈피 페이지는 필요해요!');
    return;
  }
  const page = pages.find((p) => p.id === pageId);
  if (!page) return;
  const pageUnits = state.units.filter((u) => u.pageId === pageId);
  const msg =
    pageUnits.length > 0
      ? `'${page.name}' 책갈피를 삭제할까요?\n안에 있는 단원 ${pageUnits.length}개는 1번 책갈피로 안전하게 옮겨집니다.`
      : `'${page.name}' 책갈피를 삭제할까요?`;
  if (!window.confirm(msg)) return;

  const remaining = pages.filter((p) => p.id !== pageId);
  const moveTargetId = remaining[0].id;
  state.units.forEach((u) => {
    if (u.pageId === pageId) u.pageId = moveTargetId;
  });
  state.settings.pages = remaining;
  state.activePageId = moveTargetId;
  try {
    localStorage.setItem(HOME_PAGE_KEY, moveTargetId);
  } catch (_) {}
  saveState();
  renderHomeView();
  showToast('책갈피를 삭제했어요.');
}

// 1. 홈(상위 책갈피 페이지 + 단원 세로 나열) 렌더링
function renderHomeView() {
  const pages = ensureBookmarkPages();
  const activePageIdx = pages.findIndex((p) => p.id === state.activePageId);
  const activePage = pages[activePageIdx] || pages[0];

  const totalWrong = state.words.filter((w) => w.wrongCount > 0 && w.streak < 2).length;
  const allQuizLabel = $('btn-all-quiz-label');
  if (totalWrong > 0) {
    allQuizLabel.textContent = `오답·전체 숏퀴즈 (${totalWrong})`;
  } else {
    allQuizLabel.textContent = '전체 랜덤 숏퀴즈';
  }

  const pageUnits = state.units.filter((u) => u.pageId === activePage.id);

  const tabsHtml = pages
    .map((p, i) => {
      const active = p.id === activePage.id;
      const uCount = state.units.filter((u) => u.pageId === p.id).length;
      return `
        <button type="button" class="bm-tab tab-${escapeHtml(p.color || UNIT_COLORS[i % UNIT_COLORS.length])} ${active ? 'active' : ''}"
          data-action="select-page" data-page-id="${escapeHtml(p.id)}" title="${escapeHtml(p.name)}" aria-label="${escapeHtml(p.name)}">
          <span class="bm-tab-num">${i + 1}</span>
          <span class="bm-tab-sub">${uCount}개</span>
        </button>
      `;
    })
    .join('');

  const unitsHtml =
    pageUnits.length === 0
      ? `
        <div class="empty-state-box">
          <div style="font-size:2rem">📑</div>
          <p><b>${escapeHtml(activePage.name)}</b>에 아직 단원이 없어요!<br/>새 단원을 만들어 보세요 ✨</p>
          <button class="btn-3d btn-primary" type="button" data-action="new-unit-in-page">+ 이 책갈피에 단원 만들기</button>
        </div>
      `
      : pageUnits
          .map((unit) => {
            const uWords = state.words.filter((w) => w.unitId === unit.id);
            const total = uWords.length;
            const mastered = uWords.filter((w) => w.streak >= 2).length;
            const confused = uWords.filter((w) => w.wrongCount > 0 && w.streak < 2).length;
            const pct = total > 0 ? Math.round((mastered / total) * 100) : 0;
            const uid_ = escapeHtml(unit.id);

            return `
              <article class="unit-card theme-${escapeHtml(unit.color || 'coral')}" data-unit-id="${uid_}">
                <div class="unit-card-top">
                  <div class="unit-title-group" data-action="open-unit" data-unit-id="${uid_}">
                    <span class="unit-drag-grip" title="꾹 눌러 위아래로 이동" aria-hidden="true">⠿</span>
                    <div class="unit-emoji-box">${escapeHtml(unit.emoji || '📘')}</div>
                    <div style="min-width:0">
                      <h3 class="unit-name">${escapeHtml(unit.name)}</h3>
                      <p class="unit-stats-line">
                        <span>단어 ${total}개</span>
                        <span>⭐ 외움 ${mastered}</span>
                        ${confused > 0 ? `<span style="color:#D9385A">🔥 복습 ${confused}</span>` : ''}
                      </p>
                    </div>
                  </div>
                  <div class="unit-top-btns">
                    <button class="unit-edit-btn" type="button" data-action="edit-unit" data-unit-id="${uid_}" title="단원 수정">✏️</button>
                    <button class="unit-delete-btn" type="button" data-action="delete-unit" data-unit-id="${uid_}" title="단원 삭제">🗑️</button>
                  </div>
                </div>

                <div class="unit-progress-track" aria-label="암기 달성률 ${pct}%">
                  <div class="unit-progress-fill" style="width:${pct}%"></div>
                </div>

                <div class="unit-card-actions">
                  <button class="btn-3d btn-light unit-btn-words" type="button" data-action="open-unit" data-unit-id="${uid_}">
                    📖 단어 보기
                  </button>
                  <button class="btn-3d btn-primary unit-btn-quiz" type="button" data-action="start-quiz" data-unit-id="${uid_}">
                    🎮 숏퀴즈 시작!
                  </button>
                </div>
              </article>
            `;
          })
          .join('');

  const listEl = $('unit-list');
  listEl.classList.add('bookmark-layout');
  listEl.innerHTML = `
    <div class="bm-notebook-body">
      <div class="bm-page-header">
        <div class="bm-page-title-wrap">
          <span class="bm-page-badge">${activePageIdx + 1}</span>
          <span class="bm-page-name">${escapeHtml(activePage.name)}</span>
          <span class="bm-page-count">(${pageUnits.length}단원)</span>
        </div>
        <div class="bm-page-actions">
          <button type="button" class="bm-mini-btn" data-action="rename-page" data-page-id="${escapeHtml(activePage.id)}">✏️ 이름</button>
          ${
            pages.length > 1
              ? `<button type="button" class="bm-mini-btn danger" data-action="delete-page" data-page-id="${escapeHtml(activePage.id)}" title="책갈피 삭제">🗑️</button>`
              : ''
          }
        </div>
      </div>
      ${pageUnits.length > 1 ? '<p class="bm-drag-hint">↕️ 단원을 꾹 누르고 있으면 위·아래로 옮길 수 있어요!</p>' : ''}
      <div class="bm-units-column">
        ${unitsHtml}
      </div>
    </div>
    <nav class="bm-tabs" aria-label="책갈피 페이지">
      ${tabsHtml}
      <button type="button" class="bm-tab bm-tab-add" data-action="new-page" title="새 책갈피 페이지 추가" aria-label="새 책갈피 페이지 추가">＋</button>
    </nav>
  `;
}

// 2. 단원별 단어 분리 보기 렌더링
function renderUnitView() {
  const unit = state.units.find((u) => u.id === state.activeUnitId);
  if (!unit) {
    switchView('home');
    return;
  }

  const allUnitWords = state.words.filter((w) => w.unitId === unit.id);
  setMascot('normal', getMascotDialogue('unit_view', { unitName: unit.name, count: allUnitWords.length }));

  $('unit-hero-card').innerHTML = `
    <div class="unit-hero-header">
      <div class="unit-hero-title">
        <span style="font-size:1.7rem">${escapeHtml(unit.emoji || '📘')}</span>
        <span>${escapeHtml(unit.name)}</span>
      </div>
      <button class="unit-edit-btn" type="button" id="btn-hero-edit-unit" title="단원 이름/색상 수정">✏️</button>
    </div>
    <div class="unit-hero-btns">
      <button class="btn-3d btn-mint unit-btn-words" type="button" id="btn-unit-add-word">
        ✨ 단어 추가
      </button>
      <button class="btn-3d btn-primary unit-btn-quiz" type="button" id="btn-unit-start-quiz">
        🎮 이 단원 숏퀴즈!
      </button>
    </div>
  `;

  $('btn-hero-edit-unit')?.addEventListener('click', () => openUnitModal(unit.id));
  $('btn-unit-add-word')?.addEventListener('click', () => openWordModal(null, unit.id));
  $('btn-unit-start-quiz')?.addEventListener('click', () => startShortQuiz(unit.id));

  // 필터 탭 활성화 표시
  document.querySelectorAll('#unit-filter-tabs .filter-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.filter === state.unitFilter);
  });
  $('btn-hide-meaning').classList.toggle('active', state.hideMeaning);
  $('btn-hide-word').classList.toggle('active', state.hideWord);

  let filtered = allUnitWords;
  if (state.unitFilter === 'wrong') {
    filtered = allUnitWords.filter((w) => w.wrongCount > 0 && w.streak < 2);
  } else if (state.unitFilter === 'mastered') {
    filtered = allUnitWords.filter((w) => w.streak >= 2);
  }

  const wordListEl = $('word-list');
  if (filtered.length === 0) {
    const emptyMsg =
      allUnitWords.length === 0
        ? '이 단원에 아직 단어가 없어요!<br/>영단어를 입력하고 뜻을 골라 추가해 보세요 ✨'
        : '해당 조건의 단어가 아직 없어요!';
    wordListEl.innerHTML = `
      <div class="empty-state-box">
        <div style="font-size:2rem">✨</div>
        <p>${emptyMsg}</p>
        ${
          allUnitWords.length === 0
            ? '<button class="btn-3d btn-primary" type="button" id="btn-empty-add-word">✨ 첫 단어 추가하기</button>'
            : ''
        }
      </div>
    `;
    $('btn-empty-add-word')?.addEventListener('click', () => openWordModal(null, unit.id));
    return;
  }

  wordListEl.innerHTML = filtered
    .map((w) => {
      const statusBadge =
        w.streak >= 2
          ? '<span class="word-status-pill status-master">⭐ 외움</span>'
          : w.wrongCount > 0
          ? `<span class="word-status-pill status-wrong">🔥 오답 ${w.wrongCount}</span>`
          : '';

      return `
        <div class="word-card" data-word-id="${escapeHtml(w.id)}">
          <button class="word-speaker-btn" type="button" data-action="speak-word" data-word="${escapeHtml(w.word)}" title="영어 발음 듣기">
            🔊
          </button>
          <div class="word-main">
            <div class="word-en-row">
              <span class="word-en ${state.hideWord ? 'masked-blur' : ''}" data-action="toggle-peek">${escapeHtml(w.word)}</span>
              ${w.pos ? `<span class="word-pos-pill">${escapeHtml(w.pos)}</span>` : ''}
              ${statusBadge}
            </div>
            <p class="word-ko ${state.hideMeaning ? 'masked-blur' : ''}" data-action="toggle-peek">${escapeHtml(w.meaning)}</p>
          </div>
          <div class="word-item-actions">
            <button class="tiny-icon-btn" type="button" data-action="edit-word" data-word-id="${escapeHtml(w.id)}" title="수정">✏️</button>
            <button class="tiny-icon-btn" type="button" data-action="delete-word" data-word-id="${escapeHtml(w.id)}" title="삭제">🗑️</button>
          </div>
        </div>
      `;
    })
    .join('');
}

// 3. 단어 입력 & 뜻 골라서 추가하기 모달
function populateUnitSelect(selectedUnitId) {
  const select = $('word-unit-select');
  select.innerHTML = state.units
    .map(
      (u) =>
        `<option value="${escapeHtml(u.id)}" ${u.id === selectedUnitId ? 'selected' : ''}>${escapeHtml(
          u.emoji
        )} ${escapeHtml(u.name)}</option>`
    )
    .join('');
}

function openWordModal(editWordId = null, preferredUnitId = null) {
  if (state.units.length === 0) {
    showToast('먼저 단원을 하나 만들어 주세요!');
    openUnitModal();
    return;
  }

  state.wordModal.editingWordId = editWordId;
  state.wordModal.candidates = [];
  state.wordModal.selectedMeanings = [];
  state.wordModal.selectedPos = '뜻';

  const targetUnitId =
    preferredUnitId || state.activeUnitId || state.units[0]?.id;
  populateUnitSelect(targetUnitId);

  $('prefix-suggestions').classList.add('hidden');
  $('did-you-mean-box').classList.add('hidden');

  if (editWordId) {
    const existing = state.words.find((w) => w.id === editWordId);
    if (!existing) return;
    $('modal-word-title').textContent = '✏️ 단어 수정하기';
    $('btn-save-word').textContent = '✨ 수정 내용 저장하기';
    populateUnitSelect(existing.unitId);
    $('input-english-word').value = existing.word;
    $('input-korean-meaning').value = existing.meaning;
    state.wordModal.selectedPos = existing.pos || '뜻';
    state.wordModal.selectedMeanings = existing.meaning
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    triggerMeaningLookup(existing.word, true);
  } else {
    $('modal-word-title').textContent = '✨ 단어 뜻 골라 추가하기';
    $('btn-save-word').textContent = '✨ 단어장에 추가하기!';
    $('input-english-word').value = '';
    $('input-korean-meaning').value = '';
    $('meaning-candidates').innerHTML =
      '<p class="meaning-placeholder">위에서 영단어를 입력하면 선택할 수 있는 뜻들이 짠! 나타나요 ✨</p>';
    setMascot('thinking', getMascotDialogue('add_prompt'));
  }

  $('modal-word').classList.remove('hidden');
  setTimeout(() => $('input-english-word').focus(), 80);
}

function closeWordModal() {
  $('modal-word').classList.add('hidden');
  clearTimeout(state.wordModal.debounceTimer);
}

function renderMeaningCandidates() {
  const container = $('meaning-candidates');
  const candidates = state.wordModal.candidates;

  if (!candidates || candidates.length === 0) {
    container.innerHTML =
      '<p class="meaning-placeholder">찾은 뜻이 없어요. 아래 칸에 원하는 뜻을 직접 적어 추가할 수 있어요! ✏️</p>';
    return;
  }

  container.innerHTML = candidates
    .map((item, idx) => {
      const isSelected = state.wordModal.selectedMeanings.includes(item.meaning);
      return `
        <button
          type="button"
          class="meaning-chip ${isSelected ? 'selected' : ''}"
          data-idx="${idx}"
        >
          <span class="chip-pos">${escapeHtml(item.pos)}</span>
          <span>${escapeHtml(item.meaning)}</span>
          ${isSelected ? '<span>✓</span>' : ''}
        </button>
      `;
    })
    .join('');
}

async function triggerMeaningLookup(rawWord, keepExistingMeaning = false) {
  const clean = (rawWord || '').trim().toLowerCase();
  if (!clean) {
    $('meaning-candidates').innerHTML =
      '<p class="meaning-placeholder">위에서 영단어를 입력하면 선택할 수 있는 뜻들이 짠! 나타나요 ✨</p>';
    $('did-you-mean-box').classList.add('hidden');
    return;
  }

  const seq = ++state.wordModal.lookupSeq;
  $('meaning-candidates').innerHTML =
    '<p class="meaning-placeholder">코코가 사전에서 뜻을 열심히 찾고 있어요... 🔍</p>';

  const result = await lookupWordMeanings(clean);
  if (seq !== state.wordModal.lookupSeq) return; // 최신 요청만 반영

  // 오타 제안 표시
  const dymBox = $('did-you-mean-box');
  if (result.didYouMean) {
    dymBox.classList.remove('hidden');
    dymBox.innerHTML = `
      <span>💡 혹시 <b>${escapeHtml(result.didYouMean)}</b> 단어를 찾으셨나요?</span>
      <button type="button" class="did-you-mean-btn" id="btn-apply-dym">${escapeHtml(result.didYouMean)} 선택</button>
    `;
    $('btn-apply-dym')?.addEventListener('click', () => {
      $('input-english-word').value = result.didYouMean;
      $('prefix-suggestions').classList.add('hidden');
      triggerMeaningLookup(result.didYouMean, false);
    });
  } else {
    dymBox.classList.add('hidden');
  }

  state.wordModal.candidates = result.meanings;

  if (!keepExistingMeaning) {
    // 첫 번째 대표 뜻을 기본 선택해 주되 다른 뜻도 자유롭게 고를 수 있게 함
    if (result.meanings.length > 0) {
      state.wordModal.selectedMeanings = [result.meanings[0].meaning];
      state.wordModal.selectedPos = result.meanings[0].pos || '뜻';
      $('input-korean-meaning').value = result.meanings[0].meaning;
      setMascot('happy', getMascotDialogue('add_found', { word: result.word }));
    } else {
      state.wordModal.selectedMeanings = [];
    }
  }

  renderMeaningCandidates();
}

function handleSaveWord() {
  const unitId = $('word-unit-select').value;
  const word = $('input-english-word').value.trim().toLowerCase().replace(/\s+/g, ' ');
  const meaning = $('input-korean-meaning').value.trim();

  if (!word || !/[a-z]/i.test(word)) {
    showToast('영어 단어를 입력해 주세요! ✏️');
    $('input-english-word').focus();
    return;
  }
  if (!meaning) {
    showToast('뜻을 고르거나 직접 입력해 주세요! 💡');
    $('input-korean-meaning').focus();
    return;
  }

  if (state.wordModal.editingWordId) {
    const target = state.words.find((w) => w.id === state.wordModal.editingWordId);
    if (target) {
      target.unitId = unitId;
      target.word = word;
      target.meaning = meaning;
      target.pos = state.wordModal.selectedPos || target.pos || '뜻';
    }
    saveState();
    closeWordModal();
    showToast(`'${word}' 단어를 수정했어요! ✨`);
  } else {
    // 같은 단원 내 동일 영단어 중복 체크
    const dup = state.words.find(
      (w) => w.unitId === unitId && w.word.toLowerCase() === word.toLowerCase()
    );
    if (dup) {
      dup.meaning = meaning;
      dup.pos = state.wordModal.selectedPos || dup.pos;
      saveState();
      showToast(`이미 있는 '${word}' 단어의 뜻을 업데이트했어요! ✨`);
    } else {
      state.words.push({
        id: uid('w'),
        unitId,
        word,
        meaning,
        pos: state.wordModal.selectedPos || '뜻',
        correctCount: 0,
        wrongCount: 0,
        streak: 0,
        createdAt: Date.now()
      });
      saveState();
      showToast(`'${word}' 단어가 추가되었어요! 🎉`);
    }

    playSoundEffect('pop', state.settings.sfxEnabled);
    fireworks.burstMini();
    speakEnglishWord(word, { slow: state.settings.slowTts });
    setMascot('happy', getMascotDialogue('add_done', { word }));

    // 연속으로 여러 단어를 빠르게 추가할 수 있도록 입력칸 초기화
    $('input-english-word').value = '';
    $('input-korean-meaning').value = '';
    $('prefix-suggestions').classList.add('hidden');
    $('did-you-mean-box').classList.add('hidden');
    state.wordModal.candidates = [];
    state.wordModal.selectedMeanings = [];
    $('meaning-candidates').innerHTML =
      '<p class="meaning-placeholder">다음 영단어를 입력하면 또 뜻을 찾아줄게요! 연속 추가 가능 ✨</p>';
    $('input-english-word').focus();
  }

  if (state.currentView === 'home') renderHomeView();
  else if (state.currentView === 'unit') renderUnitView();
}

// 4. 단원 생성 & 수정 모달
function populatePageSelect(selectedPageId) {
  const pages = ensureBookmarkPages();
  const sel = $('unit-page-select');
  if (!sel) return;
  sel.innerHTML = pages
    .map(
      (p, i) =>
        `<option value="${escapeHtml(p.id)}" ${p.id === selectedPageId ? 'selected' : ''}>${i + 1}번 · ${escapeHtml(p.name)}</option>`
    )
    .join('');
}

function openUnitModal(editUnitId = null) {
  ensureBookmarkPages();
  state.unitModal.editingUnitId = editUnitId;
  const delBtn = $('btn-delete-unit');

  if (editUnitId) {
    const unit = state.units.find((u) => u.id === editUnitId);
    if (!unit) return;
    $('modal-unit-title').textContent = '✏️ 단원 수정하기';
    $('input-unit-name').value = unit.name;
    populatePageSelect(unit.pageId || state.activePageId);
    state.unitModal.emoji = unit.emoji || '🍎';
    state.unitModal.color = unit.color || 'coral';
    delBtn.classList.remove('hidden');
  } else {
    $('modal-unit-title').textContent = '📚 새 단원 만들기';
    const nextNum = state.units.length + 1;
    $('input-unit-name').value = `${nextNum}단원 · `;
    populatePageSelect(state.activePageId);
    state.unitModal.emoji = UNIT_EMOJIS[nextNum % UNIT_EMOJIS.length];
    state.unitModal.color = UNIT_COLORS[nextNum % UNIT_COLORS.length];
    delBtn.classList.add('hidden');
  }

  renderUnitPickers();
  $('modal-unit').classList.remove('hidden');
  setTimeout(() => {
    const inp = $('input-unit-name');
    inp.focus();
    inp.setSelectionRange(inp.value.length, inp.value.length);
  }, 80);
}

function renderUnitPickers() {
  $('unit-emoji-picker').innerHTML = UNIT_EMOJIS.map(
    (em) =>
      `<button type="button" class="emoji-option ${
        state.unitModal.emoji === em ? 'selected' : ''
      }" data-emoji="${em}">${em}</button>`
  ).join('');

  $('unit-color-picker').innerHTML = UNIT_COLORS.map(
    (c) =>
      `<button type="button" class="color-dot dot-${c} ${
        state.unitModal.color === c ? 'selected' : ''
      }" data-color="${c}" aria-label="${c}"></button>`
  ).join('');
}

function handleSaveUnit() {
  const name = $('input-unit-name').value.trim();
  if (!name) {
    showToast('단원 이름을 입력해 주세요!');
    $('input-unit-name').focus();
    return;
  }

  const selectedPageId = $('unit-page-select')?.value || state.activePageId || 'page-1';

  if (state.unitModal.editingUnitId) {
    const unit = state.units.find((u) => u.id === state.unitModal.editingUnitId);
    if (unit) {
      unit.name = name;
      unit.emoji = state.unitModal.emoji;
      unit.color = state.unitModal.color;
      unit.pageId = selectedPageId;
    }
    state.activePageId = selectedPageId;
    saveState();
    showToast('단원 정보를 수정했어요! ✨');
  } else {
    const newUnit = {
      id: uid('unit'),
      name,
      emoji: state.unitModal.emoji,
      color: state.unitModal.color,
      pageId: selectedPageId,
      createdAt: Date.now()
    };
    state.units.push(newUnit);
    state.activePageId = selectedPageId;
    try {
      localStorage.setItem(HOME_PAGE_KEY, selectedPageId);
    } catch (_) {}
    saveState();
    showToast(`'${name}' 단원이 만들어졌어요! 🎉`);

    // 단어 추가 모달이 열려 있는 상태에서 인라인으로 새 단원을 만든 경우 즉시 선택
    if (!$('modal-word').classList.contains('hidden')) {
      populateUnitSelect(newUnit.id);
    }
  }

  $('modal-unit').classList.add('hidden');
  if (state.currentView === 'home') renderHomeView();
  else if (state.currentView === 'unit') renderUnitView();
}

function deleteUnitById(id) {
  if (!id) return;
  const unit = state.units.find((u) => u.id === id);
  if (!unit) return;
  const count = state.words.filter((w) => w.unitId === id).length;
  const ok = window.confirm(
    `'${unit.name}' 단원을 삭제할까요?\n안의 단어 ${count}개도 함께 삭제됩니다.`
  );
  if (!ok) return;

  state.units = state.units.filter((u) => u.id !== id);
  state.words = state.words.filter((w) => w.unitId !== id);
  saveState();
  $('modal-unit').classList.add('hidden');
  showToast('단원을 삭제했어요.');
  if (state.currentView === 'unit' && state.activeUnitId === id) {
    switchView('home');
  } else if (state.currentView === 'home') {
    renderHomeView();
  }
}

function handleDeleteUnit() {
  deleteUnitById(state.unitModal.editingUnitId);
}

// 5. 반복 숏퀴즈 엔진 (틀린 문제 반복 출제 + 다른 단원 랜덤 단어 혼합 + 음성 & 폭죽)
function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildAdaptiveQuizDeck(baseUnitId, round, lastMissedIds, sessionMissedSet) {
  const targetSize = state.settings.quizSize || 6;
  const unitMap = new Map(state.units.map((u) => [u.id, u]));

  const primaryPool =
    baseUnitId === 'all'
      ? [...state.words]
      : state.words.filter((w) => w.unitId === baseUnitId);

  const otherPool =
    baseUnitId === 'all'
      ? []
      : state.words.filter((w) => w.unitId !== baseUnitId);

  const makeDeckItem = (wordObj, { isCrossUnit = false, isRetry = false } = {}) => {
    const u = unitMap.get(wordObj.unitId);
    return {
      wordObj,
      isCrossUnit,
      isRetry,
      unitName: u ? u.name : '단원',
      unitEmoji: u ? u.emoji : '📘'
    };
  };

  const selected = [];
  const usedIds = new Set();

  // 1순위: 직전 시험에서 틀린 문제 + 세션 중 아직 연속 정답 못 한 오답 단어 최우선 편성!
  const retryIds = [
    ...lastMissedIds,
    ...[...sessionMissedSet].filter((id) => !lastMissedIds.includes(id))
  ];

  for (const id of retryIds) {
    if (selected.length >= targetSize) break;
    const w = state.words.find((item) => item.id === id);
    if (w && !usedIds.has(w.id)) {
      const isCross = baseUnitId !== 'all' && w.unitId !== baseUnitId;
      selected.push(makeDeckItem(w, { isCrossUnit: isCross, isRetry: true }));
      usedIds.add(w.id);
    }
  }

  // 2순위: 다른 단원 단어 랜덤 깜짝 출제 (켜져 있고 다른 단원 단어가 있을 때 1~2문제)
  if (
    state.settings.mixOtherUnits &&
    otherPool.length > 0 &&
    selected.length < targetSize
  ) {
    const maxCross = targetSize >= 6 && otherPool.length >= 2 ? (Math.random() < 0.55 ? 2 : 1) : 1;
    // 주 단원 단어도 최소 절반 이상 나오도록 여유 슬롯 계산
    const availableCross = shuffleArray(otherPool.filter((w) => !usedIds.has(w.id)));
    const crossCount = Math.min(
      maxCross,
      availableCross.length,
      Math.max(1, targetSize - selected.length - Math.min(3, primaryPool.length))
    );

    for (let i = 0; i < crossCount && selected.length < targetSize; i++) {
      const cw = availableCross[i];
      selected.push(makeDeckItem(cw, { isCrossUnit: true, isRetry: false }));
      usedIds.add(cw.id);
    }
  }

  // 3순위: 현재 단원 단어들 중 오답률 높거나 아직 덜 외운 단어 우선으로 채우기
  const remainingPrimary = primaryPool
    .filter((w) => !usedIds.has(w.id))
    .map((w) => ({
      w,
      weight: w.wrongCount * 3.2 - w.streak * 1.4 + Math.random() * 2.5
    }))
    .sort((a, b) => b.weight - a.weight)
    .map((entry) => entry.w);

  for (const pw of remainingPrimary) {
    if (selected.length >= targetSize) break;
    selected.push(makeDeckItem(pw, { isCrossUnit: false, isRetry: wNeedsRetryBadge(pw, round) }));
    usedIds.add(pw.id);
  }

  // 만약 현재 단원 단어 수가 적고 다른 단원 단어가 남아 있다면 보충
  if (selected.length < targetSize && state.settings.mixOtherUnits && otherPool.length > 0) {
    for (const ow of shuffleArray(otherPool.filter((w) => !usedIds.has(w.id)))) {
      if (selected.length >= targetSize) break;
      selected.push(makeDeckItem(ow, { isCrossUnit: true, isRetry: false }));
      usedIds.add(ow.id);
    }
  }

  // 4순위 (반복 학습 강화!): 재시험(round > 1)에서 틀린 단어가 1~2개뿐이라면
  // 라운드 후반에 한 번 더 등장시켜 진짜 외웠는지 두 번 확인!
  if (round > 1 && lastMissedIds.length > 0 && lastMissedIds.length <= 2 && selected.length >= 3) {
    const bonusWord = state.words.find((w) => w.id === lastMissedIds[0]);
    if (bonusWord) {
      const isCross = baseUnitId !== 'all' && bonusWord.unitId !== baseUnitId;
      const bonusItem = makeDeckItem(bonusWord, { isCrossUnit: isCross, isRetry: true });
      if (selected.length < targetSize) {
        selected.push(bonusItem);
      } else {
        // 마지막 일반 문제를 오답 보너스 복습 문제로 교체
        const replaceIdx = selected.findLastIndex((it) => !it.isRetry);
        if (replaceIdx !== -1) selected[replaceIdx] = bonusItem;
      }
    }
  }

  // 셔플 후 동일한 단어가 바로 연속해서 나오지 않도록 간격 배치
  const shuffled = shuffleArray(selected);
  for (let i = 1; i < shuffled.length; i++) {
    if (shuffled[i].wordObj.id === shuffled[i - 1].wordObj.id) {
      const swapIdx = shuffled.findIndex(
        (item, idx) =>
          idx !== i &&
          item.wordObj.id !== shuffled[i].wordObj.id &&
          (idx === 0 || shuffled[idx - 1].wordObj.id !== shuffled[i].wordObj.id) &&
          (idx === shuffled.length - 1 || shuffled[idx + 1].wordObj.id !== shuffled[i].wordObj.id)
      );
      if (swapIdx !== -1) {
        [shuffled[i], shuffled[swapIdx]] = [shuffled[swapIdx], shuffled[i]];
      }
    }
  }

  return shuffled;
}

function wNeedsRetryBadge(wordObj, round) {
  return round > 1 && wordObj.wrongCount > 0 && wordObj.streak === 0;
}

function startShortQuiz(unitIdOrAll, isNextRound = false) {
  const pool =
    unitIdOrAll === 'all'
      ? state.words
      : state.words.filter((w) => w.unitId === unitIdOrAll);

  if (pool.length === 0) {
    showToast('먼저 단원에 단어를 1개 이상 추가해 주세요! ➕');
    if (unitIdOrAll !== 'all') openWordModal(null, unitIdOrAll);
    return;
  }

  if (!isNextRound) {
    state.quiz.baseUnitId = unitIdOrAll;
    state.quiz.round = 1;
    state.quiz.streak = 0;
    state.quiz.sessionMissedIds = new Set();
    state.quiz.lastRoundMissedIds = [];
  } else {
    state.quiz.round += 1;
  }

  state.quiz.deck = buildAdaptiveQuizDeck(
    state.quiz.baseUnitId,
    state.quiz.round,
    state.quiz.lastRoundMissedIds,
    state.quiz.sessionMissedIds
  );
  state.quiz.index = 0;
  state.quiz.history = [];
  state.quiz.phase = 'answering';

  switchView('quiz');
  $('quiz-result-box').classList.add('hidden');
  $('quiz-play-box').classList.remove('hidden');

  renderCurrentQuizQuestion(true);
}

function clearQuizAutoTimer() {
  if (state.quiz.autoNextTimer) {
    clearTimeout(state.quiz.autoNextTimer);
    state.quiz.autoNextTimer = null;
  }
}

function renderLetterSlots(targetWord, typedValue = '', revealFirstHint = false) {
  const slotsEl = $('quiz-letter-slots');
  const chars = targetWord.split('');
  const cleanTyped = typedValue;

  slotsEl.innerHTML = chars
    .map((ch, idx) => {
      if (ch === ' ') {
        return '<span class="letter-slot space-slot"></span>';
      }
      let displayChar = '';
      let filled = false;
      if (cleanTyped[idx]) {
        displayChar = escapeHtml(cleanTyped[idx]);
        filled = true;
      } else if (idx === 0 && revealFirstHint) {
        displayChar = escapeHtml(ch);
        filled = true;
      }
      return `<span class="letter-slot ${filled ? 'filled' : ''}">${displayChar}</span>`;
    })
    .join('');
}

function renderCurrentQuizQuestion(isFirstOfRound = false) {
  clearQuizAutoTimer();
  const q = state.quiz;
  const item = q.deck[q.index];
  if (!item) {
    finishQuizRound();
    return;
  }

  q.phase = 'answering';
  q.hintUsed = false;

  // 상단 상태바
  $('quiz-round-badge').textContent =
    q.round === 1 ? '1회차 숏퀴즈' : `🔁 ${q.round}회차 복습시험`;
  const total = q.deck.length;
  const currentNum = q.index + 1;
  $('quiz-progress-text').textContent = `${currentNum} / ${total}`;
  $('quiz-progress-fill').style.width = `${Math.round(((currentNum - 1) / total) * 100)}%`;
  $('quiz-streak-badge').textContent = `🔥 ${q.streak}`;

  // 카드 태그 (틀린 문제 재도전 / 다른 단원 깜짝 출제 표시)
  const playBox = $('quiz-play-box');
  playBox.classList.remove('card-correct', 'card-wrong');

  const sourceTag = $('quiz-source-tag');
  sourceTag.className = 'source-tag';
  if (item.isRetry) {
    sourceTag.classList.add('retry-word');
    sourceTag.textContent = `🔁 다시 도전! (${item.unitEmoji} ${item.unitName})`;
  } else if (item.isCrossUnit) {
    sourceTag.classList.add('cross-unit');
    sourceTag.textContent = `🌟 깜짝 다른 단원! (${item.unitEmoji} ${item.unitName})`;
  } else {
    sourceTag.textContent = `${item.unitEmoji} ${item.unitName}`;
  }

  const posTag = $('quiz-pos-tag');
  if (item.wordObj.pos) {
    posTag.textContent = item.wordObj.pos;
    posTag.classList.remove('hidden');
  } else {
    posTag.classList.add('hidden');
  }

  // 한국어 뜻 표시 (영단어는 숨김!)
  $('quiz-korean-meaning').textContent = item.wordObj.meaning;

  // 글자 수 슬롯 & 힌트 버튼 초기화
  renderLetterSlots(item.wordObj.word, '', false);
  $('btn-quiz-hint').textContent = '💡 첫 글자 힌트';

  // 입력 표시칸 & 전용 소문자 자판 활성화, 피드백 숨김
  $('quiz-answer-form').classList.remove('hidden');
  $('quiz-keyboard')?.classList.remove('hidden');
  $('quiz-feedback-box').classList.add('hidden');
  const input = $('quiz-input');
  input.value = '';
  input.disabled = false;

  // 코코 캐릭터 말풍선 진행
  if (isFirstOfRound && q.index === 0) {
    setMascot(
      item.isCrossUnit ? 'surprise' : 'normal',
      getMascotDialogue('quiz_start', { round: q.round })
    );
  } else {
    setMascot(
      item.isCrossUnit ? 'surprise' : item.isRetry ? 'thinking' : 'normal',
      getMascotDialogue('quiz_question', {
        isRetry: item.isRetry,
        isCrossUnit: item.isCrossUnit,
        unitName: item.unitName
      })
    );
  }
}

function submitQuizAnswer() {
  const q = state.quiz;
  if (q.phase === 'feedback') {
    advanceQuizQuestion();
    return;
  }
  if (q.phase !== 'answering') return;

  const item = q.deck[q.index];
  if (!item) return;

  const targetWord = item.wordObj.word.trim();
  const rawTyped = $('quiz-input').value.trim().replace(/\s+/g, ' ');
  const isCorrect = rawTyped.toLowerCase() === targetWord.toLowerCase();

  q.phase = 'feedback';
  q.feedbackEnteredAt = Date.now();
  $('quiz-input').disabled = true;
  $('quiz-answer-form').classList.add('hidden');
  $('quiz-keyboard')?.classList.add('hidden');

  const cardRect = $('quiz-play-box').getBoundingClientRect();
  const fxX = cardRect.left + cardRect.width * 0.5;
  const fxY = cardRect.top + cardRect.height * 0.35;

  // 맞거나 틀리거나 재미난 폭죽 이펙트 + 영어 음성 발음 읽어주기!
  if (isCorrect) {
    item.wordObj.correctCount = (item.wordObj.correctCount || 0) + 1;
    item.wordObj.streak = (item.wordObj.streak || 0) + 1;
    q.streak += 1;
    if (item.wordObj.streak >= 2) {
      q.sessionMissedIds.delete(item.wordObj.id);
    }

    $('quiz-play-box').classList.add('card-correct');
    fireworks.burstCorrect(fxX, fxY);
    playSoundEffect('correct', state.settings.sfxEnabled);
    speakEnglishWord(targetWord, { slow: state.settings.slowTts });

    setMascot(
      q.streak >= 3 ? 'streak' : 'happy',
      getMascotDialogue('quiz_correct', { word: targetWord, streak: q.streak })
    );
  } else {
    item.wordObj.wrongCount = (item.wordObj.wrongCount || 0) + 1;
    item.wordObj.streak = 0;
    q.streak = 0;
    q.sessionMissedIds.add(item.wordObj.id);

    $('quiz-play-box').classList.add('card-wrong');
    fireworks.burstWrong(fxX, fxY);
    playSoundEffect('wrong', state.settings.sfxEnabled);
    speakEnglishWord(targetWord, { slow: state.settings.slowTts });

    setMascot('encourage', getMascotDialogue('quiz_wrong', { word: targetWord }));
  }

  saveState();
  $('quiz-streak-badge').textContent = `🔥 ${q.streak}`;
  $('quiz-progress-fill').style.width = `${Math.round(((q.index + 1) / q.deck.length) * 100)}%`;

  q.history.push({
    wordObj: item.wordObj,
    typed: rawTyped,
    isCorrect,
    isCrossUnit: item.isCrossUnit,
    isRetry: item.isRetry
  });

  // 정답 스펠링 글자별 비교 피드백 렌더링
  const fbBox = $('quiz-feedback-box');
  fbBox.classList.remove('hidden', 'is-correct', 'is-wrong');
  fbBox.classList.add(isCorrect ? 'is-correct' : 'is-wrong');

  $('feedback-status-pill').textContent = isCorrect
    ? '⭕ 정답! 팡팡!!'
    : '💥 아까워요! 정답 확인!';

  const lettersHtml = targetWord
    .split('')
    .map((ch, idx) => {
      const typedCh = rawTyped[idx] || '';
      const diff = !isCorrect && typedCh.toLowerCase() !== ch.toLowerCase();
      return `<span class="ans-char ${diff ? 'diff' : ''}">${escapeHtml(ch)}</span>`;
    })
    .join('');
  $('feedback-word-letters').innerHTML = lettersHtml;

  const userTypedEl = $('feedback-user-typed');
  if (isCorrect) {
    userTypedEl.textContent = '🔊 영어 발음을 들으며 머릿속에 쏙 저장!';
  } else {
    userTypedEl.textContent = rawTyped
      ? `내가 적은 답: "${rawTyped}" → 다음 시험에 다시 나와요!`
      : '빈칸 패스! 발음을 잘 듣고 다음 시험에서 맞혀 봐요!';
  }

  // 틀리면 틀린 대로 막히지 않고 자연스럽게 다음 문제로 자동 진행
  const waitMs = isCorrect ? 1850 : 2550;
  scheduleAutoNext(waitMs);
}

function scheduleAutoNext(durationMs) {
  clearQuizAutoTimer();
  const fill = $('auto-next-fill');
  fill.style.transition = 'none';
  fill.style.transform = 'scaleX(1)';
  void fill.offsetWidth;
  fill.style.transition = `transform ${durationMs}ms linear`;
  fill.style.transform = 'scaleX(0)';

  state.quiz.autoNextTimer = setTimeout(() => {
    advanceQuizQuestion();
  }, durationMs);
}

function advanceQuizQuestion() {
  clearQuizAutoTimer();
  if (state.quiz.phase !== 'feedback') return;
  state.quiz.index += 1;
  if (state.quiz.index >= state.quiz.deck.length) {
    finishQuizRound();
  } else {
    renderCurrentQuizQuestion(false);
  }
}

function finishQuizRound() {
  clearQuizAutoTimer();
  const q = state.quiz;
  q.phase = 'finished';

  $('quiz-play-box').classList.add('hidden');
  $('quiz-result-box').classList.remove('hidden');

  const total = q.history.length;
  const correctCount = q.history.filter((h) => h.isCorrect).length;
  const wrongItems = q.history.filter((h) => !h.isCorrect);

  // 중복 제거한 이번 라운드 오답 ID 저장 -> 다음 시험에 반복 출제!
  q.lastRoundMissedIds = [...new Set(wrongItems.map((h) => h.wordObj.id))];

  $('result-title').textContent = `${total}문제 중 ${correctCount}문제 정답!`;

  const retryBtn = $('btn-retry-quiz');
  if (q.lastRoundMissedIds.length === 0) {
    $('result-trophy').textContent = '👑';
    $('result-subtitle').textContent = '우와! 틀린 문제가 하나도 없어요! 완벽 마스터!';
    retryBtn.textContent = '🔄 새로운 조합으로 한 판 더 시험 치기!';
    fireworks.burstFinale();
    playSoundEffect('correct', state.settings.sfxEnabled);
    setMascot('champion', getMascotDialogue('quiz_finish_perfect', { total }));
  } else {
    $('result-trophy').textContent = '🔥';
    $('result-subtitle').textContent = `틀린 ${q.lastRoundMissedIds.length}개 단어를 섞어서 바로 다시 시험 쳐 볼까요?`;
    retryBtn.textContent = `🔄 다시 시험 치기! (틀린 ${q.lastRoundMissedIds.length}문제 반복 출제)`;
    fireworks.burstCorrect();
    setMascot(
      'happy',
      getMascotDialogue('quiz_finish_retry', { wrongCount: q.lastRoundMissedIds.length })
    );
  }

  // 오답 먼저, 정답 아래로 리뷰 리스트 표시 (터치 시 영어 발음 재생)
  const sortedReview = [
    ...q.history.filter((h) => !h.isCorrect),
    ...q.history.filter((h) => h.isCorrect)
  ];

  $('result-review-list').innerHTML = sortedReview
    .map(
      (h) => `
        <div class="review-item ${h.isCorrect ? '' : 'wrong-item'}" data-speak="${escapeHtml(h.wordObj.word)}">
          <div class="review-left">
            <span>${h.isCorrect ? '⭕' : '❌'}</span>
            <div>
              <div class="review-en">${escapeHtml(h.wordObj.word)}</div>
              <div class="review-ko">
                ${escapeHtml(h.wordObj.meaning)}
                ${h.isCrossUnit ? ' · 🌟깜짝단원' : ''}
              </div>
            </div>
          </div>
          <span style="font-size:1.15rem">🔊</span>
        </div>
      `
    )
    .join('');
}

// 6. 설정 & 백업
function syncSettingsUI() {
  $('btn-sfx-toggle').textContent = state.settings.sfxEnabled ? '🔊' : '🔇';

  document.querySelectorAll('#setting-quiz-size .seg-btn').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.size) === state.settings.quizSize);
  });

  const crossBtn = $('btn-toggle-cross-unit');
  crossBtn.classList.toggle('on', state.settings.mixOtherUnits);
  crossBtn.textContent = state.settings.mixOtherUnits ? '켜짐 ON' : '꺼짐 OFF';

  const slowBtn = $('btn-toggle-slow-tts');
  slowBtn.classList.toggle('on', state.settings.slowTts);
  slowBtn.textContent = state.settings.slowTts ? '🐢 천천히' : '보통 속도';
}

function exportVocabularyJson() {
  const payload = {
    app: 'pop-english-voca',
    exportedAt: new Date().toISOString(),
    units: state.units,
    words: state.words
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `코코영단어장_백업_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('단어장 백업 파일을 저장했어요! 💾');
}

function importVocabularyJson(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(String(reader.result));
      if (!Array.isArray(data.units) || !Array.isArray(data.words)) {
        showToast('올바른 단어장 백업 파일이 아니에요.');
        return;
      }
      state.units = data.units;
      state.words = data.words;
      saveState();
      $('modal-settings').classList.add('hidden');
      switchView('home');
      fireworks.burstMini();
      showToast(`단원 ${state.units.length}개, 단어 ${state.words.length}개를 불러왔어요! 🎉`);
    } catch (_) {
      showToast('파일을 읽는 중 오류가 발생했어요.');
    }
  };
  reader.readAsText(file);
}

// 7. 이벤트 바인딩
function bindEvents() {
  // 첫 터치 시 모바일 오디오/TTS 언락
  document.addEventListener('pointerdown', unlockAudioOnGesture, { once: true });

  // 상단 네비게이션 & 마스코트 터치
  $('btn-nav-back').addEventListener('click', () => {
    if (state.currentView === 'quiz') {
      if (state.quiz.baseUnitId && state.quiz.baseUnitId !== 'all') {
        state.activeUnitId = state.quiz.baseUnitId;
        switchView('unit');
      } else {
        switchView('home');
      }
    } else {
      switchView('home');
    }
  });

  $('mascot-avatar').addEventListener('click', (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    fireworks.burstMini(rect.left + rect.width / 2, rect.top + rect.height / 2);
    playSoundEffect('pop', state.settings.sfxEnabled);
    if (state.currentView !== 'quiz') {
      setMascot('happy', '헤헤! 나 코코랑 같이 하면 영단어 금방 다 외울 수 있어! 🐾✨');
    }
  });

  $('btn-drive-sync')?.addEventListener('click', () => {
    syncFromCloud(true);
  });

  // 앱 화면으로 다시 돌아오거나 창을 닫을 때 실시간 동기화 보장
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && hasPendingCloudPush) {
      pushToCloudImmediate({ keepalive: true });
    } else if (
      document.visibilityState === 'visible' &&
      state.currentView !== 'quiz'
    ) {
      syncFromCloud(false);
    }
  });

  window.addEventListener('pagehide', () => {
    if (hasPendingCloudPush) {
      pushToCloudImmediate({ keepalive: true });
    }
  });

  window.addEventListener('online', () => {
    if (hasPendingCloudPush) pushToCloudImmediate();
    else syncFromCloud(false);
  });

  $('btn-sfx-toggle').addEventListener('click', () => {
    state.settings.sfxEnabled = !state.settings.sfxEnabled;
    saveState();
    syncSettingsUI();
    showToast(state.settings.sfxEnabled ? '효과음이 켜졌어요 🔊' : '효과음이 꺼졌어요 (영어 발음은 유지돼요)');
  });

  $('btn-open-settings').addEventListener('click', () => {
    syncSettingsUI();
    $('modal-settings').classList.remove('hidden');
  });

  $('btn-close-settings-modal').addEventListener('click', () => {
    $('modal-settings').classList.add('hidden');
  });

  // 홈 화면 버튼
  $('btn-quick-add-word').addEventListener('click', () => {
    const firstOnPage = state.units.find((u) => u.pageId === state.activePageId);
    openWordModal(null, firstOnPage?.id || state.units[0]?.id || null);
  });
  $('btn-all-quiz').addEventListener('click', () => startShortQuiz('all', false));
  $('btn-new-unit').addEventListener('click', () => openUnitModal(null));

  let suppressUnitClickUntil = 0;

  $('unit-list').addEventListener('click', (e) => {
    if (Date.now() < suppressUnitClickUntil) return;
    const target = e.target.closest('[data-action]');
    if (!target) return;
    const action = target.dataset.action;
    const unitId = target.dataset.unitId;
    const pageId = target.dataset.pageId;
    if (action === 'open-unit') {
      state.activeUnitId = unitId;
      state.unitFilter = 'all';
      switchView('unit');
    } else if (action === 'edit-unit') {
      openUnitModal(unitId);
    } else if (action === 'delete-unit') {
      deleteUnitById(unitId);
    } else if (action === 'start-quiz') {
      startShortQuiz(unitId, false);
    } else if (action === 'select-page') {
      const pages = ensureBookmarkPages();
      const from = pages.findIndex((p) => p.id === state.activePageId);
      const to = pages.findIndex((p) => p.id === pageId);
      selectBookmarkPage(pageId, to - from);
    } else if (action === 'new-page') {
      createBookmarkPage();
    } else if (action === 'rename-page') {
      renameBookmarkPage(pageId);
    } else if (action === 'delete-page') {
      deleteBookmarkPage(pageId);
    } else if (action === 'new-unit-in-page') {
      openUnitModal(null);
    }
  });

  // 단원 카드 꾹 누르기(롱프레스) → 들려서 위·아래로 순서 이동
  let dragState = null;

  const cancelPendingHold = () => {
    if (dragState && dragState.timer) {
      clearTimeout(dragState.timer);
      dragState.timer = null;
    }
  };

  const applyReorderedUnits = (colEl, draggedUnitId) => {
    const newPageOrderIds = [];
    for (const child of colEl.children) {
      if (child.classList.contains('unit-drop-placeholder')) {
        newPageOrderIds.push(draggedUnitId);
      } else if (child.classList.contains('unit-card') && !child.classList.contains('is-lifted')) {
        newPageOrderIds.push(child.dataset.unitId);
      }
    }
    const pageId = state.activePageId;
    const oldPageOrderIds = state.units.filter((u) => u.pageId === pageId).map((u) => u.id);
    if (
      newPageOrderIds.length === oldPageOrderIds.length &&
      newPageOrderIds.some((id, i) => id !== oldPageOrderIds[i])
    ) {
      const unitMap = new Map(state.units.map((u) => [u.id, u]));
      const reorderedPageUnits = newPageOrderIds.map((id) => unitMap.get(id)).filter(Boolean);
      let cursor = 0;
      state.units = state.units.map((u) =>
        u.pageId === pageId ? reorderedPageUnits[cursor++] : u
      );
      saveState();
      showToast('단원 순서를 옮겼어요! ↕️');
    }
  };

  const finishDrag = (commit) => {
    if (!dragState) return;
    cancelPendingHold();
    const ds = dragState;
    dragState = null;
    document.body.classList.remove('dragging-unit');

    if (ds.active) {
      suppressUnitClickUntil = Date.now() + 320;
      if (commit) {
        applyReorderedUnits(ds.colEl, ds.unitId);
      }
      ds.card.classList.remove('is-lifted');
      ds.card.style.position = '';
      ds.card.style.left = '';
      ds.card.style.top = '';
      ds.card.style.width = '';
      ds.card.style.zIndex = '';
      ds.placeholder?.remove();
      renderHomeView();
    }
  };

  $('unit-list').addEventListener('pointerdown', (e) => {
    if (e.button && e.button !== 0) return;
    // 버튼 클릭(수정/삭제/단어보기/숏퀴즈)은 일반 클릭으로 유지
    if (e.target.closest('button')) return;
    const card = e.target.closest('.unit-card');
    const colEl = e.target.closest('.bm-units-column');
    if (!card || !colEl) return;
    if (colEl.querySelectorAll('.unit-card').length < 2) return;

    const unitId = card.dataset.unitId;
    const startX = e.clientX;
    const startY = e.clientY;
    const pointerId = e.pointerId;

    dragState = {
      card,
      colEl,
      unitId,
      pointerId,
      startX,
      startY,
      lastY: startY,
      offsetY: 0,
      placeholder: null,
      active: false,
      timer: null
    };

    dragState.timer = setTimeout(() => {
      if (!dragState || dragState.card !== card) return;
      const rect = card.getBoundingClientRect();
      const ph = document.createElement('div');
      ph.className = 'unit-drop-placeholder';
      ph.style.height = `${rect.height}px`;
      colEl.insertBefore(ph, card);

      card.style.position = 'fixed';
      card.style.left = `${rect.left}px`;
      card.style.top = `${rect.top}px`;
      card.style.width = `${rect.width}px`;
      card.style.zIndex = '900';
      card.classList.add('is-lifted');

      dragState.active = true;
      dragState.placeholder = ph;
      dragState.offsetY = dragState.lastY - rect.top;
      document.body.classList.add('dragging-unit');

      try {
        navigator.vibrate?.(25);
      } catch (_) {}
      playSoundEffect('pop', state.settings.sfxEnabled);
    }, 320);
  });

  window.addEventListener(
    'pointermove',
    (e) => {
      if (!dragState || e.pointerId !== dragState.pointerId) return;
      dragState.lastY = e.clientY;

      if (!dragState.active) {
        // 꾹 누르기 전에 손가락을 움직이면 일반 스크롤로 간주하고 취소
        if (
          Math.abs(e.clientX - dragState.startX) > 10 ||
          Math.abs(e.clientY - dragState.startY) > 10
        ) {
          finishDrag(false);
        }
        return;
      }

      const newTop = e.clientY - dragState.offsetY;
      dragState.card.style.top = `${newTop}px`;

      // 화면 위/아래 가장자리 접근 시 자동 스크롤
      if (e.clientY < 72) {
        window.scrollBy(0, -10);
      } else if (e.clientY > window.innerHeight - 72) {
        window.scrollBy(0, 10);
      }

      // 들린 카드의 중심 Y 위치를 기준으로 다른 단원 카드들과 자리 교환
      const draggedRect = dragState.card.getBoundingClientRect();
      const centerY = draggedRect.top + draggedRect.height / 2;
      const siblings = [...dragState.colEl.querySelectorAll('.unit-card:not(.is-lifted)')];

      for (const sib of siblings) {
        const sRect = sib.getBoundingClientRect();
        const sMid = sRect.top + sRect.height / 2;
        if (centerY < sMid) {
          if (dragState.placeholder.nextElementSibling !== sib) {
            dragState.colEl.insertBefore(dragState.placeholder, sib);
          }
          return;
        }
      }
      dragState.colEl.appendChild(dragState.placeholder);
    },
    { passive: true }
  );

  // 모바일 터치 드래그 중 페이지 스크롤 방지
  window.addEventListener(
    'touchmove',
    (e) => {
      if (dragState && dragState.active) {
        e.preventDefault();
      }
    },
    { passive: false }
  );

  window.addEventListener('pointerup', (e) => {
    if (dragState && e.pointerId === dragState.pointerId) {
      finishDrag(true);
    }
  });

  window.addEventListener('pointercancel', (e) => {
    if (dragState && e.pointerId === dragState.pointerId) {
      finishDrag(false);
    }
  });

  // 단원 상세 화면 이벤트
  $('unit-filter-tabs').addEventListener('click', (e) => {
    const tab = e.target.closest('.filter-tab');
    if (!tab) return;
    state.unitFilter = tab.dataset.filter;
    renderUnitView();
  });

  $('btn-hide-meaning').addEventListener('click', () => {
    state.hideMeaning = !state.hideMeaning;
    renderUnitView();
  });

  $('btn-hide-word').addEventListener('click', () => {
    state.hideWord = !state.hideWord;
    renderUnitView();
  });

  $('word-list').addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;
    if (action === 'speak-word') {
      speakEnglishWord(el.dataset.word, { slow: state.settings.slowTts });
    } else if (action === 'toggle-peek') {
      if (el.classList.contains('masked-blur')) {
        el.classList.toggle('peek');
      } else {
        const card = el.closest('.word-card');
        const wordText = card?.querySelector('.word-en')?.textContent;
        if (wordText) speakEnglishWord(wordText, { slow: state.settings.slowTts });
      }
    } else if (action === 'edit-word') {
      openWordModal(el.dataset.wordId);
    } else if (action === 'delete-word') {
      const w = state.words.find((item) => item.id === el.dataset.wordId);
      if (w && window.confirm(`'${w.word}' 단어를 삭제할까요?`)) {
        state.words = state.words.filter((item) => item.id !== w.id);
        saveState();
        renderUnitView();
        showToast('단어를 삭제했어요.');
      }
    }
  });

  // 단어 추가 모달 이벤트
  $('btn-close-word-modal').addEventListener('click', closeWordModal);
  $('btn-inline-new-unit').addEventListener('click', () => openUnitModal(null));

  $('input-english-word').addEventListener('input', (e) => {
    const val = e.target.value;
    const suggestions = getPrefixSuggestions(val);
    const sugBox = $('prefix-suggestions');
    if (suggestions.length > 0) {
      sugBox.classList.remove('hidden');
      sugBox.innerHTML = suggestions
        .map((s) => `<button type="button" class="prefix-chip" data-word="${escapeHtml(s)}">${escapeHtml(s)}</button>`)
        .join('');
    } else {
      sugBox.classList.add('hidden');
    }

    clearTimeout(state.wordModal.debounceTimer);
    if (val.trim().length >= 2) {
      state.wordModal.debounceTimer = setTimeout(() => {
        triggerMeaningLookup(val, false);
      }, 460);
    }
  });

  $('input-english-word').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      clearTimeout(state.wordModal.debounceTimer);
      triggerMeaningLookup($('input-english-word').value, false);
    }
  });

  $('prefix-suggestions').addEventListener('click', (e) => {
    const chip = e.target.closest('.prefix-chip');
    if (!chip) return;
    $('input-english-word').value = chip.dataset.word;
    $('prefix-suggestions').classList.add('hidden');
    triggerMeaningLookup(chip.dataset.word, false);
  });

  $('btn-lookup-meaning').addEventListener('click', () => {
    clearTimeout(state.wordModal.debounceTimer);
    triggerMeaningLookup($('input-english-word').value, false);
  });

  $('btn-preview-speak').addEventListener('click', () => {
    const w = $('input-english-word').value.trim();
    if (!w) {
      showToast('먼저 영어 단어를 입력해 보세요!');
      return;
    }
    speakEnglishWord(w, { slow: state.settings.slowTts });
  });

  $('meaning-candidates').addEventListener('click', (e) => {
    const chip = e.target.closest('.meaning-chip');
    if (!chip) return;
    const idx = Number(chip.dataset.idx);
    const picked = state.wordModal.candidates[idx];
    if (!picked) return;

    const list = state.wordModal.selectedMeanings;
    const posInList = list.indexOf(picked.meaning);
    if (posInList >= 0) {
      list.splice(posInList, 1);
    } else {
      list.push(picked.meaning);
      state.wordModal.selectedPos = picked.pos || '뜻';
    }

    $('input-korean-meaning').value = list.join(', ');
    playSoundEffect('pop', state.settings.sfxEnabled);
    renderMeaningCandidates();
  });

  $('btn-save-word').addEventListener('click', handleSaveWord);

  // 단원 모달 이벤트
  $('btn-close-unit-modal').addEventListener('click', () => $('modal-unit').classList.add('hidden'));
  $('unit-emoji-picker').addEventListener('click', (e) => {
    const btn = e.target.closest('.emoji-option');
    if (!btn) return;
    state.unitModal.emoji = btn.dataset.emoji;
    renderUnitPickers();
  });
  $('unit-color-picker').addEventListener('click', (e) => {
    const btn = e.target.closest('.color-dot');
    if (!btn) return;
    state.unitModal.color = btn.dataset.color;
    renderUnitPickers();
  });
  $('btn-save-unit').addEventListener('click', handleSaveUnit);
  $('btn-delete-unit').addEventListener('click', handleDeleteUnit);

  // 반복 숏퀴즈 전용 소문자 자판 입력 헬퍼
  const setQuizTypedValue = (nextVal) => {
    const item = state.quiz.deck[state.quiz.index];
    if (!item || state.quiz.phase !== 'answering') return;
    const clean = String(nextVal || '').toLowerCase().slice(0, 40);
    $('quiz-input').value = clean;
    renderLetterSlots(item.wordObj.word, clean, state.quiz.hintUsed);
    if (clean.length === 1) {
      setMascot('thinking', getMascotDialogue('quiz_typing'));
    }
  };

  const handleQuizKeyPress = (key) => {
    if (state.currentView !== 'quiz' || state.quiz.phase !== 'answering') return;
    const cur = $('quiz-input').value || '';
    if (key === 'backspace') {
      if (cur.length > 0) setQuizTypedValue(cur.slice(0, -1));
    } else if (key === 'clear') {
      if (cur.length > 0) setQuizTypedValue('');
    } else if (key === 'space') {
      if (cur.length > 0 && !cur.endsWith(' ')) setQuizTypedValue(`${cur} `);
    } else if (key === 'enter') {
      submitQuizAnswer();
    } else if (/^[a-z'-]$/.test(key)) {
      setQuizTypedValue(cur + key);
    }
  };

  // 전용 자판 터치/클릭 (0ms 즉각 반응 & 스마트폰 기본 자판 차단)
  $('quiz-keyboard')?.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest('.kb-key');
    if (!btn) return;
    e.preventDefault();
    unlockAudioOnGesture();
    btn.classList.add('pressed');
    setTimeout(() => btn.classList.remove('pressed'), 110);
    handleQuizKeyPress(btn.dataset.key);
  });

  $('btn-quiz-hint').addEventListener('click', () => {
    const item = state.quiz.deck[state.quiz.index];
    if (!item || state.quiz.phase !== 'answering') return;
    state.quiz.hintUsed = true;
    const firstChar = item.wordObj.word[0];
    $('btn-quiz-hint').textContent = `💡 첫 글자: '${firstChar}' (${item.wordObj.word.length}글자)`;
    renderLetterSlots(item.wordObj.word, $('quiz-input').value, true);
  });

  $('quiz-answer-form').addEventListener('submit', (e) => {
    e.preventDefault();
    submitQuizAnswer();
  });

  $('btn-feedback-speak').addEventListener('click', () => {
    const item = state.quiz.deck[state.quiz.index];
    if (!item) return;
    speakEnglishWord(item.wordObj.word, { slow: state.settings.slowTts });
    // 발음 다시 들을 때 자동 넘김 시간 여유 연장
    if (state.quiz.phase === 'feedback') {
      scheduleAutoNext(2100);
    }
  });

  $('btn-quiz-next').addEventListener('click', () => {
    advanceQuizQuestion();
  });

  // PC 물리 키보드 입력 지원 (숏퀴즈 풀이 중 a~z/백스페이스/엔터 + 피드백 중 엔터)
  document.addEventListener('keydown', (e) => {
    if (state.currentView !== 'quiz') return;
    // 모달이 열려 있으면 무시
    if (
      !$('modal-word').classList.contains('hidden') ||
      !$('modal-unit').classList.contains('hidden') ||
      !$('modal-settings').classList.contains('hidden')
    ) {
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (state.quiz.phase === 'answering') {
      if (e.key === 'Enter') {
        e.preventDefault();
        submitQuizAnswer();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleQuizKeyPress('backspace');
      } else if (e.key === ' ') {
        e.preventDefault();
        handleQuizKeyPress('space');
      } else if (/^[a-zA-Z'-]$/.test(e.key)) {
        e.preventDefault();
        handleQuizKeyPress(e.key.toLowerCase());
      }
      return;
    }

    if (
      e.key === 'Enter' &&
      !e.repeat &&
      state.quiz.phase === 'feedback' &&
      Date.now() - (state.quiz.feedbackEnteredAt || 0) > 350
    ) {
      e.preventDefault();
      advanceQuizQuestion();
    }
  });

  $('btn-retry-quiz').addEventListener('click', () => {
    startShortQuiz(state.quiz.baseUnitId, true);
  });

  $('btn-finish-to-unit').addEventListener('click', () => {
    if (state.quiz.baseUnitId && state.quiz.baseUnitId !== 'all') {
      state.activeUnitId = state.quiz.baseUnitId;
      switchView('unit');
    } else {
      switchView('home');
    }
  });

  $('result-review-list').addEventListener('click', (e) => {
    const row = e.target.closest('[data-speak]');
    if (!row) return;
    speakEnglishWord(row.dataset.speak, { slow: state.settings.slowTts });
  });

  // 설정 모달 내부 컨트롤
  $('setting-quiz-size').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    state.settings.quizSize = Number(btn.dataset.size);
    saveState();
    syncSettingsUI();
  });

  $('btn-toggle-cross-unit').addEventListener('click', () => {
    state.settings.mixOtherUnits = !state.settings.mixOtherUnits;
    saveState();
    syncSettingsUI();
  });

  $('btn-toggle-slow-tts').addEventListener('click', () => {
    state.settings.slowTts = !state.settings.slowTts;
    saveState();
    syncSettingsUI();
    speakEnglishWord('apple', { slow: state.settings.slowTts });
  });

  $('btn-export-data').addEventListener('click', exportVocabularyJson);
  $('input-import-data').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) importVocabularyJson(file);
    e.target.value = '';
  });

  // 모달 바깥 배경 클릭 시 닫기
  ['modal-word', 'modal-unit', 'modal-settings'].forEach((modalId) => {
    $(modalId).addEventListener('click', (e) => {
      if (e.target.id === modalId) {
        $(modalId).classList.add('hidden');
      }
    });
  });
}

// 앱 초기화
function initApp() {
  fireworks.init($('fx-canvas'));
  loadState();
  syncSettingsUI();
  bindEvents();
  switchView('home');
  syncFromCloud(false);

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

initApp();
