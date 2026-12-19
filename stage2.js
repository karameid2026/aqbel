/* «أقبل» — stage 2: الصيام والمناسبات · تنظيم اليوم · العلم والأطفال · الأدوات
   كل حاجة على الجهاز: التقويم الهجري من تقويم أم القرى المدمج في المتصفح،
   والبيانات في localStorage. مفيش أي طلب نت غير ملف القرآن لما تبحث. */
(function () {
  'use strict';

  var APP = document.querySelector('.app');
  if (!APP) return;

  /* ---------- storage ---------- */
  function ls(k, d) {
    try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; }
  }
  function ss(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  var K_FAST = 'aqbel_fast_v1', K_TASKS = 'aqbel_day_tasks_v2', K_HOME = 'aqbel_tasks_v1',
    K_HABIT = 'aqbel_habits_v1', K_GOAL = 'aqbel_goals_v1', K_EXP = 'aqbel_exp_v1',
    K_NOTE = 'aqbel_notes_v1';

  /* ---------- helpers ---------- */
  function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '0123456789'[+d]; }); }
  function key(d) { d = d || new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function addDays(d, n) { var x = new Date(d.getTime()); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() + n); return x; }
  function egp(n) { return ar(Math.round(n).toLocaleString('en-US').replace(/,/g, ',')) + ' ج'; }

  /* ---------- hijri (أم القرى) ---------- */
  var HMONTH = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
  var HIJ = null;
  try { HIJ = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' }); } catch (e) { }
  function hp(d) {
    if (!HIJ) return { d: 1, m: 1, y: 1448 };
    var o = {}, parts = HIJ.formatToParts(d);
    for (var i = 0; i < parts.length; i++) o[parts[i].type] = parts[i].value;
    return { d: +o.day, m: +o.month, y: +o.year };
  }
  var WEEK = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  function nextHijri(m, d) {
    var t = new Date(); t.setHours(12, 0, 0, 0);
    for (var i = 0; i < 420; i++) {
      var x = addDays(t, i), h = hp(x);
      if (h.m === m && h.d === d) return { in: i, date: x, h: h };
    }
    return null;
  }

  var OCC = [
    { m: 1, d: 1, t: 'أول السنة الهجرية', s: 'غرة محرم' },
    { m: 1, d: 10, t: 'عاشوراء', s: 'صيامه يكفّر سنة ماضية' },
    { m: 3, d: 12, t: 'المولد النبوي', s: 'مولد النبي ﷺ' },
    { m: 7, d: 27, t: 'الإسراء والمعراج', s: 'ليلة الإسراء' },
    { m: 8, d: 15, t: 'النصف من شعبان', s: 'استعداد لرمضان' },
    { m: 9, d: 1, t: 'رمضان', s: 'شهر الصيام والقرآن' },
    { m: 9, d: 27, t: 'ليلة القدر — المرجّحة', s: 'التمسها في العشر الأواخر كلها' },
    { m: 10, d: 1, t: 'عيد الفطر', s: 'أول شوال' },
    { m: 12, d: 9, t: 'يوم عرفة', s: 'صيامه يكفّر سنتين' },
    { m: 12, d: 10, t: 'عيد الأضحى', s: 'عاشر ذي الحجة' }
  ];

  /* ---------- shared card builders ---------- */
  function block(title, inner, foot) {
    return '<div class="block"><h3>' + title + '</h3>' + inner + (foot ? '<p class="hint">' + foot + '</p>' : '') + '</div>';
  }

  /* =====================================================================
     1) الصيام والمناسبات
     ===================================================================== */
  function fastDays() { return ls(K_FAST, {}); }

  function fastStats() {
    var F = fastDays(), now = new Date(), h = hp(now);
    var total = Object.keys(F).length;
    var streak = 0, i = 0;
    while (streak < 400) { var k = key(addDays(now, -i)); if (F[k]) { streak++; i++; } else if (i === 0) { i = 1; } else break; }
    var month = 0;
    for (var n = -40; n <= 0; n++) {
      var d = addDays(now, n), hh = hp(d);
      if (hh.m === h.m && hh.y === h.y && F[key(d)]) month++;
    }
    return { total: total, streak: streak, month: month };
  }

  function renderFast() {
    var now = new Date(), h = hp(now), F = fastDays(), st = fastStats();
    var host = document.getElementById('s2Fast');
    if (!host) return;

    var head =
      '<div class="hijri-card">' +
      '<div class="hj-l">التاريخ الهجري</div>' +
      '<div class="hj-big">' + ar(h.d) + ' <span>' + HMONTH[h.m - 1] + '</span></div>' +
      '<div class="hj-sub">' + ar(h.y) + ' هـ · ' + WEEK[now.getDay()] + ' ' + ar(now.getDate()) + ' ' +
      ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'][now.getMonth()] + '</div>' +
      '</div>';

    var on = !!F[key(now)];
    var toggle = '<button class="s2-big' + (on ? ' on' : '') + '" id="fastToggle">' +
      (on ? '✓ صايم النهارده — اضغط للتراجع' : 'سجّل صيام النهارده') + '</button>';

    var stats = '<div class="s2-trio">' +
      '<div><b>' + ar(st.month) + '</b><span>الشهر الهجري</span></div>' +
      '<div><b>' + ar(st.streak) + '</b><span>أيام متتابعة</span></div>' +
      '<div><b>' + ar(st.total) + '</b><span>المجموع</span></div></div>';

    var dots = '<div class="s2-dots">';
    for (var i = 13; i >= 0; i--) {
      var d = addDays(now, -i), k = key(d), hd = hp(d), on2 = !!F[k];
      dots += '<div class="s2-dot' + (on2 ? ' on' : '') + (i === 0 ? ' today' : '') + '"><i>' + ar(hd.d) + '</i><u>' + (on2 ? '✓' : '') + '</u></div>';
    }
    dots += '</div>';

    /* الأيام الفاضلة */
    var hh = hp(now);
    var bayd = nextHijri(hh.d <= 13 ? hh.m : (hh.m % 12) + 1, 13);
    var mon = null, thu = null;
    for (var j = 0; j < 8; j++) { var x = addDays(now, j); if (mon == null && x.getDay() === 1) mon = x; if (thu == null && x.getDay() === 4) thu = x; }
    function dd(d) { var t = addDays(d, 0), n = Math.round((t - addDays(new Date(), 0)) / 864e5); return n === 0 ? 'النهارده' : (n === 1 ? 'بكرة' : (n === 2 ? 'بعد يومين' : (n <= 10 ? 'بعد ' + ar(n) + ' أيام' : 'بعد ' + ar(n) + ' يوم'))); }
    var rows = '';
    if (bayd) rows += '<div class="row-item"><span>الأيام البيض (13–15 ' + HMONTH[bayd.h.m - 1] + ')</span><span class="rt">' + dd(bayd.date) + '</span></div>';
    if (mon) rows += '<div class="row-item"><span>صيام الاثنين</span><span class="rt">' + dd(mon) + '</span></div>';
    if (thu) rows += '<div class="row-item"><span>صيام الخميس</span><span class="rt">' + dd(thu) + '</span></div>';

    /* المناسبات */
    var occ = OCC.map(function (o) { var n = nextHijri(o.m, o.d); return n ? { t: o.t, s: o.s, n: n } : null; })
      .filter(Boolean).sort(function (a, b) { return a.n.in - b.n.in; }).slice(0, 6);
    var occHTML = occ.map(function (o) {
      return '<div class="s2-occ"><div class="oc-t"><b>' + esc(o.t) + '</b><span>' + esc(o.s) + '</span></div>' +
        '<div class="oc-d"><b>' + (o.n.in === 0 ? 'النهارده' : ar(o.n.in)) + '</b><span>' + (o.n.in === 0 ? '' : 'يوم') + '</span></div></div>';
    }).join('');

    host.innerHTML = head +
      block('متابعة الصيام', toggle + stats + dots, 'الصيام اللي بتسجله بيتحفظ على جهازك بس، ومحدش بيشوفه غيرك.') +
      block('أيام فاضلة قريبة', rows) +
      block('مناسبات السنة', occHTML, 'التواريخ محسوبة بتقويم أم القرى على جهازك، والرؤية الشرعية ممكن تفرق يوم.') ;

    var tg = document.getElementById('fastToggle');
    if (tg) tg.addEventListener('click', function () {
      var k = key(new Date()), f = fastDays();
      if (f[k]) delete f[k]; else f[k] = 1;
      ss(K_FAST, f); renderFast();
    });
  }

  /* =====================================================================
     2) تنظيم اليوم
     ===================================================================== */
  var SEED = [{ id: 'wird', t: 'ورد القرآن اليومي' }, { id: 'sabah', t: 'أذكار الصباح' }, { id: 'masa', t: 'أذكار المساء' }, { id: 'dua', t: 'دعاء اليوم' }];
  function tasks() {
    var o = ls(K_TASKS, null);
    if (!o || o.day !== key()) { o = { day: key(), items: SEED.map(function (s) { return { id: s.id, t: s.t, done: false }; }) }; ss(K_TASKS, o); }
    return o;
  }
  function syncHome() {
    var o = tasks(), done = {};
    o.items.forEach(function (i) { if (i.done) done[i.id] = 1; });
    ss(K_HOME, { day: key(), done: done });
  }

  var DAYTAB = 'tasks';
  function renderDay() {
    var host = document.getElementById('s2Day');
    if (!host) return;
    var seg = '<div class="seg" id="daySeg">' +
      ['tasks:المهام', 'habits:العادات', 'goals:الأهداف', 'money:المصاريف', 'zakat:الزكاة'].map(function (p) {
        var a = p.split(':'); return '<button data-tab="' + a[0] + '"' + (DAYTAB === a[0] ? ' class="on"' : '') + '>' + a[1] + '</button>';
      }).join('') + '</div>';
    var body = '';
    if (DAYTAB === 'tasks') body = dayTasks();
    else if (DAYTAB === 'habits') body = dayHabits();
    else if (DAYTAB === 'goals') body = dayGoals();
    else if (DAYTAB === 'money') body = dayMoney();
    else body = dayZakat();
    host.innerHTML = seg + body;

    var sg = document.getElementById('daySeg');
    if (sg) sg.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-tab]'); if (!b) return;
      DAYTAB = b.getAttribute('data-tab'); renderDay();
    });
    wireDay();
  }

  function dayTasks() {
    var o = tasks();
    var left = o.items.filter(function (i) { return !i.done; }).length;
    var list = o.items.map(function (i) {
      return '<div class="s2-tk' + (i.done ? ' on' : '') + '" data-tk="' + i.id + '">' +
        '<span class="ck">' + (i.done ? '✓' : '') + '</span><span class="tx">' + esc(i.t) + '</span>' +
        (i.id.indexOf('c') === 0 ? '<span class="del" data-del="' + i.id + '">×</span>' : '') + '</div>';
    }).join('');
    return block('مطلوب النهارده',
      '<div class="s2-left">' + (left === 0 ? 'خلصت كل حاجة النهارده ✓' : 'فاضل ' + ar(left) + ' من ' + ar(o.items.length)) + '</div>' + list +
      '<div class="s2-add"><input id="tkNew" placeholder="أضف مهمة…" maxlength="60"><button id="tkAdd">+</button></div>',
      'نفس قائمة الرئيسية — اللي بتعلّمه هنا بيظهر هناك.');
  }
  function dayHabits() {
    var H = ls(K_HABIT, [{ id: 'h1', t: 'ورد القرآن', d: {} }, { id: 'h2', t: 'أذكار الصباح والمساء', d: {} }]);
    var now = new Date(), days = [];
    for (var i = 6; i >= 0; i--) days.push(addDays(now, -i));
    var rows = H.map(function (h) {
      var cells = days.map(function (d) {
        var k = key(d), on = !!h.d[k];
        return '<button class="hb' + (on ? ' on' : '') + '" data-hb="' + h.id + '" data-d="' + k + '"><i>' + WEEK[d.getDay()].slice(0, 3) + '</i><u>' + (on ? '✓' : '') + '</u></button>';
      }).join('');
      var streak = 0, n = 0;
      while (n < 200) { if (h.d[key(addDays(now, -n))]) { streak++; n++; } else if (n === 0) { n = 1; } else break; }
      return '<div class="hb-row"><div class="hb-top"><b>' + esc(h.t) + '</b><span>' + ar(streak) + ' يوم</span></div><div class="hb-grid">' + cells + '</div></div>';
    }).join('');
    return block('العادات', rows + '<div class="s2-add"><input id="hbNew" placeholder="عادة جديدة…" maxlength="40"><button id="hbAdd">+</button></div>',
      'اضغط على اليوم عشان تعلّمه. السبعة أيام الأخيرة بس ظاهرة.');
  }
  function dayGoals() {
    var G = ls(K_GOAL, [{ id: 'g1', t: 'ختم القرآن', c: 0, n: 604 }, { id: 'g2', t: 'حفظ جزء', c: 0, n: 20 }]);
    var rows = G.map(function (g) {
      var p = Math.min(100, Math.round(g.c / g.n * 100));
      return '<div class="goal"><div class="gl-top"><b>' + esc(g.t) + '</b><span>' + ar(g.c) + ' / ' + ar(g.n) + '</span></div>' +
        '<div class="bar"><i style="width:' + p + '%"></i></div>' +
        '<div class="gl-act"><button data-gm="' + g.id + '">−</button><button data-gp="' + g.id + '">+</button>' +
        '<span class="del" data-gdel="' + g.id + '">حذف</span></div></div>';
    }).join('');
    return block('الأهداف', rows + '<div class="s2-add"><input id="glNew" placeholder="هدف جديد…" maxlength="40"><input id="glNum" type="number" placeholder="العدد" style="max-width:74px"><button id="glAdd">+</button></div>');
  }
  function dayMoney() {
    var E = ls(K_EXP, []), now = new Date();
    var mTot = 0, mSad = 0;
    E.forEach(function (x) {
      var d = new Date(x.ts);
      if (d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()) { if (x.k === 'صدقة') mSad += x.a; else mTot += x.a; }
    });
    var list = E.slice(0, 12).map(function (x) {
      var d = new Date(x.ts);
      return '<div class="row-item"><span>' + esc(x.n || (x.k === 'صدقة' ? 'صدقة' : 'مصروف')) +
        '<i class="ex-d">' + ar(d.getDate()) + '/' + ar(d.getMonth() + 1) + '</i></span><span class="rt">' + egp(x.a) + '</span></div>';
    }).join('') || '<p class="hint">مفيش حاجة مسجّلة الشهر ده.</p>';
    return '<div class="s2-trio money"><div><b>' + egp(mTot) + '</b><span>مصاريف الشهر</span></div><div><b>' + egp(mSad) + '</b><span>صدقات الشهر</span></div><div><b>' + egp(mTot + mSad) + '</b><span>الإجمالي</span></div></div>' +
      '<div class="s2-add"><input id="exN" placeholder="على إيه؟" maxlength="40"><input id="exA" type="number" inputmode="decimal" placeholder="المبلغ" style="max-width:92px">' +
      '<select id="exK"><option value="مصروف">مصروف</option><option value="صدقة">صدقة</option></select><button id="exAdd">+</button></div>' +
      block('آخر الحركات', list, 'كل ده على جهازك، مفيش أي حساب بنك متوصّل.');
  }
  function dayZakat() {
    var Z = ls('aqbel_zakat_v1', { g: 0, cash: 0, gold: 0, silver: 0, debt: 0 });
    var f = function (id, l, v, u) {
      return '<label class="tz-row"><span>' + l + '</span><input id="' + id + '" type="number" inputmode="decimal" value="' + (v || '') + '" placeholder="0"><i>' + (u || 'ج') + '</i></label>';
    };
    var nisab = 85 * (+Z.g || 0), net = (+Z.cash || 0) + (+Z.gold || 0) * (+Z.g || 0) + (+Z.silver || 0) - (+Z.debt || 0);
    var due = nisab > 0 && net >= nisab ? net * 0.025 : 0;
    return block('حاسبة الزكاة',
      f('zkG', 'سعر جرام الذهب النهارده', Z.g) + f('zkCash', 'فلوس وسائل', Z.cash) +
      f('zkGold', 'دهب عندك (جرام)', Z.gold, 'جم') + f('zkSilver', 'فضة (جرام)', Z.silver, 'جم') +
      f('zkDebt', 'التزامات عليك', Z.debt) +
      '<div class="zk-out"><div><span>النصاب</span><b>' + (nisab ? egp(nisab) : '—') + '</b></div>' +
      '<div><span>الزكاة (2.5٪)</span><b>' + (due ? egp(due) : 'مفيش زكاة') + '</b></div></div>',
      'النصاب 85 جرام دهب. سعر الجرام بتكتبه بنفسك لأن التطبيق مش بيوصل نت. الحساب تقديري ويسأل أهل العلم للحالات المركّبة.');
  }

  function wireDay() {
    var host = document.getElementById('s2Day');
    if (!host) return;
    /* tasks */
    host.querySelectorAll('[data-tk]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        if (e.target.hasAttribute('data-del')) return;
        var id = b.getAttribute('data-tk'), o = tasks();
        o.items.forEach(function (i) { if (i.id === id) i.done = !i.done; });
        ss(K_TASKS, o); syncHome(); renderDay();
      });
    });
    host.querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        var o = tasks(), id = b.getAttribute('data-del');
        o.items = o.items.filter(function (i) { return i.id !== id; }); ss(K_TASKS, o); renderDay();
      });
    });
    var ta = document.getElementById('tkAdd'), tn = document.getElementById('tkNew');
    if (ta) ta.addEventListener('click', function () {
      var v = (tn.value || '').trim(); if (!v) return;
      var o = tasks(); o.items.push({ id: 'c' + Date.now(), t: v, done: false }); ss(K_TASKS, o); renderDay();
    });
    /* habits */
    host.querySelectorAll('[data-hb]').forEach(function (b) {
      b.addEventListener('click', function () {
        var H = ls(K_HABIT, null) || [{ id: 'h1', t: 'ورد القرآن', d: {} }, { id: 'h2', t: 'أذكار الصباح والمساء', d: {} }];
        var id = b.getAttribute('data-hb'), k = b.getAttribute('data-d');
        H.forEach(function (h) { if (h.id === id) { if (h.d[k]) delete h.d[k]; else h.d[k] = 1; } });
        ss(K_HABIT, H); renderDay();
      });
    });
    var ha = document.getElementById('hbAdd'), hn = document.getElementById('hbNew');
    if (ha) ha.addEventListener('click', function () {
      var v = (hn.value || '').trim(); if (!v) return;
      var H = ls(K_HABIT, null) || [{ id: 'h1', t: 'ورد القرآن', d: {} }, { id: 'h2', t: 'أذكار الصباح والمساء', d: {} }];
      H.push({ id: 'h' + Date.now(), t: v, d: {} }); ss(K_HABIT, H); renderDay();
    });
    /* goals */
    host.querySelectorAll('[data-gp],[data-gm]').forEach(function (b) {
      b.addEventListener('click', function () {
        var G = ls(K_GOAL, []), id = b.getAttribute('data-gp') || b.getAttribute('data-gm');
        var up = b.hasAttribute('data-gp');
        G.forEach(function (g) { if (g.id === id) g.c = Math.max(0, Math.min(g.n, g.c + (up ? 1 : -1))); });
        ss(K_GOAL, G); renderDay();
      });
    });
    host.querySelectorAll('[data-gdel]').forEach(function (b) {
      b.addEventListener('click', function () {
        var G = ls(K_GOAL, []).filter(function (g) { return g.id !== b.getAttribute('data-gdel'); });
        ss(K_GOAL, G); renderDay();
      });
    });
    var ga = document.getElementById('glAdd');
    if (ga) ga.addEventListener('click', function () {
      var t = (document.getElementById('glNew').value || '').trim(), n = +document.getElementById('glNum').value || 0;
      if (!t) return;
      var G = ls(K_GOAL, []); G.push({ id: 'g' + Date.now(), t: t, c: 0, n: n || 1 }); ss(K_GOAL, G); renderDay();
    });
    /* money */
    var xa = document.getElementById('exAdd');
    if (xa) xa.addEventListener('click', function () {
      var n = (document.getElementById('exN').value || '').trim(), a = +document.getElementById('exA').value,
        k = document.getElementById('exK').value;
      if (!a || a <= 0) return;
      var E = ls(K_EXP, []); E.unshift({ n: n, a: a, k: k, ts: Date.now() }); ss(K_EXP, E.slice(0, 300)); renderDay();
    });
    /* zakat */
    var zmap = { zkG: 'g', zkCash: 'cash', zkGold: 'gold', zkSilver: 'silver', zkDebt: 'debt' };
    Object.keys(zmap).forEach(function (id) {
      var n = document.getElementById(id); if (!n) return;
      n.addEventListener('input', function () {
        var Z = ls('aqbel_zakat_v1', {}); Z[zmap[id]] = +n.value || 0; ss('aqbel_zakat_v1', Z);
        var out = document.querySelector('#s2Day .zk-out');
        var nisab = 85 * (Z.g || 0), net = (Z.cash || 0) + (Z.gold || 0) * (Z.g || 0) + (Z.silver || 0) - (Z.debt || 0);
        var due = nisab > 0 && net >= nisab ? net * 0.025 : 0;
        if (out) out.innerHTML = '<div><span>النصاب</span><b>' + (nisab ? egp(nisab) : '—') + '</b></div>' +
          '<div><span>الزكاة (2.5٪)</span><b>' + (due ? egp(due) : 'مفيش زكاة') + '</b></div>';
      });
    });
  }

  /* =====================================================================
     3) العلم والأطفال
     ===================================================================== */
  var KTAB = 'adults';
  var WUDU = ['النية بقلبك، وبعدها «بسم الله».', 'اغسل كفّيك ثلاث مرات.', 'مضمض فمك واستنشق منّاخيرك ثلاث مرات.',
    'اغسل وجهك كله ثلاث مرات — من الجبهة للذقن، ومن الأذن للأذن.', 'اغسل يديك للمرفقين، اليمين الأول ثلاث مرات وبعدها الشمال.',
    'امسح راسك مرة واحدة — من مقدمة الراس للخلف وبالعكس.', 'امسح أذنيك مرة واحدة بالسبّابتين.', 'اغسل رجليك للكعبين، اليمين الأول وبعدها الشمال.', 'قول: «أشهد أن لا إله إلا الله وحده لا شريك له، وأشهد أن محمدًا عبده ورسوله».'];
  var SALAH = ['استقبل القبلة، وارفع يديك وقل: «الله أكبر» — دي تكبيرة الإحرام.', 'حط يدك اليمين على الشمال على صدرك، واقرأ الفاتحة وسورة قصيرة.',
    'اركع وقل: «سبحان ربي العظيم» ثلاث مرات.', 'ارفع وقل: «سمع الله لمن حمده، ربنا ولك الحمد».',
    'اسجد وقل: «سبحان ربي الأعلى» ثلاث مرات.', 'اقعد بين السجدتين وقل: «رب اغفر لي».', 'اسجد تاني بنفس التسبيح.',
    'اقعد للتشهد الأخير واقرأ التشهد والصلاة على النبي ﷺ.', 'سلّم على يمينك وشمالك: «السلام عليكم ورحمة الله».'];
  var KQUIZ = [
    { q: 'كام عدد أركان الإسلام؟', a: ['5', '6', '3'], c: 0 },
    { q: 'إيه أول سورة في المصحف؟', a: ['البقرة', 'الفاتحة', 'الناس'], c: 1 },
    { q: 'في أي شهر نصوم؟', a: ['شعبان', 'رجب', 'رمضان'], c: 2 },
    { q: 'نستقبل إيه وقت الصلاة؟', a: ['القبلة', 'الشمس', 'البحر'], c: 0 },
    { q: 'كام ركعة في صلاة المغرب؟', a: ['2', '3', '4'], c: 1 },
    { q: 'إيه اسم ملك الوحي؟', a: ['جبريل', 'ميكائيل', 'إسرافيل'], c: 0 },
    { q: 'نقول إيه قبل ما ناكل؟', a: ['الحمد لله', 'بسم الله', 'الله أكبر'], c: 1 },
    { q: 'أطول سورة في القرآن؟', a: ['آل عمران', 'النساء', 'البقرة'], c: 2 }
  ];
  var QPICK = [1, 103, 108, 110, 112, 113, 114];
  var QJ = null;
  function loadQ() {
    if (QJ) return Promise.resolve(QJ);
    return fetch('quran.json').then(function (r) { return r.json(); }).then(function (j) { QJ = j; return j; });
  }
  var qi = 0, qscore = 0;

  function renderKnowledge() {
    var host = document.getElementById('s2Know');
    if (!host) return;
    var seg = '<div class="seg" id="kSeg"><button data-k="adults"' + (KTAB === 'adults' ? ' class="on"' : '') + '>للكبار</button>' +
      '<button data-k="kids"' + (KTAB === 'kids' ? ' class="on"' : '') + '>للأطفال</button></div>';
    var body = KTAB === 'adults' ? knowAdults() : knowKids();
    host.innerHTML = seg + body;
    document.getElementById('kSeg').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-k]'); if (!b) return; KTAB = b.getAttribute('data-k'); renderKnowledge();
    });
    if (KTAB === 'kids') wireKids();
  }

  function knowAdults() {
    var items = [
      ['tajweed', 'تعلّم التجويد', 'مخارج وصفات وأحكام ومصادر'],
      ['qa', 'أسئلة وأجوبة ومسابقات', 'فتاوى دار الإفتاء · سيرة · صحابة'],
      ['books', 'مكتبة التفسير', 'الميسر · السعدي · خواطر الشعراوي'],
      ['names', 'أسماء الله الحسنى', '99 اسم ومعنى كل اسم'],
      ['stories', 'قصص الأنبياء', 'من آيات القرآن نفسها'],
      ['tasmee', 'تسميع', 'اختبر حفظك — الآيات مخفية'],
      ['fav', 'الآيات المفضلة', 'الآيات اللي حفظتها']
    ];
    var rows = items.map(function (i) {
      var act = i[0] === 'tajweed' ? ' data-tjopen="1"' : ' onclick="go(\'' + i[0] + '\')"';
      return '<button class="s2-link"' + act + '><span class="lk-t"><b>' + i[1] + '</b><i>' + i[2] + '</i></span><span class="rt">‹</span></button>';
    }).join('');
    return block('مكتبتك', rows, 'كل الأقسام دي جوّه التطبيق وشغالة من غير نت.');
  }

  function knowKids() {
    var wudu = WUDU.map(function (s, i) { return '<div class="step"><b>' + ar(i + 1) + '</b><span>' + esc(s) + '</span></div>'; }).join('');
    var salah = SALAH.map(function (s, i) { return '<div class="step"><b>' + ar(i + 1) + '</b><span>' + esc(s) + '</span></div>'; }).join('');
    var q = KQUIZ[qi % KQUIZ.length];
    var quiz = '<div class="quiz"><div class="q-t">' + esc(q.q) + '</div><div class="q-a">' +
      q.a.map(function (a, i) { return '<button data-qa="' + i + '">' + esc(a) + '</button>'; }).join('') +
      '</div><div class="q-s">نتيجتك: ' + ar(qscore) + ' من ' + ar(KQUIZ.length) + '</div></div>';
    var surahs = '<div class="s2-chips">' + QPICK.map(function (n) {
      return '<button data-surah="' + n + '">' + (SURAH_NAMES[n] || n) + '</button>';
    }).join('') + '</div>';
    return block('الوضوء خطوة خطوة', '<div class="steps">' + wudu + '</div>', 'من الآية «فاغسلوا وجوهكم وأيديكم…» وصفة النبي ﷺ.') +
      block('الصلاة خطوة خطوة', '<div class="steps">' + salah + '</div>') +
      block('سور قصيرة للحفظ', surahs, 'الآيات من ملف المصحف المتحقق منه، وتفتح في المصحف على طول.') +
      block('أسئلة للصغار', quiz, 'كل ما تختار إجابة صح بيزيد سكورك.');
  }
  var SURAH_NAMES = { 1: 'الفاتحة', 103: 'العصر', 108: 'الكوثر', 110: 'النصر', 112: 'الإخلاص', 113: 'الفلق', 114: 'الناس' };

  function wireKids() {
    var host = document.getElementById('s2Know');
    host.querySelectorAll('[data-qa]').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = +b.getAttribute('data-qa'), q = KQUIZ[qi % KQUIZ.length];
        b.classList.add(i === q.c ? 'ok' : 'no');
        if (i === q.c) { qscore++; }
        setTimeout(function () { if (i === q.c) qi++; renderKnowledge(); }, 550);
      });
    });
    host.querySelectorAll('[data-surah]').forEach(function (b) {
      b.addEventListener('click', function () {
        var n = +b.getAttribute('data-surah');
        if (typeof window.openSurah === 'function') { window.openSurah(n); if (typeof go === 'function') go('reader'); }
      });
    });
  }

  /* =====================================================================
     4) الأدوات
     ===================================================================== */
  function norm(s) {
    return String(s).replace(/[\u064B-\u0652\u0670\u06D6-\u06ED\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim();
  }
  function renderTools() {
    var host = document.getElementById('s2Tools');
    if (!host) return;
    var N = ls(K_NOTE, []);
    var notes = N.length ? N.slice(0, 20).map(function (n) {
      var d = new Date(n.ts);
      return '<div class="note-row"><div class="nt-t">' + esc(n.t) + '</div><div class="nt-m">' +
        (n.ref ? '<b>' + esc(n.ref) + '</b>' : '') + ar(d.getDate()) + '/' + ar(d.getMonth() + 1) + '/' + ar(d.getFullYear()) +
        ' <span class="del" data-ndel="' + n.id + '">حذف</span></div></div>';
    }).join('') : '<p class="hint">لسه مفيش ملاحظات. اكتب أول خاطرة.</p>';

    host.innerHTML =
      block('بحث في القرآن',
        '<div class="s2-search"><input id="qSearch" placeholder="اكتب كلمة… مثلًا: الصبر" autocomplete="off"><button id="qGo">ابحث</button></div>' +
        '<div id="qRes" class="q-res"></div>',
        'البحث بيشتغل على ملف المصحف اللي في التطبيق، وبيتجاهل التشكيل والهمزات.') +
      block('مذكرة التدبّر',
        '<div class="s2-add col"><input id="ntRef" placeholder="المرجع (اختياري) — البقرة 255" maxlength="40"><textarea id="ntText" placeholder="خاطرة أو فايدة…" rows="3" maxlength="600"></textarea><button id="ntAdd">احفظ الملاحظة</button></div>' + notes,
        'ملاحظاتك على جهازك بس.') +
      block('حاجات سريعة',
        '<button class="s2-link" onclick="go(\'fav\')"><span class="lk-t"><b>الآيات المفضلة</b><i>الآيات اللي حفظتها</i></span><span class="rt">‹</span></button>' +
        '<button class="s2-link" onclick="go(\'stats\')"><span class="lk-t"><b>إحصائياتك</b><i>قراءة وأذكار وتسبيح</i></span><span class="rt">‹</span></button>' +
        '<button class="s2-link" id="s2Share"><span class="lk-t"><b>شارك التطبيق</b><i>ابعت اللينك لحد</i></span><span class="rt">↗</span></button>' +
        '<button class="s2-link" id="s2Backup"><span class="lk-t"><b>نسخة احتياطية</b><i>نزّل كل بياناتك ملف</i></span><span class="rt">↓</span></button>');

    var gb = document.getElementById('qGo'), qi2 = document.getElementById('qSearch');
    function search() {
      var q = norm(qi2.value); if (q.length < 2) return;
      var box = document.getElementById('qRes');
      box.innerHTML = '<p class="hint">بيدوّر…</p>';
      loadQ().then(function (j) {
        var out = [], V = j.verses || [], sur = j.surahs || [];
        for (var si = 0; si < sur.length && out.length < 40; si++) {
          var su = sur[si], base = (su.start || 1) - 1;
          for (var ai = 0; ai < su.count && out.length < 40; ai++) {
            var text = V[base + ai] || '';
            if (text && norm(text).indexOf(q) >= 0) out.push({ s: si + 1, a: ai + 1, t: text, name: su.name });
          }
        }
        if (!out.length) { box.innerHTML = '<p class="hint">مفيش نتيجة للكلمة دي.</p>'; return; }
        var total = 0, VV = j.verses || [], SS = j.surahs || [];
        for (var k = 0; k < SS.length; k++) {
          var bb = (SS[k].start || 1) - 1;
          for (var m2 = 0; m2 < SS[k].count; m2++) { if (norm(VV[bb + m2] || '').indexOf(q) >= 0) total++; }
        }
        box.innerHTML = '<div class="q-count">' + (total > out.length ? ar(out.length) + ' من ' + ar(total) + ' نتيجة' : ar(total) + ' نتيجة') + '</div>' + out.map(function (o) {
          return '<button class="q-hit" data-s="' + o.s + '" data-a="' + o.a + '"><b>' + esc(o.name || '') + ' · ' + ar(o.a) + '</b><span>' + esc(o.t) + '</span></button>';
        }).join('');
        box.querySelectorAll('.q-hit').forEach(function (b) {
          b.addEventListener('click', function () {
            var s = +b.getAttribute('data-s'), a = +b.getAttribute('data-a');
            try {
              if (typeof window.pageOfVerse === 'function' && typeof window.openMushaf === 'function') {
                window.openMushaf(window.pageOfVerse(s, a), { s: s, a: a });
                if (typeof go === 'function') go('reader');
              } else if (typeof window.openSurah === 'function') { window.openSurah(s); go('reader'); }
            } catch (e) { }
          });
        });
      }).catch(function () { box.innerHTML = '<p class="hint">مش قادر أفتح ملف القرآن دلوقتي.</p>'; });
    }
    if (gb) gb.addEventListener('click', search);
    if (qi2) qi2.addEventListener('keydown', function (e) { if (e.key === 'Enter') search(); });

    var na = document.getElementById('ntAdd');
    if (na) na.addEventListener('click', function () {
      var t = (document.getElementById('ntText').value || '').trim(); if (!t) return;
      var ref = (document.getElementById('ntRef').value || '').trim();
      var N2 = ls(K_NOTE, []); N2.unshift({ id: 'n' + Date.now(), t: t, ref: ref, ts: Date.now() }); ss(K_NOTE, N2); renderTools();
    });
    host.querySelectorAll('[data-ndel]').forEach(function (b) {
      b.addEventListener('click', function () {
        ss(K_NOTE, ls(K_NOTE, []).filter(function (n) { return n.id !== b.getAttribute('data-ndel'); })); renderTools();
      });
    });
    var sh = document.getElementById('s2Share');
    if (sh) sh.addEventListener('click', function () {
      var u = location.href.split('#')[0];
      if (navigator.share) navigator.share({ title: 'أقبل', text: 'تطبيق أقبل — قرآن ومواقيت وأذكار', url: u }).catch(function () { });
      else { try { navigator.clipboard.writeText(u); sh.querySelector('i').textContent = 'اتنسخ ✓'; } catch (e) { } }
    });
    var bk = document.getElementById('s2Backup');
    if (bk) bk.addEventListener('click', function () {
      var dump = {};
      [K_FAST, K_TASKS, K_HOME, K_HABIT, K_GOAL, K_EXP, K_NOTE, 'aqbel_zakat_v1'].forEach(function (k) {
        var v = localStorage.getItem(k); if (v) dump[k] = JSON.parse(v);
      });
      var blob = new Blob([JSON.stringify({ app: 'aqbel', at: new Date().toISOString(), data: dump }, null, 1)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'aqbel-backup.json'; a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    });
  }

  /* =====================================================================
     screens + navigation
     ===================================================================== */
  var SCREENS = [
    { id: 'fasting', title: 'الصيام والمناسبات', sub: 'التقويم الهجري والأيام الفاضلة', host: 's2Fast', render: renderFast },
    { id: 'day', title: 'تنظيم اليوم', sub: 'مهامك وعاداتك ومصاريفك', host: 's2Day', render: renderDay },
    { id: 'knowledge', title: 'العلم والأطفال', sub: 'مكتبتك وحدائق الصغار', host: 's2Know', render: renderKnowledge },
    { id: 'tools', title: 'الأدوات', sub: 'بحث وملاحظات ونسخة احتياطية', host: 's2Tools', render: renderTools }
  ];

  function build() {
    SCREENS.forEach(function (s) {
      if (document.getElementById('s-' + s.id)) return;
      var sec = document.createElement('section');
      sec.className = 'screen';
      sec.id = 's-' + s.id;
      sec.innerHTML = '<div class="page-head"><button class="icon-btn" data-s2go="home" aria-label="رجوع">' +
        '<svg width="17" height="17"><use href="#i-back"/></svg></button>' +
        '<div><div class="page-title">' + s.title + '</div><div class="page-sub">' + s.sub + '</div></div></div>' +
        '<div id="' + s.host + '"></div><div style="height:26px"></div>';
      APP.appendChild(sec);
    });

    /* home quick strip (تحت شبكة الأقسام) */
    var grid = document.querySelector('.grid-cards');
    if (grid && !document.querySelector('.s2-quick')) {
      var add = [
        ['fasting', 'الصيام', '<circle cx="50" cy="50" r="26" fill="none" stroke="#E9C88A" stroke-width="1.5"/><path d="M63 34a19 19 0 1 0 0 32 22 22 0 0 1 0-32z" fill="#E9C88A" opacity=".9"/>'],
        ['knowledge', 'العلم', '<path d="M22 32h22a6 6 0 0 1 6 6v34a6 6 0 0 0-6-6H22z" fill="none" stroke="#E9C88A" stroke-width="1.5"/><path d="M78 32H56a6 6 0 0 0-6 6v34a6 6 0 0 1 6-6h22z" fill="none" stroke="#E9C88A" stroke-width="1.5"/>'],
        ['day', 'يومي', '<circle cx="50" cy="50" r="26" fill="none" stroke="#E9C88A" stroke-width="1.5"/><path d="M34 44h32M34 56h32M34 68h20" stroke="#E9C88A" stroke-width="1.6" stroke-linecap="round"/><path d="M38 36l3 4 6-7" fill="none" stroke="#E9C88A" stroke-width="1.6"/>'],
        ['tools', 'الأدوات', '<circle cx="50" cy="50" r="26" fill="none" stroke="#E9C88A" stroke-width="1.5"/><circle cx="45" cy="45" r="9" fill="none" stroke="#E9C88A" stroke-width="1.8"/><path d="M52 52l12 12" stroke="#E9C88A" stroke-width="2" stroke-linecap="round"/>']
      ];
      var strip = el('<div class="s2-quick"></div>');
      add.forEach(function (a) {
        var b = document.createElement('button');
        b.className = 's2-q'; b.setAttribute('data-s2go', a[0]);
        b.innerHTML = '<span class="sq-ic"><svg viewBox="0 0 100 100" aria-hidden="true">' + a[2] + '</svg></span><span>' + a[1] + '</span>';
        strip.appendChild(b);
      });
      grid.parentNode.insertBefore(strip, grid.nextSibling);
    }

    /* المزيد block */
    var more = document.getElementById('s-more');
    if (more && !document.getElementById('s2MoreBlock')) {
      var blk = el('<div class="block" id="s2MoreBlock"><h3>أقسام أقبل</h3>' +
        SCREENS.map(function (s) {
          return '<button class="row-item as-btn" data-s2go="' + s.id + '"><span>' + s.title + '</span><span class="rt">‹</span></button>';
        }).join('') + '</div>');
      var note = more.querySelector('.note');
      more.insertBefore(blk, note || null);
    }

    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-s2go]');
      if (!t) return;
      e.preventDefault();
      var n = t.getAttribute('data-s2go');
      if (n === 'home') { if (typeof go === 'function') go('home'); return; }
      nav(n);
    });
  }

  function nav(name) {
    var s = SCREENS.filter(function (x) { return x.id === name; })[0];
    if (!s) return;
    try { if (document.getElementById('sheetBg').classList.contains('open')) closeSheet(); } catch (e) { }
    Array.prototype.forEach.call(document.querySelectorAll('.screen'), function (x) {
      x.classList.toggle('active', x.id === 's-' + name);
    });
    Array.prototype.forEach.call(document.querySelectorAll('.nav-item'), function (b) { b.classList.remove('active'); });
    var c = document.querySelector('.nav-center'); if (c) c.classList.remove('active');
    window.scrollTo(0, 0);
    s.render();
  }
  window.S2 = { go: nav, render: function () { SCREENS.forEach(function (s) { s.render(); }); } };

  /* ---------- styles ---------- */
  var css = ''
    + '#s-fasting,#s-day,#s-knowledge,#s-tools{padding-bottom:8px}'
    + '.hijri-card{margin:14px 18px 0;border-radius:22px;padding:16px 18px;color:#fff;background:linear-gradient(160deg,#175740,#0B2F21);border:1px solid rgba(198,161,91,.34);box-shadow:0 20px 34px -26px rgba(0,0,0,.9)}'
    + '.hj-l{font-size:10.5px;color:rgba(255,255,255,.62);letter-spacing:.06em}'
    + '.hj-big{font-family:var(--display);font-size:31px;line-height:1.35;margin-top:4px;color:#F7EED9}'
    + '.hj-big span{font-size:22px}'
    + '.hj-sub{font-size:11px;color:rgba(255,255,255,.6);margin-top:3px}'
    + '.s2-big{width:100%;margin:6px 0 10px;padding:13px;border-radius:14px;border:1px dashed rgba(198,161,91,.55);background:rgba(198,161,91,.09);color:var(--green-800);font-family:var(--ui);font-size:13px;font-weight:700}'
    + '.s2-big.on{background:linear-gradient(160deg,#175740,#0B2F21);color:#F7EED9;border-style:solid;border-color:rgba(198,161,91,.6)}'
    + '.s2-trio{display:flex;gap:8px;margin:4px 0 10px}'
    + '.s2-trio>div{flex:1;text-align:center;background:var(--cream-2);border:1px solid var(--line);border-radius:13px;padding:9px 4px}'
    + '.s2-trio b{display:block;font-size:15px;color:var(--green-800)}'
    + '.s2-trio span{font-size:9.5px;color:var(--muted)}'
    + '.s2-trio.money>div b{font-size:13px}'
    + '.s2-dots{display:flex;gap:4px;justify-content:space-between;margin:2px 0 8px}'
    + '.s2-dot{flex:1;text-align:center;border-radius:8px;padding:5px 0;background:var(--cream-2);border:1px solid var(--line)}'
    + '.s2-dot i{display:block;font-style:normal;font-size:9px;color:var(--muted)}'
    + '.s2-dot u{display:block;text-decoration:none;font-size:9px;color:var(--gold-3);height:11px}'
    + '.s2-dot.on{background:linear-gradient(160deg,#175740,#0B2F21);border-color:rgba(198,161,91,.5)}'
    + '.s2-dot.on i{color:#E9C88A}'
    + '.s2-dot.today{outline:1.5px solid var(--gold)}'
    + '.s2-occ{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 0;border-bottom:1px solid var(--line-soft)}'
    + '.s2-occ:last-child{border-bottom:0}'
    + '.oc-t{flex:1;min-width:0}'
    + '.oc-t b{display:block;font-size:12.5px;color:var(--green-800)}'
    + '.oc-t span{font-size:10px;color:var(--muted)}'
    + '.oc-d{text-align:center;min-width:52px;background:var(--cream-2);border:1px solid var(--line);border-radius:11px;padding:5px 6px}'
    + '.oc-d b{display:block;font-size:14px;color:var(--green-700)}'
    + '.oc-d span{font-size:9px;color:var(--muted)}'
    + '.s2-left{font-size:11.5px;color:var(--muted);margin:0 0 8px}'
    + '.s2-tk{display:flex;align-items:center;gap:10px;padding:11px 0;border-bottom:1px solid var(--line-soft);font-size:12.5px;color:var(--green-800)}'
    + '.s2-tk:last-of-type{border-bottom:0}'
    + '.s2-tk .ck{width:19px;height:19px;border-radius:6px;border:1.5px solid var(--gold);display:flex;align-items:center;justify-content:center;font-size:11px;color:#fff;flex:none}'
    + '.s2-tk.on .ck{background:linear-gradient(160deg,#175740,#0B2F21);border-color:#175740}'
    + '.s2-tk.on .tx{text-decoration:line-through;color:var(--muted)}'
    + '.s2-tk .tx{flex:1}'
    + '.s2-tk .del,.note-row .del,.goal .del{color:#B4573F;font-size:11px;padding:2px 6px}'
    + '.s2-add{display:flex;gap:6px;margin:10px 0 8px}'
    + '.s2-add.col{flex-direction:column}'
    + '.s2-add input,.s2-add select,.s2-add textarea{flex:1;min-width:0;padding:10px 12px;border-radius:11px;border:1px solid var(--line);background:var(--paper);font-family:var(--ui);font-size:12px;color:var(--green-800)}'
    + '.s2-add textarea{resize:vertical}'
    + '.s2-add button{padding:0 15px;border-radius:11px;border:1px solid rgba(198,161,91,.5);background:linear-gradient(160deg,#175740,#0B2F21);color:#F7EED9;font-size:16px;font-weight:700}'
    + '.s2-add.col button{padding:11px}'
    + '.hb-row{margin:0 0 12px}'
    + '.hb-top{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px}'
    + '.hb-top b{font-size:12.5px;color:var(--green-800)}'
    + '.hb-top span{font-size:10px;color:var(--gold-3)}'
    + '.hb-grid{display:flex;gap:4px}'
    + '.hb{flex:1;padding:6px 0;border-radius:9px;border:1px solid var(--line);background:var(--cream-2);text-align:center}'
    + '.hb i{display:block;font-style:normal;font-size:8.5px;color:var(--muted)}'
    + '.hb u{display:block;text-decoration:none;font-size:9px;height:11px;color:#fff}'
    + '.hb.on{background:linear-gradient(160deg,#175740,#0B2F21);border-color:rgba(198,161,91,.45)}'
    + '.hb.on i{color:#E9C88A}'
    + '.goal{margin:0 0 12px}'
    + '.gl-top{display:flex;justify-content:space-between;font-size:12px;color:var(--green-800);margin-bottom:6px}'
    + '.gl-top span{font-size:10.5px;color:var(--muted)}'
    + '.bar{height:8px;border-radius:6px;background:var(--cream-2);overflow:hidden;border:1px solid var(--line)}'
    + '.bar i{display:block;height:100%;background:linear-gradient(90deg,#C6A15B,#E8CE93)}'
    + '.gl-act{display:flex;gap:6px;align-items:center;margin-top:6px}'
    + '.gl-act button{width:30px;height:26px;border-radius:8px;border:1px solid var(--line);background:var(--paper);color:var(--green-800);font-size:14px}'
    + '.gl-act .del{margin-inline-start:auto}'
    + '.ex-d{font-style:normal;font-size:9.5px;color:var(--muted);margin-inline-start:8px}'
    + '.tz-row{display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--line-soft);font-size:12px;color:var(--green-800)}'
    + '.tz-row span{flex:1}'
    + '.tz-row input{width:96px;padding:8px 10px;border-radius:10px;border:1px solid var(--line);background:var(--paper);font-family:var(--ui);font-size:12px;text-align:center;color:var(--green-800)}'
    + '.tz-row i{font-style:normal;font-size:10px;color:var(--muted);width:16px}'
    + '.zk-out{display:flex;gap:8px;margin:12px 0 8px}'
    + '.zk-out>div{flex:1;text-align:center;background:linear-gradient(160deg,#175740,#0B2F21);border-radius:13px;padding:11px 6px;color:#F7EED9}'
    + '.zk-out span{display:block;font-size:9.5px;color:rgba(255,255,255,.6)}'
    + '.zk-out b{display:block;font-size:14px;margin-top:3px}'
    + '.s2-quick{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin:10px 18px 0}'
    + '.s2-q{display:flex;flex-direction:column;align-items:center;gap:5px;padding:10px 4px 9px;border-radius:15px;border:1px solid var(--line);background:var(--paper);box-shadow:var(--shadow-soft)}'
    + '.s2-q span:last-child{font-size:10px;font-weight:600;color:var(--green-800)}'
    + '.sq-ic{width:27px;height:27px;display:block}'
    + '.sq-ic svg{width:100%;height:100%}'
    + '.s2-link{display:flex;align-items:center;justify-content:space-between;width:100%;padding:12px 0;border:0;border-bottom:1px solid var(--line-soft);background:none;text-align:start}'
    + '.s2-link:last-of-type{border-bottom:0}'
    + '.lk-t b{display:block;font-size:12.5px;color:var(--green-800);font-weight:600}'
    + '.lk-t i{font-style:normal;font-size:10px;color:var(--muted)}'
    + '.s2-link .rt{font-size:13px;color:var(--green-700)}'
    + '.steps{margin:2px 0 8px}'
    + '.step{display:flex;gap:10px;padding:8px 0;border-bottom:1px solid var(--line-soft);font-size:12px;line-height:1.9;color:var(--body)}'
    + '.step:last-child{border-bottom:0}'
    + '.step b{flex:none;width:21px;height:21px;border-radius:7px;background:rgba(198,161,91,.16);color:var(--gold-3);font-size:10.5px;display:flex;align-items:center;justify-content:center;margin-top:2px}'
    + '.quiz{background:var(--cream-2);border:1px solid var(--line);border-radius:15px;padding:13px}'
    + '.q-t{font-size:13px;font-weight:600;color:var(--green-800);margin-bottom:9px}'
    + '.q-a{display:flex;gap:6px;flex-wrap:wrap}'
    + '.q-a button{flex:1;min-width:84px;padding:10px;border-radius:11px;border:1px solid var(--line);background:var(--paper);font-family:var(--ui);font-size:12px;color:var(--green-800)}'
    + '.q-a button.ok{background:#1A5C40;color:#F7EED9;border-color:#1A5C40}'
    + '.q-a button.no{background:#F6DCD3;border-color:#E0B4A4;color:#8A3B26}'
    + '.q-s{font-size:10.5px;color:var(--muted);margin-top:9px}'
    + '.s2-chips{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 8px}'
    + '.s2-chips button{padding:9px 13px;border-radius:11px;border:1px solid rgba(198,161,91,.4);background:rgba(198,161,91,.08);font-family:var(--display);font-size:13px;color:var(--green-800)}'
    + '.s2-search{display:flex;gap:6px;margin:4px 0 8px}'
    + '.s2-search input{flex:1;padding:11px 13px;border-radius:12px;border:1px solid var(--line);background:var(--paper);font-family:var(--ui);font-size:12.5px;color:var(--green-800)}'
    + '.s2-search button{padding:0 15px;border-radius:12px;border:1px solid rgba(198,161,91,.5);background:linear-gradient(160deg,#175740,#0B2F21);color:#F7EED9;font-family:var(--ui);font-size:12px;font-weight:700}'
    + '.q-count{font-size:10.5px;color:var(--muted);margin:0 0 6px}'
    + '.q-hit{display:block;width:100%;text-align:start;padding:10px 0;border:0;border-bottom:1px solid var(--line-soft);background:none}'
    + '.q-hit b{display:block;font-size:11px;color:var(--gold-3);margin-bottom:3px}'
    + '.q-hit span{font-family:var(--display);font-size:14px;line-height:1.9;color:var(--green-900)}'
    + '.note-row{padding:9px 0;border-bottom:1px solid var(--line-soft)}'
    + '.note-row:last-child{border-bottom:0}'
    + '.nt-t{font-size:12.5px;line-height:1.9;color:var(--body);white-space:pre-line}'
    + '.nt-m{font-size:10px;color:var(--muted);margin-top:4px}'
    + '.nt-m b{color:var(--gold-3);margin-inline-end:6px}';

  var st = document.createElement('style');
  st.id = 's2Style'; st.textContent = css;
  document.head.appendChild(st);

  build();
  /* render the section that is already open (in case of reload on a hash) */
  var open = document.querySelector('.screen.active');
  if (open) {
    var id = open.id.replace(/^s-/, '');
    var s = SCREENS.filter(function (x) { return x.id === id; })[0];
    if (s) s.render();
  }
})();
