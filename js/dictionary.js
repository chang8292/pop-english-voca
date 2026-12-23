// 하이브리드 영한 다의어 사전 엔진 (내장 초·중등 핵심 다의어 사전 + 실시간 온라인 품사별 사전 조회)

export const POS_MAP = {
  noun: '명사',
  verb: '동사',
  adjective: '형용사',
  adverb: '부사',
  pronoun: '대명사',
  preposition: '전치사',
  conjunction: '접속사',
  interjection: '감탄사',
  exclamation: '감탄사',
  abbreviation: '약어',
  phrase: '숙어'
};

// 초·중등 필수 어휘 및 다의어 사전 (오프라인에서도 즉시 뜻을 고를 수 있도록 구성)
export const BUILTIN_DICTIONARY = {
  apple: [{ pos: '명사', meaning: '사과' }],
  banana: [{ pos: '명사', meaning: '바나나' }],
  orange: [
    { pos: '명사', meaning: '오렌지' },
    { pos: '명사/형용사', meaning: '주황색(의)' }
  ],
  grape: [{ pos: '명사', meaning: '포도' }],
  strawberry: [{ pos: '명사', meaning: '딸기' }],
  watermelon: [{ pos: '명사', meaning: '수박' }],
  peach: [{ pos: '명사', meaning: '복숭아' }],
  lemon: [{ pos: '명사', meaning: '레몬' }],
  melon: [{ pos: '명사', meaning: '멜론' }],
  milk: [
    { pos: '명사', meaning: '우유' },
    { pos: '동사', meaning: '우유를 짜다' }
  ],
  bread: [{ pos: '명사', meaning: '빵' }],
  water: [
    { pos: '명사', meaning: '물' },
    { pos: '동사', meaning: '물을 주다' }
  ],
  juice: [{ pos: '명사', meaning: '주스' }],
  cake: [{ pos: '명사', meaning: '케이크' }],
  cookie: [{ pos: '명사', meaning: '쿠키, 과자' }],
  candy: [{ pos: '명사', meaning: '사탕' }],
  egg: [{ pos: '명사', meaning: '달걀, 알' }],
  rice: [{ pos: '명사', meaning: '밥, 쌀' }],
  soup: [{ pos: '명사', meaning: '수프, 국' }],
  cheese: [{ pos: '명사', meaning: '치즈' }],
  chicken: [
    { pos: '명사', meaning: '닭, 병아리' },
    { pos: '명사', meaning: '치킨, 닭고기' }
  ],
  fish: [
    { pos: '명사', meaning: '물고기, 생선' },
    { pos: '동사', meaning: '낚시하다' }
  ],
  lunch: [{ pos: '명사', meaning: '점심 식사' }],
  breakfast: [{ pos: '명사', meaning: '아침 식사' }],
  dinner: [{ pos: '명사', meaning: '저녁 식사' }],
  delicious: [{ pos: '형용사', meaning: '맛있는' }],
  sweet: [
    { pos: '형용사', meaning: '달콤한' },
    { pos: '형용사', meaning: '다정한, 상냥한' },
    { pos: '명사', meaning: '사탕, 단것' }
  ],

  // 동물
  dog: [{ pos: '명사', meaning: '개, 강아지' }],
  puppy: [{ pos: '명사', meaning: '강아지' }],
  cat: [{ pos: '명사', meaning: '고양이' }],
  rabbit: [{ pos: '명사', meaning: '토끼' }],
  tiger: [{ pos: '명사', meaning: '호랑이' }],
  lion: [{ pos: '명사', meaning: '사자' }],
  elephant: [{ pos: '명사', meaning: '코끼리' }],
  monkey: [{ pos: '명사', meaning: '원숭이' }],
  bear: [
    { pos: '명사', meaning: '곰' },
    { pos: '동사', meaning: '참다, 견디다' }
  ],
  bird: [{ pos: '명사', meaning: '새' }],
  duck: [
    { pos: '명사', meaning: '오리' },
    { pos: '동사', meaning: '(머리를) 숙이다' }
  ],
  pig: [{ pos: '명사', meaning: '돼지' }],
  cow: [{ pos: '명사', meaning: '소, 젖소' }],
  horse: [{ pos: '명사', meaning: '말' }],
  sheep: [{ pos: '명사', meaning: '양' }],
  dolphin: [{ pos: '명사', meaning: '돌고래' }],
  whale: [{ pos: '명사', meaning: '고래' }],
  turtle: [{ pos: '명사', meaning: '거북이' }],
  frog: [{ pos: '명사', meaning: '개구리' }],
  giraffe: [{ pos: '명사', meaning: '기린' }],
  zebra: [{ pos: '명사', meaning: '얼룩말' }],
  penguin: [{ pos: '명사', meaning: '펭귄' }],
  fox: [{ pos: '명사', meaning: '여우' }],
  bat: [
    { pos: '명사', meaning: '박쥐' },
    { pos: '명사', meaning: '야구 방망이, 배트' }
  ],
  fly: [
    { pos: '동사', meaning: '날다' },
    { pos: '명사', meaning: '파리' }
  ],

  // 학교 및 학습
  school: [{ pos: '명사', meaning: '학교' }],
  teacher: [{ pos: '명사', meaning: '선생님' }],
  student: [{ pos: '명사', meaning: '학생' }],
  friend: [{ pos: '명사', meaning: '친구' }],
  class: [
    { pos: '명사', meaning: '수업' },
    { pos: '명사', meaning: '학급, 반' }
  ],
  classroom: [{ pos: '명사', meaning: '교실' }],
  book: [
    { pos: '명사', meaning: '책' },
    { pos: '동사', meaning: '예약하다' }
  ],
  notebook: [{ pos: '명사', meaning: '공책, 노트' }],
  pencil: [{ pos: '명사', meaning: '연필' }],
  pen: [{ pos: '명사', meaning: '펜, 볼펜' }],
  eraser: [{ pos: '명사', meaning: '지우개' }],
  ruler: [
    { pos: '명사', meaning: '자' },
    { pos: '명사', meaning: '통치자, 지배자' }
  ],
  desk: [{ pos: '명사', meaning: '책상' }],
  chair: [{ pos: '명사', meaning: '의자' }],
  bag: [{ pos: '명사', meaning: '가방' }],
  computer: [{ pos: '명사', meaning: '컴퓨터' }],
  homework: [{ pos: '명사', meaning: '숙제' }],
  question: [{ pos: '명사', meaning: '질문, 문제' }],
  answer: [
    { pos: '명사', meaning: '대답, 정답' },
    { pos: '동사', meaning: '대답하다' }
  ],
  study: [
    { pos: '동사', meaning: '공부하다' },
    { pos: '명사', meaning: '공부, 연구' }
  ],
  learn: [{ pos: '동사', meaning: '배우다' }],
  read: [{ pos: '동사', meaning: '읽다' }],
  write: [{ pos: '동사', meaning: '쓰다, 적다' }],
  draw: [
    { pos: '동사', meaning: '그리다' },
    { pos: '동사', meaning: '끌어당기다' }
  ],
  listen: [{ pos: '동사', meaning: '귀 기울여 듣다' }],
  speak: [{ pos: '동사', meaning: '말하다' }],
  test: [
    { pos: '명사', meaning: '시험, 테스트' },
    { pos: '동사', meaning: '시험하다' }
  ],

  // 핵심 다의어 (뜻 고르기 재미 극대화!)
  spring: [
    { pos: '명사', meaning: '봄' },
    { pos: '명사', meaning: '용수철, 스프링' },
    { pos: '명사', meaning: '샘, 온천' },
    { pos: '동사', meaning: '튀어 오르다' }
  ],
  summer: [{ pos: '명사', meaning: '여름' }],
  fall: [
    { pos: '동사', meaning: '떨어지다, 넘어지다' },
    { pos: '명사', meaning: '가을' }
  ],
  autumn: [{ pos: '명사', meaning: '가을' }],
  winter: [{ pos: '명사', meaning: '겨울' }],
  play: [
    { pos: '동사', meaning: '놀다' },
    { pos: '동사', meaning: '(운동·게임을) 하다' },
    { pos: '동사', meaning: '(악기를) 연주하다' },
    { pos: '명사', meaning: '연극' }
  ],
  run: [
    { pos: '동사', meaning: '달리다, 뛰다' },
    { pos: '동사', meaning: '운영하다, 작동하다' },
    { pos: '명사', meaning: '달리기' }
  ],
  watch: [
    { pos: '동사', meaning: '보다, 지켜보다' },
    { pos: '명사', meaning: '손목시계' }
  ],
  clock: [{ pos: '명사', meaning: '시계 (벽시계·탁상시계)' }],
  light: [
    { pos: '명사', meaning: '빛, 불빛' },
    { pos: '형용사', meaning: '가벼운' },
    { pos: '형용사', meaning: '(색이) 밝은, 연한' },
    { pos: '동사', meaning: '불을 켜다' }
  ],
  present: [
    { pos: '명사', meaning: '선물' },
    { pos: '형용사', meaning: '현재의, 참석한' },
    { pos: '동사', meaning: '발표하다, 주다' }
  ],
  gift: [{ pos: '명사', meaning: '선물, 재능' }],
  right: [
    { pos: '형용사', meaning: '맞는, 옳은' },
    { pos: '명사/형용사', meaning: '오른쪽(의)' },
    { pos: '명사', meaning: '권리' }
  ],
  left: [
    { pos: '명사/형용사', meaning: '왼쪽(의)' },
    { pos: '동사', meaning: '떠났다 (leave의 과거)' }
  ],
  cold: [
    { pos: '형용사', meaning: '추운, 차가운' },
    { pos: '명사', meaning: '감기' }
  ],
  hot: [
    { pos: '형용사', meaning: '더운, 뜨거운' },
    { pos: '형용사', meaning: '매운' }
  ],
  warm: [
    { pos: '형용사', meaning: '따뜻한' },
    { pos: '동사', meaning: '따뜻하게 하다' }
  ],
  cool: [
    { pos: '형용사', meaning: '시원한' },
    { pos: '형용사', meaning: '멋진' }
  ],
  kind: [
    { pos: '형용사', meaning: '친절한, 상냥한' },
    { pos: '명사', meaning: '종류' }
  ],
  park: [
    { pos: '명사', meaning: '공원' },
    { pos: '동사', meaning: '주차하다' }
  ],
  letter: [
    { pos: '명사', meaning: '편지' },
    { pos: '명사', meaning: '글자, 알파벳' }
  ],
  fan: [
    { pos: '명사', meaning: '선풍기, 부채' },
    { pos: '명사', meaning: '팬 (응원하는 사람)' }
  ],
  bank: [
    { pos: '명사', meaning: '은행' },
    { pos: '명사', meaning: '강둑' }
  ],
  change: [
    { pos: '동사', meaning: '바꾸다, 변하다' },
    { pos: '명사', meaning: '변화' },
    { pos: '명사', meaning: '잔돈, 거스름돈' }
  ],
  match: [
    { pos: '명사', meaning: '시합, 경기' },
    { pos: '동사', meaning: '어울리다, 연결하다' },
    { pos: '명사', meaning: '성냥' }
  ],
  ring: [
    { pos: '명사', meaning: '반지' },
    { pos: '동사', meaning: '(종·전화가) 울리다' }
  ],
  train: [
    { pos: '명사', meaning: '기차' },
    { pos: '동사', meaning: '훈련하다, 연습하다' }
  ],
  plant: [
    { pos: '명사', meaning: '식물' },
    { pos: '동사', meaning: '(식물을) 심다' },
    { pos: '명사', meaning: '공장' }
  ],
  face: [
    { pos: '명사', meaning: '얼굴' },
    { pos: '동사', meaning: '마주 보다, 직면하다' }
  ],
  hand: [
    { pos: '명사', meaning: '손' },
    { pos: '동사', meaning: '건네주다' }
  ],
  head: [
    { pos: '명사', meaning: '머리' },
    { pos: '동사', meaning: '(~쪽으로) 향하다' }
  ],
  well: [
    { pos: '부사', meaning: '잘' },
    { pos: '형용사', meaning: '건강한' },
    { pos: '명사', meaning: '우물' }
  ],
  fine: [
    { pos: '형용사', meaning: '좋은, 괜찮은' },
    { pos: '형용사', meaning: '(날씨가) 맑은' },
    { pos: '명사', meaning: '벌금' }
  ],
  hard: [
    { pos: '형용사', meaning: '어려운' },
    { pos: '형용사', meaning: '단단한, 딱딱한' },
    { pos: '부사', meaning: '열심히' }
  ],
  fast: [
    { pos: '형용사', meaning: '빠른' },
    { pos: '부사', meaning: '빨리' }
  ],
  slow: [{ pos: '형용사', meaning: '느린' }],
  close: [
    { pos: '동사', meaning: '닫다' },
    { pos: '형용사', meaning: '가까운, 친한' }
  ],
  open: [
    { pos: '동사', meaning: '열다' },
    { pos: '형용사', meaning: '열려 있는' }
  ],
  free: [
    { pos: '형용사', meaning: '자유로운, 한가한' },
    { pos: '형용사', meaning: '무료의, 공짜의' }
  ],
  miss: [
    { pos: '동사', meaning: '그리워하다' },
    { pos: '동사', meaning: '(기회·버스를) 놓치다' }
  ],
  turn: [
    { pos: '동사', meaning: '돌다, 돌리다' },
    { pos: '명사', meaning: '차례, 순서' }
  ],
  trip: [
    { pos: '명사', meaning: '여행' },
    { pos: '동사', meaning: '발이 걸려 넘어지다' }
  ],
  space: [
    { pos: '명사', meaning: '우주' },
    { pos: '명사', meaning: '공간, 자리' }
  ],
  star: [{ pos: '명사', meaning: '별, 스타' }],
  sun: [{ pos: '명사', meaning: '태양, 해' }],
  moon: [{ pos: '명사', meaning: '달' }],
  sky: [{ pos: '명사', meaning: '하늘' }],
  cloud: [{ pos: '명사', meaning: '구름' }],
  rain: [
    { pos: '명사', meaning: '비' },
    { pos: '동사', meaning: '비가 오다' }
  ],
  snow: [
    { pos: '명사', meaning: '눈' },
    { pos: '동사', meaning: '눈이 오다' }
  ],
  wind: [{ pos: '명사', meaning: '바람' }],
  umbrella: [{ pos: '명사', meaning: '우산' }],
  rainbow: [{ pos: '명사', meaning: '무지개' }],
  flower: [{ pos: '명사', meaning: '꽃' }],
  tree: [{ pos: '명사', meaning: '나무' }],

  // 가족 & 사람 & 감정
  family: [{ pos: '명사', meaning: '가족' }],
  mother: [{ pos: '명사', meaning: '어머니, 엄마' }],
  father: [{ pos: '명사', meaning: '아버지, 아빠' }],
  sister: [{ pos: '명사', meaning: '언니, 누나, 여동생' }],
  brother: [{ pos: '명사', meaning: '오빠, 형, 남동생' }],
  baby: [{ pos: '명사', meaning: '아기' }],
  happy: [{ pos: '형용사', meaning: '행복한, 기쁜' }],
  sad: [{ pos: '형용사', meaning: '슬픈' }],
  angry: [{ pos: '형용사', meaning: '화난' }],
  tired: [{ pos: '형용사', meaning: '피곤한' }],
  hungry: [{ pos: '형용사', meaning: '배고픈' }],
  thirsty: [{ pos: '형용사', meaning: '목마른' }],
  excited: [{ pos: '형용사', meaning: '신난, 들뜬' }],
  brave: [{ pos: '형용사', meaning: '용감한' }],
  smart: [{ pos: '형용사', meaning: '똑똑한, 영리한' }],
  cute: [{ pos: '형용사', meaning: '귀여운' }],
  beautiful: [{ pos: '형용사', meaning: '아름다운' }],
  strong: [{ pos: '형용사', meaning: '강한, 튼튼한' }],
  clean: [
    { pos: '형용사', meaning: '깨끗한' },
    { pos: '동사', meaning: '청소하다' }
  ],

  // 일상 동사 & 장소 & 색깔
  house: [{ pos: '명사', meaning: '집' }],
  home: [{ pos: '명사', meaning: '집, 가정' }],
  room: [
    { pos: '명사', meaning: '방' },
    { pos: '명사', meaning: '공간, 자리' }
  ],
  hospital: [{ pos: '명사', meaning: '병원' }],
  library: [{ pos: '명사', meaning: '도서관' }],
  store: [
    { pos: '명사', meaning: '가게, 상점' },
    { pos: '동사', meaning: '저장하다, 보관하다' }
  ],
  market: [{ pos: '명사', meaning: '시장, 마트' }],
  bicycle: [{ pos: '명사', meaning: '자전거' }],
  bus: [{ pos: '명사', meaning: '버스' }],
  airplane: [{ pos: '명사', meaning: '비행기' }],
  music: [{ pos: '명사', meaning: '음악' }],
  song: [{ pos: '명사', meaning: '노래' }],
  dance: [
    { pos: '동사', meaning: '춤추다' },
    { pos: '명사', meaning: '춤' }
  ],
  sing: [{ pos: '동사', meaning: '노래하다' }],
  swim: [{ pos: '동사', meaning: '수영하다' }],
  jump: [{ pos: '동사', meaning: '점프하다, 뛰다' }],
  walk: [
    { pos: '동사', meaning: '걷다' },
    { pos: '명사', meaning: '산책' }
  ],
  sleep: [
    { pos: '동사', meaning: '자다' },
    { pos: '명사', meaning: '잠' }
  ],
  eat: [{ pos: '동사', meaning: '먹다' }],
  drink: [
    { pos: '동사', meaning: '마시다' },
    { pos: '명사', meaning: '음료수' }
  ],
  cook: [
    { pos: '동사', meaning: '요리하다' },
    { pos: '명사', meaning: '요리사' }
  ],
  wash: [{ pos: '동사', meaning: '씻다, 세탁하다' }],
  help: [
    { pos: '동사', meaning: '돕다' },
    { pos: '명사', meaning: '도움' }
  ],
  love: [
    { pos: '동사', meaning: '사랑하다, 아주 좋아하다' },
    { pos: '명사', meaning: '사랑' }
  ],
  like: [
    { pos: '동사', meaning: '좋아하다' },
    { pos: '전치사', meaning: '~처럼, ~같은' }
  ],
  make: [{ pos: '동사', meaning: '만들다' }],
  give: [{ pos: '동사', meaning: '주다' }],
  take: [
    { pos: '동사', meaning: '가져가다, 잡다' },
    { pos: '동사', meaning: '(버스를) 타다' },
    { pos: '동사', meaning: '(시간이) 걸리다' }
  ],
  red: [{ pos: '명사/형용사', meaning: '빨간색(의)' }],
  blue: [
    { pos: '명사/형용사', meaning: '파란색(의)' },
    { pos: '형용사', meaning: '우울한' }
  ],
  yellow: [{ pos: '명사/형용사', meaning: '노란색(의)' }],
  green: [{ pos: '명사/형용사', meaning: '초록색(의)' }],
  purple: [{ pos: '명사/형용사', meaning: '보라색(의)' }],
  black: [{ pos: '명사/형용사', meaning: '검은색(의)' }],
  white: [{ pos: '명사/형용사', meaning: '하얀색(의)' }],
  morning: [{ pos: '명사', meaning: '아침' }],
  afternoon: [{ pos: '명사', meaning: '오후' }],
  evening: [{ pos: '명사', meaning: '저녁' }],
  night: [{ pos: '명사', meaning: '밤' }],
  today: [{ pos: '명사/부사', meaning: '오늘' }],
  tomorrow: [{ pos: '명사/부사', meaning: '내일' }],
  yesterday: [{ pos: '명사/부사', meaning: '어제' }]
};

