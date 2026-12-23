// 귀여운 마스코트 '코코(Coco)' SVG 렌더러 및 상황별 말풍선 대사 엔진

export function renderMascotSVG(mood = 'normal') {
  const isHappy = mood === 'happy' || mood === 'streak' || mood === 'champion';
  const isEncourage = mood === 'encourage';
  const isThinking = mood === 'thinking';
  const isSurprise = mood === 'surprise';
  const isChampion = mood === 'champion';

  // 눈 모양
  let eyesMarkup = '';
  if (mood === 'streak' || mood === 'champion') {
    // 반짝이는 별 눈
    eyesMarkup = `
      <path d="M58 76 L61 83 L68 84 L63 89 L64 96 L58 92 L52 96 L53 89 L48 84 L55 83 Z" fill="#FF6F00"/>
      <path d="M102 76 L105 83 L112 84 L107 89 L108 96 L102 92 L96 96 L97 89 L92 84 L99 83 Z" fill="#FF6F00"/>
    `;
  } else if (mood === 'happy') {
    // 웃는 반달 눈 ^ ^
    eyesMarkup = `
      <path d="M48 88 Q58 74 68 88" fill="none" stroke="#4E342E" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M92 88 Q102 74 112 88" fill="none" stroke="#4E342E" stroke-width="5.5" stroke-linecap="round"/>
    `;
  } else if (isEncourage) {
    // 초롱초롱 응원하는 눈 > < / 반짝 눈
    eyesMarkup = `
      <circle cx="58" cy="86" r="8.5" fill="#3E2723"/>
      <circle cx="55.5" cy="83" r="3.2" fill="#FFFFFF"/>
      <circle cx="60.5" cy="88.5" r="1.6" fill="#FFFFFF"/>
      <circle cx="102" cy="86" r="8.5" fill="#3E2723"/>
      <circle cx="99.5" cy="83" r="3.2" fill="#FFFFFF"/>
      <circle cx="104.5" cy="88.5" r="1.6" fill="#FFFFFF"/>
      <path d="M47 74 L66 78" stroke="#5D4037" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M113 74 L94 78" stroke="#5D4037" stroke-width="3.5" stroke-linecap="round"/>
    `;
  } else if (isThinking) {
    // 옆/위를 살짝 보는 호기심 눈
    eyesMarkup = `
      <circle cx="58" cy="86" r="8" fill="#3E2723"/>
      <circle cx="60.5" cy="83" r="3" fill="#FFFFFF"/>
      <circle cx="102" cy="86" r="8" fill="#3E2723"/>
      <circle cx="104.5" cy="83" r="3" fill="#FFFFFF"/>
    `;
  } else if (isSurprise) {
    // 깜짝 놀란 동그란 눈
    eyesMarkup = `
      <circle cx="58" cy="85" r="9.5" fill="#3E2723"/>
      <circle cx="55" cy="82" r="3.6" fill="#FFFFFF"/>
      <circle cx="102" cy="85" r="9.5" fill="#3E2723"/>
      <circle cx="99" cy="82" r="3.6" fill="#FFFFFF"/>
    `;
  } else {
    // 기본 귀여운 깜빡 눈
    eyesMarkup = `
      <g class="coco-blink">
        <circle cx="58" cy="86" r="8" fill="#3E2723"/>
        <circle cx="55.5" cy="83" r="3" fill="#FFFFFF"/>
        <circle cx="102" cy="86" r="8" fill="#3E2723"/>
        <circle cx="99.5" cy="83" r="3" fill="#FFFFFF"/>
      </g>
    `;
  }

  // 입 모양
  let mouthMarkup = '';
  if (isHappy) {
    mouthMarkup = `
      <path d="M68 103 Q80 120 92 103 Z" fill="#FF7043" stroke="#4E342E" stroke-width="4" stroke-linejoin="round"/>
      <ellipse cx="80" cy="111" rx="6" ry="3.5" fill="#FFAB91"/>
    `;
  } else if (isEncourage) {
    mouthMarkup = `
      <path d="M70 106 Q80 115 90 106" fill="none" stroke="#4E342E" stroke-width="4.5" stroke-linecap="round"/>
    `;
  } else if (isSurprise) {
    mouthMarkup = `
      <ellipse cx="80" cy="107" rx="6.5" ry="7.5" fill="#FF7043" stroke="#4E342E" stroke-width="4"/>
    `;
  } else {
    mouthMarkup = `
      <path d="M71 103 Q80 112 89 103" fill="none" stroke="#4E342E" stroke-width="4.5" stroke-linecap="round"/>
    `;
  }

  // 왕관 / 응원 수술 / 반짝이 소품
  const crownMarkup = isChampion
    ? `<path d="M56 38 L64 18 L80 30 L96 18 L104 38 Z" fill="#FFD54F" stroke="#F57F17" stroke-width="4" stroke-linejoin="round"/>`
    : '';

  const pomPomMarkup = isEncourage
    ? `
      <g class="coco-pompom-left">
        <circle cx="24" cy="114" r="13" fill="#4FC3F7" stroke="#0288D1" stroke-width="3"/>
        <circle cx="20" cy="110" r="4" fill="#B3E5FC"/>
      </g>
      <g class="coco-pompom-right">
        <circle cx="136" cy="114" r="13" fill="#FF80AB" stroke="#D81B60" stroke-width="3"/>
        <circle cx="132" cy="110" r="4" fill="#F8BBD0"/>
      </g>
    `
    : `
      <ellipse cx="36" cy="122" rx="12" ry="9" transform="rotate(-20 36 122)" fill="#FFF3E0" stroke="#5D4037" stroke-width="4.5"/>
      <ellipse cx="124" cy="122" rx="12" ry="9" transform="rotate(20 124 122)" fill="#FFF3E0" stroke="#5D4037" stroke-width="4.5"/>
    `;

  const sparkleBadge = isSurprise
    ? `<text x="130" y="36" font-size="24" font-weight="900" fill="#FF6F00">★</text>`
    : isThinking
    ? `<text x="128" y="36" font-size="22">💡</text>`
    : isHappy
    ? `<text x="20" y="36" font-size="20">✨</text><text x="126" y="36" font-size="20">🎉</text>`
    : '';

  return `
    <svg class="coco-svg mood-${mood}" viewBox="0 0 160 154" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g class="coco-body-group">
        <!-- 귀 -->
        <g class="coco-ear-left">
          <ellipse cx="46" cy="44" rx="17" ry="29" transform="rotate(-22 46 44)" fill="#FFE0B2" stroke="#5D4037" stroke-width="5"/>
          <ellipse cx="46" cy="45" rx="9" ry="17" transform="rotate(-22 46 45)" fill="#FF8A65"/>
        </g>
        <g class="coco-ear-right">
          <ellipse cx="114" cy="44" rx="17" ry="29" transform="rotate(22 114 44)" fill="#FFE0B2" stroke="#5D4037" stroke-width="5"/>
          <ellipse cx="114" cy="45" rx="9" ry="17" transform="rotate(22 114 45)" fill="#FF8A65"/>
        </g>

        <!-- 몸통 & 스카프 -->
        <ellipse cx="80" cy="132" rx="34" ry="20" fill="#FFE0B2" stroke="#5D4037" stroke-width="5"/>
        <path d="M52 118 Q80 132 108 118 L103 130 Q80 140 57 130 Z" fill="#FF7043" stroke="#5D4037" stroke-width="3.5"/>

        <!-- 얼굴 -->
        <ellipse cx="80" cy="88" rx="50" ry="42" fill="#FFF8E1" stroke="#5D4037" stroke-width="5"/>
        <!-- 이마 귀여운 무늬 -->
        <path d="M68 50 Q80 62 92 50" fill="none" stroke="#FFB74D" stroke-width="5" stroke-linecap="round"/>

        <!-- 볼터치 -->
        <ellipse cx="44" cy="97" rx="9.5" ry="6" fill="#FF8A80" opacity="0.72"/>
        <ellipse cx="116" cy="97" rx="9.5" ry="6" fill="#FF8A80" opacity="0.72"/>

        ${eyesMarkup}

        <!-- 코 -->
        <ellipse cx="80" cy="95" rx="5.5" ry="4" fill="#5D4037"/>
        ${mouthMarkup}
        ${pomPomMarkup}
        ${crownMarkup}
        ${sparkleBadge}
      </g>
    </svg>
  `;
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function getMascotDialogue(event, ctx = {}) {
  switch (event) {
    case 'home':
      return pickRandom([
        '안녕! 나는 영어 단짝 코코야! 🐾 오늘 어떤 단원을 정복해 볼까?',
        '단어를 골라 담고 팡팡 폭죽 퀴즈로 신나게 외워 보자! 🚀',
        '짧고 재밌는 숏퀴즈를 여러 번 풀면 저절로 머리에 쏙쏙 들어와! ✨'
      ]);
    case 'unit_view':
      return `${ctx.unitName || '이 단원'}에는 단어가 ${ctx.count ?? 0}개 있어! 🔊 버튼을 눌러 발음도 들어봐!`;
    case 'add_prompt':
      return '영단어를 적으면 내가 무슨 뜻들이 있는지 쫙~ 찾아줄게! 원하는 뜻을 콕 골라봐! 🔍';
    case 'add_found':
      return `'${ctx.word}' 뜻을 찾았어! 외우고 싶은 뜻을 콕콕 눌러서 골라봐! ✨`;
    case 'add_done':
      return `우와! '${ctx.word}' 단어를 추가했어! 벌써 실력이 쑥쑥 자라는걸? 🎉`;
    case 'quiz_start':
      if (ctx.round > 1) {
        return `${ctx.round}회차 재도전 출발~! 🔥 아까 틀렸던 단어랑 깜짝 복습 문제를 섞어놨어!`;
      }
      return `자, 숏퀴즈 출발~! 🚀 한국어 뜻을 보고 영어 스펠링을 자판으로 적어봐!`;
    case 'quiz_question':
      if (ctx.isRetry) {
        return pickRandom([
          '🔥 아까 아쉽게 놓쳤던 단어야! 이번엔 꼭 맞혀 보자!',
          '🔁 다시 만났네! 눈으로 찍어둔 스펠링, 기억나지? 할 수 있어!'
        ]);
      }
      if (ctx.isCrossUnit) {
        return pickRandom([
          `🌟 깜짝 손님! [${ctx.unitName}]에서 놀러 온 단어야! 기억하고 있니?`,
          `🎁 보너스 기습 문제! 다른 단원 단어도 척척 맞히면 진짜 실력자!`
        ]);
      }
      return pickRandom([
        '뜻을 잘 보고 영어 스펠링을 천천히 적어봐! ✏️',
        '할 수 있어! 생각나는 대로 자신 있게 적어 보자! 💪',
        '집중 집중~! 맞히면 멋진 폭죽이 팡팡 터진다! 🎆'
      ]);
    case 'quiz_typing':
      return pickRandom([
        '오오~ 글자가 채워지고 있어! 끝까지 파이팅! 👀',
        '좋아 좋아, 다 적었으면 확인 버튼을 눌러봐! ✨'
      ]);
    case 'quiz_correct':
      if (ctx.streak >= 3) {
        return pickRandom([
          `우와아!! ${ctx.streak}연속 정답!! 폭죽 대폭발!! '${ctx.word}' 발음도 최고지? 🎆🔥`,
          `대박!! ${ctx.streak}연속 스트라이크! 영어 천재가 나타났다!! 🌟🔊`
        ]);
      }
      return pickRandom([
        `딩동댕! 정답이야!! 🎉 '${ctx.word}' 소리도 귀로 쏙 들어봐! 🔊`,
        `팡팡~! 완벽하게 맞혔어! '${ctx.word}' 머릿속에 완전 저장! ✨`,
        `우와, 한 글자도 안 틀렸네?! 최고최고!! 🎆`
      ]);
    case 'quiz_wrong':
      return pickRandom([
        `펑! 반짝 집중~! 💥 정답은 '${ctx.word}' 이야! 발음 잘 듣고 다음 문제로 고고! 🔊`,
        `앗 아까워! '${ctx.word}' 눈으로 찰칵 찍어둬! 📸 이따 다시 시험에 나올 거야!`,
        `괜찮아, 틀리면서 외우는 거야! '${ctx.word}' 소리 한 번 듣고 씩씩하게 다음으로! 💪`
      ]);
    case 'quiz_finish_perfect':
      return `대박 사건!! 🏆 ${ctx.total}문제 전부 다 맞혔어!! 오늘 완전 챔피언이야! 🎆👑`;
    case 'quiz_finish_retry':
      return `수고했어! 👏 틀린 ${ctx.wrongCount}개 단어를 넣어서 바로 다시 시험 치면 완벽하게 외울 수 있어! 🔄`;
    default:
      return '오늘도 코코랑 신나게 영단어 팡팡 터뜨려 보자! ✨';
  }
}
