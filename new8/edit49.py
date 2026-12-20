# -*- coding: utf-8 -*-
"""v49: radio station picker + حفظ بالتكرار (hifz) screen."""
IP = '/downloads/aqbel-build/index.html'
h = open(IP, encoding='utf-8').read()
n0 = len(h)


def rep(old, new, label, count=1):
    global h
    c = h.count(old)
    assert c >= count, 'MISS %s (found %d)' % (label, c)
    h = h.replace(old, new, count)
    print('ok', label)


# ---------- CSS ----------
CSS = """
/* ---- radio picker ---- */
.rd-pick{display:flex;gap:8px;align-items:center;margin:12px 0 2px;width:100%}
.rd-pick select{flex:1;min-width:0;height:44px;border-radius:13px;border:1px solid var(--line);background:var(--paper);color:var(--ink);font:inherit;font-size:13px;padding:0 10px}
.rd-nav{display:flex;gap:6px;flex:none}
.rd-nav button{width:40px;height:40px;border-radius:12px;border:1px solid var(--line);background:var(--paper);color:var(--gold-2);font-size:19px;line-height:1;display:flex;align-items:center;justify-content:center}
/* ---- حفظ بالتكرار ---- */
.hz-two{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.hz-btns{display:grid;grid-template-columns:1fr auto;gap:8px;margin:12px 0 2px}
.hz-btns .btn-gold{margin:0;width:100%}
.hz-stop{padding:0 20px;border-radius:14px;border:1px solid var(--line);background:var(--paper);color:var(--ink);font:inherit;font-size:13px}
.hz-list{margin:10px 18px 130px}
.hz-bas{text-align:center;color:var(--gold-2);font-size:15px;margin:6px 0 12px;line-height:2}
.hz-ayah{display:flex;gap:10px;align-items:flex-start;padding:9px 12px;border-radius:12px;margin-bottom:6px;border:1px solid transparent;transition:background .2s,border-color .2s}
.hz-ayah .hz-t{flex:1;font-size:17px;line-height:2.05;color:var(--ink)}
.hz-ayah .hz-n{flex:none;font-size:11px;color:var(--gold-2);border:1px solid rgba(198,161,91,.35);border-radius:999px;padding:2px 7px;margin-top:7px}
.hz-ayah.on{background:rgba(198,161,91,.14);border-color:rgba(198,161,91,.45)}
.hz-ayah.dim{opacity:.4}
.hz-bar{position:fixed;left:0;right:0;bottom:calc(64px + env(safe-area-inset-bottom));margin:0 auto;max-width:520px;display:flex;align-items:center;gap:7px;padding:9px 11px;background:var(--panel);border-top:1px solid var(--line);z-index:60}
.hz-bar[hidden]{display:none}
.hz-bar .hzb-t{flex:1;min-width:0}
.hz-bar .hzb-t b{display:block;font-size:12.5px;color:var(--ink);font-weight:700}
.hz-bar .hzb-t i{display:block;font-size:10.5px;color:var(--muted);font-style:normal;margin-top:2px}
.hz-bar button{flex:none;width:38px;height:38px;border-radius:11px;border:1px solid var(--line);background:var(--paper);color:var(--gold-2);font-size:13px;display:flex;align-items:center;justify-content:center}
.hz-bar button.hzb-sp{width:auto;padding:0 10px;font-size:11.5px}
"""
i = h.rfind('</style>')
assert i > 0
h = h[:i] + CSS + h[i:]
print('ok css')

