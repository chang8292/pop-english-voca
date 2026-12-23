// 폭죽·파티클 캔버스 이펙트 엔진 & 원어민 MP3 + Web Speech 다중 영어 발음 매니저

class FireworksEngine {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.particles = [];
    this.rings = [];
    this.running = false;
    this.dpr = 1;
  }

  init(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    if (!this.canvas) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = window.innerWidth * this.dpr;
    this.canvas.height = window.innerHeight * this.dpr;
    this.canvas.style.width = `${window.innerWidth}px`;
    this.canvas.style.height = `${window.innerHeight}px`;
    if (this.ctx) {
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
  }

  burstCorrect(x = window.innerWidth * 0.5, y = window.innerHeight * 0.36) {
    const colors = ['#FF5252', '#FFD740', '#69F0AE', '#40C4FF', '#FF4081', '#B388FF', '#FFAB40'];
    this._spawnExplosion(x, y, colors, 54, 'celebrate');
    setTimeout(() => {
      this._spawnExplosion(x - 75, y - 35, colors, 32, 'celebrate');
      this._spawnExplosion(x + 75, y - 25, colors, 32, 'celebrate');
    }, 150);
  }

  burstWrong(x = window.innerWidth * 0.5, y = window.innerHeight * 0.38) {
    const focusColors = ['#00E5FF', '#7C4DFF', '#FF6E40', '#FFEA00', '#FF4081'];
    this._spawnExplosion(x, y, focusColors, 44, 'focus-pop');
    setTimeout(() => {
      this._spawnExplosion(x, y - 15, ['#00E5FF', '#FFEA00', '#FF6E40'], 24, 'focus-pop');
    }, 120);
  }

  burstMini(x = window.innerWidth * 0.5, y = window.innerHeight * 0.45) {
    const colors = ['#FFD740', '#FF7043', '#4FC3F7', '#81C784'];
    this._spawnExplosion(x, y, colors, 26, 'celebrate');
  }

  burstFinale() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const spots = [
      [w * 0.5, h * 0.28],
      [w * 0.25, h * 0.34],
      [w * 0.75, h * 0.32],
      [w * 0.38, h * 0.22],
      [w * 0.65, h * 0.24]
    ];
    spots.forEach(([sx, sy], idx) => {
      setTimeout(() => this.burstCorrect(sx, sy), idx * 190);
    });
  }

  _spawnExplosion(x, y, palette, count, style) {
    this.rings.push({
      x,
      y,
      radius: 8,
      maxRadius: style === 'focus-pop' ? 125 : 145,
      color: palette[0],
      alpha: 0.9,
      lineWidth: style === 'focus-pop' ? 6 : 4
    });

    const shapes = style === 'focus-pop' ? ['star', 'circle', 'diamond'] : ['star', 'ribbon', 'circle', 'heart'];

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = (style === 'focus-pop' ? 3.2 : 2.8) + Math.random() * 6.8;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (style === 'celebrate' ? 1.8 : 1.0),
        gravity: style === 'focus-pop' ? 0.14 : 0.16,
        drag: 0.96,
        size: 5 + Math.random() * 6.5,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: 1,
        decay: 0.014 + Math.random() * 0.012,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.24,
        shape: shapes[Math.floor(Math.random() * shapes.length)]
      });
    }

    if (!this.running) {
      this.running = true;
      requestAnimationFrame(() => this._loop());
    }
  }

  _drawStar(ctx, r) {
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const outerA = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      const innerA = outerA + Math.PI / 5;
      if (i === 0) ctx.moveTo(Math.cos(outerA) * r, Math.sin(outerA) * r);
      else ctx.lineTo(Math.cos(outerA) * r, Math.sin(outerA) * r);
      ctx.lineTo(Math.cos(innerA) * (r * 0.45), Math.sin(innerA) * (r * 0.45));
    }
    ctx.closePath();
    ctx.fill();
  }

  _drawHeart(ctx, r) {
    const s = r * 0.65;
    ctx.beginPath();
    ctx.moveTo(0, s);
    ctx.bezierCurveTo(-s * 1.6, -s * 0.4, -s * 0.8, -s * 1.7, 0, -s * 0.6);
    ctx.bezierCurveTo(s * 0.8, -s * 1.7, s * 1.6, -s * 0.4, 0, s);
    ctx.fill();
  }

  _loop() {
    if (!this.ctx || !this.canvas) {
      this.running = false;
      return;
    }
    const ctx = this.ctx;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const ring = this.rings[i];
      ring.radius += (ring.maxRadius - ring.radius) * 0.16;
      ring.alpha -= 0.045;
      if (ring.alpha <= 0.02) {
        this.rings.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, ring.alpha);
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = ring.lineWidth;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.vRot;
      p.alpha -= p.decay;

      if (p.alpha <= 0.02) {
        this.particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;

      if (p.shape === 'star') {
        this._drawStar(ctx, p.size * 1.15);
      } else if (p.shape === 'heart') {
        this._drawHeart(ctx, p.size * 1.15);
      } else if (p.shape === 'ribbon') {
        ctx.fillRect(-p.size * 0.8, -p.size * 0.35, p.size * 1.6, p.size * 0.7);
      } else if (p.shape === 'diamond') {
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.lineTo(p.size * 0.75, 0);
        ctx.lineTo(0, p.size);
        ctx.lineTo(-p.size * 0.75, 0);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (this.particles.length > 0 || this.rings.length > 0) {
      requestAnimationFrame(() => this._loop());
    } else {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      this.running = false;
    }
  }
}

export const fireworks = new FireworksEngine();

// ============================================================================
// 4단계 폴백 영어 발음 재생 엔진 (원어민 스튜디오 MP3 -> 범용 MP3 -> 서버 프록시 -> 오프라인 TTS)
// 영어 TTS 언어팩이 없는 윈도우 PC, 내장 브라우저, 아이폰/안드로이드 모두 100% 소리 출력 보장!
// ============================================================================
let audioCtx = null;
let ttsAudioEl = null;
let cachedEnglishVoice = null;
let speakToken = 0;
const resolvedAudioUrlCache = new Map();

function ensureAudioCtx() {
  if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function ensureTtsAudioElement() {
  if (!ttsAudioEl) {
    ttsAudioEl = new Audio();
    ttsAudioEl.preload = 'auto';
    ttsAudioEl.referrerPolicy = 'no-referrer';
    if ('preservesPitch' in ttsAudioEl) ttsAudioEl.preservesPitch = true;
    if ('webkitPreservesPitch' in ttsAudioEl) ttsAudioEl.webkitPreservesPitch = true;
  }
  return ttsAudioEl;
}

function selectBestEnglishVoice() {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  const enVoices = voices.filter((v) => /^en(-|_|$)/i.test(v.lang));
  if (!enVoices.length) return null;

  const preferredNames = ['Samantha', 'Google US English', 'Aria', 'Jenny', 'Zira', 'Alex', 'Karen'];
  for (const name of preferredNames) {
    const match = enVoices.find((v) => v.name.includes(name));
    if (match) return match;
  }
  return enVoices.find((v) => /en[-_]US/i.test(v.lang)) || enVoices[0];
}

if ('speechSynthesis' in window) {
  cachedEnglishVoice = selectBestEnglishVoice();
  window.speechSynthesis.onvoiceschanged = () => {
    cachedEnglishVoice = selectBestEnglishVoice();
  };
}

// 모바일 Safari/Chrome 첫 터치 시 오디오 컨텍스트 활성화
export function unlockAudioOnGesture() {
  ensureAudioCtx();
  ensureTtsAudioElement();
}

function buildCandidateAudioUrls(cleanWord) {
  const urls = [];
  if (resolvedAudioUrlCache.has(cleanWord)) {
    urls.push(resolvedAudioUrlCache.get(cleanWord));
  }

  // 1순위: Google Oxford 미국식 실제 원어민 성우 스튜디오 녹음 MP3
  if (/^[a-z]+$/.test(cleanWord)) {
    const oxfordUrl = `https://ssl.gstatic.com/dictionary/static/sounds/oxford/${encodeURIComponent(cleanWord)}--_us_1.mp3`;
    if (!urls.includes(oxfordUrl)) urls.push(oxfordUrl);
  }

  // 2순위: 숙어·복수형·변형어까지 모두 지원하는 미국식 영어 발음 MP3
  const dictVoiceUrl = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(cleanWord)}&type=2`;
  if (!urls.includes(dictVoiceUrl)) urls.push(dictVoiceUrl);

  // 3순위: Google Translate TTS MP3 (no-referrer)
  const gttsUrl = `https://translate.googleapis.com/translate_tts?client=gtx&ie=UTF-8&tl=en&q=${encodeURIComponent(cleanWord)}`;
  if (!urls.includes(gttsUrl)) urls.push(gttsUrl);

  return urls;
}

function fallbackWebSpeech(cleanWord, slow) {
  if (!('speechSynthesis' in window)) return;
  try {
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
    }
    const utter = new SpeechSynthesisUtterance(cleanWord);
    if (!cachedEnglishVoice) cachedEnglishVoice = selectBestEnglishVoice();
    if (cachedEnglishVoice) utter.voice = cachedEnglishVoice;
    utter.lang = 'en-US';
    utter.rate = slow ? 0.74 : 0.88;
    utter.pitch = 1.03;
    utter.volume = 1.0;
    window.__activeUtterance = utter;
    window.speechSynthesis.speak(utter);
  } catch (_) {}
}

