/* =====================================================================
   data.js — 게임의 "내용"을 전부 모아둔 파일 ★여기만 고쳐도 게임이 바뀝니다★

   - 대사, 음식, 호감도 수치, 이미지 경로, 엔딩 조건이 모두 여기 있어요.
   - 코드를 몰라도 '따옴표' 안의 글자와 숫자만 바꾸면 OK!
   - 고친 뒤에는 브라우저에서 새로고침(F5) 하면 바로 반영됩니다.

   ── 대사 한 줄 쓰는 법 ───────────────────────────────────────────
     ['누가', '할 말', '표정(생략 가능)']

     누가:  'heroine'   = 바위너구리
            'player'    = 감자(나)
            'goguma' = 고구마, 'corn' = 옥수수, 'chestnut' = 밤, 'pumpkin' = 호박
            'narration' = 해설 (이름 없이 나옴)
     표정:  'normal' 기본 / 'happy' 기쁨 / 'angry' 화남  (heroine 대사에만 적용)

     대사 안에 {heroine}, {player}, {day}, {totalDays} 처럼 쓰면
     자동으로 이름/숫자로 바뀝니다.
     바위너구리 대사에 'AWAWA'가 들어 있으면 울음소리 자막이 자동으로 뜹니다.

   ── 특수 명령 (대사 목록 안에 끼워 넣을 수 있음) ──────────────────
     ['show', 'goguma']   라이벌을 화면에 등장시킴 (라이벌 이름)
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
  friendEndingMin: 50,         // 해피엔딩은 못 됐지만 이 이상이면 노멀(친구) 엔딩
  specialStatMin: 7,           // 스탯 하나가 이 이상이면 스페셜 엔딩 (박사/아이돌/씨름왕)
  trueEndCookies: 3,           // 피어싱 쿠키를 이 횟수 이상 주고 해피엔딩 → 트루 엔딩

  instantHappyAt: 100,         // 호감도가 이 숫자에 닿으면 그 자리에서 바로 해피엔딩 (끄려면 999)
  biteLimit: 1,                // 호감도가 0이 되면 물림. 이 횟수만큼 물리면 즉시 "먹힘" 엔딩 (1 = 한 번만 물려도 끝)
  randomRivalChance: 0.45,     // 라이벌 정해진 날이 아닐 때 갑자기 등장할 확률 (0~1, 0.45 = 45%)
  randomEventChance: 0.75,     // 라이벌이 안 나온 날 랜덤 사건(EVENTS)이 일어날 확률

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
  chestnut: '',   // 밤
  pumpkin: '',    // 호박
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
  end_happy: '',   // 해피·트루 엔딩
  end_eaten: '',   // 먹힘 엔딩
  end_good: '',    // 노멀·스페셜 엔딩
  end_bad: '',     // 그 밖의 배드엔딩 (라이벌, 야채칸)
  secret: '',      // 이스터에그 발견!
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
  { name: '피어싱 모양 쿠키', icon: '🍪', kind: 'special', affection: 15,
    trueEndFood: true,   // 🥚 이걸 SETTINGS.trueEndCookies번 이상 주면 트루 엔딩 조건
    reactions: [
    [['heroine', 'AWAWAWA!!! 이거 링 피어싱 모양이잖아!!', 'happy'],
     ['heroine', '...너 진짜 센스 있다.', 'happy']],
    [['heroine', '잠깐. 먹기 아까워. 귀에 한 번 대보고 먹을래.', 'happy'],
     ['narration', '{heroine}는 쿠키를 귀에 대고 한참 거울을 봤다.'],
     ['heroine', '...어울려. AWAWA ♥', 'happy']],
    [['heroine', '바벨 모양! 이것도 바벨 모양이야! 감자 너 피어싱 공부했어?!', 'happy'],
     ['player', '(밤새 피어싱 카탈로그를 외웠다.)']],
    [['heroine', '이건... 반칙이야. 이러면 안 좋아할 수가 없잖아.', 'happy']],
  ],
    countReactions: {
      3: [['heroine', '피어싱 쿠키 세 번째... 너 이거 어디서 계속 구해 와?', 'happy'],
          ['heroine', '...나 이거 몰래 모으고 있어. 먹는 척만 했어.', 'happy'],
          ['player', '(뭔가 특별한 일이 일어날 것 같은 예감이 든다.)']],
    } },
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
  ],
    // 🥚 같은 음식을 N번째 줬을 때만 나오는 특별 반응 (countReactions: { 횟수: 반응 })
    countReactions: {
      3: [['heroine', '...잠깐. 감자가 감자튀김을 세 번이나 줬어.', 'normal'],
          ['heroine', '너 혹시... 친척 팔아서 점수 따는 거야?', 'angry'],
          ['player', '(들켰다.)'],
          ['narration', '그래도 맛있었는지 {heroine}는 남김없이 다 먹었다.']],
    } },

  // ── 싫어하는 것 (야채) ──
  { name: '당근', icon: '🥕', kind: 'veggie', affection: -10, reactions: [
    [['heroine', '야채잖아!!! AWAWA!!!', 'angry']],
    [['heroine', '주황색이라고 과일인 척하지 마! 다 알아!', 'angry']],
    [['heroine', '나 토끼 아니거든?! 이빨 보여줘?!', 'angry'],
     ['narration', '{heroine}가 앞니를 드러냈다. 생각보다 날카롭다.']],
  ] },
  { name: '브로콜리', icon: '🥦', kind: 'veggie', affection: -15, reactions: [
    [['heroine', '이건 작은 나무야! 나무 먹는 거 아니야! AWAWA!!', 'angry']],
    [['heroine', '...브로콜리를 줬다고? 나한테? 지금?', 'angry'],
     ['heroine', '이빨 소리 들려? 딱. 딱.', 'angry']],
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
   7. 라이벌 — 고구마, 옥수수, 밤, 호박
     name / icon:  이름, HUD 게이지 아이콘
     startScore:   라이벌의 처음 점수 (바위너구리가 라이벌을 얼마나 좋아하는지)
     dailyGain:    하루가 끝날 때마다 라이벌 점수가 저절로 오르는 양
     intros:       등장 대사 "여러 개". 등장할 때마다 이 중 하나가 랜덤으로 나옴
     choices:      선택지 후보. 이 중 3개가 랜덤으로 뽑혀서 나와요 (choiceCount로 개수 변경)
                   need: {stat, min} 이 있으면 조건 → 넘으면 success, 못 넘으면 fail
                   (stat에 'affection'을 쓰면 호감도로 검사)
                   affection = 내 호감도 변화, rival = 라이벌 점수 변화
   ※ 만난 적 있는 라이벌 중 점수가 제일 높은 라이벌이 엔딩에서 나와 경쟁해요.
     라이벌을 새로 추가하면 ENDINGS에도 같은 이름의 엔딩을 하나 만들어 주세요.
   --------------------------------------------------------------- */
