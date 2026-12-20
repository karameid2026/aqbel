# -*- coding: utf-8 -*-
import json

GOLD = '#E9C88A'
D = '#04170F'
F = '#07211A'


def svg(n, top, bot, glow, body):
    return (f'<svg viewBox="0 0 400 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="رسمة الحكاية">'
            f'<defs><linearGradient id="sky{n}" x1="0" y1="0" x2="0" y2="1">'
            f'<stop offset="0" stop-color="{top}"/><stop offset="1" stop-color="{bot}"/></linearGradient>'
            f'<radialGradient id="gl{n}" cx="50%" cy="42%" r="55%">'
            f'<stop offset="0" stop-color="{GOLD}" stop-opacity="{glow}"/>'
            f'<stop offset="1" stop-color="{GOLD}" stop-opacity="0"/></radialGradient></defs>'
            f'<rect width="400" height="240" fill="url(#sky{n})"/>'
            f'<rect width="400" height="240" fill="url(#gl{n})"/>' + body + '</svg>')


# 23 — ذو القرنين والسد — نهار جبلي، سد حديد بين جبلين
sadd = svg(23, '#33452F', '#16241A', '.26',
  f'<circle cx="64" cy="52" r="30" fill="{GOLD}" opacity=".10"/>'
  f'<circle cx="64" cy="52" r="17" fill="{GOLD}" opacity=".45"/>'
  f'<path d="M0 240 L0 92 L44 58 L92 120 L124 96 L156 240 Z" fill="#0B3227"/>'
  f'<path d="M0 92 L44 58 L92 120 L124 96" fill="none" stroke="{GOLD}" stroke-width="1.1" opacity=".22"/>'
  f'<path d="M400 240 L400 80 L354 54 L312 122 L282 96 L246 240 Z" fill="#0B3227"/>'
  f'<path d="M400 80 L354 54 L312 122 L282 96" fill="none" stroke="{GOLD}" stroke-width="1.1" opacity=".22"/>'
  f'<circle cx="200" cy="78" r="30" fill="{GOLD}" opacity=".09"/>'
  f'<rect x="150" y="76" width="100" height="140" fill="#0F2419" stroke="{GOLD}" stroke-width="1.2" stroke-opacity=".45"/>'
  f'<rect x="150" y="100" width="100" height="5" fill="{GOLD}" opacity=".16"/>'
  f'<rect x="150" y="132" width="100" height="5" fill="{GOLD}" opacity=".16"/>'
  f'<rect x="150" y="164" width="100" height="5" fill="{GOLD}" opacity=".16"/>'
  f'<rect x="150" y="196" width="100" height="5" fill="{GOLD}" opacity=".16"/>'
  f'<path d="M175 76 V216 M200 76 V216 M225 76 V216" stroke="{D}" stroke-width="1.4" opacity=".55"/>'
  f'<path d="M0 206 Q200 190 400 208 L400 240 L0 240 Z" fill="{F}"/>'
  f'<g fill="{D}"><circle cx="124" cy="178" r="5.5"/><path d="M117 186 q7 -6 14 0 l3 20 h-20 z"/></g>'
  f'<rect x="131" y="168" width="12" height="9" fill="{D}"/>'
  f'<g fill="{D}"><circle cx="282" cy="176" r="5.5"/><path d="M275 184 q7 -6 14 0 l3 20 h-20 z"/></g>'
  f'<rect x="288" y="166" width="12" height="9" fill="{D}"/>')