# ---------- hifz screen markup ----------
HIFZ = """
  <!-- ===================== HIFZ (memorise by repetition) ===================== -->
  <section class="screen" id="s-hifz">
    <div class="page-head">
      <button class="icon-btn" onclick="go('more')" aria-label="رجوع"><svg width="17" height="17"><use href="#i-back"/></svg></button>
      <div><div class="page-title">حفظ بالتكرار</div><div class="page-sub">كل آية تتكرر، وبعدين المقطع كله يتكرر — اسمع وردّد</div></div>
    </div>
    <div class="block hz-set">
      <label class="tz-row"><span>السورة</span><select id="hzSurah"></select></label>
      <label class="tz-row"><span>القارئ</span><select id="hzRec"></select></label>
      <div class="hz-two">
        <label class="tz-row"><span>تكرار كل آية</span><select id="hzRepA"></select></label>
        <label class="tz-row"><span>تكرار المقطع</span><select id="hzRepS"></select></label>
      </div>
      <div class="hz-two">
        <label class="tz-row"><span>من آية</span><select id="hzFrom"></select></label>
        <label class="tz-row"><span>إلى آية</span><select id="hzTo"></select></label>
      </div>
      <div class="hz-btns">
        <button class="btn-gold" type="button" id="hzStart">إبدأ</button>
        <button class="hz-stop" type="button" id="hzStop">وقّف</button>
      </div>
      <p class="hint" style="margin:10px 0 0">التكرار بيشتغل آية بآية من أول «من آية» لآخر «إلى آية»، وبعد ما المقطع يخلص بيرجع من الأول لحد ما دورات المقطع تخلص. دوس على أي آية عشان تبدأ منها.</p>
    </div>
    <div class="hz-list" id="hzList"></div>
    <div class="hz-bar" id="hzBar" hidden>
      <button type="button" id="hzBarPrev" aria-label="الآية اللي فاتت">‹</button>
      <button type="button" id="hzBarPlay" aria-label="وقّف مؤقت"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path id="hzBarPlayIcon" d="M7.5 5h3.2v14H7.5zM13.3 5h3.2v14h-3.2z"/></svg></button>
      <button type="button" id="hzBarNext" aria-label="الآية اللي بعدها">›</button>
      <span class="hzb-t"><b id="hzBarSurah">—</b><i id="hzBarRep">—</i></span>
      <button type="button" class="hzb-sp" id="hzBarSpeed" aria-label="سرعة التلاوة">×١</button>
      <button type="button" id="hzBarClose" aria-label="إغلاق">✕</button>
    </div>
  </section>

"""
anchor = '  <!-- ===================== RADIO ===================== -->'
assert h.count(anchor) == 1
h = h.replace(anchor, HIFZ + anchor)
print('ok hifz markup')

# ---------- SCREENS + go() ----------
rep("'voice', 'adhan', 'radio']", "'voice', 'adhan', 'radio', 'hifz']", 'screens')
rep("    if (name === 'radio') radioInit();",
    "    if (name === 'radio') radioInit();\n"
    "    if (name === 'hifz') { try { window.HZ && window.HZ.init(); } catch (e) { } }\n"
    "    else { try { if (window.HZ && window.HZ.isOn()) window.HZ.stop(); } catch (e) { } }",
    'go hifz')

# ---------- More menu entry ----------
rep('<button class="row-item as-btn" type="button" onclick="go(\'radio\')"><span>إذاعة القرآن الكريم من القاهرة</span><span class="rt">‹</span></button>',
    '<button class="row-item as-btn" type="button" onclick="go(\'radio\')"><span>إذاعة القرآن الكريم — اختار القارئ</span><span class="rt">‹</span></button>\n'
    '       <button class="row-item as-btn" type="button" onclick="go(\'hifz\')"><span>حفظ بالتكرار — تكرار الآية والمقطع</span><span class="rt">‹</span></button>',
    'more entry')

# ---------- tasmee shortcut ----------
rep('<button class="st-open" style="margin:12px 18px 14px" onclick="go(\'voice\')">سمّع بصوتك 🎙</button>',
    '<button class="st-open" style="margin:12px 18px 8px" onclick="go(\'hifz\')">حفظ بالتكرار 🔊</button>\n'
    '    <button class="st-open" style="margin:0 18px 14px" onclick="go(\'voice\')">سمّع بصوتك 🎙</button>',
    'tasmee shortcut')

# ---------- radio hero markup ----------
rep('<div class="rd-name">إذاعة القرآن الكريم من القاهرة</div>\n      <div class="rd-sub">بث مباشر على مدار الساعة</div>',
    '<div class="rd-name" id="rdName">إذاعة القرآن الكريم من القاهرة</div>\n      <div class="rd-sub" id="rdSub">بث مباشر على مدار الساعة</div>',
    'rd name ids')
rep('      <div class="rd-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>',
    '      <div class="rd-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>\n'
    '      <div class="rd-pick">\n'
    '        <select id="rdPick" aria-label="اختار الإذاعة أو القارئ"></select>\n'
    '        <div class="rd-nav">\n'
    '          <button type="button" id="rdPrev" aria-label="الإذاعة السابقة">‹</button>\n'
    '          <button type="button" id="rdNext" aria-label="الإذاعة اللي بعدها">›</button>\n'
    '        </div>\n'
    '      </div>',
    'rd picker markup')
rep('<span class="rdm-t"><b>إذاعة القرآن الكريم</b><i>بث مباشر من القاهرة</i></span>',
    '<span class="rdm-t" id="rdmT"><b>إذاعة القرآن الكريم</b><i>بث مباشر من القاهرة</i></span>',
    'mini ids')

