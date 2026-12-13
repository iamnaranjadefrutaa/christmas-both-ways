/* ════════════════════════════════════════════════════════════════
   Christmas, Both Ways — 설정 파일
   문구 · 음원 · 이미지 · 노크 · 애니메이션 속도를 이 파일 하나에서 바꿉니다.
   (코드 수정 없이 이 파일만 고치면 됩니다)
   ════════════════════════════════════════════════════════════════ */
window.CONFIG = {

  // 배포 버전 — 브라우저 콘솔과 <meta name="build">에서 확인할 수 있습니다
  build: '20261213-3',

  /* ───── 문구 ───── */
  copy: {
    pageTitle: 'Merry Christmas.',

    // Scene 01 — 인트로. 마지막 글자(s) 위에 산타 모자가 올라갑니다.
    intro: 'Merry Christmas.',

    // Scene 02 — 박스 아래 안내
    knockHint: '가볍게 두드려 보세요.',

    // Scene 05 — 플레이어 상단 카피
    playerTitle: '두 개의 메리 크리스마스',
    playerSubtitle: '시드니와 뉴욕에서 온 캐롤송',

    // 클릭휠 안내 (플레이어 하단). guideSub는 작은 보조 안내, 비우면 표시하지 않음
    wheelGuide: '휠을 돌려 크리스마스를 선택하세요.',
    wheelGuideSub: '가운데 버튼을 눌러 재생하세요.',

    // 음악이 재생되면 휠 안내 대신 나타나는 편지 안내
    letterCue: '아래에 편지가 있어요.',

    // Scene 06 — 편지. 한 줄씩 배열합니다.
    //   { text, strong: true }  제목처럼 강조 (첫 문장 · 마지막 인사)
    //   { text, sign: true }    작은 서명
    //   ''                      문단 사이 여백
    //   긴 줄은 화면 폭에 맞춰 단어 단위로 자연스럽게 줄바꿈됩니다.
    letter: [
      { text: '올해도 감사했습니다!', strong: true },
      '',
      '올해를 마무리하며,',
      '마지막 선물로 두 계절의 크리스마스를 담아봤습니다.',
      '',
      'Merry Christmas.',
      '',
      { text: '내년에 봐요!', strong: true },
      '',
      { text: 'With love, Do yeon.', sign: true }
    ],

    // 푸터
    footer: [
      'Designed by Doyeon in Seoul.',
      'Christmas 2026.'
    ],
    disclaimer: '개인이 만든 크리스마스 선물입니다. Apple Inc.와 관련이 없습니다.',

    // 박스 측면 인쇄 문구 (긴 면 / 짧은 면 배지)
    boxSide: 'for you',
    boxBadge: '4 songs'
  },

  /* ───── 음원 · 앨범 ─────
     MP3는 같은 파일명으로 덮어쓰면 코드 수정 없이 재생됩니다.
     재생 시간은 MP3 파일에서 직접 읽어옵니다.
     cover: 화면 표시용 가벼운 JPG (원본 PNG는 assets/covers/ 에 그대로 있습니다) */
  artist: 'Christmas, Both Ways',
  albums: [
    { title: 'Winter Christmas in New York', short: 'New York', tracks: [
      { t: 'Snow on Fifth Avenue',          src: 'audio/ny-1.mp3', cover: 'assets/covers/web/snow-on-fifth-avenue.jpg' },
      { t: 'The Snow Came Down on Madison', src: 'audio/ny-2.mp3', cover: 'assets/covers/web/the-snow-came-down-on-madison.jpg' } ] },
    { title: 'Summer Christmas in Sydney', short: 'Sydney', tracks: [
      { t: 'Santa Girls in the Summer Sun', src: 'audio/au-1.mp3', cover: 'assets/covers/web/santa-girls-in-the-summer-sun.jpg' },
      { t: 'Run This Christmas Show',       src: 'audio/au-2.mp3', cover: 'assets/covers/web/run-this-christmas-show.jpg' } ] }
  ],

  /* ───── 패키지 이미지 ───── */
  assets: {
    lidTop: 'assets/package/lid-top.jpg?v=20261213-3',          // 뚜껑 윗면 인쇄 (Snow on Fifth Avenue가 들어간 iPod 이미지)
    hardware: 'assets/hardware/ipod-classic-silver.png'
  },

  /* ───── 노크 ───── */
  knock: {
    count: 3,            // 몇 번 두드리면 열리는지 (2 이상)
    volume: 0.9,         // 노크 소리 크기 0 ~ 1
    minInterval: 320,    // 연속 터치 무시 간격 (ms) — 중복 입력 방지
    vibrate: 12          // 안드로이드 진동 길이 (ms). 0이면 끔 (iOS는 지원 안 함)
  },

  /* ───── 애니메이션 시간 (ms) ─────
     speed 를 바꾸면 언박싱 전체가 같은 비율로 빨라지거나 느려집니다 (1 = 기본, 0.8 = 20% 빠르게). */
  timing: {
    speed: 1,
    introIn: 500,        // 0.0 ~ 0.5초: 문구 등장
    hatIn: 450,          // 0.4 ~ 0.85초: 산타 모자가 이어서 내려앉음
    hatDelay: 380,
    introHold: 2000,     // 0.5 ~ 2.5초: 유지
    introOut: 500,       // 2.5 ~ 3.0초: 페이드아웃
    boxIn: 1100,         // 박스 등장
    shake: 420,          // 첫 노크 흔들림
    lidPeek: 520,        // 두 번째 노크: 뚜껑 살짝 들림
    turn: 1300,          // 언박싱 1: 박스가 정면 쪽으로 회전
    lidLift: 1700,       // 2: 뚜껑이 위로 분리되고 박스가 사라짐
    packFade: 350,       // 3: 박스가 완전히 사라지는 마무리 (이후에만 iPod 등장)
    podIn: 900,          // 4: 실제 iPod이 제자리에 나타남
    uiIn: 800,           // 7: 카피와 안내 문구 등장
    letterCueDelay: 6000 // 음악 재생 후 편지 안내가 나타나기까지
  }
};
