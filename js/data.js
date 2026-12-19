/* =====================================================================
   data.js — 게임의 "내용"을 전부 모아둔 파일 ★여기만 고쳐도 게임이 바뀝니다★

   - 대사, 음식, 호감도 수치, 이미지 경로, 엔딩 조건이 모두 여기 있어요.
   - 코드를 몰라도 '따옴표' 안의 글자와 숫자만 바꾸면 OK!
   - 고친 뒤에는 브라우저에서 새로고침(F5) 하면 바로 반영됩니다.

   ── 대사 한 줄 쓰는 법 ───────────────────────────────────────────
     ['누가', '할 말', '표정(생략 가능)']

     누가:  'heroine'   = 바위너구리
            'player'    = 감자(나)
            'goguma'    = 고구마,  'corn' = 옥수수
            'narration' = 해설 (이름 없이 나옴)
     표정:  'normal' 기본 / 'happy' 기쁨 / 'angry' 화남  (heroine 대사에만 적용)

     대사 안에 {heroine}, {player}, {day}, {totalDays} 처럼 쓰면
     자동으로 이름/숫자로 바뀝니다.
     바위너구리 대사에 'AWAWA'가 들어 있으면 울음소리 자막이 자동으로 뜹니다.

   ── 특수 명령 (대사 목록 안에 끼워 넣을 수 있음) ──────────────────
     ['show', 'goguma']   라이벌을 화면에 등장시킴 ('goguma' 또는 'corn')
     ['hide']             라이벌 퇴장
     ['effect', 'eaten']  화면 효과: 'flash'(번쩍), 'bite'(빨갛게), 'eaten'(암전), 'hearts'(하트)
   ===================================================================== */


/* ---------------------------------------------------------------
   1. 기본 설정 — 게임 길이, 난이도
   --------------------------------------------------------------- */
const SETTINGS = {
  heroineName: '바위너구리',   // 히로인 이름 (이름표에 표시)
  playerName: '감자',          // 주인공 이름

  totalDays: 7,                // 며칠 뒤에 엔딩이 나오는지
  actionsPerDay: 3,            // 하루에 할 수 있는 행동 횟수
  feedPerDay: 1,               // 하루에 밥 줄 수 있는 횟수 (밥은 호감도가 크게 변해서 제한)

  startAffection: 10,          // 첫 만남 호감도 (야채 취급이라 바닥에서 시작!)
  maxAffection: 100,           // 호감도 최대치

  happyEndingMin: 80,          // 해피엔딩에 필요한 최소 호감도
  repeatPenalty: -3,           // 씻기기/운동/공부를 바로 전과 똑같이 또 하면 지루해함 (호감도 변화, 0이면 끔)
  endingRival: 'goguma',       // 엔딩에서 호감도를 겨루는 라이벌 (배드엔딩 1)

  instantHappyAt: 100,         // 호감도가 이 숫자에 닿으면 그 자리에서 바로 해피엔딩 (끄려면 999)
  biteLimit: 1,                // 호감도가 0이 되면 물림. 이 횟수만큼 물리면 즉시 "먹힘" 엔딩 (1 = 한 번만 물려도 끝)
  randomRivalChance: 0.3,      // 라이벌 정해진 날이 아닐 때 갑자기 등장할 확률 (0~1, 0.3 = 30%)

  typingSpeed: 25,             // 글자가 한 글자씩 나오는 속도 (ms). 0이면 한 번에 다 나옴
};


/* ---------------------------------------------------------------
   2. 이미지 경로 — 내 그림으로 교체하는 곳 ★
   비워두면('') 내장된 피카소풍 SVG 그림이 나옵니다.
   그림 파일을 images 폴더에 넣고 경로를 적으면 그 그림으로 바뀌어요.
   예) normal: 'images/hyrax_normal.png'
   권장 크기: 바위너구리 400x450 비율, 라이벌 200x270 비율, 감자 1:1, 배경 16:9
   (투명 배경 PNG를 쓰면 예뻐요)
   --------------------------------------------------------------- */
const IMAGES = {
  heroine: {
    normal: '',   // 기본 표정
    happy: '',    // 기쁜 표정
    angry: '',    // 화난 표정 (이빨!)
  },
  potato: '',     // 감자 (대사창 초상화)
  goguma: '',     // 고구마
  corn: '',       // 옥수수
  background: '', // 배경
};


/* ---------------------------------------------------------------
   2-1. 소리 — 음량 조절, 내 소리 파일로 교체하는 곳 ★
   비워두면('') 브라우저가 직접 만든 8비트 소리가 나와요 (js/sound.js).
   소리 파일(mp3, wav, ogg)을 sounds 폴더에 넣고 경로를 적으면 그 소리로 바뀌어요.
   예) bgm: 'sounds/my_bgm.mp3'
   화면 위쪽 🔊 버튼으로 게임 중에도 소리를 끌 수 있어요.
   --------------------------------------------------------------- */