# ---------- radio station logic ----------
RADIO_JS = """
  /* ---------------- اختيار الإذاعة / القارئ ---------------- */
  var RD_CAIRO = ['https://stream.radiojar.com/8s5u5tpdtwzuv', 'https://n0a.radiojar.com/8s5u5tpdtwzuv',
    'https://n0c.radiojar.com/8s5u5tpdtwzuv', 'https://n0e.radiojar.com/8s5u5tpdtwzuv'];
  var RD_LIST = null;
  function rdSaved() { try { return +localStorage.getItem('aqbel_radio_v1') || 0; } catch (e) { return 0; } }
  function rdLoadList() {
    if (RD_LIST) { rdFill(); return; }
    fetch('./radios.json').then(function (r) { return r.json(); }).then(function (d) {
      RD_LIST = (d && d.radios) || [];
      rdFill();
      if (RD.sel) rdChoose(RD.sel, true);
    })['catch'](function () { });
  }
  function rdFill() {
    var sel = rdEl('rdPick');
    if (!sel || sel.__filled || !RD_LIST) return;
    sel.__filled = 1;
    sel.innerHTML = RD_LIST.map(function (x, i) {
      return '<option value="' + i + '">' + x.name + '</option>';
    }).join('');
    sel.value = String(RD.sel || 0);
    sel.addEventListener('change', function () { rdChoose(+this.value); });
  }
  function rdChoose(i, quiet) {
    if (!RD_LIST || !RD_LIST[i]) return;
    RD.sel = i;
    var st = RD_LIST[i];
    RD.urls = (i === 0) ? RD_CAIRO.slice() : [st.url];
    RD.idx = 0;
    var nm = rdEl('rdName'); if (nm) nm.textContent = st.name;
    var sb = rdEl('rdSub'); if (sb) sb.textContent = (i === 0 ? 'بث مباشر من القاهرة' : 'بث مباشر · تلاوة مرتّلة');
    var mt = rdEl('rdmT'); if (mt) mt.innerHTML = '<b>' + st.name + '</b><i>بث مباشر</i>';
    var pk = rdEl('rdPick'); if (pk) pk.value = String(i);
    try { localStorage.setItem('aqbel_radio_v1', String(i)); } catch (e) { }
    var was = (RD.state === 'on' || RD.state === 'load');
    rdClear();
    rdSet('idle', 'دوس تشغيل');
    if (was && !quiet) rdPlay();
  }
  function rdStep(d) {
    if (!RD_LIST || !RD_LIST.length) return;
    rdChoose((RD.sel + d + RD_LIST.length) % RD_LIST.length);
  }
  window.rdStep = rdStep;
"""
rep('  window.radioToggle = radioToggle;', RADIO_JS + '  window.radioToggle = radioToggle;', 'radio station js')

rep("""  function radioInit() {
    rdPaint();""",
    """  function radioInit() {
    RD.sel = rdSaved();
    rdLoadList();
    rdPaint();""",
    'radioInit list')

rep("""    var m = rdEl('rdMiniStop');""",
    """    var pv = rdEl('rdPrev');
    if (pv && !pv.__wired) { pv.__wired = 1; pv.addEventListener('click', function () { rdStep(-1); }); }
    var nx = rdEl('rdNext');
    if (nx && !nx.__wired) { nx.__wired = 1; nx.addEventListener('click', function () { rdStep(1); }); }
    var m = rdEl('rdMiniStop');""",
    'radioInit prev/next')

# ---------- script tag ----------
rep('<script src="tajweed.js"></script>', '<script src="tajweed.js"></script>\n<script src="hifz.js"></script>', 'script tag')

# ---------- sources ----------
rep("""['إذاعة ال""", """['إذاعات القرآن (اختيار القارئ)', 'قائمة الإذاعات المرتّلة من mp3quran.net (واجهة radios v3)، والبث بيتحمّل من سيرفراتهم وقت التشغيل.', 'https://mp3quran.net'],
      ['إذاعة ال""", 'sources radio row')

open(IP, 'w', encoding='utf-8').write(h)
print('index.html %d -> %d' % (n0, len(h)))

# ---------- sw.js ----------
sp = '/downloads/aqbel-build/sw.js'
w = open(sp, encoding='utf-8').read()
w = w.replace("'./tajweed.json'", "'./tajweed.json','./hifz.js','./radios.json'")
w = w.replace(':v48', ':v49')
open(sp, 'w', encoding='utf-8').write(w)
print('sw bumped')
