/* =====================================================================
   art.js — 내장 그림 (피카소풍 삐뚤빼뚤 SVG)

   ★ 내 그림으로 바꾸고 싶다면 이 파일을 고칠 필요 없어요!
     data.js의 IMAGES에 그림 파일 경로를 적으면 그게 우선으로 쓰입니다.

   이 파일은 "그림 파일이 없을 때 대신 보여줄 그림"을 SVG 코드로 그린 거예요.
   SVG 기초:
     <path d="M x y ...">  선/도형 (M=시작점, L=직선, C/Q=곡선, Z=닫기)
     <circle cx cy r>       원      <ellipse cx cy rx ry>  타원
     fill = 채우기 색,  stroke = 테두리 색
   좌표는 왼쪽 위가 (0,0), 오른쪽/아래로 갈수록 숫자가 커져요.

   삐뚤빼뚤한 느낌은 "wobble" 필터(feTurbulence + feDisplacementMap)가
   선을 살짝 흔들어서 만든 거예요. scale 숫자를 키우면 더 삐뚤어집니다.
   ===================================================================== */

// 공통: 손그림처럼 흔들리는 필터. id가 그림마다 달라야 서로 안 꼬임.
function wobbleFilter(id, scale = 6, seed = 3) {
  return `<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%">
    <feTurbulence type="fractalNoise" baseFrequency="0.025" numOctaves="2" seed="${seed}"/>
    <feDisplacementMap in="SourceGraphic" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/>
  </filter>`;
}

// 공통 색
const INK = '#2b1a0e';     // 테두리 선 색 (진한 갈색)
const GOLD = '#e8c14a';    // 금 피어싱
const SILVER = '#d3d7dc';  // 은 피어싱

/* ---------------------------------------------------------------
   바위너구리 (히로인) — face: 'normal' | 'happy' | 'angry'
   얼굴 부위(눈/눈썹/입)만 표정마다 다르고 나머지는 공통.
   피카소 포인트: 왼눈은 크고 높게(정면), 오른눈은 작고 낮게(옆모습),
               코는 삼각형으로 비뚤게, 얼굴 반쪽은 다른 색 면으로 분할.
   --------------------------------------------------------------- */
const HEAD_PATH = 'M92 175 C85 100 145 58 212 62 C292 66 335 118 322 192 C312 258 262 292 196 290 C128 288 98 242 92 175 Z';

