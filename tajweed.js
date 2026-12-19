/* «أقبل» — قسم تعلّم التجويد.
   المحتوى من سلسلة التجويد على منصة وزارة الأوقاف المصرية (د. السيد إسماعيل علي سليمان)،
   وباب اللحن الجلي والخفي من كتاب «قواعد التجويد على رواية حفص» لعبد العزيز القارئ.
   المصدر مكتوب في آخر كل باب. الأمثلة كلها آيات من ملف المصحف اللي في التطبيق. */
(function () {
  'use strict';
  var APP = document.querySelector('.app');
  if (!APP) return;

  var T = null, cur = null, qi = 0, score = 0, answered = false;

  function el(h) { var d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstChild; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  var RECS = [
    { id: 'Husary_Muallim_128kbps', n: 'الحصري المعلّم' },
    { id: 'Minshawy_Murattal_128kbps', n: 'المنشاوي' },
    { id: 'Abdul_Basit_Murattal_192kbps', n: 'عبد الباسط' },
    { id: 'Alafasy_128kbps', n: 'العفاسي' }
  ];
  var REC_KEY = 'aqbel_tj_rec', ACACHE = 'aqbel-tj-audio-v1';
  var recId = RECS[0].id;
  try { recId = localStorage.getItem(REC_KEY) || RECS[0].id; } catch (e) { }
  function pad3(n) { return ('00' + n).slice(-3); }
  function urlFor(s, a, rid) { return 'https://everyayah.com/data/' + rid + '/' + pad3(s) + pad3(a) + '.mp3'; }
  function flash(msg) {
    var host = document.getElementById('s-tajweed'); if (!host) return;
    var t = document.getElementById('tjToast');
    if (!t) { t = document.createElement('div'); t.id = 'tjToast'; host.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }
  function stopAudio() { var au = document.getElementById('tjAudio'); if (au) au.pause(); }
  function setRec(id) {
    recId = id;
    try { localStorage.setItem(REC_KEY, id); } catch (e) { }
    Array.prototype.forEach.call(document.querySelectorAll('[data-rec]'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-rec') === id);
    });
    stopAudio();
    Array.prototype.forEach.call(document.querySelectorAll('[data-play]'), function (b) { b.classList.remove('on'); });
  }
  async function playVerse(btn) {
    var k = String(btn.getAttribute('data-play')).split(':'), s = +k[0], a = +k[1];
    var au = document.getElementById('tjAudio'); if (!au) return;
    var url = urlFor(s, a, recId);
    if (au.getAttribute('data-cur') === url && !au.paused) { au.pause(); btn.classList.remove('on'); return; }
    btn.classList.add('busy'); btn.classList.remove('err');
    var resp = null;
    try { var c = await caches.open(ACACHE); resp = await c.match(url); } catch (e) { resp = null; }
    if (!resp) {
      if (navigator.onLine === false) { btn.classList.remove('busy'); btn.classList.add('err'); flash('مش متاح أوفلاين — لازم نت أول مرة'); return; }
      try {
        var r = await fetch(url, { mode: 'cors' });
        if (!r.ok) throw new Error('http');
        try { var c2 = await caches.open(ACACHE); await c2.put(url, r.clone()); } catch (e) { }
        resp = r;
      } catch (e) {
        btn.classList.remove('busy'); btn.classList.add('err'); flash('التلاوة مش متاحة دلوقتي، جرب تاني'); return;
      }
    }
    var blob = await resp.blob();
    if (au.dataset.obj) { try { URL.revokeObjectURL(au.dataset.obj); } catch (e) { } }
    var obj = URL.createObjectURL(blob); au.dataset.obj = obj;
    au.setAttribute('data-cur', url); au.src = obj;
    Array.prototype.forEach.call(document.querySelectorAll('[data-play]'), function (b) { b.classList.remove('on'); });
    try { await au.play(); btn.classList.add('on'); } catch (e) { btn.classList.add('err'); }
    btn.classList.remove('busy');
  }

  function riw() { return (T && T.riwayah && T.riwayah.t) || 'حفص عن عاصم'; }
  function srcHost(u) { try { return String(u).split('//')[1].split('/')[0].replace(/^www\./, ''); } catch (e) { return 'المصدر'; } }

  function openVerse(s, a) {
    try {
      if (window.pageOfVerse && window.openMushaf) {
        window.openMushaf(window.pageOfVerse(s, a), { s: s, a: a });
        if (typeof go === 'function') go('reader');
        return;
      }
      if (window.openSurah) { window.openSurah(s); if (typeof go === 'function') go('reader'); }
    } catch (e) { }
  }

  function nav(name) {
    try { if (document.getElementById('sheetBg').classList.contains('open')) closeSheet(); } catch (e) { }
    Array.prototype.forEach.call(document.querySelectorAll('.screen'), function (x) {
      x.classList.toggle('active', x.id === 's-' + name);
    });
    Array.prototype.forEach.call(document.querySelectorAll('.nav-item'), function (b) { b.classList.remove('active'); });
    var c = document.querySelector('.nav-center'); if (c) c.classList.remove('active');
    window.scrollTo(0, 0);
  }

  function renderList() {
    var host = document.getElementById('tjBody');
    if (!host) return;
    if (!T) { host.innerHTML = '<p class="hint" style="margin:16px 18px">بيحمّل…</p>'; return; }
    var cards = T.chapters.map(function (c, i) {
      return '<button class="tj-card" data-ch="' + c.id + '">' +
        '<span class="tj-n">' + ar(i + 1) + '</span>' +
        '<span class="tj-t"><b>' + esc(c.title) + '</b><i>' + esc(c.sub) + '</i></span>' +
        '<span class="tj-a">‹</span></button>';
    }).join('');
    host.innerHTML = '<div class="block"><h3>أبواب التجويد</h3>' + cards + '</div>' +
      '<div class="note"><b>الرواية:</b> حفص عن عاصم — حفص بن سليمان الأسدي عن عاصم بن أبي النجود.<br>' + 'المحتوى كله من سلسلة التجويد على منصة وزارة الأوقاف المصرية، وباب اللحن من كتاب «قواعد التجويد على رواية حفص». ' + 'المصدر مكتوب في آخر كل باب، والأمثلة آيات من المصحف بتفتح على الآية.</div>' +
      '<div style="height:24px"></div>';
  }

  function renderChapter() {
    var host = document.getElementById('tjBody');
    var c = T.chapters.filter(function (x) { return x.id === cur; })[0];
    if (!c) return renderList();
    var rules = c.rules.map(function (r, i) {
      var ex = (r.ex || []).map(function (e) {
        return '<span class="tj-exw"><button class="tj-ex" data-s="' + e.s + '" data-a="' + e.a + '">' + esc(e.w) +
          '<i>' + ar(e.s) + ':' + ar(e.a) + '</i></button>' +
          '<button class="tj-play" data-play="' + e.s + ':' + e.a + '" aria-label="اسمع الآية">' +
          '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path d="M8 5.6v12.8l10-6.4z" fill="currentColor"/></svg></button></span>';
      }).join('');
      return '<div class="tj-rule"><div class="tr-h"><b>' + ar(i + 1) + '</b><span>' + esc(r.t) + '</span></div>' +
        '<p>' + esc(r.d) + '</p>' + (ex ? '<div class="tj-exs">' + ex + '</div>' : '') + '</div>';
    }).join('');
    var q = c.quiz[qi % c.quiz.length];
    var quiz = '<div class="tj-quiz"><div class="tq-t">تمرين: ' + esc(q.q) + '</div><div class="tq-a">' +
      q.a.map(function (a, i) { return '<button data-q="' + i + '">' + esc(a) + '</button>'; }).join('') +
      '</div><div class="tq-s">' + (answered ? (score ? 'إجابة صح ✓' : '') : 'نتيجتك في الباب: ' + ar(score) + ' من ' + ar(c.quiz.length)) + '</div></div>';
    host.innerHTML =
      '<button class="tj-back" data-list="1">‹ كل الأبواب</button>' +
      '<div class="block"><h3>' + esc(c.title) + '</h3><p class="hint" style="margin:0 0 10px">' + esc(c.sub) + '</p>' +
      '<div class="tj-rec"><span class="tr-l">الصوت:</span>' + RECS.map(function (x) {
        return '<button data-rec="' + x.id + '"' + (x.id === recId ? ' class="on"' : '') + '>' + esc(x.n) + '</button>';
      }).join('') + '</div>' + rules + '</div>' +
      '<div class="block"><h3>تمرين صغير</h3>' + quiz + '</div>' +
      '<div class="note src-box"><b>الرواية:</b> ' + esc(riw()) + '<br><b>المصدر:</b> ' + esc(c.src.t) + '<br><a class="src-link" href="' + esc(c.src.u) + '" target="_blank" rel="noopener noreferrer">' + esc(srcHost(c.src.u)) + '</a>' +
        '<span class="src-ref">المرجع المعتمد عند الأزهر: متن تحفة الأطفال للجمزوري ومتن الجزرية لابن الجزري — رواية حفص عن عاصم</span></div>' +
      '<div style="height:24px"></div>';
  }

  function paint() { if (cur) renderChapter(); else renderList(); }

  function wire() {
    var host = document.getElementById('tjBody');
    host.addEventListener('click', function (e) {
      var card = e.target.closest('[data-ch]');
      if (card) { cur = card.getAttribute('data-ch'); qi = 0; score = 0; answered = false; paint(); window.scrollTo(0, 0); return; }
      if (e.target.closest('[data-list]')) { cur = null; paint(); window.scrollTo(0, 0); return; }
      var pb = e.target.closest('[data-play]');
      if (pb) { playVerse(pb); return; }
      var rb = e.target.closest('[data-rec]');
      if (rb) { setRec(rb.getAttribute('data-rec')); return; }
      var ex = e.target.closest('[data-s]');
      if (ex) { openVerse(+ex.getAttribute('data-s'), +ex.getAttribute('data-a')); return; }
      var qb = e.target.closest('[data-q]');
      if (qb && !answered) {
        var c = T.chapters.filter(function (x) { return x.id === cur; })[0];
        var q = c.quiz[qi % c.quiz.length], pick = +qb.getAttribute('data-q');
        qb.classList.add(pick === q.c ? 'ok' : 'no');
        if (pick === q.c) { score++; answered = true; setTimeout(function () { qi++; answered = false; paint(); }, 700); }
      }
    });
  }

  function build() {
    if (document.getElementById('s-tajweed')) return;
    var sec = document.createElement('section');
    sec.className = 'screen';
    sec.id = 's-tajweed';
    sec.innerHTML = '<div class="page-head"><button class="icon-btn" data-tjhome="1" aria-label="رجوع">' +
      '<svg width="17" height="17"><use href="#i-back"/></svg></button>' +
      '<div><div class="page-title">تعلّم التجويد</div><div class="page-sub">أحكام التلاوة بالشرح والأمثلة — رواية حفص عن عاصم</div></div></div>' +
      '<div id="tjBody"></div>';
    APP.appendChild(sec);
    var au = document.createElement('audio');
    au.id = 'tjAudio'; au.preload = 'none';
    au.addEventListener('ended', function () {
      Array.prototype.forEach.call(document.querySelectorAll('[data-play]'), function (b) { b.classList.remove('on'); });
    });
    au.addEventListener('error', function () { flash('التلاوة مش متاحة دلوقتي، جرب تاني'); });
    sec.appendChild(au);

    /* مدخل في «المزيد» */
    var more = document.getElementById('s2MoreBlock');
    if (more && !document.getElementById('tjMoreRow')) {
      var row = el('<button class="row-item as-btn" id="tjMoreRow" data-tjopen="1"><span>تعلّم التجويد</span><span class="rt">‹</span></button>');
      more.insertBefore(row, more.querySelector('.row-item'));
    }

    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-tjopen]')) { e.preventDefault(); nav('tajweed'); paint(); }
      if (e.target.closest('[data-tjhome]')) { e.preventDefault(); if (typeof go === 'function') go('more'); }
    });
    wire();

    var st = document.createElement('style');
    st.id = 'tjStyle';
    st.textContent = ''
      + '.tj-card{display:flex;align-items:center;gap:11px;width:100%;padding:12px 0;border:0;border-bottom:1px solid var(--line-soft);background:none;text-align:start}'
      + '.tj-card:last-of-type{border-bottom:0}'
      + '.tj-n{flex:none;width:27px;height:27px;border-radius:9px;background:rgba(198,161,91,.16);color:var(--gold-3);font-size:11px;display:flex;align-items:center;justify-content:center}'
      + '.tj-t{flex:1;min-width:0}'
      + '.tj-t b{display:block;font-size:12.5px;color:var(--green-800);font-weight:600}'
      + '.tj-t i{font-style:normal;font-size:10px;color:var(--muted)}'
      + '.tj-a{color:var(--green-700);font-size:13px}'
      + '.tj-back{margin:12px 18px 0;padding:7px 13px;border-radius:11px;border:1px solid var(--line);background:var(--paper);font-family:var(--ui);font-size:11.5px;color:var(--green-800)}'
      + '.tj-rule{padding:11px 0;border-bottom:1px solid var(--line-soft)}'
      + '.tj-rule:last-child{border-bottom:0}'
      + '.tr-h{display:flex;align-items:center;gap:8px;margin-bottom:5px}'
      + '.tr-h b{flex:none;width:20px;height:20px;border-radius:7px;background:rgba(198,161,91,.16);color:var(--gold-3);font-size:10px;display:flex;align-items:center;justify-content:center}'
      + '.tr-h span{font-size:12.5px;font-weight:700;color:var(--green-800)}'
      + '.tj-rule p{margin:0;font-size:12px;line-height:2;color:var(--body)}'
      + '.tj-exs{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}'
      + '.tj-ex{padding:8px 11px;border-radius:11px;border:1px solid rgba(198,161,91,.4);background:rgba(198,161,91,.08);font-family:var(--display);font-size:13px;color:var(--green-900);display:flex;align-items:center;gap:6px}'
      + '.tj-ex i{font-style:normal;font-family:var(--ui);font-size:9px;color:var(--gold-3)}'
      + '.tj-quiz{background:var(--cream-2);border:1px solid var(--line);border-radius:15px;padding:13px;margin:4px 0 8px}'
      + '.tq-t{font-size:12.5px;font-weight:600;color:var(--green-800);margin-bottom:9px;line-height:1.9}'
      + '.tq-a{display:flex;gap:6px;flex-wrap:wrap}'
      + '.tq-a button{flex:1;min-width:88px;padding:10px;border-radius:11px;border:1px solid var(--line);background:var(--paper);font-family:var(--ui);font-size:11.5px;color:var(--green-800)}'
      + '.tq-a button.ok{background:#1A5C40;color:#F7EED9;border-color:#1A5C40}'
      + '.tq-a button.no{background:#F6DCD3;border-color:#E0B4A4;color:#8A3B26}'
      + '.tq-s{font-size:10.5px;color:var(--muted);margin-top:9px}'
      + '.src-box{direction:rtl;text-align:start;overflow-wrap:anywhere}'
      + '.tj-exw{display:inline-flex;align-items:center;gap:5px}'
      + '.tj-play{width:29px;height:29px;flex:none;border-radius:50%;border:1px solid rgba(198,161,91,.45);background:rgba(198,161,91,.1);color:var(--gold-3);display:flex;align-items:center;justify-content:center;padding:0}'
      + '.tj-play.on{background:#1A5C40;border-color:#1A5C40;color:#F7EED9}'
      + '.tj-play.busy{opacity:.5}'
      + '.tj-play.err{border-color:#E0B4A4;color:#8A3B26;background:#F6DCD3}'
      + '.tj-rec{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:2px 0 11px}'
      + '.tr-l{font-size:10.5px;color:var(--muted)}'
      + '.tj-rec button{padding:6px 10px;border-radius:9px;border:1px solid var(--line);background:var(--paper);font-family:var(--ui);font-size:10.5px;color:var(--green-800)}'
      + '.tj-rec button.on{background:#1A5C40;color:#F7EED9;border-color:#1A5C40}'
      + '#tjToast{position:fixed;left:50%;bottom:92px;transform:translateX(-50%) translateY(8px);background:rgba(8,36,26,.96);color:#F6EBD2;font-family:var(--ui);font-size:11.5px;padding:9px 15px;border-radius:12px;border:1px solid rgba(198,161,91,.4);opacity:0;pointer-events:none;transition:.25s;z-index:60;white-space:nowrap}'
      + '#tjToast.show{opacity:1;transform:translateX(-50%) translateY(0)}'
      + '.src-ref{display:block;margin-top:7px;font-size:10px;line-height:1.95;color:var(--muted)}'
      + '.src-link{display:inline-block;margin-top:5px;color:var(--gold-3);font-size:11.5px;text-decoration:underline;text-underline-offset:2px;direction:ltr;unicode-bidi:isolate;font-family:var(--ui)}';
    document.head.appendChild(st);

    fetch('tajweed.json').then(function (r) { return r.json(); }).then(function (j) {
      T = j; renderList();
    }).catch(function () {
      var h = document.getElementById('tjBody');
      if (h) h.innerHTML = '<p class="hint" style="margin:16px 18px">مش قادر أحمّل أبواب التجويد دلوقتي.</p>';
    });
  }

  window.TJ = { go: function () { nav('tajweed'); paint(); }, chapter: function (id) { cur = id; nav('tajweed'); paint(); } };
  build();
})();
