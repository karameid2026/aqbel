# -*- coding: utf-8 -*-
"""v47 edits: softer page-turn, smoother flip, birds on by default + clear toggle,
direct Facebook profile link, popular adhan voices, small art fixes."""
import io, sys

IP = '/downloads/aqbel-build/index.html'
h = open(IP, encoding='utf-8').read()
orig_len = len(h)


def rep(old, new, count=1, label=''):
    global h
    n = h.count(old)
    if n < count:
        print('MISS(%s): %d' % (label, n))
        return False
    h = h.replace(old, new, count)
    print('ok(%s)' % label)
    return True


# ---------- 1. softer paper sound ----------
old_rustle_start = "      var dur = soft ? 0.32 : 0.45, sr = actx.sampleRate, n = Math.floor(sr * dur);"
i = h.find(old_rustle_start)
assert i > 0, 'rustle start not found'
j = h.find("  window.__rustle = rustle;", i)
assert j > i, 'rustle end not found'
new_rustle = """      var dur = soft ? 0.26 : 0.34, sr = actx.sampleRate, n = Math.floor(sr * dur);
      var buf = actx.createBuffer(1, n, sr), d = buf.getChannelData(0), lp = 0, lp2 = 0, lp3 = 0;
      for (var i = 0; i < n; i++) {
        var t = i / n;
        /* soft bell: slow enough attack that there is no click, long smooth tail */
        var env = Math.pow(Math.sin(Math.PI * Math.pow(t, 0.85)), 2.4);
        /* slow wobble so the sheet slides instead of hitting */
        var wob = 0.82 + 0.18 * Math.sin(t * 6.2832 * 3.2);
        var w = Math.random() * 2 - 1;
        lp = lp * 0.85 + w * 0.15;
        lp2 = lp2 * 0.93 + lp * 0.07;
        lp3 = lp3 * 0.70 + lp2 * 0.30;
        d[i] = lp3 * env * wob;
      }
      var src = actx.createBufferSource(); src.buffer = buf;
      var hp = actx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 90;
      var lpF = actx.createBiquadFilter(); lpF.type = 'lowpass'; lpF.frequency.value = soft ? 1100 : 1500; lpF.Q.value = 0.4;
      var peak = soft ? 0.13 : 0.18, t0 = actx.currentTime;
      var g = actx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(peak, t0 + 0.06);
      g.gain.linearRampToValueAtTime(peak * 0.55, t0 + dur * 0.55);
      g.gain.linearRampToValueAtTime(0.0001, t0 + dur);
      src.connect(hp); hp.connect(lpF); lpF.connect(g); g.connect(actx.destination);
      src.start(t0); src.stop(t0 + dur + 0.02);
    } catch (e) { /* silent if audio is unavailable */ }
  }
"""
h = h[:i] + new_rustle + h[j:]
print('ok(rustle rewrite)')

# ---------- 2. smoother, softer flip ----------
rep("var dur = still ? 1 : (window.__flipDur || 620);",
    "var dur = still ? 1 : (window.__flipDur || 700);", 1, 'flip dur')
rep("{ transform: 'rotateY(' + mid + 'deg) translateZ(24px)', clipPath: FLIP_BEND, opacity: 1, offset: 0.5 },",
    "{ transform: 'rotateY(' + mid + 'deg) translateZ(18px)', clipPath: FLIP_BEND, opacity: 1, offset: 0.5 },",
    1, 'flip bend')
rep("{ duration: dur, easing: 'cubic-bezier(.36,.04,.24,1)', fill: 'both' });",
    "{ duration: dur, easing: 'cubic-bezier(.32,.42,.22,1)', fill: 'both' });", 1, 'flip easing')
rep("if (sh) sh.animate([{ opacity: 0 }, { opacity: .5, offset: .5 }, { opacity: .85 }], { duration: dur, easing: 'ease-in', fill: 'both' });",
    "if (sh) sh.animate([{ opacity: 0 }, { opacity: .34, offset: .5 }, { opacity: .58 }], { duration: dur, easing: 'ease-in-out', fill: 'both' });",
    1, 'flip shade')
rep("if (cl) cl.animate([{ opacity: 0, transform: 'translateX(-10%)' }, { opacity: .9, offset: .45, transform: 'translateX(0%)' }, { opacity: 0, transform: 'translateX(8%)' }], { duration: dur, easing: 'ease-in-out', fill: 'both' });",
    "if (cl) cl.animate([{ opacity: 0, transform: 'translateX(-10%)' }, { opacity: .62, offset: .45, transform: 'translateX(0%)' }, { opacity: 0, transform: 'translateX(8%)' }], { duration: dur, easing: 'ease-in-out', fill: 'both' });",
    1, 'flip curl')
