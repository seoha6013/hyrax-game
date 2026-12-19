/* =====================================================================
   game.js — 게임의 "규칙/동작"

   대사나 수치는 data.js에 있어요. 이 파일은 그걸 읽어서 화면에 보여주는 엔진입니다.
   구성:
     1. 화면 요소 찾기
     2. 게임 상태 (호감도, 날짜 등 현재 값)
     3. 작은 도우미 함수들
     4. 그림 표시 (표정 바꾸기, 라이벌 등장)
     5. 연출 (울음소리 자막, +숫자 팝업, 화면 효과)
     6. 대사창 (say: 한 줄 말하기 / choose: 선택지 / playLines: 여러 줄)
     7. 호감도·스탯 변경
     8. 행동 4개 (밥/씻기/운동/공부)
     9. 라이벌 · 랜덤 사건 · 이스터에그 · 엔딩 수집
    10. 하루 흐름 → 엔딩 (gameLoop) ★ 게임 전체 순서는 여기
    11. 시작 버튼 연결

   소리는 js/sound.js에 있고, 여기서는 Sound.play('이름')으로 필요한 순간에 불러요.
   ===================================================================== */


/* ---------- 1. 화면 요소 찾기 (index.html의 id와 연결) ---------- */
const $ = (id) => document.getElementById(id);
const ui = {
  game: $('game'), bg: $('bg'), heroine: $('heroine'), rival: $('rival'),
  dialog: $('dialog'), name: $('speaker-name'), portrait: $('portrait'),
  text: $('dialog-text'), next: $('next-mark'),
  choices: $('choices'), actions: $('actions'), popups: $('popups'),
  banner: $('banner'), fx: $('fx'),
  affFill: $('aff-fill'), affNum: $('aff-num'), affGoal: $('aff-goal'),
  rivalGauge: $('rival-gauge'), rivalLabel: $('rival-label'),
  rivalFill: $('rival-fill'), rivalNum: $('rival-num'),
  dayInfo: $('day-info'), stats: $('stats'),
  title: $('title-screen'), titleArt: $('title-art'), startBtn: $('start-btn'),
  ending: $('ending-screen'), endingTitle: $('ending-title'),
  endingSub: $('ending-sub'), endingDesc: $('ending-desc'), restartBtn: $('restart-btn'),
};


/* ---------- 2. 게임 상태 ----------
   게임 도중 바뀌는 값은 전부 state에 들어 있어요.
   (브라우저 개발자도구 콘솔에서 state.affection = 90 처럼 치면 치트도 가능!) */
let state = null;

function newState() {
  const stats = {};
  for (const key in STAT_NAMES) stats[key] = 0;          // 스탯 전부 0으로 시작
  const rivals = {};
  for (const key in RIVALS) rivals[key] = RIVALS[key].startScore;
  return {
    day: 1,
    actionsLeft: SETTINGS.actionsPerDay,
    fedToday: 0,
    affection: SETTINGS.startAffection,
    stats,
    rivals,
    metRivals: {},     // 만나본 라이벌 (만난 뒤부터 HUD에 게이지 표시)
    bites: 0,          // 물린 횟수
    hitZero: false,    // 방금 호감도가 0이 됐는지
    lastAction: null,  // 바로 전에 한 행동 (같은 행동 반복 체크)
    foodCounts: {},    // 음식별로 준 횟수 (countReactions 용)
    trueCookies: 0,    // 트루 엔딩용 음식(피어싱 쿠키)을 준 횟수
    seenEvents: {},    // 이번 판에 이미 일어난 랜덤 사건
    pokes: 0,          // 🥚 바위너구리를 찌른 횟수
    secretFound: false,// 🥚 비밀 단어를 찾았는지
  };
}


/* ---------- 3. 도우미 함수 ---------- */
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// outcomes 중에서 chance 비율대로 하나 뽑기
function weightedPick(list) {
  const total = list.reduce((s, o) => s + (o.chance ?? 1), 0);
  let r = Math.random() * total;
  for (const o of list) {
    r -= (o.chance ?? 1);
    if (r <= 0) return o;
  }
  return list[list.length - 1];
}

// 대사 속 {heroine}, {day} 같은 칸을 실제 값으로 바꿔줌
function fill(text, extra = {}) {
  const vars = {
    ...SETTINGS,
    heroine: SETTINGS.heroineName,
    player: SETTINGS.playerName,
    ...(state || {}),
    ...extra,
  };
  return String(text).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
}