const SOUND_SETTINGS = {
  master: 0.8,     // 전체 음량 (0 ~ 1)
  sfx: 1,          // 효과음 음량 (0 ~ 1)
  bgm: 0.5,        // 배경음악 음량 (0 ~ 1)
  bgmOn: true,     // 배경음악 쓰기 (false면 효과음만)
  typing: true,    // 대사 나올 때 삑삑 타이핑 소리
};

const SOUND_FILES = {
  bgm: '',         // 배경음악 (반복 재생)
  click: '',       // 대사 넘길 때
  select: '',      // 선택지·행동 버튼 누를 때
  up: '',          // 호감도 오를 때
  down: '',        // 호감도 내려갈 때
  stat: '',        // 스탯 오를 때
  cry_happy: '',   // 울음소리 (기쁨) — AWAWA ♥
  cry_normal: '',  // 울음소리 (기본) — awa?
  cry_angry: '',   // 울음소리 (화남) — AWAWA!!!
  bite: '',        // 물렸을 때
  eaten: '',       // 먹혔을 때
  hearts: '',      // 하트 효과
  banner: '',      // DAY 시작
  rival: '',       // 라이벌 등장
  success: '',     // 라이벌 선택지 성공
  fail: '',        // 라이벌 선택지 실패
  end_happy: '',   // 해피엔딩
  end_goguma: '',  // 배드엔딩 1 (고구마)
  end_eaten: '',   // 배드엔딩 2 (먹힘)
};


/* ---------------------------------------------------------------
   3. 울음소리 자막 — 반응할 때 화면에 랜덤으로 하나가 뜸
   --------------------------------------------------------------- */
const CRIES = {
  happy: ['AWAWA! ♥', 'AWAWAWA~!', 'awa awa ♪', 'AWA♥AWA♥', 'AWAWA~♪♪', 'awawawa ♥', 'AWA! AWA! AWA!'],
  angry: ['AWAWA!!!', 'AWA!! AWAWA!!', 'GRRR... AWAWA!', 'AWAAAAA!!', 'AWA?!?!', '캬악! AWAWA!!', 'AWAWAWAWA!!!'],
  normal: ['awa?', 'awa...', 'AWA.', 'awa~', '...awa'],
};


/* ---------------------------------------------------------------
   4. 스탯 — 씻기기/운동/공부로 오르는 감자의 능력치
   라이벌 이벤트에서 "스탯 2 이상이면 성공" 같은 조건에 쓰여요.
   --------------------------------------------------------------- */
const STAT_NAMES = {
  shine: '✨ 윤기',
  power: '💪 근력',
  smart: '📚 지식',
};


/* ---------------------------------------------------------------
   5. 음식 목록 — "밥 주기" 할 때 이 중에서 랜덤으로 3개가 선택지로 나옴
     name:      음식 이름
     icon:      이모지
     kind:      'fruit'(과일) / 'special'(특별) / 'veggie'(야채) — 야채는 선택지에 최소 1개 섞임
     affection: 호감도 변화량 (+면 상승, -면 하락)
     reactions: 먹고 나서 나오는 반응 "여러 개". 줄 때마다 이 중 하나가 랜덤으로 나옴
                [ 반응1, 반응2, ... ] 이고, 반응 하나는 대사 여러 줄의 목록이에요.
                반응을 늘리고 싶으면 [ ... ], 한 덩어리를 복사해서 붙이면 끝!
   --------------------------------------------------------------- */