const RIVALS = {
  goguma: {
    name: '고구마', icon: '🍠',
    startScore: 20,
    dailyGain: 5,
    intros: [
      [
        ['goguma', '어머, 흙감자가 여기 왜 있어?'],
        ['goguma', '바위너구리야~ 나는 달콤하고 촉촉하지. 감자는 퍽퍽하잖아?'],
        ['heroine', '...달콤한 건 좋아.', 'normal'],
        ['player', '(위기다!)'],
      ],
      [
        ['goguma', '바위너구리야~ 오늘은 군고구마 향수 뿌리고 왔어. 킁킁 해봐.'],
        ['heroine', '...킁킁. 달콤해.', 'happy'],
        ['player', '(향수까지?! 반칙이야!)'],
      ],
      [
        ['goguma', '바위너구리야, 맛탕 해줄까? 꿀 듬뿍~'],
        ['heroine', '맛탕...! AWAWA!', 'happy'],
        ['goguma', '(감자를 흘끗 보며) 넌 기껏해야 감자조림이지?'],
        ['player', '(조림이 어때서!)'],
      ],
      [
        ['narration', '덤불 사이로 보랏빛 그림자가 굴러왔다.'],
        ['goguma', '후후. 오늘이 바로 감자 네가 퇴장하는 날이야.'],
        ['heroine', '둘이 싸워? 구경할래.', 'normal'],
      ],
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
      { text: '"고구마 먹으면 방귀 나오잖아!"',
        success: { affection: 4, rival: -8, lines: [
          ['heroine', '...그건 맞아. 지난번에 냄새 났어.', 'normal'],
          ['goguma', '그, 그건 비밀이었잖아!!'],
        ] } },
      { text: '고구마를 언덕 아래로 밀어낸다 (💪근력 3 이상)',
        need: { stat: 'power', min: 3 },
        success: { affection: 6, rival: -12, lines: [
          ['narration', '감자가 몸통 박치기를 했다! 고구마가 데굴데굴 굴러 내려갔다.'],
          ['heroine', 'AWAWA! 볼링 같아!', 'happy'],
        ] },
        fail: { affection: -4, rival: 8, lines: [
          ['narration', '감자가 튕겨 나왔다. 고구마는 생각보다 단단했다.'],
          ['goguma', '호호, 물렁 감자~'],
        ] } },
      { text: '"같이 군고구마... 아니 군감자 파티 하자!"',
        success: { affection: 3, rival: 3, lines: [
          ['heroine', '둘 다 구우면 되는 거 아니야? AWAWA!', 'happy'],
          ['narration', '셋이 모닥불 앞에 둘러앉았다. 감자와 고구마는 서로를 노려봤다.'],
        ] } },
    ],
  },

  corn: {
    name: '옥수수', icon: '🌽',
    startScore: 15,
    dailyGain: 3,
    intros: [
      [
        ['corn', '헤이! 이 반짝이는 알갱이 좀 봐! 피어싱 백 개 한 것 같지?'],
        ['heroine', '오... 반짝반짝...', 'happy'],
        ['corn', '그리고 저 감자, 완전 야채야! 야채!'],
        ['heroine', '야채...?', 'angry'],
      ],
      [
        ['corn', '팝! 팝팝! 나 오늘 기분 좋아서 알갱이가 튀어!'],
        ['heroine', '팝콘 냄새...!', 'happy'],
        ['corn', '감자는 튀어? 못 튀지? 하하!'],
      ],
      [
        ['corn', '바위너구리! 나 수염 났다! 옥수수 수염! 멋있지?'],
        ['heroine', '...흰머리 아니야?', 'normal'],
        ['corn', '수염이라고!!'],
      ],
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
      { text: '반짝임 대결을 신청한다 (✨윤기 3 이상)',
        need: { stat: 'shine', min: 3 },
        success: { affection: 7, rival: -8, lines: [
          ['narration', '감자가 햇빛을 받아 번쩍였다. 옥수수 알갱이 백 개보다 밝았다.'],
          ['heroine', '눈부셔! AWAWA!', 'happy'],
        ] },
        fail: { affection: -4, rival: 6, lines: [
          ['narration', '흙 묻은 감자는 반짝이지 않았다.'],
          ['corn', '하하! 알갱이 수부터 세고 와!'],
        ] } },
      { text: '"옥수수 알갱이 하나 떼서 피어싱 해줄래?"',
        success: { affection: 6, rival: 4, lines: [
          ['heroine', '...노란 피어싱. 생각보다 귀여운데?', 'happy'],
          ['corn', '내 알갱이로 왜 네가 생색내?!'],
        ] } },
      { text: '"버터구이 옥수수 맛있겠다~" (입맛을 다신다)',
        success: { affection: -2, rival: -6, lines: [
          ['corn', '히익! 무서운 감자!'],
          ['heroine', '...감자 너 좀 무섭다.', 'normal'],
        ] } },
    ],
  },

  chestnut: {
    name: '밤', icon: '🌰',
    startScore: 10,
    dailyGain: 4,
    intros: [
      [
        ['chestnut', '요. 가시 머리 처음 봐? 이거 백 개짜리 피어싱이야.'],
        ['heroine', '가시 피어싱...! AWAWA! 멋있어!', 'happy'],
        ['player', '(최대의 위기다. 피어싱 취향 저격이다!)'],
      ],
      [
        ['chestnut', '밤은 원래 겨울 간식의 왕이지. 군밤 몰라?'],
        ['heroine', '군밤... 따뜻하고 달콤한 거?', 'happy'],
        ['chestnut', '감자는? 그냥 찐감자? 풉.'],
      ],
      [
        ['narration', '툭! 나무에서 뭔가 떨어졌다.'],
        ['chestnut', '아야. ...아, 방금 착지 실패한 거 못 본 걸로 해.'],
        ['heroine', '방금 데굴데굴 굴렀지? 귀여워.', 'happy'],
      ],
    ],
    choices: [
      { text: '"내 껍질도 매끈하게 빛나거든!" (✨윤기 3 이상)',
        need: { stat: 'shine', min: 3 },
        success: { affection: 7, rival: -8, lines: [
          ['heroine', '가시보다 매끈한 게 쓰다듬기 좋아.', 'happy'],
          ['chestnut', '쳇, 안 찔리는 게 무슨 매력이라고.'],
        ] },
        fail: { affection: -4, rival: 6, lines: [
          ['heroine', '가시가 더 멋있어. AWAWA.', 'normal'],
        ] } },
      { text: '"가시는 쓰다듬을 수가 없잖아?"',
        success: { affection: 5, rival: -5, lines: [
          ['heroine', '...맞아. 아까 쓰다듬다 찔렸어.', 'angry'],
          ['chestnut', '아, 아니 그건 네가 세게 만져서...'],
        ] } },
      { text: '"밤은 구황작물이 아니라 견과류야!" (📚지식 3 이상)',
        need: { stat: 'smart', min: 3 },
        success: { affection: 6, rival: -10, lines: [
          ['chestnut', '겨, 견과류...? 나 구황작물 아니었어?!'],
          ['narration', '밤은 충격을 받고 나무 위로 돌아갔다.'],
        ] },
        fail: { affection: -3, rival: 5, lines: [
          ['player', '밤은... 음... 밤에 먹는 거야!'],
          ['heroine', '말장난 재미없어.', 'angry'],
        ] } },
      { text: '"우리 셋이 가시 피어싱 맞출까?"',
        success: { affection: 4, rival: 6, lines: [
          ['heroine', '커플... 아니 트리플 가시? 좋은데? AWAWA!', 'happy'],
          ['chestnut', '(결국 나랑 맞추는 거지?)'],
          ['player', '(아니야! 나랑이야!)'],
        ] } },
      { text: '"군밤 되기 싫으면 조용히 해!"',
        success: { affection: -3, rival: -3, lines: [
          ['chestnut', '...무서운 감자네.'],
          ['heroine', '감자, 협박은 별로야.', 'angry'],
        ] } },
    ],
  },

  pumpkin: {
    name: '호박', icon: '🎃',
    startScore: 15,
    dailyGain: 3,
    intros: [
      [
        ['pumpkin', '후후, 바위너구리 양. 내 마차에 타보지 않겠어?'],
        ['heroine', '호박 마차...? 바위보다 푹신해?', 'happy'],
        ['pumpkin', '물론이지. 그런데 저 흙덩어리는 뭐지?'],
        ['player', '(흙덩어리...!)'],
      ],
      [
        ['pumpkin', '오늘 내 줄무늬 어때? 열두 줄. 완벽한 대칭이지.'],
        ['heroine', '난 삐뚤빼뚤한 게 좋은데.', 'normal'],
        ['pumpkin', '...!'],
      ],
      [
        ['pumpkin', '바위너구리 양을 위해 호박죽을 끓여왔네.'],
        ['heroine', '호박죽... 그거 야채 아니야?', 'angry'],
        ['pumpkin', '에, 엣? 호박은 그... 열매채소라서...'],
      ],
    ],
    choices: [
      { text: '"마차 끄는 건 내가 할게!" (💪근력 3 이상)',
        need: { stat: 'power', min: 3 },
        success: { affection: 8, rival: -6, lines: [
          ['narration', '감자가 호박 마차를 혼자 끌었다. 바퀴도 감자였다.'],
          ['heroine', '빠르다! 바람 시원해! AWAWA!', 'happy'],
        ] },
        fail: { affection: -3, rival: 6, lines: [
          ['narration', '마차는 1센티미터 움직였다.'],
          ['pumpkin', '역시 흙덩어리군.'],
        ] } },
      { text: '"호박은 할로윈 때만 인기 있잖아!"',
        success: { affection: 3, rival: -6, lines: [
          ['pumpkin', '그, 그런 말은... 10월만 기다리는 마음을 알아?'],
          ['heroine', '좀 불쌍한데.', 'normal'],
        ] } },
      { text: '"호박도 사실 야채야!" (📚지식 3 이상)',
        need: { stat: 'smart', min: 3 },
        success: { affection: 7, rival: -12, lines: [
          ['heroine', '야채?! 호박 너 야채였어?! AWAWA!!', 'angry'],
          ['pumpkin', '아니 그건... 으아악!'],
          ['narration', '호박은 데굴데굴 굴러 도망쳤다.'],
        ] },
        fail: { affection: -4, rival: 4, lines: [
          ['player', '호박은... 그... 둥글어!'],
          ['pumpkin', '그래서?'],
        ] } },
      { text: '"같이 마차 타자! 나도 끼워줘!"',
        success: { affection: 4, rival: 3, lines: [
          ['narration', '셋이 마차를 탔다. 좁았다. 감자는 바퀴 옆에 매달렸다.'],
          ['heroine', '재밌다! AWAWA!', 'happy'],
        ] } },
      { text: '"호박에 줄 긋는다고 수박 되냐?"',
        success: { affection: 2, rival: -2, lines: [
          ['pumpkin', '...그건 너무 오래된 속담 아니야?'],
          ['heroine', '푸흡. AWAWA!', 'happy'],
        ] } },
    ],
  },
};