export const BUILTIN_WORDS = Object.keys(BUILTIN_DICTIONARY).sort();

// 처음 앱을 열었을 때 바로 체험해볼 수 있는 샘플 단원 (자유롭게 수정/삭제/추가 가능)
export const INITIAL_UNITS = [
  {
    id: 'unit-1',
    name: '1단원 · 맛있는 과일과 음식',
    emoji: '🍎',
    color: 'coral',
    createdAt: 1700000001000
  },
  {
    id: 'unit-2',
    name: '2단원 · 귀여운 동물 친구들',
    emoji: '🐶',
    color: 'mint',
    createdAt: 1700000002000
  },
  {
    id: 'unit-3',
    name: '3단원 · 신나는 학교생활',
    emoji: '🏫',
    color: 'sky',
    createdAt: 1700000003000
  }
];

export const INITIAL_WORDS = [
  { id: 'w-1', unitId: 'unit-1', word: 'apple', meaning: '사과', pos: '명사', correctCount: 0, wrongCount: 0, streak: 0 },
  { id: 'w-2', unitId: 'unit-1', word: 'banana', meaning: '바나나', pos: '명사', correctCount: 0, wrongCount: 0, streak: 0 },
  { id: 'w-3', unitId: 'unit-1', word: 'orange', meaning: '오렌지', pos: '명사', correctCount: 0, wrongCount: 0, streak: 0 },
  { id: 'w-4', unitId: 'unit-1', word: 'grape', meaning: '포도', pos: '명사', correctCount: 0, wrongCount: 0, streak: 0 },
  { id: 'w-5', unitId: 'unit-1', word: 'milk', meaning: '우유', pos: '명사', correctCount: 0, wrongCount: 0, streak: 0 },
  { id: 'w-6', unitId: 'unit-1', word: 'bread', meaning: '빵', pos: '명사', correctCount: 0, wrongCount: 0, streak: 0 },

  { id: 'w-7', unitId: 'unit-2', word: 'dog', meaning: '개, 강아지', pos: '명사', correctCount: 0, wrongCount: 0, streak: 0 },
  { id: 'w-8', unitId: 'unit-2', word: 'cat', meaning: '고양이', pos: '명사', correctCount: 0, wrongCount: 0, streak: 0 },
  { id: 'w-9', unitId: 'unit-2', word: 'rabbit', meaning: '토끼', pos: '명사', correctCount: 0, wrongCount: 0, streak: 0 },
  { id: 'w-10', unitId: 'unit-2', word: 'elephant', meaning: '코끼리', pos: '명사', correctCount: 0, wrongCount: 0, streak: 0 },
  { id: 'w-11', unitId: 'unit-2', word: 'monkey', meaning: '원숭이', pos: '명사', correctCount: 0, wrongCount: 0, streak: 0 },
  { id: 'w-12', unitId: 'unit-2', word: 'tiger', meaning: '호랑이', pos: '명사', correctCount: 0, wrongCount: 0, streak: 0 },

  { id: 'w-13', unitId: 'unit-3', word: 'school', meaning: '학교', pos: '명사', correctCount: 0, wrongCount: 0, streak: 0 },
  { id: 'w-14', unitId: 'unit-3', word: 'teacher', meaning: '선생님', pos: '명사', correctCount: 0, wrongCount: 0, streak: 0 },
  { id: 'w-15', unitId: 'unit-3', word: 'friend', meaning: '친구', pos: '명사', correctCount: 0, wrongCount: 0, streak: 0 },
  { id: 'w-16', unitId: 'unit-3', word: 'book', meaning: '책', pos: '명사', correctCount: 0, wrongCount: 0, streak: 0 },
  { id: 'w-17', unitId: 'unit-3', word: 'pencil', meaning: '연필', pos: '명사', correctCount: 0, wrongCount: 0, streak: 0 },
  { id: 'w-18', unitId: 'unit-3', word: 'study', meaning: '공부하다', pos: '동사', correctCount: 0, wrongCount: 0, streak: 0 }
];