const FOODS = [
  // ── 좋아하는 것 ──
  { name: '사과 조각', icon: '🍎', kind: 'fruit', affection: 8, reactions: [
    [['heroine', '사각사각... 과일이니까 봐준다.', 'happy']],
    [['heroine', '오, 사과. 야채보다 백 배 나아.', 'happy']],
    [['heroine', '사각! 사각사각! ...더 없어?', 'happy'],
     ['player', '(먹는 속도가 엄청나다.)']],
    [['heroine', '껍질 빨간 거 봐. 립 피어싱 색이랑 똑같아. AWAWA!', 'happy']],
  ] },
  { name: '딸기', icon: '🍓', kind: 'fruit', affection: 10, reactions: [
    [['heroine', 'AWAWA! 빨갛고 동그래! 귀걸이 같아!', 'happy']],
    [['heroine', '씨가 콕콕 박혀있어... 피어싱 잔뜩 한 과일이네. 동지야.', 'happy']],
    [['heroine', '...한 입에 다 넣었어. 후회는 없어.', 'happy'],
     ['narration', '{heroine}의 볼이 딸기 모양으로 부풀었다.']],
    [['heroine', '딸기는 야채가 아니지? 그치? 그럼 좋아. AWAWA ♥', 'happy']],
  ] },
  { name: '망고', icon: '🥭', kind: 'fruit', affection: 12, reactions: [
    [['heroine', '달콤해... 너 쫌 아는 감자네?', 'happy']],
    [['heroine', '끈적끈적해! 손에 다 묻었어! ...근데 맛있어. AWAWA!', 'happy']],
    [['heroine', '이거 비싼 거 아니야? 나 주려고 산 거야?', 'happy'],
     ['player', '(사실 텃밭 아저씨가 줬다.)']],
    [['heroine', '노란색... 햇볕 맛이 나. 해바라기하면서 먹고 싶다.', 'happy']],
  ] },
  { name: '블루베리', icon: '🫐', kind: 'fruit', affection: 7, reactions: [
    [['heroine', '작고 동글동글. 피어싱 볼 같아. 합격.', 'happy']],
    [['heroine', '하나... 둘... 셋... 세다가 다 먹었어.', 'normal']],
    [['heroine', '혀가 보라색 됐어! 봐! AWAWA!', 'happy'],
     ['player', '(혀 피어싱까지 보라색이다...)']],
  ] },
  { name: '피어싱 모양 쿠키', icon: '🍪', kind: 'special', affection: 15, reactions: [
    [['heroine', 'AWAWAWA!!! 이거 링 피어싱 모양이잖아!!', 'happy'],
     ['heroine', '...너 진짜 센스 있다.', 'happy']],
    [['heroine', '잠깐. 먹기 아까워. 귀에 한 번 대보고 먹을래.', 'happy'],
     ['narration', '{heroine}는 쿠키를 귀에 대고 한참 거울을 봤다.'],
     ['heroine', '...어울려. AWAWA ♥', 'happy']],
    [['heroine', '바벨 모양! 이것도 바벨 모양이야! 감자 너 피어싱 공부했어?!', 'happy'],
     ['player', '(밤새 피어싱 카탈로그를 외웠다.)']],
    [['heroine', '이건... 반칙이야. 이러면 안 좋아할 수가 없잖아.', 'happy']],
  ] },
  { name: '링 도넛', icon: '🍩', kind: 'special', affection: 9, reactions: [
    [['heroine', '가운데 구멍! 귀에 끼울 수 있겠다! AWAWA!', 'happy']],
    [['heroine', '설탕 가루가 털에 다 묻었어... 괜찮아, 맛있으니까.', 'happy']],
    [['heroine', '구멍 사이로 너 보인다. ...감자 얼굴 동그랗네.', 'normal'],
     ['player', '(이건 칭찬인가...?)']],
  ] },
  { name: '감자튀김', icon: '🍟', kind: 'special', affection: 5, reactions: [
    [['heroine', 'AWAWA! 바삭바삭!', 'happy'],
     ['player', '(...저건 내 사촌인데.)']],
    [['heroine', '감자인데 맛있어. 이상하다. 너도 튀기면 맛있어?', 'happy'],
     ['player', '(위험한 질문이다!)']],
    [['heroine', '케첩 없어? ...없어도 돼. 바삭!', 'happy'],
     ['narration', '감자는 먼 친척의 명복을 빌었다.']],
  ] },

  // ── 싫어하는 것 (야채) ──
  { name: '당근', icon: '🥕', kind: 'veggie', affection: -10, reactions: [
    [['heroine', '야채잖아!!! AWAWA!!!', 'angry']],
    [['heroine', '주황색이라고 과일인 척하지 마! 다 알아!', 'angry']],
    [['heroine', '나 토끼 아니거든?! 이빨 보여줘?!', 'angry'],
     ['narration', '{heroine}가 앞니를 드러냈다. 생각보다 날카롭다.']],
  ] },
  { name: '브로콜리', icon: '🥦', kind: 'veggie', affection: -15, reactions: [
    [['heroine', '이건 작은 나무야! 나무 먹는 거 아니야! AWAWA!!', 'angry']],
    [['heroine', '...이거 머리에 쓰는 거 아니야? 아 먹는 거라고? 싫어!!', 'angry']],
    [['heroine', '초록색 뭉게뭉게! 최악! 너 오늘 블랙리스트야!', 'angry'],
     ['player', '(브로콜리는 역시 금지어였다...)']],
  ] },
  { name: '양배추', icon: '🥬', kind: 'veggie', affection: -8, reactions: [
    [['heroine', '...바스락. 맛없어. 퉤.', 'angry']],
    [['heroine', '종이 씹는 맛이야. 너 날 종이로 보는 거야?', 'angry']],
    [['heroine', '이건 잎이잖아. 잎은 눕는 데 쓰는 거야. 먹는 거 아니야.', 'angry'],
     ['narration', '{heroine}는 양배추 위에 드러누웠다.']],
  ] },
  { name: '피망', icon: '🫑', kind: 'veggie', affection: -12, reactions: [
    [['heroine', '쓴맛! 배신의 맛! 너 감자 맞아?!', 'angry']],
    [['heroine', '속이 텅 비었어. 너랑 똑같네. AWAWA!!', 'angry'],
     ['player', '(마음에 금이 갔다.)']],
    [['heroine', '퉤퉤퉤! 입 안에 초록색 맛이 남았어!', 'angry']],
  ] },
  { name: '양파', icon: '🧅', kind: 'veggie', affection: -10, reactions: [
    [['heroine', '눈물 나잖아! 피어싱 녹슬어! AWAWA!', 'angry']],
    [['heroine', '껍질이 계속 나와... 끝이 없어... 이거 함정이지?!', 'angry']],
    [['heroine', '흑... 흑... 너 때문에 우는 거 아니야. 양파 때문이야.', 'angry'],
     ['player', '(그게 더 아프다.)']],
  ] },
];