// 라이벌이 "반드시" 등장하는 날 (몇 일째: '라이벌')
// 나머지 날(1일째 제외)은 SETTINGS.randomRivalChance 확률로 라이벌이 랜덤 등장
// (아직 안 만난 라이벌이 먼저 나와요). 라이벌이 안 나온 날엔 랜덤 사건이 일어날 수 있어요.
const RIVAL_SCHEDULE = {
  2: 'corn',
  4: 'goguma',
  6: 'goguma',
};


/* ---------------------------------------------------------------
   7-1. 랜덤 사건 — 라이벌이 안 나온 날, SETTINGS.randomEventChance 확률로 하나가 일어남
   한 번 일어난 사건은 그 판에서 다시 안 나와요. 구조는 라이벌 선택지와 같아요.
   --------------------------------------------------------------- */
const EVENTS = [
  { id: 'eagle',
    intro: [
      ['narration', '하늘에 커다란 그림자가 드리웠다. 독수리다!'],
      ['heroine', '...! 독수리! 바위너구리 천적이야!', 'angry'],
    ],
    choices: [
      { text: '"내 뒤에 숨어!" 몸으로 막는다 (💪근력 3 이상)',
        need: { stat: 'power', min: 3 },
        success: { affection: 12, lines: [
          ['narration', '감자가 독수리를 향해 힘껏 굴러 몸통 박치기를 했다!'],
          ['narration', '독수리는 "감자는 맛없어" 하는 표정으로 날아갔다.'],
          ['heroine', '...구해줬어? 감자가? AWAWA ♥', 'happy'],
        ] },
        fail: { affection: -5, lines: [
          ['narration', '감자는 독수리 발톱에 낚여 하늘로 올라갔다가... 툭 떨어졌다.'],
          ['heroine', '...괜찮아? 바보야.', 'normal'],
        ] } },
      { text: '바위 틈으로 같이 숨는다',
        success: { affection: 6, lines: [
          ['narration', '둘은 좁은 바위 틈에 꼭 붙어 숨었다.'],
          ['heroine', '...좁아. 근데 따뜻하다.', 'happy'],
        ] } },
      { text: '혼자 데굴데굴 도망친다',
        success: { affection: -10, lines: [
          ['heroine', '나 두고 도망갔어?!! AWAWA!!!', 'angry'],
          ['player', '(최악의 선택이었다.)'],
        ] } },
    ] },

  { id: 'rain',
    intro: [
      ['narration', '갑자기 비가 쏟아졌다.'],
      ['heroine', '털 젖어! 피어싱 녹슬어! AWAWA!', 'angry'],
    ],
    choices: [
      { text: '큰 잎을 따와서 우산이 되어준다',
        success: { affection: 6, lines: [
          ['heroine', '...잎 우산. 너 머리에 비 다 맞잖아.', 'normal'],
          ['heroine', '바보. 이리 와. 같이 써.', 'happy'],
        ] } },
      { text: '빗속에서 같이 춤춘다',
        success: { affection: 8, lines: [
          ['narration', '감자가 빗속에서 데굴데굴 춤을 췄다.'],
          ['heroine', '...뭐야 그거. 푸흡. AWAWA!', 'happy'],
          ['narration', '결국 둘 다 흠뻑 젖었다.'],
        ] } },
      { text: '"감자는 비 맞으면 싹 나!" 하고 집에 간다',
        success: { affection: -4, lines: [
          ['heroine', '너만 살겠다는 거야?', 'angry'],
        ] } },
    ] },

  { id: 'piercing-shop',
    intro: [
      ['narration', '바위 언덕 아래 피어싱 가게가 문을 열었다. 오늘만 세일!'],
      ['heroine', 'AWAWA!!! 세일!! 세일이래!!', 'happy'],
    ],
    choices: [
      { text: '금색 링 피어싱을 하나 사준다',
        success: { affection: 10, lines: [
          ['heroine', '금색 링...! 진짜 사주는 거야?', 'happy'],
          ['heroine', '평생 안 뺄게. AWAWA ♥', 'happy'],
        ] } },
      { text: '"나도 하나 뚫을래!" 감자에 피어싱 (✨윤기 3 이상)',
        need: { stat: 'shine', min: 3 },
        success: { affection: 15, lines: [
          ['narration', '반질반질한 감자 껍질에 은색 링이 반짝였다.'],
          ['heroine', '...미쳤다. 너 지금 완전 내 스타일이야.', 'happy'],
        ] },
        fail: { affection: -3, lines: [
          ['narration', '흙투성이 껍질이라 피어싱이 자꾸 빠졌다.'],
          ['heroine', '...일단 씻고 와.', 'normal'],
        ] } },
      { text: '"피어싱 너무 비싸..." 지갑을 지킨다',
        success: { affection: -6, lines: [
          ['heroine', '쩨쩨한 감자.', 'angry'],
        ] } },
    ] },

  { id: 'friends',
    intro: [
      ['narration', '{heroine}의 친구들이 우르르 몰려왔다.'],
      ['heroine', '얘들아, 이게 그 감자야.', 'normal'],
      ['narration', '바위너구리 열 마리가 감자를 빤히 쳐다봤다.'],
    ],
    choices: [
      { text: '정중하게 인사한다',
        success: { affection: 4, lines: [
          ['player', '안녕하세요! 감자입니다!'],
          ['narration', '바위너구리들이 수군거렸다. "예의 바른 야채네."'],
          ['heroine', '야채 아니라니까. ...아, 내가 처음에 그렇게 말했었지.', 'normal'],
        ] } },
      { text: '개인기: 감자 물구나무! (💪근력 3 이상)',
        need: { stat: 'power', min: 3 },
        success: { affection: 10, lines: [
          ['narration', '감자가 꼭지로 물구나무를 섰다! 바위너구리들이 환호했다.'],
          ['heroine', 'AWAWA! 내 감자 멋있지?!', 'happy'],
        ] },
        fail: { affection: -4, lines: [
          ['narration', '감자는 그냥 옆으로 쓰러졌다.'],
          ['heroine', '...얘들아 못 본 걸로 해.', 'angry'],
        ] } },
      { text: '바위너구리 상식 퀴즈를 낸다 (📚지식 3 이상)',
        need: { stat: 'smart', min: 3 },
        success: { affection: 8, lines: [
          ['player', '바위너구리랑 코끼리는 친척이다! O일까 X일까?'],
          ['narration', '바위너구리들이 감탄했다. "똑똑한 감자다!"'],
          ['heroine', '흥. 내가 가르쳐준 거잖아. AWAWA.', 'happy'],
        ] },
        fail: { affection: -3, lines: [
          ['player', '바위너구리는... 너구리다!'],
          ['heroine', '아니거든!! AWAWA!!', 'angry'],
        ] } },
    ] },

  { id: 'farmer',
    intro: [
      ['narration', '저벅저벅. 밀짚모자를 쓴 농부가 바구니를 들고 다가왔다.'],
      ['narration', '"어? 여기 웬 감자가 굴러다니지?"'],
      ['player', '(수확당한다!!!)'],
    ],
    choices: [
      { text: '흙 속에 파묻혀 숨는다',
        success: { affection: 0, lines: [
          ['narration', '감자는 흙 속에 몸을 숨겼다. 완벽한 위장. 원래 여기 살던 것처럼.'],
          ['heroine', '...너 흙이랑 구분이 안 돼.', 'normal'],
        ] } },
      { text: '{heroine}에게 도와달라고 한다 (♥호감도 50 이상)',
        need: { stat: 'affection', min: 50 },
        success: { affection: 8, lines: [
          ['heroine', '내 감자 건드리지 마!! AWAWA!!!', 'angry'],
          ['narration', '{heroine}가 이빨을 드러내자 농부는 바구니를 떨어뜨리고 도망쳤다.'],
          ['heroine', '...방금 "내 감자"라고 한 거 아니야. 잘못 들었어.', 'happy'],
        ] },
        fail: { affection: -2, lines: [
          ['heroine', '음... 야채는 원래 수확되는 거 아니야?', 'normal'],
          ['narration', '감자는 혼자 언덕 아래로 굴러 도망쳤다.'],
        ] } },
      { text: '"저는 감자가 아니라 돌이에요!"',
        success: { affection: 3, lines: [
          ['narration', '농부: "...돌이 말을 하네?" 농부는 기절했다.'],
          ['heroine', '푸흡! AWAWA! 너 진짜 웃기다.', 'happy'],
        ] } },
    ] },

  { id: 'shooting-star',
    intro: [
      ['narration', '밤하늘에 별똥별이 쏟아졌다.'],
      ['heroine', '소원 빌어. 빨리!', 'happy'],
    ],
    choices: [
      { text: '"{heroine}의 최애가 되게 해주세요!"',
        success: { affection: 6, lines: [
          ['heroine', '...다 들렸어. 소리 내서 빌면 어떡해.', 'normal'],
          ['heroine', '...이뤄질지도. AWAWA.', 'happy'],
        ] } },
      { text: '"튀겨지지 않게 해주세요!"',
        success: { affection: 3, lines: [
          ['heroine', '소원이 너무 생존형이야.', 'normal'],
        ] } },
      { text: '"{heroine}에게 피어싱 100개를!"',
        success: { affection: 8, lines: [
          ['heroine', '너... 나를 위해서 빌어준 거야?', 'happy'],
          ['heroine', 'AWAWA ♥ 별똥별 고마워!', 'happy'],
        ] } },
    ] },

  { id: 'mole',
    intro: [
      ['narration', '땅이 불룩 솟아오르더니 두더지가 고개를 내밀었다.'],
      ['narration', '두더지: "킁킁... 맛있는 감자 냄새..."'],
    ],
    choices: [
      { text: '"난 감자가 아니라 바위야!" 꼼짝 않고 버틴다',
        success: { affection: 2, lines: [
          ['narration', '두더지는 감자를 톡톡 두드려 보고는 고개를 갸웃하며 돌아갔다.'],
          ['heroine', '연기 잘하네. 진짜 돌인 줄.', 'normal'],
        ] } },
      { text: '{heroine} 뒤에 숨는다',
        success: { affection: 5, lines: [
          ['heroine', '이 감자는 내 거야. 저리 가!', 'angry'],
          ['narration', '두더지는 허겁지겁 땅속으로 사라졌다.'],
          ['heroine', '...아무튼 내 간식이라는 뜻이야.', 'normal'],
        ] } },
      { text: '두더지에게 당근을 건넨다',
        success: { affection: 1, lines: [
          ['narration', '두더지는 당근을 받아 들고 기뻐하며 사라졌다.'],
          ['heroine', '야채 처리반이다! 앞으로 당근은 쟤 줘.', 'happy'],
        ] } },
    ] },
];