// 표정별 얼굴 부위
const HEROINE_FACES = {
  normal: `
    <!-- 왼눈 (정면, 크게) -->
    <ellipse cx="148" cy="148" rx="28" ry="32" fill="#fff"/>
    <circle cx="154" cy="153" r="15" fill="#2a1a3a" stroke="none"/>
    <circle cx="160" cy="145" r="5" fill="#fff" stroke="none"/>
    <path d="M122 130 L108 120 M131 120 L122 105 M145 116 L143 100" fill="none" stroke-width="4"/>
    <!-- 오른눈 (옆모습 아몬드형, 작고 낮게) -->
    <path d="M240 174 Q268 148 298 170 Q268 190 240 174 Z" fill="#fff"/>
    <circle cx="274" cy="171" r="9" fill="#2a1a3a" stroke="none"/>
    <circle cx="277" cy="167" r="3" fill="#fff" stroke="none"/>
    <path d="M296 166 L312 156" fill="none" stroke-width="4"/>
    <!-- 눈썹 -->
    <path d="M118 108 Q148 92 178 106" fill="none" stroke-width="6"/>
    <path d="M244 146 Q270 134 300 148" fill="none" stroke-width="5"/>
    <!-- 입 (물결 + 립 피어싱) -->
    <path d="M186 268 Q204 278 216 266 Q230 256 244 270" fill="none" stroke-width="4"/>
    <circle cx="188" cy="279" r="7" fill="none" stroke="${GOLD}" stroke-width="3.5"/>`,

  happy: `
    <!-- 웃는 눈 ^ ^ (크기, 높이 일부러 다르게) -->
    <path d="M118 158 Q148 116 178 158" fill="none" stroke-width="8"/>
    <path d="M122 132 L110 120 M136 122 L130 106" fill="none" stroke-width="4"/>
    <path d="M244 178 Q270 150 298 176" fill="none" stroke-width="6"/>
    <!-- 올라간 눈썹 -->
    <path d="M116 100 Q148 78 180 96" fill="none" stroke-width="6"/>
    <path d="M246 140 Q272 124 302 140" fill="none" stroke-width="5"/>
    <!-- 활짝 웃는 입 -->
    <path d="M178 262 Q212 306 252 260 Q214 272 178 262 Z" fill="#7a1f2b"/>
    <path d="M198 280 Q214 296 232 280 Q214 274 198 280 Z" fill="#f07a8a" stroke="none"/>
    <circle cx="180" cy="274" r="7" fill="none" stroke="${GOLD}" stroke-width="3.5"/>
    <!-- 하트 둥둥 -->
    <path transform="translate(62 92) rotate(-15) scale(1.3)" d="M0 0 C-10 -12 -25 0 0 18 C25 0 10 -12 0 0 Z" fill="#ff5c8a"/>
    <path transform="translate(352 172) rotate(12)" d="M0 0 C-10 -12 -25 0 0 18 C25 0 10 -12 0 0 Z" fill="#ff5c8a"/>
    <path transform="translate(330 40) rotate(20) scale(.8)" d="M0 0 C-10 -12 -25 0 0 18 C25 0 10 -12 0 0 Z" fill="#ff8fb0"/>`,

  angry: `
    <!-- 찌푸린 눈 (빨간 눈동자) -->
    <path d="M120 150 L180 140 Q162 178 130 170 Z" fill="#fff"/>
    <circle cx="156" cy="155" r="8" fill="#c0182a" stroke="none"/>
    <path d="M242 174 L300 160 Q282 192 252 188 Z" fill="#fff"/>
    <circle cx="272" cy="176" r="6" fill="#c0182a" stroke="none"/>
    <!-- V자 눈썹 -->
    <path d="M112 112 L184 136" fill="none" stroke-width="10"/>
    <path d="M238 156 L304 134" fill="none" stroke-width="9"/>
    <!-- 이빨 드러낸 입: 바위너구리 특유의 엄니 2개 + 들쭉날쭉 아랫니 -->
    <path d="M168 254 Q212 238 258 252 L264 302 Q216 324 172 300 Z" fill="#4a0d14"/>
    <path d="M188 251 L198 292 L211 248 Z" fill="#fffbe8"/>
    <path d="M220 247 L232 290 L244 249 Z" fill="#fffbe8"/>
    <path d="M174 300 L186 284 L198 304 L210 286 L222 307 L234 288 L246 304 L258 290 L263 302 Q216 323 174 300 Z" fill="#fffbe8"/>
    <circle cx="170" cy="272" r="7" fill="none" stroke="${GOLD}" stroke-width="3.5"/>
    <!-- 빡침 마크 💢 -->
    <g transform="translate(318 58) rotate(10)" stroke="#e0203a" stroke-width="7" fill="none">
      <path d="M-16 -5 Q-5 -5 -5 -16 M5 -16 Q5 -5 16 -5 M16 5 Q5 5 5 16 M-5 16 Q-5 5 -16 5"/>
    </g>
    <!-- 김 모락모락 -->
    <path d="M70 60 q-10 -14 2 -26 q12 -12 0 -24" fill="none" stroke="#fff" stroke-width="5" opacity=".8"/>`,
};

