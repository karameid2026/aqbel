/* «أقبل» — مشاهد متحركة لقسم قصص الأنبياء.
   كل مشهد رمزي بالكامل: مفيش أي شكل آدمي — مكان وزمان بس.
   الحركة بـ CSS/SMIL جوه الـ SVG، من غير أي مكتبة. */
window.STORY_ART = (function () {
  var defs = '<defs>' +
    '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16382a"/><stop offset=".55" stop-color="#0c2419"/><stop offset="1" stop-color="#061410"/></linearGradient>' +
    '<radialGradient id="glow" cx="50%" cy="38%" r="62%"><stop offset="0" stop-color="#E9C88A" stop-opacity=".26"/><stop offset="1" stop-color="#E9C88A" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d4a34"/><stop offset="1" stop-color="#0a2418"/></linearGradient>' +
    '<linearGradient id="kiswa" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0a0f0d"/><stop offset=".45" stop-color="#1a211d"/><stop offset="1" stop-color="#080b09"/></linearGradient>' +
    '<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3D79A"/><stop offset="1" stop-color="#C6A15B"/></linearGradient>' +
    '<radialGradient id="fire" cx="50%" cy="72%" r="60%"><stop offset="0" stop-color="#FFE7A8"/><stop offset=".45" stop-color="#F0913F"/><stop offset="1" stop-color="#B33A16" stop-opacity="0"/></radialGradient>' +
    '</defs>';

  var css = '<style>' +
    '.sw{animation:sw 7s ease-in-out infinite}@keyframes sw{0%,100%{transform:translateX(0)}50%{transform:translateX(-7px)}}' +
    '.rise{animation:rise 6s ease-in-out infinite}@keyframes rise{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}' +
    '.drift{animation:drift 20s linear infinite}@keyframes drift{0%{transform:translateX(0)}100%{transform:translateX(24px)}}' +
    '.fall{animation:fall 3.4s linear infinite}@keyframes fall{0%{transform:translateY(-14px);opacity:0}25%{opacity:.75}100%{transform:translateY(140px);opacity:0}}' +
    '.flick{animation:flick 2.6s ease-in-out infinite}@keyframes flick{0%,100%{transform:scale(1) translateY(0)}50%{transform:scale(1.06) translateY(-3px)}}' +
    '.pulse{animation:pulse 4s ease-in-out infinite}@keyframes pulse{0%,100%{opacity:.55}50%{opacity:1}}' +
    '</style>';

  var stars = '<g fill="#F0D6A0">' +
    '<circle cx="42" cy="30" r="1.5" opacity=".5"><animate attributeName="opacity" values=".5;.14;.5" dur="4.2s" repeatCount="indefinite"/></circle>' +
    '<circle cx="104" cy="22" r="1.1" opacity=".38"><animate attributeName="opacity" values=".38;.1;.38" dur="5.6s" repeatCount="indefinite"/></circle>' +
    '<circle cx="262" cy="20" r="1.2" opacity=".34"><animate attributeName="opacity" values=".34;.1;.34" dur="6.2s" repeatCount="indefinite"/></circle>' +
    '<circle cx="336" cy="38" r="1.5" opacity=".46"><animate attributeName="opacity" values=".46;.16;.46" dur="4.8s" repeatCount="indefinite"/></circle>' +
    '<circle cx="196" cy="26" r="1" opacity=".3"><animate attributeName="opacity" values=".3;.08;.3" dur="5s" repeatCount="indefinite"/></circle>' +
    '</g>';

  function wrap(label, inner) {
    return '<svg viewBox="0 0 400 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + label + '">' +
      defs + css + '<rect width="400" height="240" fill="url(#sky)"/>' +
      '<rect width="400" height="240" fill="url(#glow)"/>' + stars + inner + '</svg>';
  }

  return {
    /* آدم — جنة، شجرة مثمرة، نبع */
    adam: wrap('جنة وشجرة',
      '<g class="sw">' +
      '<path d="M0 196 Q90 168 200 186 T400 176 L400 240 L0 240 Z" fill="url(#sand)"/>' +
      '<path d="M0 214 Q120 196 240 210 T400 204 L400 240 L0 240 Z" fill="#08201a"/>' +
      '<ellipse cx="200" cy="206" rx="26" ry="5" fill="#3E8F68" opacity=".5"/>' +
      '<path d="M200 204 C196 176 196 166 200 150" stroke="#7A5A31" stroke-width="10" stroke-linecap="round" fill="none"/>' +
      '<path d="M200 176 C186 164 176 156 166 150 M200 186 C216 172 228 164 238 158" stroke="#7A5A31" stroke-width="5" stroke-linecap="round" fill="none"/>' +
      '<circle cx="200" cy="128" r="44" fill="#1E5C3C"/><circle cx="200" cy="128" r="44" fill="none" stroke="#2C7A52" stroke-width="1.5" opacity=".6"/>' +
      '<circle cx="166" cy="146" r="27" fill="#25714A"/><circle cx="236" cy="148" r="25" fill="#25714A"/>' +
      '<circle cx="182" cy="108" r="22" fill="#2C7A52" opacity=".9"/>' +
      '<circle cx="186" cy="124" r="5.4" fill="#E9C88A"><animate attributeName="r" values="5.4;6.8;5.4" dur="3s" repeatCount="indefinite"/></circle>' +
      '<circle cx="216" cy="138" r="4.6" fill="#D9B36A"><animate attributeName="r" values="4.6;6;4.6" dur="3.6s" repeatCount="indefinite"/></circle>' +
      '<circle cx="204" cy="112" r="4" fill="#E9C88A"><animate attributeName="r" values="4;5.2;4" dur="2.7s" repeatCount="indefinite"/></circle>' +
      '<circle cx="172" cy="136" r="4.2" fill="#D9B36A"><animate attributeName="r" values="4.2;5.4;4.2" dur="3.3s" repeatCount="indefinite"/></circle>' +
      '</g>' +
      '<g stroke="#5FA07F" stroke-width="2" fill="none" opacity=".55">' +
      '<path d="M64 222 q12 -20 24 0"/><path d="M312 224 q12 -20 24 0"/></g>' +
      '<g fill="#F0D6A0" opacity=".5"><circle cx="120" cy="90" r="1.6" class="fall"/>' +
      '<circle cx="300" cy="70" r="1.4" class="fall" style="animation-delay:-1.6s"/></g>'),

    /* نوح — سفينة، موج، مطر */
    nuh: wrap('سفينة وموج',
      '<g opacity=".5" stroke="#9CC7B0" stroke-width="1.2">' +
      '<path d="M60 40 l-8 26"/><path d="M150 26 l-8 26"/><path d="M250 34 l-8 26"/><path d="M330 46 l-8 26"/></g>' +
      '<g class="rise">' +
      '<path d="M112 160 L288 160 L262 200 Q200 210 138 200 Z" fill="#7A5A31"/>' +
      '<path d="M112 160 L288 160 L286 172 Q200 180 114 172 Z" fill="#8E6A3B"/>' +
      '<path d="M150 172 L250 172" stroke="#5E4526" stroke-width="2"/>' +
      '<path d="M200 160 L200 78" stroke="#C6A15B" stroke-width="4"/>' +
      '<path d="M204 86 L204 154 L262 154 Z" fill="#E9C88A" opacity=".92"/>' +
      '<path d="M196 96 L196 154 L146 154 Z" fill="#D9B36A" opacity=".72"/>' +
      '<path d="M200 78 l16 8 -16 8z" fill="#C6A15B"/>' +
      '</g>' +
      '<g fill="none" stroke="#3F8F69" stroke-width="3" opacity=".85">' +
      '<path class="sw" d="M0 206 q28 -13 56 0 t56 0 t56 0 t56 0 t56 0 t56 0 t56 0"/>' +
      '<path class="sw" style="animation-delay:-2.2s" d="M-20 224 q28 -13 56 0 t56 0 t56 0 t56 0 t56 0 t56 0 t56 0"/>' +
      '</g>' +
      '<g class="drift" fill="#7E9E8D" opacity=".3">' +
      '<ellipse cx="86" cy="56" rx="38" ry="13"/><ellipse cx="112" cy="48" rx="24" ry="11"/>' +
      '<ellipse cx="300" cy="64" rx="30" ry="11"/></g>' +
      '<g fill="#BFE0D2" opacity=".45"><circle cx="90" cy="70" r="1.4" class="fall"/>' +
      '<circle cx="180" cy="60" r="1.2" class="fall" style="animation-delay:-1.1s"/>' +
      '<circle cx="300" cy="66" r="1.5" class="fall" style="animation-delay:-2.4s"/></g>'),

    /* هود — جبال عاد، سحاب، ريح */
    hud: wrap('جبال وسحاب',
      '<g fill="#0F3225"><path d="M0 206 L60 118 L128 206 Z"/><path d="M272 206 L336 112 L400 206 Z"/></g>' +
      '<g fill="#14402E"><path d="M104 206 L182 128 L262 206 Z"/></g>' +
      '<g fill="#1A4C37"><path d="M150 206 L206 156 L262 206 Z"/></g>' +
      '<path d="M0 206 L400 206 L400 240 L0 240 Z" fill="#0A2419"/>' +
      '<g class="drift" fill="#8FB2A0" opacity=".4">' +
      '<ellipse cx="150" cy="62" rx="48" ry="16"/><ellipse cx="188" cy="54" rx="30" ry="13"/>' +
      '<ellipse cx="292" cy="78" rx="38" ry="13"/></g>' +
      '<g stroke="#A9C7B5" stroke-width="1.8" fill="none" opacity=".45">' +
      '<path class="sw" d="M26 108 q28 -9 56 0"/><path class="sw" style="animation-delay:-1.4s" d="M244 118 q28 -9 56 0"/>' +
      '<path class="sw" style="animation-delay:-2.8s" d="M120 96 q24 -8 48 0"/></g>' +
      '<g fill="#D9B36A" opacity=".35"><circle cx="200" cy="196" r="1.6" class="fall" style="animation-duration:4.4s"/>' +
      '<circle cx="120" cy="200" r="1.3" class="fall" style="animation-duration:5s;animation-delay:-2s"/></g>'),

    /* صالح — جبل وناقة رمزية ونبع */
    saleh: wrap('جبل وناقة',
      '<g fill="#123B2A"><path d="M240 206 L312 108 L384 206 Z"/><path d="M300 206 L356 132 L400 206 Z" opacity=".7"/></g>' +
      '<path d="M0 206 L400 206 L400 240 L0 240 Z" fill="#0A2419"/>' +
      '<ellipse cx="120" cy="212" rx="42" ry="6" fill="#3E8F68" opacity=".45"/>' +
      '<g class="rise" stroke="#E9C88A" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M96 198 L96 172 q0 -9 9 -9 l7 0 q6 0 8 6 l7 15"/>' +
      '<path d="M127 198 L127 174 q15 -3 24 8 l0 16"/>' +
      '<path d="M151 182 q13 -2 13 -15 q0 -9 -9 -9"/>' +
      '<path d="M96 172 q-11 -5 -13 -17"/>' +
      '<path d="M120 186 q6 3 7 12"/>' +
      '</g>' +
      '<g fill="#E9C88A" opacity=".85"><circle cx="104" cy="206" r="1.6"><animate attributeName="opacity" values=".2;.9;.2" dur="2.6s" repeatCount="indefinite"/></circle>' +
      '<circle cx="138" cy="208" r="1.3"><animate attributeName="opacity" values=".3;1;.3" dur="3.1s" repeatCount="indefinite"/></circle></g>' +
      '<circle cx="336" cy="94" r="3" fill="#F0D6A0" opacity=".8" class="pulse"/>'),

    /* إبراهيم — نار كبيرة بجمر وشرارات + الكعبة بكسوة وحزام ذهبي */
    ibrahim: wrap('نار وكعبة',
      '<g opacity=".45"><circle cx="196" cy="150" r="96" fill="url(#fire)"/></g>' +
      /* الكعبة */
      '<g transform="translate(40 118)">' +
      '<rect x="0" y="0" width="92" height="88" rx="3" fill="url(#kiswa)" stroke="#0b0f0d"/>' +
      '<rect x="0" y="16" width="92" height="9" fill="url(#gold)" opacity=".95"/>' +
      '<rect x="0" y="16" width="92" height="9" fill="none" stroke="#8a6d34" stroke-width=".6"/>' +
      '<rect x="52" y="46" width="26" height="42" rx="2" fill="url(#gold)" opacity=".92"/>' +
      '<rect x="52" y="46" width="26" height="42" rx="2" fill="none" stroke="#8a6d34" stroke-width=".8"/>' +
      '<path d="M0 4 h92 M0 34 h92 M0 62 h92" stroke="#2a322d" stroke-width=".8" opacity=".7"/>' +
      '<path d="M18 0 v88 M46 0 v88 M74 0 v88" stroke="#151a17" stroke-width="1" opacity=".8"/>' +
      '</g>' +
      /* النار */
      '<g transform="translate(238 158)">' +
      '<g class="flick">' +
      '<path d="M0 0 q-40 -46 -10 -88 q10 24 26 34 q14 -20 8 -48 q46 38 34 84 q-6 24 -58 18z" fill="#E4813F" opacity=".95"/>' +
      '<path d="M0 -6 q-24 -30 -4 -58 q14 18 22 28 q8 -14 6 -30 q24 26 14 50 q-6 16 -38 10z" fill="#F6C877"/>' +
      '<path d="M0 -10 q-12 -18 -2 -34 q10 12 14 22 q6 -8 4 -18 q14 16 8 30 q-4 8 -24 0z" fill="#FFF0C4"/>' +
      '</g>' +
      '<g fill="#FFD79A">' +
      '<circle cx="-14" cy="-6" r="2.4" class="pulse"/><circle cx="16" cy="-14" r="2" class="pulse" style="animation-delay:-1.2s"/>' +
      '<circle cx="4" cy="4" r="2.6" class="pulse" style="animation-delay:-2.1s"/>' +
      '</g>' +
      '</g>' +
      '<g fill="#FFC98A" opacity=".8">' +
      '<circle cx="222" cy="90" r="1.8" class="fall" style="animation-duration:3s"/>' +
      '<circle cx="258" cy="84" r="1.5" class="fall" style="animation-duration:3.6s;animation-delay:-1.2s"/>' +
      '<circle cx="240" cy="96" r="1.2" class="fall" style="animation-duration:4.2s;animation-delay:-2.3s"/>' +
      '<circle cx="274" cy="92" r="1.4" class="fall" style="animation-duration:3.9s;animation-delay:-0.7s"/>' +
      '</g>')
  };
})();