/* ---------------------------------------------------------------
   6. 행동 4개 — 화면 오른쪽 버튼
     label / icon:  버튼에 표시되는 글자와 이모지
     startLines:    행동을 시작할 때 나오는 대사
     stat/statGain: 행동하면 오르는 스탯과 양
     outcomes:      결과 후보들. chance(확률) 비율대로 하나가 랜덤으로 뽑힘
                    (chance 합이 1이 아니어도 비율로 계산됨)
   --------------------------------------------------------------- */
const ACTIONS = {
  feed: {
    label: '밥 주기', icon: '🍎',
    choiceCount: 3,            // 음식 선택지 개수
    minVeggies: 1,             // 선택지에 섞이는 야채 최소 개수 (함정!)
    startLines: [['player', '(뭘 먹여볼까...)']],
    giveLine: '자, {food} 먹어봐!',   // {food} = 고른 음식 이름
    fullLabel: '오늘은 배불러',       // 밥 횟수를 다 썼을 때 버튼에 표시
  },

  wash: {
    label: '씻기기', icon: '🛁',
    stat: 'shine', statGain: 1,
    startLines: [['narration', '따뜻한 물을 받아 {heroine}를 씻겨주기로 했다.']],
    outcomes: [
      { chance: 0.6, affection: 4, lines: [
        ['heroine', '뽀득뽀득... 털이 보송해졌어. 나쁘지 않아.', 'happy'],
        ['narration', '감자도 덩달아 흙이 씻겨 반질반질해졌다.'],
      ] },
      { chance: 0.25, affection: -4, lines: [
        ['heroine', '물 튀었어! 피어싱에 물 들어가! AWAWA!!', 'angry'],
        ['narration', '그래도 감자는 반질반질해졌다.'],
      ] },
      { chance: 0.15, affection: 7, lines: [
        ['heroine', '...피어싱까지 하나하나 닦아준 거야?', 'happy'],
        ['heroine', '반짝반짝해. AWAWA ♥', 'happy'],
      ] },
      { chance: 0.2, affection: 3, lines: [
        ['heroine', '거품! 거품으로 귀걸이 만들었어! 봐봐!', 'happy'],
        ['narration', '{heroine}의 귀에 비눗방울이 대롱대롱 매달렸다.'],
      ] },
      { chance: 0.2, affection: -3, lines: [
        ['heroine', '물 너무 뜨거워!! 바위너구리 삶을 셈이야?!', 'angry'],
        ['player', '(감자 삶는 온도로 맞춰버렸다...)'],
      ] },
      { chance: 0.15, affection: 5, lines: [
        ['heroine', '...너도 씻겨줄게. 흙 잔뜩 묻었잖아.', 'normal'],
        ['narration', '{heroine}가 감자를 박박 문질렀다. 조금 아프지만 행복했다.'],
      ] },
      { chance: 0.15, affection: 4, lines: [
        ['heroine', '고무 오리 있어? ...없어? 그럼 네가 떠 있어.', 'normal'],
        ['narration', '감자는 욕조에 둥둥 떴다. {heroine}가 손가락으로 톡톡 밀었다.'],
        ['heroine', '둥실둥실. AWAWA ♪', 'happy'],
      ] },
      { chance: 0.15, affection: -5, lines: [
        ['heroine', '샴푸 눈에 들어갔어!! 앞이 안 보여!! AWAWA!!!', 'angry'],
        ['narration', '{heroine}가 허우적대다 감자를 물에 빠뜨렸다. 꼬르륵.'],
      ] },
      { chance: 0.12, affection: 6, lines: [
        ['heroine', '털 말려줘. 드라이기 약풍으로. ...응, 거기. 좋아.', 'happy'],
        ['narration', '보송보송해진 {heroine}가 꾸벅꾸벅 졸았다.'],
      ] },
      { chance: 0.12, affection: 2, lines: [
        ['heroine', '목욕 소금에 반짝이 들어있어! 나 지금 피어싱 백 개 한 거 같아!', 'happy'],
        ['player', '(그건 그냥 굵은 소금인데...)'],
      ] },
      { chance: 0.12, affection: -2, lines: [
        ['heroine', '너 흙물 나와! 욕조가 된장국 됐잖아!', 'angry'],
        ['player', '(감자는 원래 흙에서 왔다...)'],
      ] },
      { chance: 0.1, affection: 8, lines: [
        ['heroine', '...감자 너, 씻으니까 꽤 잘생겼다?', 'normal'],
        ['heroine', '아, 아무것도 아니야! AWAWA!', 'happy'],
        ['narration', '{heroine}의 귀가 빨개졌다. 피어싱까지 빨개 보였다.'],
      ] },
    ],
  },

  exercise: {
    label: '운동', icon: '🏃',
    stat: 'power', statGain: 1,
    startLines: [['narration', '{heroine}와 함께 바위 오르기 운동을 했다.']],
    outcomes: [
      { chance: 0.6, affection: 3, lines: [
        ['heroine', '헥헥... 감자 주제에 잘 구르네.', 'normal'],
      ] },
      { chance: 0.25, affection: -2, lines: [
        ['heroine', '너무 느려! 굴러가지 말고 걸어!', 'angry'],
        ['heroine', '...아, 다리가 없구나.', 'normal'],
      ] },
      { chance: 0.15, affection: 6, lines: [
        ['heroine', '바위 꼭대기 도착! 같이 해바라기하자.', 'happy'],
        ['narration', '둘은 나란히 누워 햇볕을 쬐었다. 따끈따끈.'],
      ] },
      { chance: 0.2, affection: 4, lines: [
        ['heroine', '스쿼트 시합! 하나, 둘... 너 그냥 앉아만 있잖아!', 'normal'],
        ['player', '감자는 원래 앉아 있는 모양이야!'],
        ['heroine', '...인정. AWAWA!', 'happy'],
      ] },
      { chance: 0.2, affection: -3, lines: [
        ['narration', '감자가 언덕 아래로 굴러가 버렸다. 데굴데굴데굴...'],
        ['heroine', '어디 가! 운동하다 말고! AWAWA!!', 'angry'],
      ] },
      { chance: 0.15, affection: 5, lines: [
        ['heroine', '바위 사이 점프 보여줄게. 잘 봐!', 'happy'],
        ['narration', '{heroine}는 바위에서 바위로 폴짝 뛰었다. 피어싱이 반짝였다.'],
        ['player', '(멋있다...!)'],
      ] },
    ],
  },

  study: {
    label: '공부', icon: '📚',
    stat: 'smart', statGain: 1,
    startLines: [['narration', '같이 『구황작물 대백과』를 읽었다.']],
    outcomes: [
      { chance: 0.5, affection: 2, lines: [
        ['heroine', '감자는... 덩이줄기? 뿌리가 아니라 줄기라고?', 'normal'],
        ['player', '그러니까! 나는 야채가 아니라 구황작물이야!'],
      ] },
      { chance: 0.3, affection: 1, lines: [
        ['heroine', '...zzz', 'normal'],
        ['narration', '{heroine}는 책 위에서 잠들었다. 감자는 혼자 열심히 읽었다.'],
      ] },
      { chance: 0.2, affection: -3, lines: [
        ['heroine', '글씨 너무 많아! 그림 없어! AWAWA!', 'angry'],
      ] },
      { chance: 0.2, affection: 4, lines: [
        ['heroine', '바위너구리는... 코끼리랑 친척이래! 나 코끼리야!', 'happy'],
        ['player', '(그럼 엄청 많이 먹겠구나... 조심해야지.)'],
      ] },
      { chance: 0.2, affection: 3, lines: [
        ['heroine', '『피어싱의 역사』 장은 없어? ...없구나.', 'normal'],
        ['player', '다음엔 그 책 빌려올게!'],
        ['heroine', '약속했다. AWAWA.', 'happy'],
      ] },
      { chance: 0.15, affection: -2, lines: [
        ['heroine', '여기 감자 요리 레시피 있다. 감자전... 감자조림...', 'normal'],
        ['player', '(책을 황급히 덮었다.)'],
      ] },
      { chance: 0.15, affection: 4, lines: [
        ['heroine', '감자는 흉년에 사람들을 살렸대. ...너 은근 영웅이었네?', 'happy'],
        ['player', '(가슴이 웅장해진다.)'],
      ] },
      { chance: 0.15, affection: 3, lines: [
        ['heroine', '퀴즈! 바위너구리 발바닥은 왜 끈끈할까?', 'normal'],
        ['player', '음... 바위에 잘 붙으려고?'],
        ['heroine', '정답! 똑똑한 감자네. AWAWA!', 'happy'],
      ] },
      { chance: 0.12, affection: -3, lines: [
        ['heroine', '고구마 페이지가 감자보다 두 장 더 많아.', 'angry'],
        ['heroine', '...고구마가 더 대단한 거 아니야?', 'angry'],
        ['player', '(이 책 누가 쓴 거야!)'],
      ] },
      { chance: 0.12, affection: 5, lines: [
        ['heroine', '책 귀퉁이에 낙서해도 돼? ...피어싱 한 감자 그려줄게.', 'happy'],
        ['narration', '삐뚤빼뚤한 감자 그림이 생겼다. 귀에 링이 세 개나 달려 있었다.'],
      ] },
      { chance: 0.12, affection: 1, lines: [
        ['heroine', '감자 싹에는 독이 있대. ...너 싹 났는데?', 'normal'],
        ['player', '(이건 좋은 정보인가 나쁜 정보인가.)'],
      ] },
      { chance: 0.1, affection: -4, lines: [
        ['heroine', '시험 볼 거야. 틀리면 문다. 1번 문제.', 'angry'],
        ['narration', '감자는 1번부터 틀렸다.'],
        ['heroine', 'AWAWA!! 공부 헛했잖아!!', 'angry'],
      ] },
      { chance: 0.1, affection: 6, lines: [
        ['heroine', '"구황작물: 어려울 때 곁에 있어 주는 작물." ...', 'normal'],
        ['heroine', '너 같네. AWAWA.', 'happy'],
      ] },
    ],
  },
};