// 영단어 입력 중 자동완성 추천
export function getPrefixSuggestions(rawInput, limit = 6) {
  const q = (rawInput || '').trim().toLowerCase();
  if (q.length < 2) return [];
  const exactPrefix = BUILTIN_WORDS.filter((w) => w.startsWith(q) && w !== q);
  return exactPrefix.slice(0, limit);
}

// 간단한 편집거리 계산 (오프라인 오타 보정용)
function editDistance(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 99;
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[a.length][b.length];
}

function normalizeKoreanKey(text) {
  return (text || '').replace(/\s+/g, '').replace(/[(),.~]/g, '');
}

function isCleanKoreanMeaning(term, englishWord) {
  if (!term) return false;
  const cleaned = term.trim();
  if (!cleaned) return false;
  // 영어 원문 그대로 반환된 경우 제외 (오타 등)
  if (cleaned.toLowerCase() === englishWord.toLowerCase()) return false;
  // 한글이 한 글자도 없는 경우 제외
  if (!/[가-힣]/.test(cleaned)) return false;
  return true;
}

/**
 * 영단어를 조회하여 사용자가 선택할 수 있는 한국어 뜻 후보 목록을 반환합니다.
 * @returns {Promise<{ word: string, meanings: Array<{pos: string, meaning: string}>, didYouMean: string|null }>}
 */