rep("if (ish) extras.push(ish.animate([{ opacity: dir > 0 ? .38 : .1 }, { opacity: 0 }], { duration: dur, easing: 'ease-out', fill: 'both' }));",
    "if (ish) extras.push(ish.animate([{ opacity: dir > 0 ? .26 : .08 }, { opacity: 0 }], { duration: dur, easing: 'ease-out', fill: 'both' }));",
    1, 'flip under')

# ---------- 3. birdsong on by default + clear control ----------
rep("""  var AMB = { on: false, snd: null, ramp: null, level: 0.06, blocked: false };
  try { AMB.on = localStorage.getItem('aqbel_ambience') === 'on'; } catch (e) { }""",
    """  var AMB = { on: true, snd: null, ramp: null, level: 0.07, blocked: false };
  /* شغّال افتراضيًا؛ بيتقفل بس لو هو قفله بنفسه من الإعدادات */
  try { if (localStorage.getItem('aqbel_ambience') === 'off') AMB.on = false; } catch (e) { }""",
    1, 'amb default')

rep("""  window.__ambToggle = function (on) {""",
    """  window.__ambSample = function () {
    if (AMB.snd) { ambStop(300); toast('صوت العصافير وقف'); return; }
    var was = AMB.on;
    AMB.on = true; AMB.blocked = false; ambStart();
    toast('صوت العصافير شغال — هيقف لوحده بعد ٦ ثواني');
    setTimeout(function () { if (!was) { AMB.on = false; } ambStop(500); }, 6000);
  };
  window.__ambToggle = function (on) {""",
    1, 'amb sample')

rep("""    <div class="block">
      <h3>الصوت</h3>
      <label class="ad-toggle"><input type="checkbox" id="soundToggle"><span>صوت الافتتاح والترحيب</span></label>
      <p class="hint" style="margin:6px 0 12px">صوت الترحيب وصوت العصافير وقت ما تفتح التطبيق.</p>
      <label class="ad-toggle"><input type="checkbox" id="ambToggle"><span>همس العصافير في الخلفية</span></label>
      <p class="hint" style="margin:6px 0 0">صوت هادي جداً. بيتوقف لوحده جوه المصحف ووقت الأذان أو القرآن.</p>
    </div>""",
    """    <div class="block">
      <h3>الصوت</h3>
      <label class="ad-toggle"><input type="checkbox" id="soundToggle"><span>صوت الافتتاح والترحيب</span></label>
      <p class="hint" style="margin:6px 0 0">صوت الترحيب وقت ما تفتح التطبيق.</p>
    </div>

    <div class="block">
      <h3>صوت العصافير</h3>
      <p class="hint" style="margin:0 0 10px">همس عصافير هادي في الخلفية، مفعّل من الأول. بيتوقف لوحده جوه المصحف ووقت الأذان أو القرآن.</p>
      <label class="ad-toggle"><input type="checkbox" id="ambToggle"><span>شغّل صوت العصافير في الخلفية</span></label>
      <button type="button" class="mini-btn" id="ambSample" style="margin-top:10px">جرّبه ٦ ثواني</button>
    </div>""",
    1, 'settings birds block')

rep("""      if (e.target.id === 'ambToggle') {""",
    """      if (e.target.id === 'ambSample') { window.__ambSample(); }
      if (e.target.id === 'ambToggle') {""",
    1, 'amb sample handler')

# checkbox change event does not fire for buttons: add a click listener
rep("""  function applySoundPrefs() {""",
    """  document.addEventListener('click', function (e) {
    if (e.target && e.target.id === 'ambSample') { try { window.__ambSample(); } catch (err) { } }
  });
  function applySoundPrefs() {""",
    1, 'amb sample click')

# ---------- 4. direct Facebook profile link ----------
n = h.count('https://www.facebook.com/share/1Cu1WqHgxK/')
h = h.replace('https://www.facebook.com/share/1Cu1WqHgxK/', 'https://www.facebook.com/profile.php?id=100011148364754')
print('ok(fb direct x%d)' % n)