function heroineSVG(face = 'normal') {
  const facePart = HEROINE_FACES[face] || HEROINE_FACES.normal;
  return `
<svg viewBox="0 0 400 450" xmlns="http://www.w3.org/2000/svg" class="art">
  <defs>
    ${wobbleFilter('wob-hero', 6, 3)}
    <clipPath id="clip-hero-head"><path d="${HEAD_PATH}"/></clipPath>
  </defs>
  <g filter="url(#wob-hero)" stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">

    <!-- ① 몸통 -->
    <path d="M70 452 C60 362 110 300 200 298 C300 296 345 362 335 452 Z" fill="#9c7650"/>
    <path d="M150 452 L168 340 L252 332 L278 452 Z" fill="#c9a77c"/>          <!-- 배 (각진 면) -->
    <ellipse cx="148" cy="402" rx="24" ry="16" fill="#7a5a3a"/>               <!-- 앞발 왼쪽 -->
    <ellipse cx="258" cy="412" rx="18" ry="20" fill="#86643f"/>               <!-- 앞발 오른쪽 (크기 다름) -->

    <!-- ② 초커 목걸이 + 링 -->
    <path d="M128 292 Q200 320 282 288" fill="none" stroke="#1d1d1d" stroke-width="12"/>
    <circle cx="206" cy="318" r="10" fill="none" stroke="${SILVER}" stroke-width="4"/>

    <!-- ③ 귀 (좌우 모양 다르게) + 귀 피어싱 -->
    <path d="M100 124 C76 82 118 56 144 92 Z" fill="#8a6440"/>
    <path d="M282 84 C306 38 350 66 332 118 Z" fill="#a07a52"/>
    <circle cx="96" cy="114" r="10" fill="none" stroke="${GOLD}" stroke-width="4"/>
    <circle cx="104" cy="127" r="7" fill="none" stroke="${GOLD}" stroke-width="3.5"/>
    <circle cx="318" cy="66" r="4.5" fill="${SILVER}" stroke-width="2"/>
    <circle cx="328" cy="82" r="4.5" fill="${SILVER}" stroke-width="2"/>
    <circle cx="333" cy="99" r="4.5" fill="${SILVER}" stroke-width="2"/>
    <path d="M332 112 Q346 136 326 152" fill="none" stroke="${SILVER}" stroke-width="3" stroke-dasharray="4 5"/>

    <!-- ④ 머리 + 피카소식 색면 분할 -->
    <path d="${HEAD_PATH}" fill="#b58b5f"/>
    <g clip-path="url(#clip-hero-head)" stroke="none">
      <path d="M205 50 L340 90 L340 300 L190 300 L215 180 Z" fill="#8e6741"/>
      <path d="M70 200 L150 232 L120 300 L70 300 Z" fill="#d6b082" opacity=".8"/>
      <path d="M130 60 L200 62 L170 110 Z" fill="#c79c6c" opacity=".8"/>
    </g>
    <path d="${HEAD_PATH}" fill="none"/>

    <!-- ⑤ 앞머리 뾰족 털 + 옷핀 머리핀 -->
    <path d="M168 68 L178 30 L194 63 L214 20 L222 64 L246 40 L240 72" fill="#6b4a2c"/>
    <g transform="rotate(-25 258 76)">
      <rect x="236" y="70" width="46" height="9" rx="4.5" fill="${SILVER}" stroke-width="3"/>
      <circle cx="285" cy="74.5" r="7" fill="none" stroke="${SILVER}" stroke-width="3.5"/>
    </g>

    <!-- ⑥ 볼터치 -->
    <ellipse cx="132" cy="214" rx="20" ry="11" fill="#f08aa0" stroke="none" opacity=".75"/>
    <ellipse cx="292" cy="226" rx="14" ry="9" fill="#f08aa0" stroke="none" opacity=".75"/>

    <!-- ⑦ 주둥이 (중심에서 일부러 비껴남) + 삼각 코 + 코 피어싱 -->
    <path d="M180 202 C175 180 250 176 258 202 C265 236 236 260 210 258 C186 256 182 226 180 202 Z" fill="#6e4b2e"/>
    <path d="M204 198 L234 191 L226 214 Z" fill="#1a0f08"/>
    <path d="M216 214 A9 9 0 1 0 232 211" fill="none" stroke="${GOLD}" stroke-width="4"/>

    <!-- ⑧ 눈썹 피어싱 (바벨) -->
    <path d="M170 94 L181 113" stroke="${SILVER}" stroke-width="3"/>
    <circle cx="170" cy="94" r="4.5" fill="${SILVER}" stroke-width="2"/>
    <circle cx="181" cy="113" r="4.5" fill="${SILVER}" stroke-width="2"/>

    <!-- ⑨ 표정 (눈/눈썹/입) -->
    ${facePart}
  </g>
</svg>`;
}

