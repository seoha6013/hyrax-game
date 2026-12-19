/* =====================================================================
   sound.js — 효과음과 배경음악

   소리 파일이 없어도 되도록, 브라우저가 직접 "삑/뽀옹" 소리를 합성해요
   (Web Audio API). 그래서 내장 소리는 전부 8비트 게임기 같은 느낌이에요.

   내 소리 파일로 바꾸고 싶으면 → data.js 의 SOUND_FILES 에 경로를 적으세요.
   음량·배경음악 켜기/끄기 → data.js 의 SOUND_SETTINGS

   다른 파일에서는 이렇게 써요:
     Sound.play('up')     효과음 하나 재생 (이름은 아래 SYNTH 목록 참고)
     Sound.blip('heroine') 대사 타이핑 소리
     Sound.startBgm() / Sound.stopBgm()   배경음악
   ===================================================================== */

const Sound = (() => {
  let ctx = null;        // 오디오 장치 (첫 클릭 때 만들어짐 — 브라우저 규칙)
  let master = null;     // 전체 볼륨 조절기
  let muted = false;     // 음소거 상태 (브라우저에 기억해 둠)
  try { muted = localStorage.getItem('hyrax-muted') === '1'; } catch (e) {}
  const fileCache = {};  // 불러온 소리 파일

  // 첫 클릭 때 호출: 브라우저는 사용자가 클릭하기 전엔 소리를 못 내게 막아요
  function unlock() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.connect(ctx.destination);
      applyVolume();
    }
    if (ctx.state === 'suspended') ctx.resume();
  }

  function applyVolume() {
    if (master) master.gain.value = muted ? 0 : SOUND_SETTINGS.master;
    if (bgmAudio) bgmAudio.volume = muted ? 0 : SOUND_SETTINGS.master * SOUND_SETTINGS.bgm;
  }

  /* ---------- 소리 재료 (악기) ---------- */

  // 음 하나: freq(Hz)에서 시작해 slide(Hz)로 미끄러지는 소리
  //   type: 'sine'(둥근) 'triangle'(부드러운) 'square'(삑삑) 'sawtooth'(거친)
  function tone(freq, dur, o = {}) {
    const t = ctx.currentTime + (o.delay || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = o.type || 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    if (o.slide) osc.frequency.exponentialRampToValueAtTime(o.slide, t + dur);
    const vol = Math.max(0.0001, (o.vol ?? 0.2) * (o.bus ?? SOUND_SETTINGS.sfx)); // 0이면 오류 나서 아주 작은 값으로
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + (o.attack || 0.01)); // 살짝 페이드인 (딱 소리 방지)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);              // 자연스럽게 사라짐
    osc.connect(g).connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  // 치익/와작 같은 잡음 소리 (filter 값이 높을수록 날카로움)
  function noise(dur, o = {}) {
    const t = ctx.currentTime + (o.delay || 0);
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len); // 점점 작아지는 잡음
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = o.filterType || 'bandpass';
    f.frequency.value = o.filter || 1500;
    const g = ctx.createGain();
    g.gain.value = (o.vol ?? 0.3) * SOUND_SETTINGS.sfx;
    src.connect(f).connect(g).connect(master);
    src.start(t);
  }

  // 음 여러 개를 차례로: notes = [주파수, ...], step = 음 간격(초)
  function arp(notes, step, o = {}) {
    notes.forEach((n, i) => n && tone(n, o.len || step * 1.4, { ...o, delay: (o.delay || 0) + i * step }));
  }

  // 바위너구리 목소리 "아-와-아-와": 올라갔다 내려가는 짧은 음절을 이어 붙임
  function voice(base, syllables, o = {}) {
    for (let i = 0; i < syllables; i++) {
      const up = i % 2 === 0;               // "아"는 올라가고 "와"는 내려감
      const f = base * (1 + Math.random() * 0.08);
      tone(up ? f : f * 1.25, o.len || 0.09, {
        type: o.type || 'square', vol: o.vol ?? 0.07,
        slide: up ? f * 1.3 : f * 0.85,
        delay: (o.delay || 0) + i * (o.gap || 0.1),
      });
    }
  }

  /* ---------- 효과음 목록 ★ 소리를 바꾸고 싶으면 여기 숫자를 바꿔보세요 ----------
     숫자는 음 높이(Hz): 262=도, 294=레, 330=미, 349=파, 392=솔, 440=라, 494=시, 523=높은 도 */
  const SYNTH = {
    click:  () => tone(700, 0.05, { type: 'triangle', vol: 0.12, slide: 950 }),           // 대사 넘기기
    select: () => arp([660, 990], 0.06, { type: 'square', vol: 0.08 }),                  // 선택지·버튼
    up:     () => arp([523, 659, 784, 1047], 0.07, { type: 'triangle', vol: 0.18 }),     // 호감도 ↑ (띠리링)
    down:   () => { tone(420, 0.35, { type: 'sawtooth', vol: 0.12, slide: 140 });        // 호감도 ↓ (뿌우웅)
                    tone(300, 0.3, { type: 'square', vol: 0.06, slide: 110, delay: 0.08 }); },
    stat:   () => { tone(784, 0.12, { type: 'sine', vol: 0.18, slide: 1175 });          // 스탯 ↑ (뾰롱)
                    tone(1568, 0.15, { type: 'sine', vol: 0.1, delay: 0.1 }); },

    // 울음소리 AWAWA (자막이 뜰 때 같이 남)
    cry_happy:  () => voice(900, 4, { delay: 0.12 }),
    cry_normal: () => voice(650, 2, { delay: 0.05, vol: 0.05 }),
    cry_angry:  () => voice(380, 5, { type: 'sawtooth', vol: 0.09, gap: 0.08, len: 0.08 }),

    bite:   () => { noise(0.12, { filter: 2500, vol: 0.5 });                              // 콱!
                    tone(220, 0.2, { type: 'square', vol: 0.15, slide: 60 }); },
    eaten:  () => { [0, 0.28, 0.56].forEach((d) => noise(0.15, { filter: 1800, vol: 0.55, delay: d })); // 와작와작와작
                    tone(120, 0.8, { type: 'sine', vol: 0.3, slide: 40, delay: 0.6 }); },
    hearts: () => { for (let i = 0; i < 8; i++) tone(1200 + Math.random() * 1200, 0.2, { type: 'sine', vol: 0.06, delay: i * 0.09 }); },
    banner: () => arp([392, 523, 659, 784], 0.09, { type: 'square', vol: 0.07 }),     // DAY 시작
    rival:  () => { tone(196, 0.3, { type: 'sawtooth', vol: 0.12 });                   // 둥- 둥! (라이벌 등장)
                    tone(185, 0.5, { type: 'sawtooth', vol: 0.12, delay: 0.32 }); },
    success: () => arp([659, 784, 1047], 0.08, { type: 'square', vol: 0.08 }),
    fail:    () => arp([392, 370, 349, 311], 0.18, { type: 'triangle', vol: 0.15, len: 0.3 }), // 뿌-뿌-뿌-뿌우

    // 엔딩 음악 (짧은 징글)
    end_happy:  () => { arp([523, 659, 784, 1047, 0, 1319], 0.14, { type: 'triangle', vol: 0.16, len: 0.3 });
                        [523, 659, 784].forEach((f) => tone(f, 1.4, { type: 'sine', vol: 0.08, delay: 0.85 })); },
    end_bad:    () => arp([440, 415, 392, 330, 0, 294], 0.28, { type: 'triangle', vol: 0.15, len: 0.45 }),
    end_good:   () => arp([392, 494, 587, 0, 523, 659], 0.16, { type: 'triangle', vol: 0.15, len: 0.35 }),
    secret:     () => { arp([784, 988, 1175, 1568, 1976], 0.06, { type: 'sine', vol: 0.12 });   // 🥚 띠링띠링~
                        arp([1568, 1976, 2349], 0.08, { type: 'square', vol: 0.04, delay: 0.35 }); },
    end_eaten:  () => arp([196, 185, 175, 131], 0.35, { type: 'sawtooth', vol: 0.1, len: 0.6 }),
  };

  // 효과음 재생: 파일 경로가 있으면 파일, 없으면 위의 합성음
  function play(name) {
    if (!ctx || muted) return;
    const file = SOUND_FILES[name];
    if (file) {
      const a = (fileCache[name] ||= new Audio(file)).cloneNode();
      a.volume = SOUND_SETTINGS.master * SOUND_SETTINGS.sfx;
      a.play().catch(() => {});
      return;
    }
    if (SYNTH[name]) SYNTH[name]();
  }

  // 대사 타이핑 소리 — 누가 말하느냐에 따라 높이가 달라요
  const BLIP = {
    heroine: { f: 900, type: 'square' },     // 바위너구리: 높고 삑삑
    player:  { f: 260, type: 'triangle' },   // 감자: 낮고 둥글둥글
    goguma:  { f: 520, type: 'sine' },       // 고구마: 달콤한 소리
    corn:    { f: 700, type: 'sawtooth' },   // 옥수수: 톡톡 튀는 소리
  };
  let lastBlip = 0;
  function blip(speaker) {
    if (!ctx || muted || !SOUND_SETTINGS.typing) return;
    const b = BLIP[speaker];
    if (!b) return;                            // 해설(narration)은 조용히
    const now = ctx.currentTime;
    if (now - lastBlip < 0.06) return;         // 너무 촘촘하면 시끄러워서 간격 두기
    lastBlip = now;
    tone(b.f * (0.95 + Math.random() * 0.1), 0.04, { type: b.type, vol: 0.05 });
  }

  /* ---------- 배경음악 ----------
     내장 BGM: 통통 튀는 짧은 멜로디를 무한 반복.
     MELODY 숫자는 피아노 건반 번호(60 = 가운데 도, 1 올라가면 반음 위), 0은 쉼표.
     한 칸 = 8분음표. 4칸씩 끊어 읽으면 편해요. */
  const MELODY = [
    72, 0, 76, 79,   77, 76, 74, 0,
    72, 74, 76, 72,  74, 0, 67, 0,
    72, 0, 76, 79,   81, 79, 77, 76,
    74, 76, 74, 71,  72, 0, 0, 0,
  ];
  const BASS = [48, 0, 55, 0, 43, 0, 50, 0, 45, 0, 52, 0, 43, 0, 47, 0]; // 4분음표 간격
  const TEMPO = 120;   // 빠르기 (1분에 몇 박)

  let bgmTimer = null, bgmAudio = null, step = 0, nextTime = 0;
  const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

  function scheduleBgm() {
    const eighth = 60 / TEMPO / 2;
    while (nextTime < ctx.currentTime + 0.2) {      // 0.2초 앞까지 미리 예약
      const o = { bus: SOUND_SETTINGS.bgm, delay: nextTime - ctx.currentTime };
      const m = MELODY[step % MELODY.length];
      if (m) tone(midi(m), eighth * 0.9, { ...o, type: 'square', vol: 0.05 });
      if (step % 2 === 0) {
        const b = BASS[(step / 2) % BASS.length];
        if (b) tone(midi(b), eighth * 1.8, { ...o, type: 'triangle', vol: 0.12 });
      }
      step++;
      nextTime += eighth;
    }
  }

  function startBgm() {
    if (!ctx || !SOUND_SETTINGS.bgmOn) return;
    stopBgm();
    if (SOUND_FILES.bgm) {                       // 내 음악 파일이 있으면 그걸 반복 재생
      bgmAudio = new Audio(SOUND_FILES.bgm);
      bgmAudio.loop = true;
      applyVolume();
      bgmAudio.play().catch(() => {});
      return;
    }
    step = 0;
    nextTime = ctx.currentTime + 0.1;
    bgmTimer = setInterval(() => { if (!muted) scheduleBgm(); else nextTime = ctx.currentTime; }, 50);
  }

  function stopBgm() {
    clearInterval(bgmTimer);
    bgmTimer = null;
    if (bgmAudio) { bgmAudio.pause(); bgmAudio = null; }
  }

  // 음소거 켜기/끄기 → 바뀐 상태(true = 음소거)를 돌려줌
  function toggleMute() {
    muted = !muted;
    try { localStorage.setItem('hyrax-muted', muted ? '1' : '0'); } catch (e) {}
    applyVolume();
    return muted;
  }

  return { unlock, play, blip, startBgm, stopBgm, toggleMute, isMuted: () => muted };
})();