# ---------- 5. popular adhan voices ----------
old_last = '"file": "./audio/hassan2.mp3"}];'
assert h.count(old_last) == 1
h = h.replace(old_last,
  '"file": "./audio/hassan2.mp3"}, '
  '{"id": "alafasy", "ar": "أذان مشاري راشد العفاسي", "credit": "تسجيل منشور باسم مشاري راشد العفاسي على aladhan.com", '
  '"source": "https://aladhan.com/download-adhans", "licenceName": "الترخيص غير معلن", "licence": "", '
  '"file": "./audio/alafasy.mp3", "note": "تسجيلات الأذان الشعبية — الترخيص غير معلن"}, '
  '{"id": "basit", "ar": "أذان عبد الباسط عبد الصمد", '
  '"credit": "تسجيل منسوب للشيخ عبد الباسط عبد الصمد، منشور باسمه على archive.org", '
  '"source": "https://archive.org/details/adhanABDULBASIT", "licenceName": "الترخيص غير معلن", "licence": "", '
  '"file": "./audio/basit.mp3", "note": "تسجيلات الأذان الشعبية — الترخيص غير معلن"}];')
print('ok(adhan voices)')

rep("""document.getElementById('adhanChoices').innerHTML=AD_VOICES.map(function(v){return '<div class="ad-voice"><div><label>'+(v.id==='fajr'?'':'<input type="radio" name="adhanVoice" value="'+v.id+'"> ')+'<span>'+v.ar+'</span></label></div><button type="button" class="mini-btn ad-preview" data-ad-preview="'+v.id+'" aria-label="اسمع عينة: '+v.ar+'" aria-pressed="false">اسمع عينة</button></div>';}).join('');""",
    """document.getElementById('adhanChoices').innerHTML=AD_VOICES.map(function(v){return '<div class="ad-voice"><div><label>'+(v.id==='fajr'?'':'<input type="radio" name="adhanVoice" value="'+v.id+'"> ')+'<span>'+v.ar+'</span></label>'+(v.note?'<div class="ad-note">'+v.note+'</div>':'')+'</div><button type="button" class="mini-btn ad-preview" data-ad-preview="'+v.id+'" aria-label="اسمع عينة: '+v.ar+'" aria-pressed="false">اسمع عينة</button></div>';}).join('');""",
    1, 'adhan choices note')

# css for the note
rep(".ad-voice{", ".ad-note{font-size:11px;line-height:1.5;opacity:.62;margin:2px 0 0 0}\n.ad-voice{", 1, 'ad-note css')

open(IP, 'w', encoding='utf-8').write(h)
print('index.html %d -> %d bytes' % (orig_len, len(h)))

# ---------- 6. credits ----------
cp = '/downloads/aqbel-build/audio/CREDITS.md'
c = open(cp, encoding='utf-8').read()
add = """
## أذان مشاري راشد العفاسي
- التسجيل: منشور على aladhan.com باسم «Yet Another Adhan by Mishary Rashid Alafasy».
- الأصل: https://cdn.aladhan.com/audio/adhans/a9.mp3 (الصفحة: https://aladhan.com/download-adhans)
- الرخصة: **غير معلنة**. مفيش ترخيص مكتوب على الملف، والصوت مضاف بطلب صاحب التطبيق وبمسؤوليته.
- التعديلات: حُوّل إلى MP3 أحادي القناة ٤٠ كيلوبت مع تسوية مستوى الصوت.

## أذان عبد الباسط عبد الصمد
- التسجيل: منسوب للشيخ عبد الباسط عبد الصمد، منشور باسمه على archive.org (وصف الملف: SHEIKH ABDULBASIT ABDUSSAMAD).
- الأصل: https://archive.org/details/adhanABDULBASIT
- الرخصة: **غير معلنة**. النسبة للقارئ من وصف الناشر على archive.org، والتطبيق مضيف الصوت بطلب صاحبه وبمسؤوليته.
- التعديلات: حُوّل إلى MP3 أحادي القناة ٤٠ كيلوبت مع تسوية مستوى الصوت.

## ملاحظة على الأصوات الشعبية
التسجيلات الشعبية (العفاسي، عبد الباسط) ملهاش ترخيص معلن، وبتظهر في التطبيق بعلامة «الترخيص غير معلن» جنب اسمها. الأربعة المرخّصين (الحرم المكي، الحرم النبوي، فجر مالمو، الحسن الثاني) زي ما هم برخصهم المكتوبة.
"""
c = c.replace("## صوت العصافير (الشاشة الأولى)", add + "\n## صوت العصافير (الشاشة الأولى)")
open(cp, 'w', encoding='utf-8').write(c)
print('credits updated')