/* ---------------------------------------------------------------
   7-2. 이스터에그 (숨겨진 재미) 🥚
   --------------------------------------------------------------- */
const EASTER = {
  // ① 행동을 고르는 동안 바위너구리를 클릭(찌르기)하면 나오는 반응
  //    숫자 = 몇 번째 찔렀을 때. 숫자가 없는 횟수에는 짧은 울음소리만 나와요.
  pokes: {
    1:  ['awa?', 'normal'],
    3:  ['왜 찔러?', 'normal'],
    5:  ['그만 찔러!', 'angry'],
    8:  ['진짜 문다?! AWAWA!!', 'angry'],
    12: ['......', 'normal'],
    15: ['...너 할 일 없어?', 'normal'],
    20: ['끈기 인정. 상으로 호감도 줄게. AWAWA ♥', 'happy'],
    30: ['이제 진짜 아무 반응 안 할 거야.', 'normal'],
    50: ['AWAWAWAWAWAWAWA!!!!', 'angry'],
    100: ['...너 혹시 개발자야?', 'happy'],
  },
  pokeRewardAt: 20,       // 이 횟수만큼 찌르면 한 번 보상
  pokeReward: 5,          // 그 보상 (호감도)

  // ② 게임 중 키보드로 이 단어를 치면 (한글 자판 말고 영어로!)
  secretWord: 'awawa',
  secretWordReward: 5,
  secretWordText: 'AWAWA?! 너 바위너구리 말 할 줄 알아?!',

  // ③ 타이틀 화면의 바위너구리를 여러 번 클릭하면 표정이 바뀜 (몇 번마다)
  titleClicks: 5,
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
    ['narration', '밥은 하루 {feedPerDay}번! 야채를 주면 화낸다. 호감도가 0이 되면... 먹힌다.'],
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
      ['heroine', '너 아직도 안 먹혔어? 운 좋네.', 'normal'],
    ],
    mid: [
      ['heroine', '어, 감자. 왔어?', 'normal'],
      ['heroine', '오늘은 뭐 맛있는 거 없어?', 'normal'],
      ['heroine', '너 오늘 좀 반질반질하다?', 'happy'],
      ['heroine', '나 피어싱 하나 바꿨는데. ...눈치챘어?', 'normal'],
      ['heroine', '감자, 오늘은 굴러오는 소리 듣고 알았어.', 'normal'],
      ['heroine', '어제 꿈에 감자 나왔어. ...맛있었어.', 'normal'],
    ],
    high: [
      ['heroine', '감자! 기다렸어! AWAWA!', 'happy'],
      ['heroine', '오늘도 같이 해바라기하자.', 'happy'],
      ['heroine', '...너 오늘 왜 이렇게 늦게 굴러왔어.', 'normal'],
      ['heroine', '내 바위 옆자리 비워놨어. 너 거야. AWAWA ♥', 'happy'],
      ['heroine', '감자 싹 났네? ...귀여워. 피어싱 달아줄까?', 'happy'],
      ['heroine', '다른 작물들이 너 찾던데. 내가 쫓아냈어. AWAWA.', 'happy'],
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

  // 하루가 끝날 때 — 이 중 하나가 랜덤으로 나옴
  dayEnds: [
    [['narration', '해가 바위 너머로 졌다. {heroine}는 바위 틈으로 쏙 들어갔다.']],
    [['heroine', '내일 봐. ...늦지 마.', 'normal'],
     ['narration', '{heroine}는 꼬리 없는 엉덩이를 흔들며 바위 틈으로 들어갔다.']],
    [['narration', '노을이 피어싱에 반사돼 반짝였다. 감자는 그걸 한참 바라봤다.']],
    [['narration', '밤이 됐다. 감자는 흙 이불을 덮고 잤다. 꿈에서도 AWAWA 소리가 들렸다.']],
    [['heroine', 'awa... 졸려...', 'normal'],
     ['narration', '{heroine}는 감자를 베개 삼아 잠들 뻔했다. 감자는 숨을 참았다.']],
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
   9. 엔딩 — 여기 적힌 순서대로 "엔딩 수집" 목록에 나와요
   엔딩 판정 (game.js의 decideEnding 함수):
     ※ 도중에 호감도 0 → 물림 → eaten (즉시)
     ※ 도중에 호감도가 instantHappyAt에 닿으면 → happy (즉시)
     마지막 날이 끝나면:
     ① 호감도 ≥ happyEndingMin 이고 라이벌 최고점보다 높으면 → happy
        (이때 피어싱 쿠키를 trueEndCookies번 이상 줬으면 → trueEnd)
     ② 만난 라이벌 중 최고점 ≥ 내 호감도 → 그 라이벌 이름의 엔딩
     ③ 스탯 하나가 specialStatMin 이상 → 그 스탯의 스페셜 엔딩 (stat: 이 붙은 엔딩)
     ④ 호감도 ≥ friendEndingMin → friend
     ⑤ 그 외 → veggie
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
  trueEnd: {
    title: '👑 TRUE END',
    subtitle: '커플 피어싱',
    lines: [
      ['narration', '{day}일째. {heroine}가 작은 상자를 내밀었다.'],
      ['heroine', '열어봐.', 'normal'],
      ['narration', '상자 안에는 피어싱 모양 쿠키... 가 아니라, 진짜 금색 링 피어싱이 들어 있었다.'],
      ['heroine', '네가 준 쿠키, 다 기억해. 그래서 진짜로 준비했어.', 'happy'],
      ['effect', 'hearts'],
      ['heroine', '넌 야채가 아니라 내 최애 구황작물이야. 그리고... 이제 내 커플 피어싱 파트너야.', 'happy'],
      ['heroine', 'AWAWAWA ♥♥♥', 'happy'],
      ['narration', '감자의 싹에 금색 링이 반짝였다. 둘은 똑같은 피어싱을 하고 해바라기를 했다.'],
    ],
  },
  friend: {
    title: '🤝 NORMAL END',
    subtitle: '그럭저럭 괜찮은 작물',
    lines: [
      ['narration', '{day}일째 밤.'],
      ['heroine', '감자. 너 최애는... 아직 아니야.', 'normal'],
      ['heroine', '그래도 내일도 굴러와. 옆자리 비워둘게.', 'happy'],
      ['narration', '감자는 {heroine}의 "그럭저럭 괜찮은 작물"이 되었다.'],
      ['player', '(최애까지 앞으로 한 걸음...!)'],
    ],
  },
  goguma: {
    title: '🍠 BAD END',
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
  corn: {
    title: '🌽 BAD END',
    subtitle: '옥수수에게 밀림',
    lines: [
      ['show', 'corn'],
      ['corn', '바위너구리! 우리 팝콘 콘서트 보러 가자!'],
      ['heroine', '팝콘! AWAWA!', 'happy'],
      ['narration', '둘은 팝콘 터지는 소리와 함께 떠났다. 팡, 팡, 팡.'],
      ['hide'],
      ['player', '(감자는... 팝콘도 못 되는 작물이었다.)'],
    ],
  },
  chestnut: {
    title: '🌰 BAD END',
    subtitle: '밤에게 밀림',
    lines: [
      ['show', 'chestnut'],
      ['chestnut', '가시 피어싱 커플, 완성이지?'],
      ['heroine', '응. 너 가시 진짜 멋있어. AWAWA.', 'happy'],
      ['narration', '둘은 가시 피어싱을 맞추고 밤나무 아래로 사라졌다.'],
      ['hide'],
      ['player', '(매끈한 감자는... 찔릴 데가 없었다.)'],
    ],
  },
  pumpkin: {
    title: '🎃 BAD END',
    subtitle: '호박 마차에 실려 감',
    lines: [
      ['show', 'pumpkin'],
      ['pumpkin', '자, 바위너구리 양. 마차에 오르시죠.'],
      ['heroine', '푹신해! AWAWA!', 'happy'],
      ['narration', '호박 마차는 노을 속으로 덜컹덜컹 달려갔다. 바퀴 하나가 감자처럼 생겼다.'],
      ['hide'],
      ['player', '(...잠깐, 저 바퀴 나 아니야?)'],
    ],
  },
  professor: {
    stat: 'smart',            // 📚지식이 specialStatMin 이상이면
    title: '🎓 SPECIAL END',
    subtitle: '구황작물 박사',
    lines: [
      ['narration', '감자는 공부에 너무 빠져버렸다.'],
      ['narration', '얼마 뒤, 감자는 「감자는 왜 야채가 아닌가」 논문으로 박사 학위를 받았다.'],
      ['heroine', '...박사님. 사인해 줘.', 'normal'],
      ['player', '(최애는 못 됐지만, 학계의 최애가 되었다.)'],
    ],
  },
  idol: {
    stat: 'shine',            // ✨윤기가 specialStatMin 이상이면
    title: '✨ SPECIAL END',
    subtitle: '감자 아이돌 데뷔',
    lines: [
      ['narration', '너무 반질반질해진 감자는 길거리 캐스팅을 당했다.'],
      ['narration', '데뷔곡 「Shiny Potato」는 차트 1위에 올랐다.'],
      ['heroine', '...TV에 너 나온다. 피어싱 한 감자 굿즈도 샀어.', 'normal'],
      ['heroine', '팬클럽 1번은 나야. AWAWA.', 'happy'],
      ['player', '(최애는... 최애인데... 아이돌 최애가 되었다.)'],
    ],
  },
  champion: {
    stat: 'power',            // 💪근력이 specialStatMin 이상이면
    title: '💪 SPECIAL END',
    subtitle: '씨름왕 감자',
    lines: [
      ['narration', '단련을 거듭한 감자는 근육 감자가 되었다.'],
      ['narration', '전국 구황작물 씨름대회 우승. 고구마는 한 판에 넘어갔다.'],
      ['heroine', '...너무 단단해져서 이제 못 깨물겠어.', 'normal'],
      ['heroine', '그건 좀 아쉽네. AWAWA.', 'normal'],
      ['player', '(물리지 않는 감자. 이것도 생존이다.)'],
    ],
  },
  veggie: {
    title: '🥶 BAD END',
    subtitle: '야채칸 보관',
    lines: [
      ['narration', '{day}일째 밤.'],
      ['heroine', '음... 역시 넌 야채야.', 'normal'],
      ['heroine', '냉장고 야채칸에 넣어둘게. 언젠가 먹을지도.', 'normal'],
      ['effect', 'flash'],
      ['narration', '딸깍. 차갑고 어두운 야채칸. 옆에는 당근과 브로콜리가 있었다.'],
      ['player', '(...안녕, 당근.)'],
    ],
  },
  eaten: {
    title: '🍽️ BAD END',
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