/* ---------------------------------------------------------------
   감자 (주인공) — 대사창 초상화
   --------------------------------------------------------------- */
function potatoSVG() {
  return `
<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" class="art">
  <defs>${wobbleFilter('wob-pot', 5, 7)}</defs>
  <g filter="url(#wob-pot)" stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <!-- 새싹 -->
    <path d="M108 44 Q110 22 124 14" fill="none" stroke="#3f8f3a" stroke-width="5"/>
    <path d="M124 14 Q142 6 146 22 Q132 28 124 14 Z" fill="#6cc05a" stroke-width="3"/>
    <path d="M110 30 Q92 14 84 22 Q96 36 110 30 Z" fill="#6cc05a" stroke-width="3"/>
    <!-- 몸 (울퉁불퉁) -->
    <path d="M40 112 C28 62 78 34 120 42 C168 50 182 98 166 140 C150 180 82 186 56 160 C42 148 42 130 40 112 Z" fill="#c9a066"/>
    <path d="M120 42 C168 50 182 98 166 140 L110 120 Z" fill="#b38a52" stroke="none"/>
    <!-- 감자 눈(점) -->
    <ellipse cx="60" cy="140" rx="5" ry="3" fill="#8a6a3a" stroke="none"/>
    <ellipse cx="150" cy="80" rx="4" ry="3" fill="#8a6a3a" stroke="none"/>
    <ellipse cx="140" cy="150" rx="3" ry="4" fill="#8a6a3a" stroke="none"/>
    <!-- 얼굴: 짝짝이 눈 -->
    <circle cx="76" cy="92" r="13" fill="#fff"/>
    <circle cx="80" cy="95" r="6" fill="${INK}" stroke="none"/>
    <circle cx="128" cy="110" r="8" fill="#fff"/>
    <circle cx="126" cy="111" r="4" fill="${INK}" stroke="none"/>
    <path d="M80 136 Q100 150 120 132" fill="none"/>
    <ellipse cx="62" cy="116" rx="10" ry="6" fill="#f0a0a0" stroke="none" opacity=".7"/>
  </g>
</svg>`;
}

/* ---------------------------------------------------------------
   고구마 (라이벌) — 선글라스 낀 자신만만한 얼굴
   --------------------------------------------------------------- */