/* ---------- 4. 그림 표시 ---------- */

// 그림 HTML 만들기: data.js의 IMAGES에 경로가 있으면 <img>, 없으면 내장 SVG
function artHTML(key, face = 'normal') {
  const custom = key === 'heroine' ? IMAGES.heroine[face] : IMAGES[key];
  if (custom) return `<img src="${custom}" alt="${key}" draggable="false">`;
  return BUILTIN_ART[key](face);
}

// 바위너구리 표정 바꾸기
let currentFace = '';
function setFace(face) {
  if (!face || face === currentFace) return;
  currentFace = face;
  ui.heroine.innerHTML = artHTML('heroine', face);
}

// 애니메이션 다시 재생 (클래스를 뗐다 붙이는 트릭)
function animate(node, cls) {
  node.classList.remove('anim-bounce', 'anim-shake');
  void node.offsetWidth; // 브라우저에게 "리셋됐어"라고 알려줌
  node.classList.add(cls);
}

function showRival(key) {
  ui.rival.innerHTML = artHTML(key);
  ui.rival.classList.add('show');
  Sound.play('rival');           // 둥- 둥!
  state.metRivals[key] = true;
  updateHUD();
}
function hideRival() {
  ui.rival.classList.remove('show');
}


/* ---------- 5. 연출 ---------- */

// 화면에 잠깐 떠오르는 글자 (울음소리, +5 등)
function popup(text, cls, x, y) {
  const d = document.createElement('div');
  d.className = 'popup ' + cls;
  d.textContent = text;
  d.style.left = x;
  d.style.top = y;
  ui.popups.appendChild(d);
  setTimeout(() => d.remove(), 1700);
}

// 울음소리 "AWAWA!" 자막
function cry(mood) {
  const list = CRIES[mood] || CRIES.normal;
  const x = 38 + Math.random() * 24 + '%';
  const y = 10 + Math.random() * 12 + '%';
  popup(pick(list), 'cry cry-' + mood, x, y);
  Sound.play('cry_' + mood);     // 아와와 목소리
}

// 화면 효과: 'flash' | 'bite' | 'eaten' | 'hearts'
function doEffect(name) {
  if (name === 'hearts') {
    Sound.play('hearts');
    for (let i = 0; i < 14; i++) {
      setTimeout(() => popup('♥', 'heart-fx', Math.random() * 100 + '%', 60 + Math.random() * 30 + '%'), i * 90);
    }
    return;
  }
  ui.fx.className = '';
  void ui.fx.offsetWidth;
  ui.fx.className = 'fx-' + name;
  if (name === 'eaten') Sound.stopBgm();  // 먹힐 땐 음악이 뚝 끊김
  Sound.play(name);              // 'bite' → 콱!, 'eaten' → 와작와작
  if (name === 'bite' || name === 'eaten') animate(ui.game, 'anim-shake');
}

// 하루 시작 배너 "DAY 2"
async function showBanner(text) {
  ui.banner.textContent = text;
  ui.banner.classList.remove('show');
  void ui.banner.offsetWidth;
  ui.banner.classList.add('show');
  Sound.play('banner');
  await sleep(1300);
}


/* ---------- 6. 대사창 ---------- */

// 화면을 클릭하면 실행될 함수 (지금 대사 넘기기용). 없으면 null.
let advance = null;

function speakerInfo(key) {
  if (key === 'heroine') return { name: SETTINGS.heroineName, portrait: null };
  if (key === 'player') return { name: SETTINGS.playerName, portrait: 'potato' };
  if (RIVALS[key]) return { name: RIVALS[key].name, portrait: key };
  return { name: '', portrait: null }; // narration (해설)
}

// 이름표·초상화 세팅
function setSpeaker(key) {
  const info = speakerInfo(key);
  ui.name.textContent = info.name;
  ui.name.hidden = !info.name;
  ui.dialog.className = 'sp-' + key;
  if (info.portrait) {
    ui.portrait.innerHTML = artHTML(info.portrait);
    ui.dialog.classList.add('has-portrait');
  } else {
    ui.portrait.innerHTML = '';
  }
}