/* ---------------------------------------------------------------
   7. 라이벌 — 고구마, 옥수수
     name / icon:  이름, HUD 게이지 아이콘
     startScore:   라이벌의 처음 호감도 (바위너구리가 라이벌을 얼마나 좋아하는지)
     dailyGain:    하루가 끝날 때마다 라이벌 점수가 저절로 오르는 양
     intro:        등장 대사
     choices:      선택지. need: {stat, min} 이 있으면 스탯 조건 → 넘으면 success, 못 넘으면 fail
                   affection = 내 호감도 변화, rival = 라이벌 점수 변화
   --------------------------------------------------------------- */
const RIVALS = {
  goguma: {
    name: '고구마', icon: '🍠',
    startScore: 20,
    dailyGain: 5,
    intro: [
      ['goguma', '어머, 흙감자가 여기 왜 있어?'],
      ['goguma', '바위너구리야~ 나는 달콤하고 촉촉하지. 감자는 퍽퍽하잖아?'],
      ['heroine', '...달콤한 건 좋아.', 'normal'],
      ['player', '(위기다!)'],
    ],
    choices: [
      { text: '"나도 버터 바르면 고소하거든!" (✨윤기 2 이상)',
        need: { stat: 'shine', min: 2 },
        success: { affection: 10, rival: -5, lines: [
          ['player', '봐! 이 윤기! 버터 바를 준비 완료!'],
          ['heroine', '...반짝반짝하네. 피어싱처럼. AWAWA!', 'happy'],
          ['goguma', '흥, 두고 보자!'],
        ] },
        fail: { affection: -5, rival: 10, lines: [
          ['player', '나, 나도 버터 바르면...'],
          ['narration', '흙투성이 감자의 외침은 설득력이 없었다.'],
          ['heroine', '흙 묻었어. 고구마가 더 깨끗해.', 'angry'],
        ] } },
      { text: '"오늘 피어싱 진짜 예쁘다!" 화제 돌리기',
        success: { affection: 5, rival: 5, lines: [
          ['heroine', '...알아봤어? 새로 한 거야.', 'happy'],
          ['goguma', '(쳇, 말 돌리기는.)'],
        ] } },
      { text: '아무 말도 못 하고 데굴데굴 굴러다닌다',
        success: { affection: -3, rival: 15, lines: [
          ['goguma', '후후, 역시 내가 최고지~'],
          ['heroine', '고구마 맛탕 먹고 싶다...', 'normal'],
        ] } },
    ],
  },

  corn: {
    name: '옥수수', icon: '🌽',
    startScore: 10,
    dailyGain: 0,
    intro: [
      ['corn', '헤이! 이 반짝이는 알갱이 좀 봐! 피어싱 백 개 한 것 같지?'],
      ['heroine', '오... 반짝반짝...', 'happy'],
      ['corn', '그리고 저 감자, 완전 야채야! 야채!'],
      ['heroine', '야채...?', 'angry'],
    ],
    choices: [
      { text: '"감자는 덩이줄기! 엄연한 구황작물이야!" (📚지식 2 이상)',
        need: { stat: 'smart', min: 2 },
        success: { affection: 8, rival: -10, lines: [
          ['corn', '구, 구황...? 어려운 말 쓰지 마!'],
          ['heroine', '구황작물... 왠지 멋있는 말이야.', 'happy'],
        ] },
        fail: { affection: -6, rival: 5, lines: [
          ['player', '감자는... 어... 감자야!'],
          ['heroine', '역시 야채구나.', 'angry'],
        ] } },
      { text: '"누가 먼저 바위 위로 굴러가나 시합하자!" (💪근력 2 이상)',
        need: { stat: 'power', min: 2 },
        success: { affection: 8, rival: -10, lines: [
          ['narration', '감자는 맹렬히 굴러 바위 꼭대기에 먼저 도착했다!'],
          ['heroine', 'AWAWA! 빠르다!', 'happy'],
        ] },
        fail: { affection: -6, rival: 5, lines: [
          ['narration', '옥수수가 먼저 도착했다. 알갱이가 햇빛에 반짝였다.'],
          ['heroine', '옥수수 멋있어...', 'normal'],
        ] } },
      { text: '"근데 옥수수는 뜨거우면 팡팡 터지지 않아?"',
        success: { affection: 4, rival: -5, lines: [
          ['heroine', '팝콘! 팝콘 좋아! 옥수수 잠깐 이리 와봐.', 'happy'],
          ['corn', '으아악! 난 이만!'],
        ] } },
    ],
  },
};

