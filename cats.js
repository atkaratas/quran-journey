/* 100 cat stickers — 5 scenes x 20 variants.
   Vector, deterministic, self-contained. Scenes: fish / eat / walk / trip / friend.
   Layout rule: props keep out of the head box (x 64..136, y 52..124) so nothing
   pokes the cat's face. */
(function () {
  'use strict';

  const FURS = [
    ['#F6C67F', '#D79C4E'], ['#EFE4D2', '#CFBFA6'], ['#C3CAD2', '#98A2AC'],
    ['#F3D9CB', '#D6A691'], ['#94826F', '#6E5F50'], ['#FFFFFF', '#DED7CB'],
    ['#5B5B5F', '#3A3A3E'], ['#D9A35F', '#B47E40'], ['#C9D5B0', '#A3B389'],
    ['#F2E3A6', '#D3C07C']
  ];
  const EYES = ['#4E8C3A', '#3D7DB8', '#C89B2C', '#2F6B57', '#8A5A2B'];
  const COLLARS = ['#1F7A5E', '#C0392B', '#2D6CDF', '#A35BB5', '#D07A1E', '#2A9D8F'];
  const SCENES = ['fish', 'eat', 'walk', 'trip', 'friend'];

  const rnd = seed => () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };

  /* ---------------- small helpers ---------------- */
  const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#FFFFFF" opacity=".92">
      <ellipse cx="0" cy="6" rx="19" ry="10"/>
      <ellipse cx="16" cy="2" rx="15" ry="11"/>
      <ellipse cx="-15" cy="2" rx="13" ry="8"/>
    </g>`;
  const sun = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFD98A"/>`;
  const heart = (x, y, s, col) => `<path d="M${x} ${y} c-6 -8 -18 -2 -10 7 c5 6 10 9 10 9 c0 0 5 -3 10 -9 c8 -9 -4 -15 -10 -7z"
      transform="translate(0 0)" fill="${col || '#F2789A'}" transform-origin="${x} ${y}" stroke="none"
      style="transform-box:fill-box;transform-origin:center;transform:scale(${s || 1})" opacity=".95"/>`;

  /* ---------------- face ---------------- */
  function eyesPair(x1, x2, cy, eye, shades) {
    if (shades) {
      return `<g>
        <rect x="${x1 - 16}" y="${cy - 12}" width="32" height="22" rx="11" fill="#24323C"/>
        <rect x="${x2 - 16}" y="${cy - 12}" width="32" height="22" rx="11" fill="#24323C"/>
        <rect x="${(x1 + x2) / 2 - 5}" y="${cy - 4}" width="10" height="5" rx="2" fill="#24323C"/>
        <path d="M${x1 - 11} ${cy - 4} l8 -6" stroke="#9BD6EF" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M${x2 - 11} ${cy - 4} l8 -6" stroke="#9BD6EF" stroke-width="2.6" stroke-linecap="round"/>
      </g>`;
    }
    const one = (cx) => `<ellipse cx="${cx}" cy="${cy}" rx="6.6" ry="7.8" fill="${eye}"/>
      <ellipse cx="${cx}" cy="${cy}" rx="2.7" ry="4.3" fill="#1E2B26"/>
      <circle cx="${cx + 1.7}" cy="${cy - 2.6}" r="1.8" fill="#FFFFFF"/>`;
    return `<g>${one(x1)}${one(x2)}</g>`;
  }

  function muzzle(cx, cy, dark, big) {
    const k = big ? 1 : 0.9;
    return `<g>
      <path d="M${cx} ${cy} l${-4.4 * k} ${3.2 * k} h${8.8 * k} z" fill="#E58B8B"/>
      <path d="M${cx} ${cy + 4 * k} q${-6 * k} ${7 * k} ${-12 * k} ${2 * k}
               M${cx} ${cy + 4 * k} q${6 * k} ${7 * k} ${12 * k} ${2 * k}"
            stroke="${dark}" stroke-width="2" fill="none" stroke-linecap="round"/>
    </g>`;
  }

  const whiskers = (y, span, dark) => `<path
      d="M${100 - 30 - span} ${y - 6} l${span} 4 M${100 - 30 - span} ${y} l${span} 3 M${100 - 30 - span + 2} ${y + 6} l${span - 2} 4
         M${100 + 30 + span} ${y - 6} l-${span} 4 M${100 + 30 + span} ${y} l-${span} 3 M${100 + 30 + span - 2} ${y + 6} l-${span + 2} 4"
      stroke="#A9957D" stroke-width="2" stroke-linecap="round" fill="none" opacity=".85"/>`;

  /* ---------------- sitting cat ---------------- */
  function sitCat(o) {
    const fur = o.fur, dark = o.dark, eye = o.eye, col = o.collar;
    const tailLeft = o.tail === 'left';
    const tilt = o.tilt || 0;
    const pawY = o.pawY || 186;
    const px1 = o.pawX1 || 86, px2 = o.pawX2 || 114;
    const shades = !!o.shades;

    let s = '';
    // tail (behind)
    s += tailLeft
      ? `<path d="M84 170 q-46 12 -34 -32" fill="none" stroke="${dark}" stroke-width="10" stroke-linecap="round"/>`
      : `<path d="M116 170 q46 12 34 -32" fill="none" stroke="${dark}" stroke-width="10" stroke-linecap="round"/>`;
    // body
    s += `<ellipse cx="100" cy="154" rx="41" ry="32" fill="${fur}" stroke="${dark}" stroke-width="2.4"/>`;
    s += `<ellipse cx="100" cy="164" rx="23" ry="19" fill="#FFFFFF" opacity=".55"/>`;
    // paws
    s += `<ellipse cx="${px1}" cy="${pawY}" rx="12" ry="6.6" fill="${fur}" stroke="${dark}" stroke-width="2.2"/>`;
    s += `<ellipse cx="${px2}" cy="${pawY}" rx="12" ry="6.6" fill="${fur}" stroke="${dark}" stroke-width="2.2"/>`;
    // collar
    s += `<path d="M77 124 q23 15 46 0 l-3 9 q-20 12 -40 0z" fill="${col}"/>`;
    s += `<circle cx="100" cy="136" r="6" fill="#F2C14E" stroke="#B98B22" stroke-width="1.5"/>`;
    // head
    s += `<g transform="rotate(${tilt.toFixed(1)} 100 118)">`;
    s += `<path d="M72 72 L60 40 L95 58 Z" fill="${fur}" stroke="${dark}" stroke-width="2.4" stroke-linejoin="round"/>`;
    s += `<path d="M128 72 L140 40 L105 58 Z" fill="${fur}" stroke="${dark}" stroke-width="2.4" stroke-linejoin="round"/>`;
    s += `<path d="M75 68 L68 50 L88 60 Z" fill="#F2B9AE" opacity=".85"/>`;
    s += `<path d="M125 68 L132 50 L112 60 Z" fill="#F2B9AE" opacity=".85"/>`;
    s += `<ellipse cx="100" cy="90" rx="36" ry="32" fill="${fur}" stroke="${dark}" stroke-width="2.4"/>`;
    s += `<path d="M100 60 v7 M89 63 l2 7 M111 63 l-2 7" stroke="${dark}" stroke-width="4" stroke-linecap="round" opacity=".45"/>`;
    s += `<ellipse cx="76" cy="99" rx="7" ry="4.4" fill="#F09A9A" opacity=".35"/>`;
    s += `<ellipse cx="124" cy="99" rx="7" ry="4.4" fill="#F09A9A" opacity=".35"/>`;
    s += eyesPair(87, 113, 88, eye, shades);
    s += muzzle(100, 99, dark, true);
    s += whiskers(102, 20, dark);
    s += `</g>`;
    return s;
  }

  /* ---------------- walking cat (side view) ---------------- */
  function walkCat(o) {
    const fur = o.fur, dark = o.dark, eye = o.eye, col = o.collar;
    const step = o.step || 1;
    let s = '';
    // tail
    s += `<path d="M142 130 q28 -6 22 -36 q-4 -14 -14 -12" fill="none" stroke="${dark}" stroke-width="10" stroke-linecap="round"/>`;
    // back legs
    s += `<g transform="rotate(${8 * step} 80 156)"><rect x="74" y="150" width="13" height="30" rx="6.5" fill="${fur}" stroke="${dark}" stroke-width="2.2"/>
      <ellipse cx="80" cy="180" rx="9" ry="5.4" fill="${fur}" stroke="${dark}" stroke-width="2"/></g>`;
    s += `<g transform="rotate(${-10 * step} 124 156)"><rect x="118" y="150" width="13" height="28" rx="6.5" fill="${fur}" stroke="${dark}" stroke-width="2.2"/>
      <ellipse cx="124" cy="178" rx="9" ry="5.4" fill="${fur}" stroke="${dark}" stroke-width="2"/></g>`;
    // front legs
    s += `<g transform="rotate(${-12 * step} 92 156)"><rect x="86" y="150" width="13" height="30" rx="6.5" fill="${fur}" stroke="${dark}" stroke-width="2.2"/>
      <ellipse cx="92" cy="180" rx="9" ry="5.4" fill="${fur}" stroke="${dark}" stroke-width="2"/></g>`;
    s += `<g transform="rotate(${9 * step} 110 156)"><rect x="104" y="150" width="13" height="28" rx="6.5" fill="${fur}" stroke="${dark}" stroke-width="2.2"/>
      <ellipse cx="110" cy="178" rx="9" ry="5.4" fill="${fur}" stroke="${dark}" stroke-width="2"/></g>`;
    // body
    s += `<ellipse cx="106" cy="138" rx="43" ry="25" fill="${fur}" stroke="${dark}" stroke-width="2.4"/>`;
    s += `<ellipse cx="82" cy="146" rx="16" ry="17" fill="#FFFFFF" opacity=".5"/>`;
    // collar
    s += `<path d="M52 124 q13 12 27 4 l-2 9 q-12 8 -24 -2z" fill="${col}"/>`;
    s += `<circle cx="68" cy="136" r="6" fill="#F2C14E" stroke="#B98B22" stroke-width="1.5"/>`;
    // head
    s += `<g transform="rotate(${(o.tilt || 0).toFixed(1)} 64 112)">`;
    s += `<path d="M44 94 L36 68 L60 80 Z" fill="${fur}" stroke="${dark}" stroke-width="2.4" stroke-linejoin="round"/>`;
    s += `<path d="M76 90 L86 68 L66 76 Z" fill="${fur}" stroke="${dark}" stroke-width="2.4" stroke-linejoin="round"/>`;
    s += `<path d="M46 90 L42 76 L56 82 Z" fill="#F2B9AE" opacity=".85"/>`;
    s += `<path d="M74 88 L80 74 L68 80 Z" fill="#F2B9AE" opacity=".85"/>`;
    s += `<circle cx="62" cy="112" r="27" fill="${fur}" stroke="${dark}" stroke-width="2.4"/>`;
    s += `<ellipse cx="52" cy="110" rx="5.2" ry="6.2" fill="${eye}"/>
      <ellipse cx="72" cy="110" rx="5.2" ry="6.2" fill="${eye}"/>
      <ellipse cx="52" cy="110" rx="2.2" ry="3.6" fill="#1E2B26"/>
      <ellipse cx="72" cy="110" rx="2.2" ry="3.6" fill="#1E2B26"/>
      <circle cx="53.4" cy="108" r="1.4" fill="#FFFFFF"/><circle cx="73.4" cy="108" r="1.4" fill="#FFFFFF"/>`;
    s += `<path d="M61 119 l-3.4 2.6 h6.8 z" fill="#E58B8B"/>
      <path d="M61 122 q-4 5 -8 2 M61 122 q4 5 8 2" stroke="${dark}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M40 112 l-16 -4 M40 118 l-16 3 M86 112 l14 -5 M86 118 l14 2" stroke="#A9957D" stroke-width="2" stroke-linecap="round" fill="none"/>`;
    s += `</g>`;
    return s;
  }

  /* ---------------- scenes ---------------- */
  function sceneFish(o, r) {
    const catX = -18;
    const bob = ['#E2574C', '#F0A030', '#4C8FE2'][o.v % 3];
    let s = `<rect x="0" y="0" width="200" height="200" fill="#E8F4FB"/>`;
    s += sun(34, 42, 14);
    s += cloud(154 + (o.v % 4) * 3, 34, 0.75);
    s += cloud(96, 22, 0.45);
    // water strip
    s += `<rect x="0" y="146" width="200" height="26" fill="#BFE4F4"/>`;
    s += `<path d="M6 156 q18 -6 36 0 M150 160 q16 -6 32 0" stroke="#9AD0E8" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    // grass bank
    s += `<path d="M0 168 q58 -10 118 0 q44 7 82 0 v32 H0z" fill="#D8EBCB"/>`;
    // fish jumping (left of cat)
    s += `<g transform="translate(${o.v % 2 ? 26 : 30} 152) rotate(-18)">
      <ellipse cx="0" cy="0" rx="11" ry="6" fill="${['#5FA8C9', '#E39A5B', '#7FBF8F'][o.v % 3]}"/>
      <path d="M10 0 l9 -6 v12z" fill="${['#4A8FB0', '#C68243', '#63A374'][o.v % 3]}"/>
      <circle cx="-5" cy="-1.6" r="1.5" fill="#22313A"/>
    </g>`;
    // rod + line (right side, clear of the head)
    s += `<g>
      <path d="M128 176 L172 70" stroke="#8B6B45" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M172 70 q4 40 1 76" stroke="#7A5C39" stroke-width="1.6" fill="none"/>
      <circle cx="173" cy="146" r="4.6" fill="${bob}" stroke="#FFFFFF" stroke-width="1.8"/>
    </g>`;
    s += `<g transform="translate(${catX} 0)">${sitCat(o)}</g>`;
    // paw holding the rod
    s += `<ellipse cx="129" cy="178" rx="10" ry="6.4" fill="${o.fur}" stroke="${o.dark}" stroke-width="2.2"/>`;
    return s;
  }

  function sceneEat(o, r, v) {
    let s = `<rect x="0" y="0" width="200" height="200" fill="#FFF4E4"/>`;
    s += `<path d="M0 176 h200 v24 H0z" fill="#F0E1C6"/>`;
    // plant on the left
    s += `<g transform="translate(30 170)">
      <path d="M0 0 q-14 -18 -4 -34 q10 14 4 34z" fill="#9BD3A6"/>
      <path d="M0 0 q14 -20 24 -26 q-4 18 -24 26z" fill="#84C492"/>
      <rect x="-10" y="0" width="20" height="16" rx="5" fill="#D08A62"/>
    </g>`;
    s += `<g>${sitCat(Object.assign({}, o, { pawX1: 68, pawX2: 132, pawY: 180 }))}</g>`;
    // bowl (front)
    const bowl = ['#FFFFFF', '#F2D9A8', '#D8E6F5'][v % 3];
    const food = ['#C9862F', '#B5762A', '#D39A45'][v % 3];
    s += `<g>
      <path d="M74 170 q26 26 52 0z" fill="${bowl}" stroke="#DCC7A6" stroke-width="2.2"/>
      <ellipse cx="100" cy="170" rx="26" ry="9" fill="${bowl}" stroke="#DCC7A6" stroke-width="2.2"/>
      <ellipse cx="100" cy="169" rx="19" ry="5.4" fill="${food}" opacity=".85"/>
      <circle cx="92" cy="167" r="3" fill="${food}"/><circle cx="102" cy="166" r="3.4" fill="${food}"/>
      <circle cx="111" cy="168" r="2.6" fill="${food}"/>
    </g>`;
    if (v % 4 === 0) s += heart(150, 66, 0.7);
    return s;
  }

  function sceneWalk(o, v) {
    let s = `<rect x="0" y="0" width="200" height="200" fill="#EAF6EC"/>`;
    s += sun(152, 42, 15);
    s += cloud(52, 34, 0.7);
    s += `<path d="M0 166 q50 -9 100 0 t100 0 v34 H0z" fill="#D5E9CB"/>`;
    // path
    s += `<path d="M0 182 q60 -6 120 0 t80 0 v18 H0z" fill="#E7DCC2" opacity=".8"/>`;
    // flowers
    const fl = ['#F2789A', '#F2C14E', '#FFFFFF'][v % 3];
    s += `<g>${[26, 44, 172, 186].map((x, i) => `<g transform="translate(${x} ${176 + (i % 2) * 2})">
        <line x1="0" y1="0" x2="0" y2="-12" stroke="#7FB98B" stroke-width="2"/>
        <circle cx="0" cy="-15" r="4" fill="${fl}"/><circle cx="0" cy="-15" r="1.6" fill="#F2C14E"/>
      </g>`).join('')}</g>`;
    // butterfly
    s += `<g transform="translate(${40 + (v % 3) * 6} 96) rotate(${(v % 5) * 8 - 16})">
      <path d="M0 0 q-10 -12 -2 -14 q8 -2 2 14z" fill="#F2B24E"/>
      <path d="M0 0 q10 -12 2 -14 q-8 -2 -2 14z" fill="#F2B24E"/>
    </g>`;
    s += walkCat(Object.assign({}, o, { step: v % 2 ? 1 : -1 }));
    return s;
  }

  function sceneTrip(o, v) {
    let s = `<rect x="0" y="0" width="200" height="200" fill="#E9F5F6"/>`;
    s += sun(38, 40, 16);
    s += cloud(154, 30, 0.6);
    // airplane
    s += `<g transform="translate(${132 + (v % 4) * 6} 44) rotate(-12)">
      <path d="M0 0 h22 l8 -4 l-6 6 l6 6 l-8 -4 h-22z" fill="#FFFFFF" stroke="#B7CEDA" stroke-width="1.4"/>
    </g>`;
    // sea
    s += `<rect x="0" y="152" width="200" height="48" fill="#A8D8E8"/>`;
    s += `<path d="M8 168 q16 -6 32 0 M56 176 q16 -6 32 0 M12 184 q16 -6 32 0" stroke="#8CC9DF" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    if (v % 2 === 0) {
      s += `<g transform="translate(140 150) scale(.75)">
        <path d="M0 0 h30 l-4 10 h-22z" fill="#FFFFFF" stroke="#B7CEDA" stroke-width="1.6"/>
        <path d="M6 0 v-16 l14 8 l-14 8z" fill="#E86B5A"/>
      </g>`;
    }
    s += `<g>${sitCat(Object.assign({}, o, { shades: true, tail: 'left' }))}</g>`;
    // suitcase (right front)
    const sc = ['#5C7FB8', '#E08A5B', '#6FAF8F'][v % 3];
    s += `<g transform="translate(${140 + (v % 3) * 2} 128)">
      <path d="M10 -8 q11 -14 22 0" fill="none" stroke="#3F5E90" stroke-width="3.6" stroke-linecap="round"/>
      <rect x="0" y="0" width="42" height="52" rx="9" fill="${sc}" stroke="#3F5E90" stroke-width="2.2"/>
      <path d="M0 17 h42 M0 35 h42" stroke="#FFFFFF" stroke-width="2" opacity=".55"/>
      <circle cx="10" cy="26" r="3.6" fill="#F2C14E"/>
    </g>`;
    return s;
  }

  function sceneFriend(o, v) {
    let s = `<rect x="0" y="0" width="200" height="200" fill="#EAF7F2"/>`;
    s += `<path d="M0 172 q50 -8 100 0 t100 0 v28 H0z" fill="#D9EEE5"/>`;
    s += cloud(36, 36, 0.55);
    const fc = ['#CDE5F7', '#D9CDF7', '#F7E3C6', '#CDEFF0'][v % 4];
    const fd = ['#8FB8D6', '#A894D6', '#D6B88F', '#8CCFCF'][v % 4];
    s += `<g transform="translate(-26 0)">${sitCat(o)}</g>`;
    // little round friend
    s += `<g transform="translate(146 ${118 + (v % 3) * 2})">
      <circle cx="0" cy="0" r="27" fill="${fc}" stroke="${fd}" stroke-width="2.6"/>
      <ellipse cx="-9" cy="-6" rx="4.6" ry="5.4" fill="#3C4A55"/><ellipse cx="9" cy="-6" rx="4.6" ry="5.4" fill="#3C4A55"/>
      <circle cx="-7.6" cy="-8" r="1.4" fill="#FFFFFF"/><circle cx="10.4" cy="-8" r="1.4" fill="#FFFFFF"/>
      <path d="M-8 8 q8 8 16 0" stroke="#3C4A55" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <ellipse cx="-17" cy="4" rx="5" ry="3.2" fill="#F09A9A" opacity=".45"/>
      <ellipse cx="17" cy="4" rx="5" ry="3.2" fill="#F09A9A" opacity=".45"/>
      <path d="M26 -12 q10 -12 4 -22" stroke="${fd}" stroke-width="3" fill="none" stroke-linecap="round"/>
    </g>`;
    s += heart(112 + (v % 3) * 4, 62 + (v % 4) * 4, 0.65);
    if (v % 3 === 0) s += heart(96, 46, 0.45);
    return s;
  }

  /* ---------------- build ---------------- */
  function build(i) {
    const scene = SCENES[i % 5];
    const v = Math.floor(i / 5);                 // 0..19 per scene
    const r = rnd(i * 7919 + 1013);
    const fur = FURS[(v * 3 + i * 7) % FURS.length];
    const eye = EYES[(v * 2 + i) % EYES.length];
    const col = COLLARS[(v + i * 2) % COLLARS.length];
    const o = { fur: fur[0], dark: fur[1], eye, collar: col, v, tilt: (v % 5 - 2) * 3.2 };

    let inner = '';
    if (scene === 'fish') inner = sceneFish(o, r);
    else if (scene === 'eat') inner = sceneEat(o, r, v);
    else if (scene === 'walk') inner = sceneWalk(o, v);
    else if (scene === 'trip') inner = sceneTrip(o, v);
    else inner = sceneFriend(o, v);

    return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" data-cat="${i}" data-scene="${scene}">
      <defs>
        <clipPath id="cx${i}"><circle cx="100" cy="100" r="93"/></clipPath>
        <filter id="cf${i}" x="-18%" y="-18%" width="136%" height="136%">
          <feDropShadow dx="0" dy="4" stdDeviation="4.5" flood-color="#7A6A55" flood-opacity=".26"/>
        </filter>
      </defs>
      <g filter="url(#cf${i})">
        <g clip-path="url(#cx${i})">${inner}</g>
        <circle cx="100" cy="100" r="93" fill="none" stroke="#FFFFFF" stroke-width="7"/>
      </g>
    </svg>`;
  }

  const CACHE = new Array(100);
  window.catSvg = function (i) {
    i = ((i | 0) + 100) % 100;
    if (!CACHE[i]) CACHE[i] = build(i);
    return CACHE[i];
  };
  window.catCount = 100;
})();