function gogumaSVG() {
  const BODY = 'M70 30 C120 10 165 60 158 130 C152 200 130 255 88 258 C52 260 40 215 45 160 C50 110 30 50 70 30 Z';
  return `
<svg viewBox="0 0 200 270" xmlns="http://www.w3.org/2000/svg" class="art">
  <defs>
    ${wobbleFilter('wob-gog', 5, 11)}
    <clipPath id="clip-gog"><path d="${BODY}"/></clipPath>
  </defs>
  <g filter="url(#wob-gog)" stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M78 30 Q64 8 86 2" fill="none" stroke="#3f8f3a" stroke-width="5"/>
    <path d="${BODY}" fill="#b0476f"/>
    <g clip-path="url(#clip-gog)" stroke="none">
      <path d="M100 10 L170 110 L120 270 L108 120 Z" fill="#8e3558" opacity=".7"/>
      <path d="M30 200 L80 190 L70 270 L30 270 Z" fill="#d06a90" opacity=".6"/>
    </g>
    <path d="${BODY}" fill="none"/>
    <!-- 선글라스 -->
    <path d="M48 104 L100 98 L98 128 Q74 142 54 126 Z" fill="#1d1d1d"/>
    <path d="M108 100 L156 106 L148 132 Q124 142 110 128 Z" fill="#1d1d1d"/>
    <path d="M98 106 L110 106" stroke-width="5"/>
    <path d="M60 108 L72 118 M118 106 L128 114" stroke="#fff" stroke-width="3"/>
    <!-- 비웃는 입 -->
    <path d="M68 176 Q100 190 132 164" fill="none" stroke-width="5"/>
    <path d="M128 160 L136 170" stroke-width="4"/>
    <ellipse cx="60" cy="150" rx="10" ry="6" fill="#ff8fb0" stroke="none" opacity=".7"/>
  </g>
</svg>`;
}

/* ---------------------------------------------------------------
   옥수수 (라이벌) — 알갱이가 반짝반짝
   알갱이는 반복문(for)으로 격자 모양으로 찍어요.
   --------------------------------------------------------------- */
function cornSVG() {
  let kernels = '';
  const colors = ['#ffd23f', '#ffbf1f', '#ffe680'];
  for (let y = 66; y <= 228; y += 17) {
    const t = (y - 148) / 96;
    const w = 50 * Math.sqrt(Math.max(0, 1 - t * t)); // 타원 안쪽만 찍기
    for (let x = 100 - w + 9; x <= 100 + w - 9; x += 17) {
      const col = colors[Math.abs(Math.round(x + y * 1.3)) % 3];
      kernels += `<rect x="${(x - 7).toFixed(1)}" y="${y - 7}" width="14" height="14" rx="5" fill="${col}" stroke-width="2"/>`;
    }
  }
  return `
<svg viewBox="0 0 200 270" xmlns="http://www.w3.org/2000/svg" class="art">
  <defs>${wobbleFilter('wob-corn', 5, 17)}</defs>
  <g filter="url(#wob-corn)" stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <ellipse cx="100" cy="148" rx="56" ry="100" fill="#f5b800"/>
    ${kernels}
    <!-- 껍질 잎 -->
    <path d="M100 262 C34 248 16 160 44 86 C56 170 72 222 100 262 Z" fill="#5da84a"/>
    <path d="M100 262 C172 244 188 150 160 66 C150 160 130 220 100 262 Z" fill="#78c060"/>
    <!-- 반짝이 -->
    <path d="M34 50 L40 64 L54 70 L40 76 L34 90 L28 76 L14 70 L28 64 Z" fill="#fff6a0" stroke-width="2"/>
    <path d="M170 30 L174 40 L184 44 L174 48 L170 58 L166 48 L156 44 L166 40 Z" fill="#fff6a0" stroke-width="2"/>
    <!-- 얼굴 -->
    <circle cx="80" cy="128" r="16" fill="#fff"/>
    <circle cx="84" cy="131" r="7" fill="${INK}" stroke="none"/>
    <path d="M84 120 l2 5 5 1 -5 2 -2 5 -2 -5 -5 -2 5 -1 Z" fill="#fff" stroke="none"/>
    <circle cx="126" cy="142" r="11" fill="#fff"/>
    <circle cx="124" cy="143" r="5" fill="${INK}" stroke="none"/>
    <path d="M76 184 Q104 200 130 174" fill="#fff" stroke-width="4"/>
  </g>
</svg>`;
}

/* ---------------------------------------------------------------
   밤 (라이벌) — 밤송이 가시 머리 = "가시 피어싱" 펑크족
   가시는 반복문으로 머리 둘레에 삐죽삐죽 찍어요.
   --------------------------------------------------------------- */