// 라이벌이 "반드시" 등장하는 날 (몇 일째: '라이벌')
// 나머지 날(1일째 제외)은 SETTINGS.randomRivalChance 확률로 랜덤 등장
const RIVAL_SCHEDULE = {
  2: 'corn',
  4: 'goguma',
  6: 'goguma',
};


/* ---------------------------------------------------------------
   8. 스토리 대사
   --------------------------------------------------------------- */
const STORY = {
  // 게임 시작 (첫 만남)
  intro: [
    ['narration', '여기는 햇볕이 잘 드는 바위 언덕.'],
    ['narration', '흙투성이 감자 한 알이 데굴데굴 굴러왔다.'],
    ['player', '(저 애가 소문의 {heroine}...! 피어싱이 반짝반짝해.)'],
    ['heroine', '...뭐야. 너 뭐야.', 'normal'],
    ['player', '안녕! 나는 감자야. 너의 최애 구황작물이 되러 왔어!'],
    ['heroine', '감자...? 그거 야채잖아.', 'angry'],
    ['heroine', '나 야채 제일 싫어. AWAWA!!', 'angry'],
    ['player', '(호감도가 바닥이다... 아니, 바닥을 뚫고 있다.)'],
    ['narration', '{totalDays}일 안에 {heroine}의 마음을 사로잡자! 하루에 {actionsPerDay}번 행동할 수 있어.'],
    ['narration', '밥은 하루 {feedPerDay}번! 야채를 주면 화낸다. 호감도가 0이 되면... 물린다.'],
  ],

  // 하루 시작 인사 — 호감도 구간에 따라 하나가 랜덤으로 나옴
  // low: 30 미만, mid: 30 ~ 해피엔딩 기준 미만, high: 해피엔딩 기준 이상
  dayStartTiers: { low: 30 },
  dayStart: {
    low: [
      ['heroine', '...또 왔어? 야채.', 'angry'],
      ['heroine', '오늘도 굴러왔네. 흥.', 'normal'],
      ['heroine', 'awa... (경계 중)', 'normal'],
      ['heroine', '오늘 야채 냄새 나면 바로 물 거야.', 'angry'],
      ['heroine', '...어제 그거 아직 안 잊었어.', 'normal'],
    ],
    mid: [
      ['heroine', '어, 감자. 왔어?', 'normal'],
      ['heroine', '오늘은 뭐 맛있는 거 없어?', 'normal'],
      ['heroine', '너 오늘 좀 반질반질하다?', 'happy'],
      ['heroine', '나 피어싱 하나 바꿨는데. ...눈치챘어?', 'normal'],
      ['heroine', '감자, 오늘은 굴러오는 소리 듣고 알았어.', 'normal'],
    ],
    high: [
      ['heroine', '감자! 기다렸어! AWAWA!', 'happy'],
      ['heroine', '오늘도 같이 해바라기하자.', 'happy'],
      ['heroine', '...너 오늘 왜 이렇게 늦게 굴러왔어.', 'normal'],
      ['heroine', '내 바위 옆자리 비워놨어. 너 거야. AWAWA ♥', 'happy'],
      ['heroine', '감자 싹 났네? ...귀여워. 피어싱 달아줄까?', 'happy'],
    ],
  },

  // 행동 고르는 화면에 나오는 안내문 ({left} = 남은 행동 수)
  actionPrompt: '{day}일째 — 무엇을 할까? (남은 행동 {left}번)',

  // 씻기기/운동/공부를 연속으로 똑같이 했을 때 (SETTINGS.repeatPenalty) — 랜덤으로 하나
  repeat: [
    ['heroine', '또 이거야? 지루해. awa...', 'angry'],
    ['heroine', '방금 했잖아! 감자는 그것밖에 몰라?', 'angry'],
    ['heroine', '...하품 나와.', 'normal'],
    ['heroine', '감자는 같은 것만 하는 작물이야? 새로운 걸 해봐!', 'angry'],
    ['heroine', 'zzz... 아, 또 그거야? zzz...', 'normal'],
  ],

  // 하루가 끝날 때
  dayEnd: [
    ['narration', '해가 바위 너머로 졌다. {heroine}는 바위 틈으로 쏙 들어갔다.'],
  ],

  // 호감도가 0이 됐을 때 (물림)
  bite: [
    ['heroine', '더는 못 참아! 콱!', 'angry'],
    ['narration', '감자는 한 입 베어 물렸다...'],
  ],
  // 물렸지만 아직 biteLimit에 안 닿았을 때 이어지는 대사 (biteLimit이 1이면 안 나옴)
  biteWarning: [
    ['narration', '(물린 횟수 {bites}/{biteLimit})'],
    ['player', '(이대로 가다간 진짜 먹힌다...!)'],
  ],
};


