# Christmas, Both Ways — Christmas Gift Edition

인트로 → 패키지 → 노크 → 3D 언박싱 → 기존 iPod 플레이어 → 편지 → 푸터가 한 페이지에서 이어집니다.
빌드 도구·프레임워크·라이브러리 없이 정적 파일만으로 동작하며, GitHub Pages에 폴더째 올리면 됩니다.

## 폴더 구조

```
index.html                 페이지 골격 (기존 플레이어 마크업 그대로 포함)
config.js                  ★ 문구 · 음원 · 이미지 · 노크 · 애니메이션 시간 (여기만 고치면 됨)
player/player.css          기존 플레이어 CSS — 원본에서 그대로 옮김 (PNG 경로만 ../ 로 보정)
player/player.js           기존 플레이어 JS — 원본에서 그대로 옮김 ([Christmas edition] 표시 3곳만 수정)
js/intro.js                Scene 01 인트로 + 산타 모자
js/package.js              Scene 02–04 박스 · 노크 사운드 · 3D 언박싱
js/letter.js               Scene 06 편지 + 푸터
js/app.js                  장면 순서 연결
js/util.js                 애니메이션 공용 함수
css/base.css · intro.css · package.css · page.css
assets/package/lid-top.jpg 뚜껑 인쇄 텍스처 (LCD 오른쪽에 Snow on Fifth Avenue)
assets/covers/*.png        기존 앨범 커버 원본 (그대로)
assets/covers/web/*.jpg    화면 표시용 800px 경량본 (PNG 10MB → JPG 0.5MB)
assets/hardware/           기존 iPod PNG (그대로)
assets/fonts/              Source Sans 3 (Myriad 계열 대체, OFL) · Pretendard (OFL) — 자체 호스팅
audio/                     기존 MP3 (파일명 그대로)
backup/index.original.html 수정 전 원본 index.html (그대로 보관)
tools/make_lid.py          뚜껑 텍스처 재생성 스크립트 (커버를 바꿨을 때)
docs/                      미리보기 이미지 (배포에 필요 없음)
```

## 기존 플레이어에서 바뀐 점
- `player/player.js`: 앨범 목록을 `config.js`에서 읽음 · 플레이어가 화면에 나온 뒤에만 키보드 동작 · 편지 안내를 위해 audio 요소를 `window.PLAYER`로 노출(읽기 전용)
- `player/player.css`: 파일 위치가 바뀌어 PNG 경로를 `../assets/...`로 보정
- 페이지 배경 #f2f1ee → #FFFFFF, 상단 카피를 한국어로, 플레이어 크기 계산식에 Safe Area·두 줄 안내 공간 반영 (`css/page.css`)
- 하드웨어, LCD, 클릭휠 제스처, 재생 로직, A/B 전환(`#b`)은 그대로

## 임시 음원 교체
`audio/` 폴더에 **같은 파일명**으로 덮어쓰면 끝입니다. 재생 시간은 MP3에서 직접 읽습니다.

| 파일 | 곡 |
|---|---|
| `audio/ny-1.mp3` | Snow on Fifth Avenue |
| `audio/ny-2.mp3` | The Snow Came Down on Madison |
| `audio/au-1.mp3` | Santa Girls in the Summer Sun |
| `audio/au-2.mp3` | Run This Christmas Show |

GitHub Pages는 캐시가 남을 수 있으니, 교체 후 바로 확인할 때는 주소 뒤에 `?v=2`를 붙여 열어 보세요.

## 문구 변경
`config.js` → `copy` 항목만 고치면 됩니다.
- `intro` 인트로 문구 (마지막 소문자 s 위에 모자가 자동으로 올라감)
- `knockHint` 박스 아래 안내
- `playerTitle` / `playerSubtitle` 플레이어 카피
- `wheelGuide` / `wheelGuideSub` 휠 안내 · `letterCue` 음악 재생 후 나오는 편지 안내
- `letter` 편지 — 한 줄씩 배열, `{ text: '...', strong: true }`는 제목 크기, `''`는 문단 여백
- `footer` / `disclaimer` 푸터
- `boxSide` / `boxBadge` 박스 측면 인쇄 문구

노크 횟수·소리 크기·진동은 `knock`, 애니메이션 속도는 `timing` (`speed: 0.8`이면 전체 20% 빠르게).

## 개발용 단축 주소
- `index.html#player` 인트로·언박싱 건너뛰고 바로 플레이어
- `index.html#b` PNG 하드웨어(Version B)로 전체 흐름

## 앨범 커버를 바꿨다면
화면용 JPG는 `assets/covers/web/`에 800px로 넣고(파일명 동일), 뚜껑 텍스처는 Python으로 다시 만듭니다:
`pip install pillow numpy opencv-python cairocffi` 후 `python tools/make_lid.py`

## 모바일 테스트 체크리스트
- [ ] iPhone Safari · 카카오톡 · 인스타그램 인앱 · Android Chrome 각각 처음부터 끝까지 한 번씩
- [ ] 인트로의 산타 모자가 s 위에 자연스럽게 얹혀 있는지 (Apple 기기와 Android는 글꼴이 달라 위치를 둘 다 확인)
- [ ] 노크 소리 — **iPhone 무음 스위치를 켠 상태**에서도 들리는지 (iOS 17 이상은 대응, 그 이하는 무음일 수 있음)
- [ ] 세 번째 노크 후 연타해도 언박싱이 한 번만 진행되는지
- [ ] 언박싱 마지막에 iPod이 튀지 않고 플레이어 자리로 그대로 이어지는지
- [ ] 휠을 돌릴 때 페이지가 스크롤되지 않는지, 휠 밖에서는 아래로 스크롤되는지
- [ ] 가운데 버튼으로 재생, 시간·진행바가 실제 길이를 따르는지, 곡 전환 시 이전 곡이 멈추는지
- [ ] 편지를 읽으며 스크롤해도 음악이 계속 나오는지
- [ ] 노치·홈 인디케이터에 글자가 가리지 않는지, 가로 스크롤이 생기지 않는지
- [ ] 설정 > 손쉬운 사용 > 동작 줄이기를 켜면 회전 없이 페이드로 넘어가는지
- [ ] 카카오톡에서 링크 미리보기 제목/설명이 원하는 대로 나오는지 (`index.html`의 og 태그)

## 배포
기존 GitHub Pages 저장소에 이 폴더 내용 전체를 올리면 됩니다. 별도 설정·빌드 없음.