function chestnutSVG() {
  let spikes = '';
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI * (1.05 + i * 0.075);              // 머리 위쪽 반원을 따라
    const len = 30 + (i % 3) * 12;                       // 길이를 들쭉날쭉하게
    const x1 = 100 + Math.cos(a) * 62, y1 = 112 + Math.sin(a) * 54;
    const x2 = 100 + Math.cos(a) * (62 + len), y2 = 112 + Math.sin(a) * (54 + len);
    spikes += `<path d="M${(x1 - 6).toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)} L${(x1 + 6).toFixed(1)} ${(y1 + 4).toFixed(1)} Z" fill="#6f8f2a"/>`;
  }
  const BODY = 'M100 52 C150 54 176 120 168 178 C160 236 128 262 98 260 C64 258 34 230 32 172 C30 112 52 50 100 52 Z';
  return `
<svg viewBox="0 0 200 270" xmlns="http://www.w3.org/2000/svg" class="art">
  <defs>
    ${wobbleFilter('wob-chest', 5, 23)}
    <clipPath id="clip-chest"><path d="${BODY}"/></clipPath>
  </defs>
  <g filter="url(#wob-chest)" stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    ${spikes}
    <path d="${BODY}" fill="#7a4424"/>
    <g clip-path="url(#clip-chest)" stroke="none">
      <path d="M100 40 L190 120 L170 280 L110 150 Z" fill="#5c3018" opacity=".8"/>
      <path d="M20 200 Q100 186 190 206 L190 280 L20 280 Z" fill="#d9b37a"/>
    </g>
    <path d="${BODY}" fill="none"/>
    <path d="M30 202 Q100 186 170 204" fill="none" stroke-width="3"/>
    <!-- 반쯤 감은 시크한 눈 (짝짝이) -->
    <path d="M58 128 Q74 116 92 128 Q74 136 58 128 Z" fill="#fff"/>
    <circle cx="80" cy="128" r="6" fill="${INK}" stroke="none"/>
    <path d="M56 122 L94 118" stroke-width="5"/>
    <circle cx="132" cy="140" r="12" fill="#fff"/>
    <circle cx="135" cy="142" r="5" fill="${INK}" stroke="none"/>
    <!-- 눈썹 피어싱 + 삐죽 입 -->
    <circle cx="146" cy="120" r="5" fill="none" stroke="${SILVER}" stroke-width="3"/>
    <path d="M82 172 L104 168 L118 176" fill="none" stroke-width="4"/>
    <path d="M100 186 L104 196 L108 186" fill="#fffbe8" stroke-width="2"/>
  </g>
</svg>`;
}

/* ---------------------------------------------------------------
   호박 (라이벌) — 왕관 쓴 귀족 호박. 줄무늬는 일부러 비대칭!
   --------------------------------------------------------------- */
function pumpkinSVG() {
  return `
<svg viewBox="0 0 200 270" xmlns="http://www.w3.org/2000/svg" class="art">
  <defs>${wobbleFilter('wob-pump', 5, 29)}</defs>
  <g filter="url(#wob-pump)" stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <!-- 꼭지 + 왕관 -->
    <path d="M96 86 Q92 64 104 52 L112 58 Q104 70 108 88 Z" fill="#5b7a2a"/>
    <path d="M70 62 L76 30 L92 50 L102 22 L114 48 L128 26 L132 62 Z" fill="${GOLD}"/>
    <circle cx="102" cy="40" r="4" fill="#e0203a" stroke-width="2"/>
    <!-- 몸통: 비뚤어진 골 여러 개 -->
    <ellipse cx="100" cy="170" rx="88" ry="86" fill="#f08a24"/>
    <path d="M100 86 C62 100 58 240 100 256 C140 236 136 100 100 86 Z" fill="#f6a03a"/>
    <path d="M60 96 C20 130 26 228 70 250" fill="none"/>
    <path d="M140 94 C186 120 184 224 132 252" fill="none"/>
    <path d="M100 86 C80 140 84 210 100 256" fill="none" stroke-width="3"/>
    <path d="M30 150 L80 120 L60 220 Z" fill="#d96f14" stroke="none" opacity=".6"/>
    <!-- 외알 안경 낀 눈 + 콧수염 -->
    <circle cx="70" cy="160" r="14" fill="#fff"/>
    <circle cx="73" cy="162" r="6" fill="${INK}" stroke="none"/>
    <path d="M118 170 Q134 156 150 170 Q134 178 118 170 Z" fill="#fff"/>
    <circle cx="136" cy="169" r="5" fill="${INK}" stroke="none"/>
    <circle cx="136" cy="169" r="18" fill="none" stroke="${GOLD}" stroke-width="3"/>
    <path d="M154 178 Q162 200 150 220" fill="none" stroke="${GOLD}" stroke-width="2"/>
    <path d="M70 204 Q90 192 102 204 Q114 192 134 204 Q116 214 102 208 Q86 216 70 204 Z" fill="#4a2a12"/>
  </g>
</svg>`;
}