// 한 줄 말하기. 클릭할 때까지 기다림 (await say(...))
function say(speaker, text, face) {
  return new Promise((resolve) => {
    if (speaker === 'heroine') {
      setFace(face);
      if (/AWA/i.test(text)) cry(face === 'angry' ? 'angry' : face === 'happy' ? 'happy' : 'normal');
    }
    setSpeaker(speaker);
    const full = fill(text);
    ui.next.hidden = true;

    let i = 0;
    let timer = null;
    // 글자를 전부 보여주고, 다음 클릭에 넘어가도록 준비
    const finish = () => {
      clearInterval(timer);
      ui.text.textContent = full;
      ui.next.hidden = false;
      advance = () => { advance = null; resolve(); };
    };

    if (SETTINGS.typingSpeed <= 0) return finish();
    ui.text.textContent = '';
    timer = setInterval(() => {
      i++;
      ui.text.textContent = full.slice(0, i);
      if (full[i - 1] !== ' ') Sound.blip(speaker); // 타이핑 소리 (말하는 캐릭터마다 다름)
      if (i >= full.length) finish();
    }, SETTINGS.typingSpeed);
    advance = finish; // 타이핑 중에 클릭하면 → 한 번에 다 보여주기
  });
}

// 대사 목록을 순서대로 재생 (특수 명령 show/hide/effect 처리 포함)
async function playLines(lines = []) {
  for (const [who, text, face] of lines) {
    if (who === 'show') { showRival(text); continue; }
    if (who === 'hide') { hideRival(); continue; }
    if (who === 'effect') { doEffect(text); continue; }
    await say(who, text, face);
  }
}

// 선택지 띄우기 → 고른 번호(0, 1, 2...)를 돌려줌
function choose(options) {
  return new Promise((resolve) => {
    ui.next.hidden = true;
    ui.choices.innerHTML = '';
    options.forEach((opt, idx) => {
      const b = document.createElement('button');
      b.className = 'choice';
      b.textContent = fill(opt.text);
      b.style.setProperty('--tilt', (Math.random() * 2.4 - 1.2).toFixed(2) + 'deg'); // 삐뚤빼뚤
      b.onclick = () => {
        Sound.play('select');
        ui.choices.hidden = true;
        resolve(idx);
      };
      ui.choices.appendChild(b);
    });
    ui.choices.hidden = false;
  });
}

// 화면 아무 데나 클릭 / 스페이스 / 엔터 → 대사 넘기기
ui.game.addEventListener('click', (e) => {
  if (e.target.closest('button')) return; // 버튼 클릭은 제외
  if (advance) { Sound.play('click'); advance(); }
});
document.addEventListener('keydown', (e) => {
  if ((e.key === ' ' || e.key === 'Enter') && advance) {
    e.preventDefault();
    Sound.play('click');
    advance();
  }
});


/* ---------- 7. 호감도·스탯 변경 ---------- */

// 호감도 바꾸기: 표정, 울음소리, +숫자 팝업까지 한 번에
function changeAffection(delta) {
  if (!delta) return;
  state.affection = clamp(state.affection + delta, 0, SETTINGS.maxAffection);
  if (delta > 0) {
    setFace('happy');
    Sound.play('up');               // 띠리링
    animate(ui.heroine, 'anim-bounce');
    cry('happy');
    popup(`♥ +${delta}`, 'delta up', '50%', '42%');
  } else {
    setFace('angry');
    Sound.play('down');             // 뿌우웅
    animate(ui.heroine, 'anim-shake');
    cry('angry');
    popup(`💔 ${delta}`, 'delta down', '50%', '42%');
    if (state.affection === 0) state.hitZero = true;
  }
  updateHUD();
}

function gainStat(stat, amount) {
  state.stats[stat] += amount;
  Sound.play('stat');
  popup(`${STAT_NAMES[stat]} +${amount}`, 'delta stat', '24%', '50%');
  updateHUD();
}

function changeRival(key, delta) {
  if (!delta) return;
  state.rivals[key] = clamp(state.rivals[key] + delta, 0, SETTINGS.maxAffection);
  popup(`${RIVALS[key].icon} ${delta > 0 ? '+' : ''}${delta}`, 'delta rival', '20%', '30%');
  updateHUD();
}