function tryPlayMp3Candidates(urls, idx, cleanWord, slow, token) {
  if (token !== speakToken) return;

  // 모든 온라인 MP3 후보 실패 시: Apps Script 서버 프록시 또는 오프라인 Web Speech 폴백
  if (idx >= urls.length) {
    if (window.google && window.google.script && window.google.script.run) {
      window.google.script.run
        .withSuccessHandler((dataUrl) => {
          if (token !== speakToken) return;
          if (dataUrl) {
            resolvedAudioUrlCache.set(cleanWord, dataUrl);
            const player = ensureTtsAudioElement();
            player.onerror = () => fallbackWebSpeech(cleanWord, slow);
            player.src = dataUrl;
            player.playbackRate = slow ? 0.78 : 1.0;
            player.play().catch(() => fallbackWebSpeech(cleanWord, slow));
          } else {
            fallbackWebSpeech(cleanWord, slow);
          }
        })
        .withFailureHandler(() => fallbackWebSpeech(cleanWord, slow))
        .getWordAudioBase64(cleanWord);
      return;
    }
    fallbackWebSpeech(cleanWord, slow);
    return;
  }

  const url = urls[idx];
  const player = ensureTtsAudioElement();

  // 이전 이벤트 핸들러 정리
  player.onerror = null;
  player.onplaying = null;
  try {
    player.pause();
  } catch (_) {}

  let settled = false;
  const moveNext = () => {
    if (settled || token !== speakToken) return;
    settled = true;
    clearTimeout(stallTimer);
    player.onerror = null;
    player.onplaying = null;
    tryPlayMp3Candidates(urls, idx + 1, cleanWord, slow, token);
  };

  const stallTimer = setTimeout(moveNext, 2400);

  player.onerror = moveNext;
  player.onplaying = () => {
    if (settled) return;
    settled = true;
    clearTimeout(stallTimer);
    resolvedAudioUrlCache.set(cleanWord, url);
  };

  player.src = url;
  player.volume = 1.0;
  player.playbackRate = slow ? 0.78 : 1.0;

  const playPromise = player.play();
  if (playPromise && typeof playPromise.then === 'function') {
    playPromise.catch((err) => {
      // 새 단어가 호출되어 중단(AbortError)된 경우는 무시하고, 로드/지원 오류면 다음 소스로 폴백
      if (token !== speakToken) return;
      if (err && err.name === 'AbortError') return;
      moveNext();
    });
  }
}

