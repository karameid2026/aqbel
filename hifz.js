/* «أقبل» — حفظ بالتكرار.
   نظام تسميع: كل آية تتكرر عدد مرات، وبعد ما المقطع يخلص بيتكرر كله عدد دورات.
   الصوت آية بآية من everyayah.com بنفس قرّاء التطبيق، والنص من نفس بيانات المصحف. */
(function () {
  var KEY = 'aqbel_hifz_v1';
  var REP_A = [1, 2, 3, 5, 7, 10];
  var REP_S = [1, 2, 3, 5];
  var SPEEDS = [0.75, 1, 1.25];

  var H = {
    on: false, paused: false,
    s: 1, from: 1, to: 7, rec: 'minshawi',
    repA: 3, repS: 1, speed: 1,
    a: 1, aRep: 1, pass: 1,
    snd: null, list: [], built: false, serial: 0
  };

  function el(id) { return document.getElementById(id); }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function pad3(n) { return ('00' + n).slice(-3); }
  function data() { return window.DATA || {}; }
  function surahs() { return (data().quran || {}).surahs || []; }
  function reciters() { return data().reciters || []; }
  function surah(n) { return surahs()[n - 1]; }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        s: H.s, from: H.from, to: H.to, rec: H.rec, repA: H.repA, repS: H.repS, speed: H.speed
      }));
    } catch (e) { }
  }
  function load() {
    try {
      var o = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (o && typeof o === 'object') {
        if (o.s) H.s = +o.s;
        if (o.from) H.from = +o.from;
        if (o.to) H.to = +o.to;
        if (o.rec) H.rec = o.rec;
        if (o.repA) H.repA = +o.repA;
        if (o.repS) H.repS = +o.repS;
        if (o.speed) H.speed = +o.speed;
      }
    } catch (e) { }
  }

  function recDir() {
    var r = reciters().filter(function (x) { return x.id === H.rec; })[0];
    return r ? r.dir : 'Minshawy_Murattal_128kbps';
  }
  function recName() {
    var r = reciters().filter(function (x) { return x.id === H.rec; })[0];
    return r ? r.ar : '';
  }
  function urlFor(a) {
    return 'https://everyayah.com/data/' + recDir() + '/' + pad3(H.s) + pad3(a) + '.mp3';
  }

  /* ---------- build the selects + the ayah list ---------- */
  function fillSelect(sel, items, val) {
    if (!sel) return;
    sel.innerHTML = items.map(function (x) {
      return '<option value="' + x.v + '"' + (+x.v === +val ? ' selected' : '') + '>' + x.t + '</option>';
    }).join('');
  }
  function build() {
    var ss = surahs();
    if (!ss.length) return false;
    var s = surah(H.s);
    if (!s) { H.s = 1; s = surah(1); }
    if (H.to > s.count) H.to = s.count;
    if (H.from > H.to) H.from = 1;

    fillSelect(el('hzSurah'), ss.map(function (x) { return { v: x.n, t: ar(x.n) + ' — ' + x.name }; }), H.s);
    fillSelect(el('hzRec'), reciters().map(function (x) { return { v: x.id, t: x.ar }; }), H.rec);
    fillSelect(el('hzRepA'), REP_A.map(function (x) { return { v: x, t: x === 1 ? 'مرة واحدة' : ar(x) + ' مرات' }; }), H.repA);
    fillSelect(el('hzRepS'), REP_S.map(function (x) { return { v: x, t: x === 1 ? 'دورة واحدة' : ar(x) + ' دورات' }; }), H.repS);
    var ay = [];
    for (var i = 1; i <= s.count; i++) ay.push({ v: i, t: 'آية ' + ar(i) });
    fillSelect(el('hzFrom'), ay, H.from);
    fillSelect(el('hzTo'), ay, H.to);
    paintList();
    paintBar();
    H.built = true;
    return true;
  }
  function paintList() {
    var box = el('hzList');
    var s = surah(H.s);
    if (!box || !s) return;
    var head = '';
    if (H.s !== 1 && H.s !== 9 && data().quran && data().quran.basmala) {
      head = '<div class="hz-bas">' + data().quran.basmala + '</div>';
    }
    var rows = s.ayahs.map(function (t, i) {
      var n = i + 1;
      var dim = (n < H.from || n > H.to) ? ' dim' : '';
      return '<div class="hz-ayah' + dim + '" data-a="' + n + '">' +
        '<span class="hz-t">' + t + '</span>' +
        '<span class="hz-n">' + ar(n) + '</span></div>';
    }).join('');
    box.innerHTML = head + rows;
    mark(H.a);
  }
  function mark(a) {
    var box = el('hzList');
    if (!box) return;
    Array.prototype.forEach.call(box.querySelectorAll('.hz-ayah'), function (d) {
      d.classList.toggle('on', +d.getAttribute('data-a') === +a);
    });
    var cur = box.querySelector('.hz-ayah.on');
    if (cur && H.on) {
      var r = cur.getBoundingClientRect();
      if (r.top < 90 || r.bottom > window.innerHeight - 130) {
        try { cur.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { cur.scrollIntoView(); }
      }
    }
  }

  /* ---------- the player ---------- */
  function clearSnd() {
    var a = H.snd; H.snd = null;
    if (a) {
      try { a.onended = a.onerror = a.oncanplay = null; } catch (e) { }
      try { a.pause(); } catch (e) { }
      try { a.removeAttribute('src'); a.load(); } catch (e) { }
    }
  }
  function quietOthers() {
    try { if (window.radioPause) window.radioPause(); } catch (e) { }
    try {
      Array.prototype.forEach.call(document.querySelectorAll('audio'), function (a) {
        if (a.id !== 'hzAudio') { try { a.pause(); } catch (e) { } }
      });
    } catch (e) { }
    try { if (window.__ambSync) window.__ambSync(); } catch (e) { }
  }
  function bar(show) {
    var b = el('hzBar');
    if (b) b.hidden = !show;
    document.body.classList.toggle('hz-on', !!show);
  }
  function paintBar() {
    var s = surah(H.s);
    if (el('hzBarSurah')) el('hzBarSurah').textContent = (s ? s.name : '') + ' · آية ' + ar(H.a);
    if (el('hzBarRep')) el('hzBarRep').textContent = 'تكرار ' + ar(H.aRep) + '/' + ar(H.repA) + ' · دورة ' + ar(H.pass) + '/' + ar(H.repS);
    if (el('hzBarSpeed')) el('hzBarSpeed').textContent = '×' + String(H.speed).replace('.', '٫');
    var p = el('hzBarPlay');
    if (p) p.setAttribute('aria-label', H.paused ? 'كمّل' : 'وقّف مؤقت');
    var ic = el('hzBarPlayIcon');
    if (ic) ic.setAttribute('d', H.paused ? 'M8.5 5.2v13.6L19.5 12z' : 'M7.5 5h3.2v14H7.5zM13.3 5h3.2v14h-3.2z');
    mark(H.a);
  }
  function playAyah(a) {
    if (!H.on) return;
    clearSnd();
    H.a = a; H.aRep = 1;
    paintBar();
    var snd = new Audio(urlFor(a));
    try { if (window.AudioBus) AudioBus.claim('hifz'); } catch (e) { }
    H.snd = snd;
    try { snd.playbackRate = H.speed; } catch (e) { }
    snd.onended = function () { if (H.snd === snd) step(); };
    snd.onerror = function () {
      if (H.snd !== snd) return;
      try { toast('الآية دي مش راضية تتحمّل — بنعدّيها'); } catch (e) { }
      step(true);
    };
    var pr = snd.play();
    if (pr && pr.then) pr['catch'](function () { if (H.snd === snd) { toast('مش قادر يشغّل الصوت — اتأكد من النت'); stop(); } });
  }
  function step(skip) {
    if (!H.on) return;
    var s = surah(H.s);
    if (!s) { stop(); return; }
    /* نفس الآية لسه ليها تكرار؟ */
    if (!skip && H.aRep < H.repA) {
      H.aRep++;
      var snd = new Audio(urlFor(H.a));
      try { if (window.AudioBus) AudioBus.claim('hifz'); } catch (e) { }
      H.snd = snd;
      try { snd.playbackRate = H.speed; } catch (e) { }
      snd.onended = function () { if (H.snd === snd) step(); };
      snd.onerror = function () { if (H.snd === snd) step(true); };
      paintBar();
      var pr = snd.play();
      if (pr && pr.then) pr['catch'](function () { });
      return;
    }
    /* الآية اللي بعدها */
    if (H.a < H.to) { playAyah(H.a + 1); return; }
    /* المقطع خلص: دورة جديدة؟ */
    if (H.pass < H.repS) {
      H.pass++;
      playAyah(H.from);
      return;
    }
    stop(true);
    try { toast('خلصت الحفظ — ' + ar(H.repS) + ' دورة على المقطع'); } catch (e) { }
  }
  function start() {
    if (!H.built && !build()) { toast('البيانات لسه بتفتح — جرّب تاني'); return; }
    if (H.from > H.to) H.from = H.to;
    quietOthers();
    H.on = true; H.paused = false; H.pass = 1;
    save();
    bar(true);
    playAyah(H.from);
    var st = el('hzStart'); if (st) st.textContent = 'شغّال';
    try { toast('بدأنا من آية ' + ar(H.from) + ' — كل آية ' + ar(H.repA) + ' مرات'); } catch (e) { }
  }
  window.HIFZ_STOP = function () { try { stop(true); } catch (e) { } };
  window.HIFZ_ON = function () { return !!(H.on && H.snd && !H.snd.paused); };
  function stop(finished) {
    H.on = false; H.paused = false;
    clearSnd();
    bar(false);
    var st = el('hzStart'); if (st) st.textContent = 'إبدأ';
    H.pass = 1; H.aRep = 1;
    mark(H.a);
    try { if (window.__ambSync) window.__ambSync(); } catch (e) { }
  }
  function togglePause() {
    if (!H.on) { start(); return; }
    var a = H.snd;
    if (!a) return;
    if (a.paused) { a.play(); H.paused = false; } else { a.pause(); H.paused = true; }
    paintBar();
  }
  function nextAyah(d) {
    var s = surah(H.s); if (!s) return;
    var t = H.a + d;
    if (t < 1 || t > s.count) return;
    if (t < H.from || t > H.to) { H.from = Math.min(H.from, t); H.to = Math.max(H.to, t); build(); }
    if (H.on) playAyah(t); else { H.a = t; paintBar(); mark(t); }
  }

  /* ---------- wiring ---------- */
  function init() {
    load();
    if (!build()) {
      /* البيانات بتتفتح بعد شوية على أول تشغيل */
      setTimeout(function () { if (!H.built) init(); }, 700);
    }
    var s = el('hzSurah');
    if (s && !s.__wired) {
      s.__wired = 1;
      s.addEventListener('change', function () {
        H.s = +this.value; H.from = 1; H.to = surah(H.s).count; H.a = 1;
        build(); save();
      });
    }
    var r = el('hzRec');
    if (r && !r.__wired) {
      r.__wired = 1;
      r.addEventListener('change', function () {
        H.rec = this.value; save();
        if (H.on) playAyah(H.a);
      });
    }
    var ra = el('hzRepA');
    if (ra && !ra.__wired) { ra.__wired = 1; ra.addEventListener('change', function () { H.repA = +this.value; save(); paintBar(); }); }
    var rs = el('hzRepS');
    if (rs && !rs.__wired) { rs.__wired = 1; rs.addEventListener('change', function () { H.repS = +this.value; save(); paintBar(); }); }
    var fr = el('hzFrom');
    if (fr && !fr.__wired) { fr.__wired = 1; fr.addEventListener('change', function () { H.from = +this.value; if (H.from > H.to) H.to = H.from; build(); save(); }); }
    var to = el('hzTo');
    if (to && !to.__wired) { to.__wired = 1; to.addEventListener('change', function () { H.to = +this.value; if (H.to < H.from) H.from = H.to; build(); save(); }); }
    var st = el('hzStart');
    if (st && !st.__wired) { st.__wired = 1; st.addEventListener('click', function () { if (H.on) { stop(); } else { start(); } }); }
    var sp = el('hzStop');
    if (sp && !sp.__wired) { sp.__wired = 1; sp.addEventListener('click', function () { stop(); }); }
    var lst = el('hzList');
    if (lst && !lst.__wired) {
      lst.__wired = 1;
      lst.addEventListener('click', function (e) {
        var d = e.target.closest && e.target.closest('.hz-ayah');
        if (!d) return;
        var a = +d.getAttribute('data-a');
        if (a < H.from || a > H.to) { H.from = Math.min(H.from, a); H.to = Math.max(H.to, a); build(); }
        if (H.on) playAyah(a); else { H.a = a; paintBar(); mark(a); }
      });
    }
    var bp = el('hzBarPlay');
    if (bp && !bp.__wired) { bp.__wired = 1; bp.addEventListener('click', togglePause); }
    var bn = el('hzBarNext');
    if (bn && !bn.__wired) { bn.__wired = 1; bn.addEventListener('click', function () { nextAyah(1); }); }
    var bv = el('hzBarPrev');
    if (bv && !bv.__wired) { bv.__wired = 1; bv.addEventListener('click', function () { nextAyah(-1); }); }
    var bs = el('hzBarSpeed');
    if (bs && !bs.__wired) {
      bs.__wired = 1;
      bs.addEventListener('click', function () {
        var i = SPEEDS.indexOf(H.speed);
        H.speed = SPEEDS[(i + 1) % SPEEDS.length];
        try { if (H.snd) H.snd.playbackRate = H.speed; } catch (e) { }
        save(); paintBar();
      });
    }
    var bx = el('hzBarClose');
    if (bx && !bx.__wired) { bx.__wired = 1; bx.addEventListener('click', function () { stop(); }); }
    paintBar();
  }

  window.HZ = { init: init, stop: function () { stop(); }, isOn: function () { return H.on; } };
})();