// 호감도가 0이 됐으면 물림. biteLimit번 물리면 true (= 게임 오버)
async function checkBite() {
  if (!state.hitZero) return false;
  state.hitZero = false;
  state.bites++;
  updateHUD();
  doEffect('bite');
  await playLines(STORY.bite);
  if (state.bites >= SETTINGS.biteLimit) return true;   // 한계 도달 → 먹힘
  await playLines(STORY.biteWarning || []);            // 아직 기회 있음
  return false;
}

// 만나본 라이벌 중 점수가 가장 높은 라이벌 이름 (아무도 안 만났으면 null)
function topRival() {
  let best = null;
  for (const k in state.metRivals) {
    if (!best || state.rivals[k] > state.rivals[best]) best = k;
  }
  return best;
}

// 화면 위쪽 상태창(HUD) 새로 그리기
function updateHUD() {
  const max = SETTINGS.maxAffection;
  ui.affFill.style.width = (state.affection / max) * 100 + '%';
  ui.affNum.textContent = state.affection;
  ui.affGoal.style.left = (SETTINGS.happyEndingMin / max) * 100 + '%';

  // 라이벌 게이지: 만나본 라이벌 중 점수가 제일 높은 라이벌을 보여줌
  const rk = topRival();
  ui.rivalGauge.hidden = !rk;
  if (rk) {
    ui.rivalLabel.textContent = `${RIVALS[rk].icon} ${RIVALS[rk].name}`;
    ui.rivalFill.style.width = (state.rivals[rk] / max) * 100 + '%';
    ui.rivalNum.textContent = state.rivals[rk];
  }

  const dots = '●'.repeat(state.actionsLeft) + '○'.repeat(SETTINGS.actionsPerDay - state.actionsLeft);
  const bites = state.bites ? ` · 🦷 ${state.bites}/${SETTINGS.biteLimit}` : '';
  ui.dayInfo.textContent = `DAY ${state.day}/${SETTINGS.totalDays} · 행동 ${dots}${bites}`;

  ui.stats.textContent = Object.keys(STAT_NAMES)
    .map((k) => `${STAT_NAMES[k]} ${state.stats[k]}`).join('  ');
}


/* ---------- 8. 행동 4개 ---------- */

// 오른쪽 행동 버튼 만들기 (data.js의 ACTIONS 순서대로)
let actionResolver = null;
function buildActionButtons() {
  ui.actions.innerHTML = '';
  for (const key in ACTIONS) {
    const act = ACTIONS[key];
    const b = document.createElement('button');
    b.className = 'action-btn';
    b.dataset.action = key;
    b.innerHTML = `<span class="icon">${act.icon}</span><span class="label">${act.label}</span><span class="sub"></span>`;
    b.onclick = () => { if (actionResolver && !b.disabled) { Sound.play('select'); actionResolver(key); } };
    ui.actions.appendChild(b);
  }
}

// 행동 버튼을 누를 때까지 기다림 → 누른 행동 이름('feed' 등)을 돌려줌
function waitForAction() {
  setFace('normal');
  setSpeaker('narration');
  ui.text.textContent = fill(STORY.actionPrompt, { left: state.actionsLeft });
  ui.next.hidden = true;

  ui.actions.querySelectorAll('.action-btn').forEach((b) => {
    const isFull = b.dataset.action === 'feed' && state.fedToday >= SETTINGS.feedPerDay;
    b.disabled = isFull;
    b.querySelector('.sub').textContent = isFull ? ACTIONS.feed.fullLabel : '';
  });
  ui.actions.classList.add('active');

  return new Promise((resolve) => {
    actionResolver = (key) => {
      actionResolver = null;
      ui.actions.classList.remove('active');
      resolve(key);
    };
  });
}

// 밥 주기: 음식 선택지 고르기
function pickFoods(count, minVeggies) {
  const veggies = shuffle(FOODS.filter((f) => f.kind === 'veggie')).slice(0, minVeggies);
  const rest = shuffle(FOODS.filter((f) => !veggies.includes(f))).slice(0, count - veggies.length);
  return shuffle([...veggies, ...rest]);
}