# 24 — إبراهيم وضيوفه — فجر ذهبي، سرادق وثلاثة ضيوف وصحن
duyuf = svg(24, '#3E3A22', '#141A10', '.30',
  f'<circle cx="312" cy="138" r="42" fill="{GOLD}" opacity=".11"/>'
  f'<circle cx="312" cy="138" r="23" fill="{GOLD}" opacity=".48"/>'
  f'<path d="M0 152 Q100 126 200 146 Q300 166 400 138 L400 240 L0 240 Z" fill="#0B3227"/>'
  f'<path d="M0 152 Q100 126 200 146 Q300 166 400 138" fill="none" stroke="{GOLD}" stroke-width="1.1" opacity=".24"/>'
  f'<path d="M36 190 L96 116 L156 190 Z" fill="{D}"/>'
  f'<path d="M36 190 L96 116 L156 190" fill="none" stroke="{GOLD}" stroke-width="1.1" opacity=".3"/>'
  f'<path d="M92 190 V146 q4 -6 8 0 V190 Z" fill="#0B3227" opacity=".85"/>'
  f'<path d="M0 188 Q200 172 400 192 L400 240 L0 240 Z" fill="{F}"/>'
  f'<circle cx="206" cy="184" r="14" fill="{GOLD}" opacity=".18"/>'
  f'<circle cx="206" cy="184" r="14" fill="none" stroke="{GOLD}" stroke-width="1" opacity=".45"/>'
  f'<g fill="{D}"><circle cx="246" cy="170" r="5.5"/><path d="M238 180 q8 -7 16 0 l4 22 h-24 z"/></g>'
  f'<g fill="{D}"><circle cx="288" cy="168" r="5.5"/><path d="M280 178 q8 -7 16 0 l4 24 h-24 z"/></g>'
  f'<g fill="{D}"><circle cx="330" cy="170" r="5.5"/><path d="M322 180 q8 -7 16 0 l4 22 h-24 z"/></g>')

# 25 — أنس يخدم النبي — نهار في صحن الدار، قبة ونخلة وولدان
anas = svg(25, '#2C5233', '#0F2418', '.26',
  f'<circle cx="72" cy="46" r="16" fill="{GOLD}" opacity=".40"/>'
  f'<path d="M250 120 q60 -58 120 0 Z" fill="{D}"/>'
  f'<path d="M250 120 q60 -58 120 0" fill="none" stroke="{GOLD}" stroke-width="1.1" opacity=".3"/>'
  f'<rect x="250" y="120" width="120" height="82" fill="{D}"/>'
  f'<path d="M296 202 V170 q14 -14 28 0 V202 Z" fill="{F}" stroke="{GOLD}" stroke-width="1" stroke-opacity=".3"/>'
  f'<rect x="64" y="116" width="5" height="82" fill="{D}"/>'
  f'<path d="M66 116 q-20 -12 -28 -4 q16 -1 28 10 z" fill="{D}"/>'
  f'<path d="M66 116 q20 -12 28 -4 q-16 -1 -28 10 z" fill="{D}"/>'
  f'<path d="M66 116 q-8 -18 2 -26 q6 14 -2 26 z" fill="{D}"/>'
  f'<path d="M0 196 Q200 184 400 200 L400 240 L0 240 Z" fill="{F}"/>'
  f'<g fill="{D}"><circle cx="150" cy="164" r="5.5"/><path d="M143 173 q7 -6 14 0 l3 24 h-20 z"/></g>'
  f'<path d="M160 178 q14 2 18 10" stroke="{D}" stroke-width="4" fill="none" stroke-linecap="round"/>'
  f'<path d="M178 184 q7 -3 7 5 q0 7 -7 5 z" fill="{GOLD}" opacity=".35"/>'
  f'<g fill="{D}"><circle cx="206" cy="172" r="6"/><path d="M196 182 q10 -8 20 0 l5 16 h-30 z"/></g>')

