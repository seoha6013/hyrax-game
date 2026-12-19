# AWAWA! 바위너구리의 최애 구황작물

`index.html`을 더블클릭하면 브라우저에서 바로 실행돼요. 설치할 건 없어요.

## 파일 구조 — 뭘 고치면 뭐가 바뀌나

| 파일 | 내용 | 이럴 때 고치세요 |
|---|---|---|
| `js/data.js` ★ | 대사, 음식, 호감도 수치, 이미지 경로, 엔딩 대사 | **거의 모든 수정은 여기서** |
| `js/art.js` | 내장 피카소풍 SVG 그림 | 내장 그림 자체를 손보고 싶을 때 |
| `js/sound.js` | 내장 8비트 효과음·배경음악 | 내장 소리의 높이·멜로디를 바꾸고 싶을 때 |
| `js/game.js` | 게임 규칙 (진행 순서, 엔딩 판정) | 새 시스템을 추가하고 싶을 때 |
| `css/style.css` | 색, 크기, 위치, 애니메이션 | 화면 모양을 바꾸고 싶을 때 |
| `index.html` | 화면 뼈대 | 거의 안 건드려도 됨 |
| `images/` | 내 그림을 넣는 폴더 | — |
| `sounds/` | 내 소리 파일을 넣는 폴더 | — |

## 자주 하는 수정

- **내 그림으로 교체**: 그림을 `images/`에 넣고 `data.js`의 `IMAGES`에 경로를 적으세요.
  예: `happy: 'images/hyrax_happy.png'`. 비워두면 내장 그림이 나와요.
- **내 소리로 교체**: 소리 파일을 `sounds/`에 넣고 `data.js`의 `SOUND_FILES`에 경로를 적으세요.
  음량·배경음악 끄기는 `SOUND_SETTINGS`. 게임 화면 위쪽 🔊 버튼으로도 끌 수 있어요.
- **난이도**: `data.js`의 `SETTINGS`에서 `startAffection`, `happyEndingMin`, `biteLimit`, `repeatPenalty`
- **게임 길이**: `SETTINGS.totalDays`, `SETTINGS.actionsPerDay`
- **음식 추가**: `FOODS` 목록에 한 줄 복사해서 이름, 이모지, 수치만 바꾸면 끝
- **라이벌 등장일**: `RIVAL_SCHEDULE`
- **엔딩 조건**: `game.js`의 `decideEnding()` 함수

고친 뒤에는 브라우저에서 **F5(새로고침)** 하면 반영돼요.

## 게임 규칙 요약

- 하루 3번 행동 × 7일 → 엔딩
- 밥은 하루 1번. 과일과 피어싱 쿠키는 좋아하고, 야채는 싫어함
- 씻기기 → ✨윤기, 운동 → 💪근력, 공부 → 📚지식. 라이벌 이벤트에서 스탯 조건으로 쓰임
- 같은 행동을 연달아 하면 지루해함 (호감도 -3)
- 호감도가 0이 되면 물리고, 그 자리에서 먹힘 (배드엔딩). 횟수는 `biteLimit`
- 호감도가 100이 되면 날짜와 상관없이 바로 해피엔딩. 기준은 `instantHappyAt`

## 치트 (테스트용)

브라우저에서 F12 → Console 탭에 입력:
```
state.affection = 90; updateHUD();
```