async function feedScene() {
  const act = ACTIONS.feed;
  await playLines(act.startLines);
  const menu = pickFoods(act.choiceCount, act.minVeggies);
  const idx = await choose(menu.map((f) => ({ text: `${f.icon} ${f.name}` })));
  const food = menu[idx];
  await say('player', fill(act.giveLine, { food: food.name }));
  changeAffection(food.affection);
  const count = (state.foodCounts[food.name] || 0) + 1;   // 이 음식을 몇 번째 주는지
  state.foodCounts[food.name] = count;
  if (food.trueEndFood) state.trueCookies++;
  // 반응 고르기: ① N번째 특별 반응 → ② 여러 반응 중 랜덤 → ③ lines
  const special = food.countReactions && food.countReactions[count];
  if (special) Sound.play('secret');
  await playLines(special || (food.reactions ? pick(food.reactions) : food.lines));
  state.fedToday++;
}

// 씻기기 / 운동 / 공부 (모두 같은 방식: 시작 대사 → 랜덤 결과 → 스탯 상승)
async function runAction(key) {
  if (key === 'feed') return feedScene();
  const act = ACTIONS[key];
  await playLines(act.startLines);

  // 바로 전과 같은 행동이면 지루해함 (스탯은 그래도 오름)
  if (key === state.lastAction && SETTINGS.repeatPenalty) {
    changeAffection(SETTINGS.repeatPenalty);
    if (act.stat) gainStat(act.stat, act.statGain);
    await playLines([pick(STORY.repeat)]);
    return;
  }

  const out = weightedPick(act.outcomes);
  changeAffection(out.affection);
  if (act.stat) gainStat(act.stat, act.statGain);
  await playLines(out.lines);
}


/* ---------- 9. 라이벌 · 랜덤 사건 ---------- */

// 조건 검사: need가 없으면 통과. stat이 'affection'이면 호감도로 검사
function meetsNeed(need) {
  if (!need) return true;
  const value = need.stat === 'affection' ? state.affection : state.stats[need.stat];
  return value >= need.min;
}

// 선택지 띄우고 결과 처리 (라이벌·사건 공통). count를 주면 그 개수만 랜덤으로 뽑아서 보여줌
async function runChoices(pool, rivalKey, count) {
  const options = count ? shuffle(pool).slice(0, count) : pool;
  const c = options[await choose(options)];
  const ok = meetsNeed(c.need);
  const res = ok ? c.success : (c.fail || c.success);
  if (c.need) {
    popup(ok ? '성공!' : '실패...', ok ? 'delta up' : 'delta down', '50%', '55%');
    Sound.play(ok ? 'success' : 'fail');
  }
  changeAffection(res.affection || 0);
  if (rivalKey) changeRival(rivalKey, res.rival || 0);
  await playLines(res.lines);
}

// 라이벌 등장 (등장했으면 true)
async function rivalScene() {
  let key = RIVAL_SCHEDULE[state.day];
  if (!key && state.day > 1 && Math.random() < SETTINGS.randomRivalChance) {
    const unmet = Object.keys(RIVALS).filter((k) => !state.metRivals[k]);
    key = pick(unmet.length ? unmet : Object.keys(RIVALS));   // 안 만난 라이벌 우선
  }
  if (!key) return false;

  const r = RIVALS[key];
  showRival(key);
  await playLines(r.intros ? pick(r.intros) : r.intro);   // 등장 대사 중 하나 랜덤
  await runChoices(r.choices, key, r.choiceCount || 3);
  hideRival();
  return true;
}

// 랜덤 사건 (라이벌이 안 나온 날)
async function eventScene() {
  if (state.day <= 1 || Math.random() >= SETTINGS.randomEventChance) return;
  const pool = EVENTS.filter((ev) => !state.seenEvents[ev.id]);   // 아직 안 본 사건만
  if (!pool.length) return;
  const ev = pick(pool);
  state.seenEvents[ev.id] = true;
  await playLines(ev.intro);
  await runChoices(ev.choices, null);
}


/* ---------- 9-1. 이스터에그 🥚 ---------- */

// 말풍선 팝업 (찌르기 반응 등)
function bubble(text) {
  popup(text, 'bubble', 50 + (Math.random() * 10 - 5) + '%', 30 + Math.random() * 8 + '%');
}

// ① 행동 고르는 중에 바위너구리 찌르기
function onPoke() {
  if (!state || !ui.actions.classList.contains('active')) return;  // 행동 고를 때만
  state.pokes++;
  const entry = EASTER.pokes[state.pokes];
  if (entry) {
    const [text, face] = entry;
    setFace(face);
    bubble(text);
    Sound.play('cry_' + face);
  } else {
    const face = state.pokes >= 5 ? 'angry' : 'normal';
    setFace(face);
    cry(face);
  }
  animate(ui.heroine, state.pokes >= 5 ? 'anim-shake' : 'anim-bounce');
  if (state.pokes === EASTER.pokeRewardAt) {
    Sound.play('secret');
    changeAffection(EASTER.pokeReward);
    doEffect('hearts');
  }
}

