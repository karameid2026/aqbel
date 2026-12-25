/* «أقبل» — مشاهد متحركة لقسم قصص الأنبياء.
   كل مشهد رمزي بالكامل: مفيش أي شكل آدمي — مكان وزمان بس (شجرة، سفينة، موج، سحاب، جبل، ناقة، نار، كعبة).
   الحركة بـ CSS جوه الـ SVG نفسه، فبتشتغل من غير أي مكتبة. */
window.STORY_ART = (function () {
  var sky = '<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#12301F"/><stop offset="1" stop-color="#071710"/></linearGradient>' +
    '<radialGradient id="gl" cx="50%" cy="35%" r="60%"><stop offset="0" stop-color="#E9C88A" stop-opacity=".22"/>' +
    '<stop offset="1" stop-color="#E9C88A" stop-opacity="0"/></radialGradient></defs>' +
    '<rect width="400" height="240" fill="url(#sk)"/><rect width="400" height="240" fill="url(#gl)"/>';

  var stars = '<g fill="#F0D6A0">' +
    '<circle cx="40" cy="28" r="1.6" opacity=".55"><animate attributeName="opacity" values=".55;.15;.55" dur="4s" repeatCount="indefinite"/></circle>' +
    '<circle cx="96" cy="20" r="1.2" opacity=".4"><animate attributeName="opacity" values=".4;.1;.4" dur="5.5s" repeatCount="indefinite"/></circle>' +
    '<circle cx="250" cy="18" r="1.3" opacity=".35"><animate attributeName="opacity" values=".35;.12;.35" dur="6s" repeatCount="indefinite"/></circle>' +
    '<circle cx="330" cy="34" r="1.6" opacity=".5"><animate attributeName="opacity" values=".5;.18;.5" dur="4.6s" repeatCount="indefinite"/></circle>' +
    '</g>';

  var css = '<style>' +
    '.sw{animation:sw 7s ease-in-out infinite}' +
    '@keyframes sw{0%,100%{transform:translateX(0)}50%{transform:translateX(-7px)}}' +
    '.rise{animation:rise 6s ease-in-out infinite}' +
    '@keyframes rise{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}' +
    '.flick{animation:flick 2.4s ease-in-out infinite}' +
    '@keyframes flick{0%,100%{opacity:.85;transform:scale(1)}50%{opacity:1;transform:scale(1.04)}}' +
    '.drift{animation:drift 18s linear infinite}' +
    '@keyframes drift{0%{transform:translateX(0)}100%{transform:translateX(26px)}}' +
    '.fall{animation:fall 3.2s linear infinite}' +
    '@keyframes fall{0%{transform:translateY(-10px);opacity:0}20%{opacity:.7}100%{transform:translateY(120px);opacity:0}}' +
    '</style>';

  function wrap(inner) {
    return '<svg viewBox="0 0 400 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="مشهد رمزي">' +
      css + sky + stars + inner + '</svg>';
  }

  return {
    adam: wrap(
      '<g class="sw">' +
      '<ellipse cx="200" cy="215" rx="150" ry="26" fill="#0B3227"/>' +
      '<path d="M200 210 L200 150" stroke="#8B6A3A" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M200 168 L172 148 M200 176 L230 154" stroke="#8B6A3A" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="200" cy="132" r="40" fill="#1E5C3C"/><circle cx="172" cy="146" r="26" fill="#25714A"/>' +
      '<circle cx="230" cy="148" r="24" fill="#25714A"/>' +
      '<circle cx="186" cy="126" r="6" fill="#E9C88A"><animate attributeName="r" values="6;7.4;6" dur="3s" repeatCount="indefinite"/></circle>' +
      '<circle cx="216" cy="140" r="5" fill="#D9B36A"><animate attributeName="r" values="5;6.4;5" dur="3.6s" repeatCount="indefinite"/></circle>' +
      '<circle cx="205" cy="112" r="4.4" fill="#E9C88A"><animate attributeName="r" values="4.4;5.6;4.4" dur="2.8s" repeatCount="indefinite"/></circle>' +
      '</g>' +
      '<g stroke="#3E7F5C" stroke-width="2" fill="none" opacity=".55">' +
      '<path d="M60 220 q10 -18 20 0"/><path d="M330 222 q10 -18 20 0"/></g>'),

    nuh: wrap(
      '<g class="rise">' +
      '<path d="M120 168 L280 168 L252 200 L148 200 Z" fill="#8B6A3A"/>' +
      '<path d="M200 168 L200 92" stroke="#C6A15B" stroke-width="4"/>' +
      '<path d="M200 96 L200 160 L254 160 Z" fill="#E9C88A" opacity=".9"/>' +
      '<path d="M200 104 L200 160 L152 160 Z" fill="#D9B36A" opacity=".75"/>' +
      '</g>' +
      '<g fill="none" stroke="#4E9C74" stroke-width="3" opacity=".8">' +
      '<path class="sw" d="M20 206 q30 -14 60 0 t60 0 t60 0 t60 0 t60 0 t60 0"/>' +
      '<path class="sw" style="animation-delay:-2s" d="M0 222 q30 -14 60 0 t60 0 t60 0 t60 0 t60 0 t60 0"/>' +
      '</g>' +
      '<g class="drift" fill="#6E8F7C" opacity=".35">' +
      '<ellipse cx="90" cy="60" rx="34" ry="12"/><ellipse cx="112" cy="54" rx="22" ry="10"/></g>'),

    hud: wrap(
      '<g fill="#123B2A"><path d="M0 200 L70 130 L140 200 Z"/><path d="M240 200 L310 122 L400 200 Z"/></g>' +
      '<g fill="#17503A"><path d="M120 200 L200 140 L280 200 Z"/></g>' +
      '<g class="drift" fill="#7FA08C" opacity=".45">' +
      '<ellipse cx="150" cy="66" rx="46" ry="15"/><ellipse cx="186" cy="58" rx="30" ry="12"/>' +
      '<ellipse cx="290" cy="80" rx="36" ry="12"/></g>' +
      '<g stroke="#9FBFAA" stroke-width="2" fill="none" opacity=".5">' +
      '<path class="sw" d="M30 110 q26 -8 52 0"/><path class="sw" style="animation-delay:-1.4s" d="M250 118 q26 -8 52 0"/></g>'),

    saleh: wrap(
      '<path d="M0 206 L400 206 L400 240 L0 240 Z" fill="#0B3227"/>' +
      '<g class="rise" stroke="#E9C88A" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".9">' +
      '<path d="M168 196 L168 168 q0 -10 10 -10 l6 0 q6 0 8 6 l6 14"/>' +
      '<path d="M198 196 L198 170 q14 -2 22 8 l0 18"/>' +
      '<path d="M220 178 q12 -2 12 -14 q0 -8 -8 -8"/>' +
      '<path d="M168 168 q-10 -4 -12 -16"/>' +
      '</g>' +
      '<g fill="#1E5C3C"><path d="M300 206 L330 150 L360 206 Z"/></g>' +
      '<circle cx="330" cy="196" r="4" fill="#E9C88A"><animate attributeName="opacity" values=".3;1;.3" dur="2.6s" repeatCount="indefinite"/></circle>'),

    ibrahim: wrap(
      '<g transform="translate(200 150)"><g class="flick">' +
      '<path d="M0 0 q-26 -30 -6 -58 q6 16 18 24 q10 -14 6 -34 q30 26 22 56 q-4 16 -40 12z" fill="#E4813F" opacity=".92"/>' +
      '<path d="M0 -6 q-14 -18 -2 -34 q10 12 16 22 q6 -10 4 -22 q16 18 10 34 q-4 12 -28 0z" fill="#F2C97A"/>' +
      '</g></g>' +
      '<g fill="#0E3B2A" stroke="#C6A15B" stroke-width="2">' +
      '<rect x="40" y="170" width="70" height="46" rx="4"/><rect x="52" y="180" width="18" height="22" rx="2" fill="#12301F"/></g>' +
      '<g stroke="#C6A15B" stroke-width="1.5" fill="none" opacity=".45">' +
      '<circle cx="200" cy="150" r="72"/></g>' +
      '<circle cx="200" cy="60" r="3" fill="#F0D6A0" class="fall"/>' +
      '<circle cx="230" cy="52" r="2.4" fill="#F0D6A0" class="fall" style="animation-delay:-1.2s"/>' +
      '<circle cx="170" cy="56" r="2" fill="#F0D6A0" class="fall" style="animation-delay:-2.1s"/>')
  };
})();