export async function lookupWordMeanings(rawWord) {
  const cleanWord = (rawWord || '').trim().toLowerCase().replace(/[^a-z\s'-]/g, '');
  if (!cleanWord) {
    return { word: '', meanings: [], didYouMean: null };
  }

  const results = [];
  const seen = new Set();

  const addCandidate = (pos, meaning) => {
    if (!isCleanKoreanMeaning(meaning, cleanWord)) return;
    const key = normalizeKoreanKey(meaning);
    if (!key || seen.has(key)) return;
    seen.add(key);
    results.push({ pos: pos || '뜻', meaning: meaning.trim() });
  };

  // 1단계: 내장 초·중등 다의어 사전 우선 반영 (가장 자연스러운 교과서식 한국어 뜻)
  if (BUILTIN_DICTIONARY[cleanWord]) {
    for (const item of BUILTIN_DICTIONARY[cleanWord]) {
      addCandidate(item.pos, item.meaning);
    }
  }

  let didYouMean = null;

  // 2단계: 실시간 온라인 영한 사전 API 조회 (10만+ 단어 지원 및 오타 교정 감지)
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3800);
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=ko&dt=t&dt=bd&dt=qc&q=${encodeURIComponent(cleanWord)}`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();

      // 오타 교정 제안 확인 (예: aple -> apple)
      if (Array.isArray(data[7]) && typeof data[7][1] === 'string') {
        const suggested = data[7][1].trim().toLowerCase();
        if (suggested && suggested !== cleanWord) {
          didYouMean = suggested;
        }
      }

      // 품사별 다의어 사전 결과 (빈도 점수순 정렬)
      if (Array.isArray(data[1])) {
        const scoredEntries = [];
        for (const posBlock of data[1]) {
          const rawPos = posBlock[0] || '';
          const koPos = POS_MAP[rawPos.toLowerCase()] || rawPos || '뜻';
          const detailed = Array.isArray(posBlock[2]) ? posBlock[2] : [];

          if (detailed.length > 0) {
            detailed.forEach((entry, idx) => {
              const koTerm = entry[0];
              const score = typeof entry[3] === 'number' ? entry[3] : Math.max(0.0001, 0.1 - idx * 0.01);
              // 너무 드문 사어/한자어 단음절(점수 극히 낮음) 필터링
              if (score >= 0.0015 || idx < 3) {
                scoredEntries.push({ pos: koPos, meaning: koTerm, score });
              }
            });
          } else if (Array.isArray(posBlock[1])) {
            posBlock[1].slice(0, 4).forEach((koTerm, idx) => {
              scoredEntries.push({ pos: koPos, meaning: koTerm, score: 0.05 - idx * 0.01 });
            });
          }
        }

        scoredEntries
          .sort((a, b) => b.score - a.score)
          .slice(0, 10)
          .forEach((item) => addCandidate(item.pos, item.meaning));
      }

      // 대표 번역 결과 보강
      if (Array.isArray(data[0]) && Array.isArray(data[0][0]) && data[0][0][0]) {
        const primaryKo = data[0][0][0];
        if (!didYouMean || results.length === 0) {
          addCandidate('대표 뜻', primaryKo);
        }
      }
    }
  } catch (_) {
    // 오프라인이거나 네트워크 지연 시 MyMemory 보조 폴백 시도
    try {
      const controller2 = new AbortController();
      const timer2 = setTimeout(() => controller2.abort(), 2500);
      const res2 = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(cleanWord)}&langpair=en|ko`,
        { signal: controller2.signal }
      );
      clearTimeout(timer2);
      if (res2.ok) {
        const d2 = await res2.json();
        if (d2?.responseData?.translatedText) {
          addCandidate('추천 뜻', d2.responseData.translatedText);
        }
        if (Array.isArray(d2?.matches)) {
          d2.matches.slice(0, 5).forEach((m) => {
            if (m?.translation) addCandidate('뜻', m.translation);
          });
        }
      }
    } catch (__) {
      // Apps Script 환경일 경우 구글 서버 프록시 사전 조회 보조 폴백
      if (window.google && window.google.script && window.google.script.run) {
        try {
          const rawJson = await new Promise((resolve, reject) => {
            window.google.script.run
              .withSuccessHandler(resolve)
              .withFailureHandler(reject)
              .lookupMeaningServer(cleanWord);
          });
          if (rawJson) {
            const gData = JSON.parse(rawJson);
            if (Array.isArray(gData[1])) {
              gData[1].forEach((posBlock) => {
                const koPos = POS_MAP[(posBlock[0] || '').toLowerCase()] || '뜻';
                (posBlock[1] || []).slice(0, 4).forEach((t) => addCandidate(koPos, t));
              });
            }
            if (gData?.[0]?.[0]?.[0]) {
              addCandidate('대표 뜻', gData[0][0][0]);
            }
          }
        } catch (___) {}
      }
    }
  }

  // 오프라인에서도 오타 추천 지원
  if (!didYouMean && results.length === 0 && cleanWord.length >= 3) {
    let bestWord = null;
    let bestDist = 3;
    for (const w of BUILTIN_WORDS) {
      const d = editDistance(cleanWord, w);
      if (d > 0 && d < bestDist) {
        bestDist = d;
        bestWord = w;
      }
    }
    if (bestWord) didYouMean = bestWord;
  }

  return {
    word: cleanWord,
    meanings: results.slice(0, 10),
    didYouMean
  };
}