// ② 비밀 단어 타이핑
let typed = '';
function onSecretKey(e) {
  if (!state || state.secretFound || e.key.length !== 1) return;
  const word = EASTER.secretWord;
  typed = (typed + e.key.toLowerCase()).slice(-word.length);
  if (typed !== word) return;
  state.secretFound = true;
  Sound.play('secret');
  bubble(EASTER.secretWordText);
  changeAffection(EASTER.secretWordReward);
  doEffect('hearts');
}

// ③ 타이틀 화면 바위너구리 클릭
let titleClicks = 0;
function onTitleClick() {
  Sound.unlock();
  titleClicks++;
  const faces = ['happy', 'angry', 'normal'];
  const face = faces[Math.floor(titleClicks / EASTER.titleClicks) % faces.length];
  ui.titleArt.innerHTML = artHTML('heroine', face);
  Sound.play('cry_' + face);
  animate(ui.titleArt, face === 'angry' ? 'anim-shake' : 'anim-bounce');
}


/* ---------- 9-2. 엔딩 수집 (브라우저에 기억) ---------- */
const SEEN_KEY = 'hyrax-endings';
function loadSeen() {
  try { return JSON.parse(localStorage.getItem(SEEN_KEY)) || {}; } catch (e) { return {}; }
}
function saveSeen(kind) {
  const seen = loadSeen();
  seen[kind] = true;
  try { localStorage.setItem(SEEN_KEY, JSON.stringify(seen)); } catch (e) {}
}
// 엔딩 목록을 칩 모양으로 그리기 (못 본 엔딩은 ???)
function renderCollection(el, current) {
  const seen = loadSeen();
  const keys = Object.keys(ENDINGS);
  const count = keys.filter((k) => seen[k]).length;
  el.innerHTML = `<div class="col-title">엔딩 수집 ${count} / ${keys.length}</div>` +
    keys.map((k) => {
      const e = ENDINGS[k];
      const icon = [...e.title][0];                 // 제목 맨 앞 이모지
      if (!seen[k]) return `<span class="chip">❔ ???</span>`;
      return `<span class="chip seen${k === current ? ' now' : ''}">${icon} ${e.subtitle}</span>`;
    }).join('');
}


/* ---------- 10. 게임 전체 흐름 ★ ----------
   인트로 → (하루 시작 → 라이벌? → 행동 N번 → 하루 끝) × 며칠 → 엔딩 */
async function gameLoop() {
  await playLines(STORY.intro);

  for (state.day = 1; state.day <= SETTINGS.totalDays; state.day++) {
    state.actionsLeft = SETTINGS.actionsPerDay;
    state.fedToday = 0;
    state.lastAction = null;   // 날이 바뀌면 반복 체크 초기화
    updateHUD();
    await showBanner(`DAY ${state.day}`);

    // 하루 시작 인사 (호감도 구간별)
    const tier = state.affection < STORY.dayStartTiers.low ? 'low'
      : state.affection < SETTINGS.happyEndingMin ? 'mid' : 'high';
    await playLines([pick(STORY.dayStart[tier])]);

    // 라이벌 등장? 안 나오면 랜덤 사건이 일어날 수도
    if (!(await rivalScene())) await eventScene();
    if (await checkBite()) return endingScene('eaten');
    if (reachedMax()) return endingScene(happyKind());

    // 행동 N번
    while (state.actionsLeft > 0) {
      const key = await waitForAction();
      await runAction(key);
      state.lastAction = key;   // 연속 행동 체크용
      if (await checkBite()) return endingScene('eaten');
      if (reachedMax()) return endingScene(happyKind());   // 호감도 만점 → 바로 해피엔딩
      state.actionsLeft--;
      updateHUD();
    }

    // 하루 끝: 라이벌 점수 자연 증가
    await playLines(STORY.dayEnds ? pick(STORY.dayEnds) : STORY.dayEnd);
    for (const k in RIVALS) state.rivals[k] = clamp(state.rivals[k] + RIVALS[k].dailyGain, 0, SETTINGS.maxAffection);
    updateHUD();   // 오른 라이벌 점수를 상태창에도 반영
  }
  state.day = SETTINGS.totalDays;
  return endingScene(decideEnding());
}