# 26 — يوم الطائف — غروب وردي، جبال وسحابة فيها نور
taif = svg(26, '#4A2F38', '#171019', '.30',
  f'<ellipse cx="86" cy="52" rx="46" ry="11" fill="{GOLD}" opacity=".10"/>'
  f'<ellipse cx="140" cy="40" rx="30" ry="8" fill="{GOLD}" opacity=".08"/>'
  f'<circle cx="302" cy="76" r="34" fill="{GOLD}" opacity=".10"/>'
  f'<ellipse cx="302" cy="76" rx="31" ry="10" fill="{GOLD}" opacity=".22"/>'
  f'<path d="M0 240 L0 122 L58 70 L118 152 L168 110 L222 240 Z" fill="#0B3227"/>'
  f'<path d="M0 122 L58 70 L118 152 L168 110" fill="none" stroke="{GOLD}" stroke-width="1.1" opacity=".22"/>'
  f'<path d="M400 240 L400 100 L332 60 L282 152 L242 240 Z" fill="#0A2A20"/>'
  f'<path d="M400 100 L332 60 L282 152" fill="none" stroke="{GOLD}" stroke-width="1.1" opacity=".18"/>'
  f'<path d="M118 240 Q186 192 248 152" stroke="{GOLD}" stroke-width="3" fill="none" opacity=".22" stroke-linecap="round"/>'
  f'<path d="M0 214 Q200 200 400 216 L400 240 L0 240 Z" fill="{F}"/>'
  f'<g fill="{D}"><circle cx="198" cy="166" r="5.5"/><path d="M191 175 q7 -6 14 0 l3 22 h-20 z"/></g>'
  f'<path d="M196 196 l-7 14 M203 196 l7 14" stroke="{D}" stroke-width="4" stroke-linecap="round"/>')

# 27 — الأكل مع الخادم — جوه البيت، مصباح وطبق بين اتنين
khadem = svg(27, '#2A2118', '#120E0A', '.34',
  f'<path d="M200 0 V32" stroke="{GOLD}" stroke-width="1.2" opacity=".5"/>'
  f'<circle cx="200" cy="44" r="30" fill="{GOLD}" opacity=".12"/>'
  f'<path d="M188 32 H212 L218 48 H182 Z" fill="{GOLD}" opacity=".55"/>'
  f'<path d="M182 48 H218" stroke="{GOLD}" stroke-width="1" opacity=".4"/>'
  f'<path d="M0 152 H400 V240 H0 Z" fill="{F}"/>'
  f'<path d="M0 152 H400" stroke="{GOLD}" stroke-width="1" opacity=".16"/>'
  f'<rect x="118" y="198" width="164" height="24" rx="7" fill="{GOLD}" opacity=".11"/>'
  f'<g fill="{D}"><circle cx="152" cy="164" r="6"/><path d="M142 175 q10 -8 20 0 l5 24 h-30 z"/></g>'
  f'<g fill="{D}"><circle cx="248" cy="164" r="6"/><path d="M238 175 q10 -8 20 0 l5 24 h-30 z"/></g>'
  f'<path d="M186 196 h28 a14 12 0 0 1 -28 0 z" fill="{GOLD}" opacity=".30" stroke="{GOLD}" stroke-width="1" stroke-opacity=".45"/>'
  f'<path d="M192 186 q5 -8 0 -14 M200 186 q5 -8 0 -14 M208 186 q5 -8 0 -14" stroke="{GOLD}" stroke-width="1.4" fill="none" opacity=".22" stroke-linecap="round"/>')