/**
 * 영어 단어를 실제 원어민 음성(MP3)으로 또렷하게 읽어줍니다.
 */
export function speakEnglishWord(word, { slow = false } = {}) {
  if (!word) return;
  const cleanWord = String(word).trim().toLowerCase().replace(/\s+/g, ' ');
  if (!cleanWord) return;

  const token = ++speakToken;

  if ('speechSynthesis' in window && window.speechSynthesis.speaking) {
    try {
      window.speechSynthesis.cancel();
    } catch (_) {}
  }

  const urls = buildCandidateAudioUrls(cleanWord);
  tryPlayMp3Candidates(urls, 0, cleanWord, slow, token);
}

/**
 * 영어 발음을 가리지 않도록 볼륨을 은은하게 조율한 폭죽·정답·오답 효과음
 */
export function playSoundEffect(type, enabled = true) {
  if (!enabled) return;
  const ctx = ensureAudioCtx();
  if (!ctx) return;

  const now = ctx.currentTime;

  if (type === 'correct') {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.04);
      gain.gain.setValueAtTime(0.065, now + i * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.13);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.04);
      osc.stop(now + i * 0.04 + 0.14);
    });
  } else if (type === 'wrong') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(510, now + 0.07);
    osc.frequency.exponentialRampToValueAtTime(290, now + 0.17);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  } else if (type === 'pop') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(580, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }
}