// 호감도가 instantHappyAt(기본 100)에 닿았는지
function reachedMax() {
  return state.affection >= SETTINGS.instantHappyAt;
}

// 해피엔딩 종류: 피어싱 쿠키를 충분히 줬으면 트루 엔딩
function happyKind() {
  return state.trueCookies >= SETTINGS.trueEndCookies ? 'trueEnd' : 'happy';
}

// 엔딩 판정 (규칙을 바꾸고 싶으면 여기! 순서대로 검사해서 먼저 맞는 엔딩)
function decideEnding() {
  const a = state.affection;
  const top = topRival();
  const t = top ? state.rivals[top] : -1;

  // ① 해피 (라이벌보다 높아야 함)
  if (a >= SETTINGS.happyEndingMin && a > t) return happyKind();
  // ② 라이벌에게 밀림
  if (top && t >= a && ENDINGS[top]) return top;
  // ③ 스페셜: 가장 높은 스탯이 기준 이상이면 그 스탯의 엔딩
  let bestKey = null;
  for (const k in ENDINGS) {
    const st = ENDINGS[k].stat;
    if (st && state.stats[st] >= SETTINGS.specialStatMin &&
        (!bestKey || state.stats[st] > state.stats[ENDINGS[bestKey].stat])) bestKey = k;
  }
  if (bestKey) return bestKey;
  // ④ 친구  ⑤ 야채칸
  if (a >= SETTINGS.friendEndingMin) return 'friend';
  return 'veggie';
}

// 엔딩 음악 고르기
function endingSound(kind) {
  if (kind === 'happy' || kind === 'trueEnd') return 'end_happy';
  if (kind === 'eaten') return 'end_eaten';
  if (kind === 'friend' || ENDINGS[kind].stat) return 'end_good';
  return 'end_bad';
}

async function endingScene(kind) {
  const e = ENDINGS[kind];
  ui.actions.classList.remove('active');
  Sound.stopBgm();               // 엔딩에선 배경음악 끄기
  setFace('normal');
  await playLines(e.lines);
  hideRival();
  ui.endingTitle.textContent = e.title;
  ui.endingSub.textContent = e.subtitle;
  const top = topRival();
  ui.endingDesc.textContent = `${state.day}일째 · 최종 호감도 ${state.affection}` +
    (top ? ` · ${RIVALS[top].icon} ${RIVALS[top].name} ${state.rivals[top]}` : '');
  saveSeen(kind);
  renderCollection($('ending-collection'), kind);
  ui.ending.className = 'overlay show end-' + kind;
  Sound.play(endingSound(kind));  // 엔딩 음악
}


/* ---------- 11. 시작 ---------- */
function init() {
  ui.bg.innerHTML = artHTML('background');
  ui.titleArt.innerHTML = artHTML('heroine', 'happy');
  buildActionButtons();

  // 이스터에그 연결
  $('heroine-wrap').addEventListener('click', onPoke);
  document.addEventListener('keydown', onSecretKey);
  ui.titleArt.addEventListener('click', onTitleClick);
  const seenCount = Object.keys(loadSeen()).filter((k) => ENDINGS[k]).length;
  if (seenCount) $('title-collection').textContent = `엔딩 수집 ${seenCount} / ${Object.keys(ENDINGS).length}`;

  // 소리 버튼: 누를 때마다 켜기/끄기
  const soundBtn = $('sound-btn');
  const showMute = () => {
    soundBtn.textContent = Sound.isMuted() ? '🔇' : '🔊';
    soundBtn.classList.toggle('muted', Sound.isMuted());
  };
  showMute();
  soundBtn.onclick = () => { Sound.unlock(); Sound.toggleMute(); showMute(); };

  ui.startBtn.onclick = () => {
    Sound.unlock();               // 첫 클릭에 소리 장치 켜기 (브라우저 규칙)
    Sound.play('select');
    Sound.startBgm();
    ui.title.classList.remove('show');
    state = newState();
    currentFace = '';
    setFace('normal');
    updateHUD();
    gameLoop();
  };
  ui.restartBtn.onclick = () => location.reload(); // 새로고침 = 처음부터
}
init();