# 28 — غصن الشوك في الطريق — عصر، سكة ملتوية وشوكة مرفوعة
shawk = svg(28, '#3A3A2E', '#12160F', '.30',
  f'<circle cx="330" cy="140" r="34" fill="{GOLD}" opacity=".10"/>'
  f'<circle cx="330" cy="140" r="19" fill="{GOLD}" opacity=".40"/>'
  f'<path d="M0 150 Q120 116 240 148 Q330 168 400 144 L400 240 L0 240 Z" fill="#0B3227"/>'
  f'<path d="M0 150 Q120 116 240 148 Q330 168 400 144" fill="none" stroke="{GOLD}" stroke-width="1.1" opacity=".22"/>'
  f'<path d="M52 240 Q150 198 204 186 Q264 174 344 192" stroke="#1A2A20" stroke-width="24" fill="none" stroke-linecap="round"/>'
  f'<path d="M52 240 Q150 198 204 186 Q264 174 344 192" stroke="{GOLD}" stroke-width="1.4" fill="none" opacity=".16" stroke-dasharray="7 9"/>'
  f'<rect x="318" y="140" width="5" height="52" fill="{D}"/>'
  f'<path d="M320 142 q-24 -14 -34 -4 q20 -2 34 12 z" fill="{D}"/>'
  f'<path d="M320 142 q24 -14 34 -4 q-20 -2 -34 12 z" fill="{D}"/>'
  f'<g fill="{D}"><circle cx="150" cy="180" r="5.5"/><path d="M143 189 q7 -6 14 0 l3 22 h-20 z"/></g>'
  f'<path d="M160 190 q10 -12 16 -22" stroke="{D}" stroke-width="4" fill="none" stroke-linecap="round"/>'
  f'<path d="M176 166 q10 -6 16 -4" stroke="{D}" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
  f'<path d="M180 163 l4 -6 l1 7 z M186 160 l5 -6 l0 7 z M191 158 l5 -5 l0 7 z" fill="{D}"/>')

# 29 — أبو موسى والاستئذان — ليل، باب وفانوس وواقف يستأذن
stars = ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{GOLD}" opacity="{o}"/>' for x, y, r, o in
                [(46, 34, 1.6, .5), (112, 22, 1.2, .35), (258, 26, 1.4, .4), (336, 44, 1.5, .45), (372, 70, 1.1, .3), (176, 40, 1, .3)])
istidhan = svg(29, '#10241C', '#06100B', '.30',
  stars +
  f'<rect x="0" y="92" width="400" height="116" fill="#0B3227"/>'
  f'<path d="M0 92 H400" stroke="{GOLD}" stroke-width="1.2" opacity=".2"/>'
  f'<path d="M0 122 H400 M0 152 H400 M0 182 H400" stroke="{D}" stroke-width="1" opacity=".35"/>'
  f'<path d="M0 100 V92 H400 V100" fill="{D}" opacity=".5"/>'
  f'<circle cx="200" cy="112" r="26" fill="{GOLD}" opacity=".12"/>'
  f'<path d="M194 104 h12 v14 h-12 z" fill="{GOLD}" opacity=".5"/>'
  f'<path d="M200 96 V104" stroke="{GOLD}" stroke-width="1" opacity=".4"/>'
  f'<rect x="166" y="126" width="68" height="82" fill="{D}" stroke="{GOLD}" stroke-width="1.1" stroke-opacity=".38"/>'
  f'<circle cx="176" cy="136" r="2" fill="{GOLD}" opacity=".28"/><circle cx="224" cy="136" r="2" fill="{GOLD}" opacity=".28"/>'
  f'<circle cx="176" cy="196" r="2" fill="{GOLD}" opacity=".28"/><circle cx="224" cy="196" r="2" fill="{GOLD}" opacity=".28"/>'
  f'<circle cx="232" cy="170" r="2.4" fill="{GOLD}" opacity=".45"/>'
  f'<path d="M0 208 H400 V240 H0 Z" fill="{F}"/>'
  f'<g fill="{D}"><circle cx="136" cy="160" r="6"/><path d="M126 171 q10 -8 20 0 l5 37 h-30 z"/></g>'
  f'<path d="M150 172 q12 -6 16 -12" stroke="{D}" stroke-width="4.4" fill="none" stroke-linecap="round"/>')

