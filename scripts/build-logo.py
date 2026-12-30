"""產生 logo:brand/logo-*.svg(各種款式)、public/logo.svg(完整)、public/icon.svg(小圖示,沒有字)。需要 pip install fonttools brotli
構圖沿用 2023 年手繪的 logo(brand/logo-original-2023.png):臭臉虎斑貓和綠蜥蜴趴在木牌上。"""
import glob
import os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen

INK = '#33244a'
font = TTFont(glob.glob('node_modules/@fontsource/huninn/files/huninn-latin-400-normal.woff2')[0])
gs, cmap, upm = font.getGlyphSet(), font.getBestCmap(), font['head'].unitsPerEm


def word(s, cx, base, size, gap, tilt):
    k, adv, out = size / upm, [gs[cmap[ord(c)]].width * size / upm + gap for c in s], ''
    x = cx - (sum(adv) - gap) / 2
    for c, a, r in zip(s, adv, tilt):
        p = SVGPathPen(gs); gs[cmap[ord(c)]].draw(p)
        out += f'<path transform="translate({x:.1f} {base}) rotate({r} {a / 2:.1f} {-size * .35:.1f}) scale({k:.4f} {-k:.4f})" d="{p.getCommands()}"/>'
        x += a
    return out


CAT = f'''<g stroke="{INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">
<path d="M112 300C108 246 138 214 178 214s72 30 72 86z" fill="#a9abb8"/>
<g transform="rotate(-9 172 178)">
<path d="M92 148 84 82q-1-9 8-5l46 25q34-9 68 0l46-25q9-4 8 5l-8 66c6 60-32 92-80 92s-86-32-80-92z" fill="#a9abb8"/>
<path d="m100 101 5 31 22-20zM244 101l-5 31-22-20z" fill="#f79a9a" stroke="none"/>
<path d="M172 134c-13 0-15 22-21 36-7 14-40 14-40 36 6 22 32 34 61 34s55-12 61-34c0-22-33-22-40-36-6-14-8-36-21-36z" fill="#fff" stroke="none"/>
<path d="M172 100v22M150 103l3 18M194 103l-3 18" stroke="#c8693b" stroke-width="8" fill="none"/>
<path d="M108 152q18-1 34 15-6 13-19 12-14-2-15-27zM236 152q-18-1-34 15 6 13 19 12 14-2 15-27z" fill="#ffe14a" stroke-width="6"/>
<path d="M124 158v17M220 158v17" stroke-width="7"/>
<path d="M163 191h18l-9 9z" fill="#f79a9a" stroke-width="5"/>
<path d="M172 201v6M158 220q14-15 28 0" fill="none" stroke-width="6"/>
<path d="M112 204l-34-6M112 214l-32 6M232 204l34-6M232 214l32 6" fill="none" stroke-width="4"/>
</g></g>'''

LIZ = f'''<g stroke="{INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">
<path d="M296 124 278 92l26 8 0-36 24 24 14-38 16 38 25-22-3 36 27-6-20 32z" fill="#1f9d48"/>
<path d="M286 310c4-46 4-66-2-98-10-60 8-116 62-116 52 0 70 46 60 88-5 22-18 34-14 60 4 24 10 40 10 66z" fill="#45cf5d"/>
<path d="M330 236q-6 34 0 74h56q0-44-10-70-20 12-46-4z" fill="#b9f08a" stroke="none"/>
<path d="M300 158q8-22 30-20 17 3 18 18-6 17-26 17-15-1-22-15z" fill="#fff" stroke-width="6"/><circle cx="327" cy="156" r="9" fill="#e5383b" stroke-width="5"/>
<path d="M383 136q12-6 19 4 2 17-7 25-13-1-15-14 0-9 3-15z" fill="#fff" stroke-width="6"/><circle cx="393" cy="151" r="5.500" fill="#e5383b" stroke-width="4"/>
<path d="M360 178h.1M379 176h.1" stroke-width="8"/>
<path d="M336 202q26 14 54-6" fill="none" stroke-width="6"/>
<path d="M302 196h.1M298 218h.1M312 226h.1M306 246h.1M300 268h.1M314 280h.1" stroke="#1f9d48" stroke-width="9"/>
</g>'''

