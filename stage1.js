/* «أقبل» — stage 1 home additions: مطلوب النهارده + آية/دعاء/حديث اليوم + تخصيص الرئيسية.
   Offline: the three daily files are fetched once and cached by the service worker. */
(function () {
  var DAILY = null, PREFS = null;
  var PKEY = 'aqbel_home_prefs_v1', TKEY = 'aqbel_tasks_v1';
  var DEFAULTS = { next: true, tasks: true, ayah: true, dua: true, hadith: true };

  function loadPrefs() {
    try { PREFS = Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(PKEY) || '{}')); }
    catch (e) { PREFS = Object.assign({}, DEFAULTS); }
    return PREFS;
  }
  function savePrefs() { try { localStorage.setItem(PKEY, JSON.stringify(PREFS)); } catch (e) {} }

  function todayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  function loadTasks() {
    try { var o = JSON.parse(localStorage.getItem(TKEY) || '{}'); return o.day === todayKey() ? o.done || {} : {}; }
    catch (e) { return {}; }
  }
  function saveTasks(done) {
    try { localStorage.setItem(TKEY, JSON.stringify({ day: todayKey(), done: done })); } catch (e) {}
  }

  var TASKS = [
    { id: 'wird', t: 'ورد القرآن اليومي', s: 'صفحة واحدة على الأقل' },
    { id: 'sabah', t: 'أذكار الصباح', s: 'بعد الفجر أو قبل الظهر' },
    { id: 'masa', t: 'أذكار المساء', s: 'بعد العصر' },
    { id: 'dua', t: 'دعاء اليوم', s: 'من حصن المسلم' }
  ];

  function dayIndex(len) {
    var d = new Date(), start = new Date(d.getFullYear(), 0, 0);
    var n = Math.floor((d - start) / 86400000) + d.getFullYear();
    return ((n % len) + len) % len;
  }

  function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }

  function card(id, title, sub, body, foot) {
    return '<section class="st1-card" data-sec="' + id + '">' +
      '<div class="st1-head"><span class="st1-t">' + title + '</span>' +
      (sub ? '<span class="st1-s">' + sub + '</span>' : '') + '</div>' +
      '<div class="st1-body">' + body + '</div>' +
      (foot ? '<div class="st1-foot">' + foot + '</div>' : '') + '</section>';
  }

  function render() {
    var host = document.getElementById('st1-home');
    if (!host) return;
    loadPrefs();
    var done = loadTasks();
    var html = '';

    if (PREFS.tasks) {
      var items = TASKS.map(function (k) {
        var on = !!done[k.id];
        return '<button class="st1-task' + (on ? ' on' : '') + '" data-task="' + k.id + '">' +
          '<span class="st1-box">' + (on ? '✓' : '') + '</span>' +
          '<span class="st1-tl"><b>' + k.t + '</b><i>' + k.s + '</i></span></button>';
      }).join('');
      var left = TASKS.filter(function (k) { return !done[k.id]; }).length;
      html += card('tasks', 'مطلوب النهارده', left ? left + ' متبقية' : 'تمّ بحمد الله', items);
    }

    if (DAILY) {
      if (PREFS.ayah) {
        var a = DAILY.ayah[dayIndex(DAILY.ayah.length)];
        html += card('ayah', 'آية اليوم', a.ref, '<p class="st1-q">' + a.t + '</p>',
          'المصدر: مصحف المدينة — رواية حفص عن عاصم');
      }
      if (PREFS.dua) {
        var du = DAILY.dua[dayIndex(DAILY.dua.length)];
        html += card('dua', 'دعاء اليوم', du.c, '<p class="st1-q">' + du.t + '</p>',
          du.r ? 'المصدر: ' + du.r : 'المصدر: حصن المسلم');
      }
      if (PREFS.hadith) {
        var h = DAILY.hadith[dayIndex(DAILY.hadith.length)];
        html += card('hadith', 'حديث اليوم', 'الأربعون النووية — ' + h.n, '<p class="st1-q st1-had">' + h.t + '</p>',
          'المصدر: الأربعون النووية');
      }
    }

    if (PREFS.next !== false) {
      var n = document.querySelector('#s-home .card');
      if (n) n.style.display = '';
    }
    host.innerHTML = html;

    host.querySelectorAll('.st1-task').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-task');
        var d = loadTasks();
        if (d[id]) delete d[id]; else d[id] = 1;
        saveTasks(d);
        render();
      });
    });
  }

  function mount() {
    var home = document.getElementById('s-home');
    if (!home) return setTimeout(mount, 300);
    if (!document.getElementById('st1-home')) {
      var box = document.createElement('div');
      box.id = 'st1-home';
      var nav = document.querySelector('.bottom-nav, .tabbar, nav');
      home.appendChild(box);
    }
    if (!DAILY) {
      fetch('daily.json').then(function (r) { return r.json(); }).then(function (j) { DAILY = j; render(); })
        .catch(function () { render(); });
    } else render();
    setTimeout(function () {
      if (PREFS && PREFS.next === false) { var n = document.querySelector('#s-home .card'); if (n) n.style.display = 'none'; }
    }, 600);
  }

  var CSS = '' +
    '#st1-home{padding:0 14px 26px}' +
    '.st1-card{background:linear-gradient(168deg,rgba(255,252,242,.07),rgba(255,252,242,.03));border:1px solid rgba(198,161,91,.22);' +
    'border-radius:18px;padding:13px 14px 12px;margin:12px 0;box-shadow:0 10px 24px -20px rgba(0,0,0,.8)}' +
    '.st1-head{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:9px}' +
    '.st1-t{font-size:14.5px;font-weight:700;color:#F3E4C2}' +
    '.st1-s{font-size:11px;color:#9FB3A4}' +
    '.st1-q{margin:0;font-size:15px;line-height:2;color:#EFE6D2;text-align:justify}' +
    '.st1-had{font-size:13.5px;line-height:1.95}' +
    '.st1-foot{margin-top:8px;font-size:10.5px;color:#8FA396;opacity:.85}' +
    '.st1-task{display:flex;align-items:center;gap:10px;width:100%;background:none;border:0;padding:8px 0;text-align:right;' +
    'border-bottom:1px solid rgba(198,161,91,.12);color:#EADFC6;font-family:inherit}' +
    '.st1-task:last-child{border-bottom:0}' +
    '.st1-box{width:22px;height:22px;border-radius:7px;border:1.4px solid rgba(214,181,110,.65);display:flex;align-items:center;' +
    'justify-content:center;font-size:13px;color:#12251A;flex:0 0 auto}' +
    '.st1-task.on .st1-box{background:linear-gradient(180deg,#F0D9A2,#D8B778);border-color:#E3C48C}' +
    '.st1-tl{display:flex;flex-direction:column;gap:2px}' +
    '.st1-tl b{font-size:13.5px;font-weight:600}' +
    '.st1-tl i{font-size:10.5px;font-style:normal;color:#93A797}' +
    '.st1-task.on .st1-tl b{text-decoration:line-through;opacity:.65}' +
    '.st1-cfg{margin:10px 14px 26px;padding:12px 14px;border:1px solid rgba(198,161,91,.22);border-radius:16px;background:rgba(255,252,242,.04)}' +
    '.st1-cfg h4{margin:0 0 8px;font-size:13px;color:#F3E4C2;font-weight:600}' +
    '.st1-row{display:flex;align-items:center;justify-content:space-between;padding:7px 0;font-size:13px;color:#E6DCC6}' +
    '.st1-sw{width:42px;height:24px;border-radius:12px;background:rgba(255,255,255,.12);position:relative;transition:.2s}' +
    '.st1-sw:after{content:"";position:absolute;top:3px;right:3px;width:18px;height:18px;border-radius:50%;background:#9FB3A4;transition:.2s}' +
    '.st1-sw.on{background:rgba(214,181,110,.35)}' +
    '.st1-sw.on:after{right:21px;background:#EBD3A0}' +
    '.st1-tfbox{margin:10px 0 4px;padding:11px 12px;border:1px solid rgba(198,161,91,.28);border-radius:14px;background:rgba(255,252,242,.05)}' +
    '.st1-tfh{font-size:12px;color:#D9C79A;font-weight:600;margin-bottom:6px}' +
    '.st1-tfb{font-size:13.5px;line-height:1.95;color:#E4DAC4;text-align:justify}' +
    '.st1-tff{margin-top:8px;font-size:10px;color:#8FA396}' +
    '.st1-sheet{position:fixed;inset:0;z-index:200;display:none}' +
    '.st1-sheet.on{display:block}' +
    '.st1-sheet-bg{position:absolute;inset:0;background:rgba(6,16,11,.62)}' +
    '.st1-sheet-p{position:absolute;left:0;right:0;bottom:0;max-height:78vh;overflow:auto;padding:16px 16px 22px;' +
    'background:linear-gradient(180deg,#0F2A1E,#0B2016);border-top:1px solid rgba(198,161,91,.35);' +
    'border-radius:20px 20px 0 0;box-shadow:0 -18px 40px -24px #000;color:#EFE6D2}' +
    '.st1-x{position:absolute;top:10px;left:12px;background:rgba(255,255,255,.08);border:0;color:#E7D9BC;' +
    'width:30px;height:30px;border-radius:50%;font-size:14px;font-family:inherit}' +
    '.st1-sheet-h{font-size:13px;color:#D9C79A;margin:2px 40px 10px 0;font-weight:600}' +
    '.st1-verse{font-family:"Scheherazade","Amiri",serif;font-size:19px;line-height:2;color:#F7EFD9;margin:0 0 10px;text-align:justify}' +
    '.st1-tf{margin:0;font-size:14px;line-height:2;color:#DCD3BE;text-align:justify}' +
    '.st1-sheet-f{margin-top:12px;font-size:10.5px;color:#8FA396}' +
    '';

  function settingsPanel() {
    var s = document.getElementById('s-settings');
    if (!s || document.getElementById('st1-cfg')) return;
    loadPrefs();
    var rows = [['next', 'الصلاة الجاية'], ['tasks', 'مطلوب النهارده'], ['ayah', 'آية اليوم'],
                ['dua', 'دعاء اليوم'], ['hadith', 'حديث اليوم']];
    var box = el('<div class="st1-cfg" id="st1-cfg"><h4>أقسام الرئيسية</h4>' +
      rows.map(function (r) {
        return '<div class="st1-row"><span>' + r[1] + '</span><span class="st1-sw' +
          (PREFS[r[0]] ? ' on' : '') + '" data-p="' + r[0] + '"></span></div>';
      }).join('') + '</div>');
    s.appendChild(box);
    box.querySelectorAll('.st1-sw').forEach(function (sw) {
      sw.addEventListener('click', function () {
        var k = sw.getAttribute('data-p');
        PREFS[k] = !PREFS[k];
        sw.classList.toggle('on', !!PREFS[k]);
        savePrefs();
        var n = document.querySelector('#s-home .card');
        if (n) n.style.display = PREFS.next ? '' : 'none';
        render();
      });
    });
  }


  /* ---------- verified mushaf text (quran.json) ---------- */
  var Q = null, QLOAD = null;
  function applyQuran(j) {
    Q = j;
    window.__SURA = function (n) {
      var s = Q.surahs[n - 1];
      return s ? { n: s.n, name: s.plain, type: s.type, count: s.count, ayahs: null } : null;
    };
    window.__VERSE = function (s, a) {
      var su = Q.surahs[s - 1];
      if (!su) return '';
      return Q.verses[su.start + a - 2] || '';
    };
    window.__BASMALA = Q.verses[0];
  }
  function loadQuran() {
    if (Q) return Promise.resolve(Q);
    if (QLOAD) return QLOAD;
    QLOAD = fetch('quran.json').then(function (r) { return r.json(); }).then(function (j) {
      applyQuran(j); return j;
    }).catch(function (e) { QLOAD = null; throw e; });
    return QLOAD;
  }
  function isQuranTarget(t) {
    return !!(t && t.closest && t.closest('[data-go="quran"], .surah-item, [data-nav="quran"], [onclick*="quran"], .resume'));
  }
  document.addEventListener('click', function (e) {
    if (Q || !isQuranTarget(e.target)) return;
    e.preventDefault(); e.stopPropagation();
    var t = e.target;
    loadQuran().then(function () {
      t.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    }).catch(function () { t.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); });
  }, true);


  /* ---------- tafsir (الميسر) on tapping a verse ---------- */
  var TF = {}, TSRC = 'التفسير الميسر — مجمع الملك فهد لطباعة المصحف الشريف';
  function sheetEl() {
    var el = document.getElementById('st1-sheet');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'st1-sheet'; el.className = 'st1-sheet';
    el.innerHTML = '<div class="st1-sheet-bg"></div><div class="st1-sheet-p" role="dialog" aria-modal="true">' +
      '<button class="st1-x" aria-label="إغلاق">✕</button><div class="st1-sheet-h"></div>' +
      '<div class="st1-sheet-b"></div><div class="st1-sheet-f"></div></div>';
    document.body.appendChild(el);
    el.querySelector('.st1-sheet-bg').addEventListener('click', closeSheet);
    el.querySelector('.st1-x').addEventListener('click', closeSheet);
    return el;
  }
  function closeSheet() {
    var el = document.getElementById('st1-sheet');
    if (el) el.classList.remove('on');
  }
  function openTafsir(s, a) {
    var el = sheetEl();
    el.querySelector('.st1-sheet-h').textContent = 'سورة ' + (window.__SURA ? window.__SURA(s).name : s) + ' — آية ' + a;
    var body = el.querySelector('.st1-sheet-b');
    var verse = window.__VERSE ? window.__VERSE(s, a) : '';
    body.innerHTML = '<p class="st1-verse">' + verse + '</p><p class="st1-tf">…</p>';
    el.querySelector('.st1-sheet-f').textContent = TSRC;
    el.classList.add('on');
    function show(list) {
      var t = (list && list[a - 1] && list[a - 1].text) || '';
      t = t.replace(/</g, '&lt;').replace(/\n{2,}/g, '\n').replace(/\n/g, '<br>');
      body.querySelector('.st1-tf').innerHTML = t || 'التفسير غير متاح لهذه الآية.';
    }
    if (TF[s]) return show(TF[s]);
    var b = Math.ceil(s / 19);
    fetch('tafsir/b' + b + '.json').then(function (r) { return r.json(); }).then(function (j) {
      for (var k in j) TF[+k] = j[k];
      show(TF[s]);
    }).catch(function () { body.querySelector('.st1-tf').textContent = 'مش قادر أجيب التفسير دلوقتي.'; });
  }
  function fillTafsir(s, a, box, foot) {
    function show(list) {
      var t = (list && list[a - 1] && list[a - 1].text) || '';
      t = t.replace(/</g, '&lt;').replace(/\n{2,}/g, '\n').replace(/\n/g, '<br>');
      box.innerHTML = t || 'التفسير غير متاح لهذه الآية.';
    }
    foot.textContent = TSRC;
    if (TF[s]) return show(TF[s]);
    box.innerHTML = '…';
    var b = Math.ceil(s / 19);
    fetch('tafsir/b' + b + '.json').then(function (r) { return r.json(); }).then(function (j) {
      for (var k in j) TF[+k] = j[k];
      show(TF[s]);
    }).catch(function () { box.textContent = 'مش قادر أجيب التفسير دلوقتي.'; });
  }
  /* put the tafsir inside the app's own verse sheet, under the ayah */
  function showTafsirInSheet(s, a) {
    var sheet = document.getElementById('sheet');
    var anchor = document.getElementById('sheetAyah');
    if (!sheet || !anchor) { openTafsir(s, a); return; }
    var box = sheet.querySelector('.st1-tfbox');
    if (!box) {
      box = document.createElement('div');
      box.className = 'st1-tfbox';
      box.innerHTML = '<div class="st1-tfh">التفسير الميسر</div><div class="st1-tfb"></div>' +
                      '<div class="st1-tff"></div>';
      anchor.parentNode.insertBefore(box, anchor.nextSibling);
    }
    fillTafsir(s, a, box.querySelector('.st1-tfb'), box.querySelector('.st1-tff'));
  }
  document.addEventListener('click', function (e) {
    var v = e.target.closest && e.target.closest('#pager .v');
    if (!v) return;
    var s = +v.getAttribute('data-s'), a = +v.getAttribute('data-ayah');
    if (s && a) setTimeout(function () { showTafsirInSheet(s, a); }, 70);
  }, false);

  function boot() {
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    loadPrefs();
    mount();
    setInterval(function () {
      var home = document.getElementById('s-home');
      if (home && home.classList.contains('active') && !document.getElementById('st1-home')) mount();
      settingsPanel();
    }, 900);
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-go="settings"], .icon-btn')) setTimeout(settingsPanel, 120);
    }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