/* ---------------------------------------------------------------
   배경 — 노을 진 바위 언덕 (각진 면으로 쪼갠 바위)
   --------------------------------------------------------------- */
function backgroundSVG() {
  return `
<svg viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" class="art">
  <defs>
    <linearGradient id="sky-grad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffb3a7"/>
      <stop offset=".55" stop-color="#ffd59e"/>
      <stop offset="1" stop-color="#f7e3b5"/>
    </linearGradient>
    ${wobbleFilter('wob-bg', 8, 5)}
  </defs>
  <rect width="960" height="540" fill="url(#sky-grad)"/>
  <g filter="url(#wob-bg)" stroke="${INK}" stroke-width="4" stroke-linejoin="round">
    <!-- 해 (반쪽만 다른 색) -->
    <circle cx="770" cy="118" r="70" fill="#ff8a5c"/>
    <path d="M770 48 A70 70 0 0 1 770 188 Z" fill="#ff6b4a" stroke="none"/>
    <!-- 구름 -->
    <path d="M90 110 q20 -40 60 -20 q30 -30 60 0 q40 0 30 30 Z" fill="#fff3e6"/>
    <path d="M520 70 q15 -28 45 -14 q25 -22 48 2 q30 2 20 24 Z" fill="#fff3e6"/>
    <!-- 먼 언덕 -->
    <path d="M0 360 L180 290 L380 340 L560 280 L760 330 L960 290 L960 540 L0 540 Z" fill="#d9a98a"/>
    <!-- 왼쪽 큰 바위 -->
    <path d="M-10 330 L120 250 L262 292 L332 382 L302 545 L-10 545 Z" fill="#8b7d74"/>
    <path d="M120 250 L182 332 L332 382 L262 292 Z" fill="#a89a8f"/>
    <path d="M-10 330 L120 250 L182 332 L60 420 Z" fill="#6f625a"/>
    <!-- 오른쪽 바위 -->
    <path d="M630 365 L760 280 L900 300 L970 368 L970 545 L612 545 Z" fill="#7c6f68"/>
    <path d="M760 280 L800 400 L970 368 L900 300 Z" fill="#9a8c83"/>
    <!-- 땅 -->
    <path d="M-10 438 Q480 394 970 446 L970 545 L-10 545 Z" fill="#c8a878"/>
    <path d="M300 470 L360 455 L420 478 Z M640 488 L700 470 L740 492 Z" fill="#a88a5e"/>
  </g>
</svg>`;
}

// 게임이 그림을 찾을 때 쓰는 목록 (이름 → 그림 함수)
const BUILTIN_ART = {
  heroine: heroineSVG,
  potato: potatoSVG,
  goguma: gogumaSVG,
  corn: cornSVG,
  chestnut: chestnutSVG,
  pumpkin: pumpkinSVG,
  background: backgroundSVG,
};