# 30 — آدم والتوبة — جنّة ونور وراجل رافع إيديه
adam = svg(30, '#2A4A34', '#0C1D14', '.34',
  f'<path d="M200 0 L120 240 L172 240 Z" fill="{GOLD}" opacity=".06"/>'
  f'<path d="M200 0 L228 240 L280 240 Z" fill="{GOLD}" opacity=".06"/>'
  f'<circle cx="200" cy="148" r="36" fill="{GOLD}" opacity=".07"/>'
  f'<path d="M0 176 Q60 150 120 174 Q180 198 240 176 Q310 152 400 178 L400 240 L0 240 Z" fill="#0B3227"/>'
  f'<path d="M0 176 Q60 150 120 174 Q180 198 240 176 Q310 152 400 178" fill="none" stroke="{GOLD}" stroke-width="1.1" opacity=".2"/>'
  f'<rect x="318" y="128" width="6" height="60" fill="{D}"/>'
  f'<ellipse cx="321" cy="124" rx="34" ry="24" fill="{D}"/>'
  f'<circle cx="306" cy="118" r="2.6" fill="{GOLD}" opacity=".45"/><circle cx="330" cy="130" r="2.6" fill="{GOLD}" opacity=".45"/>'
  f'<circle cx="322" cy="110" r="2.6" fill="{GOLD}" opacity=".45"/>'
  f'<path d="M0 206 Q120 196 240 206 Q320 212 400 204 L400 240 L0 240 Z" fill="{F}"/>'
  f'<path d="M96 226 Q150 210 208 224" stroke="{GOLD}" stroke-width="4" fill="none" opacity=".13" stroke-linecap="round"/>'
  f'<ellipse cx="66" cy="216" rx="30" ry="14" fill="{D}"/>'
  f'<ellipse cx="146" cy="222" rx="24" ry="11" fill="{D}"/>'
  f'<g fill="{D}"><circle cx="200" cy="150" r="7"/><path d="M191 160 q9 -7 18 0 l5 46 h-28 z"/></g>'
  f'<path d="M193 166 q-12 -10 -14 -20 M207 166 q12 -10 14 -20" stroke="{D}" stroke-width="4.6" fill="none" stroke-linecap="round"/>')

arts = {'sadd': sadd, 'duyuf': duyuf, 'anas': anas, 'taif': taif,
        'khadem': khadem, 'shawk': shawk, 'istidhan': istidhan, 'adam': adam}

new = json.load(open('/downloads/aqbel-build/new8/stories8.json', encoding='utf-8'))
for s in new:
    s['svg'] = arts[s['id']]

p = '/downloads/aqbel-build/stories.js'
src = open(p, encoding='utf-8').read()
head = src[:src.rindex(']')]
tail = src[src.rindex(']'):]
add = ''
for s in new:
    obj = {'id': s['id'], 'svg': s['svg'], 'value': s['value'], 'title': s['title'],
           'src': s['src'], 'srcu': s['srcu'], 'text': s['text']}
    add += ',\n ' + json.dumps(obj, ensure_ascii=False, indent=1).replace('\n', '\n ')
open(p, 'w', encoding='utf-8').write(head.rstrip().rstrip(',') + add + '\n' + tail)

ip = '/downloads/aqbel-build/index.html'
h = open(ip, encoding='utf-8').read()
h = h.replace("madyan: 'audio/stories/madyan.mp3', hudaybiya: 'audio/stories/hudaybiya.mp3' };",
              "madyan: 'audio/stories/madyan.mp3', hudaybiya: 'audio/stories/hudaybiya.mp3',\n"
              "    sadd: 'audio/stories/sadd.mp3', duyuf: 'audio/stories/duyuf.mp3', anas: 'audio/stories/anas.mp3',\n"
              "    taif: 'audio/stories/taif.mp3', khadem: 'audio/stories/khadem.mp3', shawk: 'audio/stories/shawk.mp3',\n"
              "    istidhan: 'audio/stories/istidhan.mp3', adam: 'audio/stories/adam.mp3' };")
h = h.replace('٢٢ حكاية قصيرة من القرآن والسنة الصحيحة', '٣٠ حكاية قصيرة من القرآن والسنة الصحيحة')
open(ip, 'w', encoding='utf-8').write(h)

sp = '/downloads/aqbel-build/sw.js'
w = open(sp, encoding='utf-8').read().replace(':v46', ':v47')
open(sp, 'w', encoding='utf-8').write(w)
print('done')