/* ---------------------------------------------------------------
   9. 엔딩
   엔딩 판정 (game.js의 decideEnding 함수):
     ① 호감도 ≥ happyEndingMin 이고 고구마 점수보다 높으면 → happy
     ② 고구마 점수 ≥ 내 호감도 → goguma (배드엔딩 1)
     ③ 그 외 (애매하게 실패) → eaten (배드엔딩 2)
     ※ 도중에 biteLimit번 물리면 즉시 eaten
     ※ 도중에 호감도가 instantHappyAt에 닿으면 즉시 happy
   --------------------------------------------------------------- */
const ENDINGS = {
  happy: {
    title: '💖 HAPPY END',
    subtitle: '최애 구황작물',
    lines: [
      ['narration', '{day}일째 밤. 바위 위에 별이 떴다.'],
      ['heroine', '감자. 할 말 있어.', 'normal'],
      ['heroine', '처음엔 야채인 줄 알고 싫었는데...', 'normal'],
      ['effect', 'hearts'],
      ['heroine', '넌 야채가 아니라 내 최애 구황작물이야.', 'happy'],
      ['heroine', 'AWAWA ♥', 'happy'],
      ['narration', '{heroine}는 자기 귀에서 피어싱 하나를 빼서 감자 싹에 걸어주었다.'],
      ['player', '(나... 구황작물로 태어나길 잘했어.)'],
    ],
  },
  goguma: {
    title: '🍠 BAD END 1',
    subtitle: '고구마에게 밀림',
    lines: [
      ['show', 'goguma'],
      ['goguma', '미안~ {heroine}는 이제 내 거야.'],
      ['heroine', '고구마는 달콤하잖아. 감자는... 그냥 감자야.', 'normal'],
      ['narration', '둘은 노을 속으로 사라졌다. 고구마 맛탕 냄새가 났다.'],
      ['hide'],
      ['player', '(감자는... 퍽퍽하게 혼자 남았다.)'],
    ],
  },
  eaten: {
    title: '🍽️ BAD END 2',
    subtitle: '그냥 먹힘',
    lines: [
      ['heroine', '...배고프다.', 'angry'],
      ['heroine', '야채는 싫지만... 배고프니까.', 'angry'],
      ['effect', 'eaten'],
      ['narration', '와작.'],
      ['narration', '감자는 {heroine}의 최애가 아니라, 오늘의 간식이 되었다.'],
    ],
  },
};