PAWS = f'''<g stroke="{INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">
<path d="M108 296q-3-32 23-32t24 32q0 16-24 16t-23-16zM208 292q-3-32 23-32t24 32q0 16-24 16t-23-16z" fill="#fff"/>
<path d="M123 298v13M139 298v13M223 294v13M239 294v13" fill="none" stroke-width="5"/>
<path d="M288 262q18-10 34 0l3 20 14 14-13 2 1 17-15-9-9 13-8-14-16 7 4-17-10-7 13-8zM378 262q16-10 32 0l4 18 13 8-11 7 4 17-15-7-9 14-9-13-14 9 1-17-13-2 13-14z" fill="#45cf5d"/>
</g>'''


def sign(text):
    return f'''<path d="M84 306q-2-20 18-22 154-22 308 0 20 2 18 22-6 60 4 122 2 18-17 22-159 34-318 0-19-4-17-22 10-62 4-122z" fill="#b9793a" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>
<path d="M104 320q152-24 304 0M100 380q156-12 312 0M106 432q150 22 300 0" fill="none" stroke="#97602b" stroke-width="5" stroke-linecap="round"/>{text}'''


LETTERS = f'<g fill="#fff3c9" stroke="{INK}" stroke-width="{12 * upm / 90:.0f}" stroke-linejoin="round" paint-order="stroke">' + \
    word('ANIMAL', 256, 376, 70, 7, (-4, 2, -2, 3, -2, 4)) + word('PLATE', 256, 444, 70, 9, (3, -2, 2, -3, 3)) + '</g>'


def svg(body, view='0 0 512 512'):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}" role="img" aria-label="Animal Plate">{body}</svg>\n'


RING = '<circle cx="256" cy="256" r="244" fill="{}" stroke="{}" stroke-width="16"/>'


def recolor(body, table):
    for k, v in table.items():
        body = body.replace(k, v)
    return body


def crop(body, ring, move='translate(-79 -58) scale(1.28)'):
    return '<clipPath id="c"><circle cx="256" cy="256" r="236"/></clipPath>' + ring + f'<g clip-path="url(#c)"><g transform="{move}">{body}</g></g>'


day = RING.format('#ffe066', '#7ff0ea')
FULL = CAT + LIZ + sign(LETTERS) + PAWS
HEADS = CAT + LIZ + sign('') + PAWS
NIGHT = {'#ffe14a': '#ffe98a', '#b9793a': '#7a4a8c', '#97602b': '#5c3570', '#a9abb8': '#8e93c4', '#45cf5d': '#35b88a', '#1f9d48': '#1c7f6b', '#b9f08a': '#8fe6c0'}
stars = ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#ffe98a"/>' for x, y, r in ((70, 170, 4), (196, 44, 4), (262, 40, 4), (440, 130, 5), (468, 238, 4), (52, 290, 4)))
moon = '<path transform="translate(8 26) scale(.62)" d="M236 58a34 34 0 1 0 34 46 28 28 0 0 1-34-46z" fill="#ffe98a"/>'
# 單色印章:只留線條,可以印在衣服、貼紙、文件上
STAMP = {'#a9abb8': '#fff', '#45cf5d': '#fff', '#1f9d48': '#33244a', '#b9f08a': '#fff', '#f79a9a': '#33244a', '#c8693b': '#33244a', '#ffe14a': '#fff', '#e5383b': '#33244a', '#b9793a': '#fff', '#97602b': '#fff', '#fff3c9': '#33244a'}

out = {
    'classic': day + FULL,
    'heads': crop(HEADS, day),
    'cat': crop(CAT + PAWS.split('<path d="M288')[0] + '</g>', RING.format('#8c9eff', '#ffd200'), 'translate(-36 -26) scale(1.7)').replace('</g></g></g></g>', '</g></g></g></g>'),
    'night': RING.format('#2d2a5c', '#8c9eff') + stars + moon + recolor(FULL, NIGHT),
    'stamp': RING.format('#fff', INK) + recolor(FULL, STAMP),
}
os.makedirs('brand', exist_ok=True)
for name, body in out.items():
    open(f'brand/logo-{name}.svg', 'w').write(svg(body))
# 網站用的兩個檔。想換款式就改這裡的名字
open('public/logo.svg', 'w').write(svg(out['classic']))
open('public/icon.svg', 'w').write(svg(out['heads']))
