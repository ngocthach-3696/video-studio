# python make-scenes.py <ne_10m_admin_0_countries.geojson>  -> compositions/*.html (6 cảnh đồ họa tập Côn Đảo)
import json,sys,math,pathlib
OUT=pathlib.Path(__file__).parent/'compositions'
BASE='''@font-face{font-family:"AlegreyaSC";src:url("assets/fonts/AlegreyaSC-Bold.ttf");font-weight:700}
@font-face{font-family:"NotoB";src:url("assets/fonts/NotoSans-Bold.ttf");font-weight:700}
#root{position:absolute;inset:0;overflow:hidden;background:%s}
#root svg{position:absolute;left:0;top:0;width:100%%;height:100%%}
#root .w{text-transform:uppercase;font-family:"AlegreyaSC";font-weight:700;text-anchor:middle}
#root .n{font-family:"NotoB";font-weight:700;text-anchor:middle}
#root .o{stroke:#141414;stroke-width:8;stroke-linejoin:round;stroke-linecap:round}'''
def write(id,dur,bg,svg,js,defs=''):
    (OUT/f'{id}.html').write_text(f'''<!doctype html>
<html lang="vi"><head><meta charset="UTF-8" /></head><body>
<template>
<style>
{BASE%bg}
</style>
<div id="root" data-composition-id="{id}" data-width="1080" data-height="1920" data-duration="{dur}">
<svg id="{id}-svg" viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg">
<defs>{defs}</defs>
{svg}
</svg>
</div>
<script>
{{
const tl = gsap.timeline({{ paused: true }});
const P = "#{id}-";
const pop = (s, t, d = 0.35) => tl.fromTo(P + s, {{ scale: 0, opacity: 0, transformOrigin: "50% 50%" }}, {{ scale: 1, opacity: 1, duration: d, ease: "back.out(1.6)" }}, t);
const fade = (s, t, d = 0.3) => tl.fromTo(P + s, {{ opacity: 0 }}, {{ opacity: 1, duration: d }}, t);
const draw = (s, t, d, ease = "power1.inOut") => {{ const e = document.querySelector(P + s), L = e.getTotalLength(); e.style.strokeDasharray = L; tl.fromTo(e, {{ strokeDashoffset: L }}, {{ strokeDashoffset: 0, duration: d, ease }}, t); }};
{js}
window.__timelines = window.__timelines || {{}};
window.__timelines["{id}"] = tl;
}}
</script>
</template>
</body></html>
''',encoding='utf-8')

# CỠ CHỮ (người dùng 2026-12-16: không chữ to chữ nhỏ): chỉ 2 cỡ, IN HOA hết. Tiêu đề 80 (số Noto 73), nhãn 56 (số Noto 51).
# ---------- 1. ban-do (s015)
X=lambda lo:540+(lo-106.9)*320*.986
Y=lambda la:1060-(la-9.55)*320
g=json.load(open(sys.argv[1],encoding='utf-8'))
land={}
for f in g['features']:
    n=f['properties']['ADMIN']
    if n not in('Vietnam','Cambodia','Laos','Thailand'):continue
    geo=f['geometry'];polys=geo['coordinates'] if geo['type']=='MultiPolygon' else [geo['coordinates']]
    d=''
    for p in polys:
        r=[(X(a),Y(b)) for a,b in p[0]]
        if max(x for x,_ in r)<-400 or min(x for x,_ in r)>1500 or max(y for _,y in r)<-600 or min(y for _,y in r)>2300:continue
        q=[r[0]]
        for c in r[1:]:
            if math.dist(c,q[-1])>5:q.append(c)
        if len(q)>3:d+='M'+'L'.join(f'{x:.0f} {y:.0f}' for x,y in q)+'Z'
    land[n]=d
vx,vy=X(107.08),Y(10.35);cx,cy=X(106.6),Y(8.69)
route=f'M{vx:.0f} {vy+18:.0f} C{vx+110:.0f} {vy+190:.0f} {cx+190:.0f} {cy-190:.0f} {cx+34:.0f} {cy-30:.0f}'
waves=''.join(f'<path d="M{x} {y}q18 -16 36 0t36 0" fill="none" stroke="#9BD8EE" stroke-width="7" stroke-linecap="round"/>' for x,y in[(820,1120),(900,1420),(250,1560),(640,1620),(120,1400),(930,860),(420,1250),(780,1560)])
write('ban-do',4,'#5FB8DC',f'''<g id="ban-do-map">
{waves}
<path d="{''.join(v for k,v in land.items() if k!='Vietnam')}" fill="#E9DDBD" class="o" style="stroke-width:5"/>
<path d="{land['Vietnam']}" fill="#E8B84F" class="o"/>
<text x="215" y="775" class="w" font-size="56" fill="#5A3210">Nam Kỳ</text>
<circle cx="{vx:.0f}" cy="{vy:.0f}" r="17" fill="#fff" class="o"/>
<text x="{vx+48:.0f}" y="{vy+30:.0f}" class="w" font-size="56" fill="#fff" stroke="#141414" stroke-width="12" stroke-linejoin="round" paint-order="stroke" style="text-anchor:start">Vũng Tàu</text>
<path d="{route}" fill="none" stroke="#B5391F" stroke-width="13" stroke-linecap="round" stroke-dasharray="4 30" mask="url(#ban-do-m)"/>
<g transform="translate({cx:.0f} {cy:.0f})"><circle id="ban-do-r1" r="80" fill="none" stroke="#B5391F" stroke-width="9"/><circle id="ban-do-r2" r="80" fill="none" stroke="#B5391F" stroke-width="9"/>
<path d="M-26 8 Q-30 -14 -8 -20 Q16 -30 26 -8 Q32 14 10 20 Q-14 26 -26 8Z" fill="#6DB33F" class="o" style="stroke-width:6"/></g>
<g id="ban-do-ten"><text x="{cx:.0f}" y="{cy+150:.0f}" class="w" font-size="80" fill="#fff" stroke="#141414" stroke-width="16" stroke-linejoin="round" paint-order="stroke">Côn Đảo</text></g>
<g id="ban-do-ship"><g transform="scale(1.05)"><path d="M-50 2H50L36 30H-38Z" fill="#8A4B22" class="o" style="stroke-width:6"/><path d="M-24 2V-22H22V2Z" fill="#F7EBD0" class="o" style="stroke-width:6"/><path d="M-6 -22V-52H12V-22Z" fill="#B5391F" class="o" style="stroke-width:6"/></g></g>
<g id="ban-do-km"><rect x="600" y="1250" width="360" height="128" rx="20" fill="#FFF6DF" class="o"/><text x="780" y="1334" class="w" font-size="56" fill="#B5391F">gần <tspan font-family="NotoB" font-size="51" style="text-transform:none">200 km</tspan></text></g>
</g>''',f'''
draw("mp", 0.35, 2.1);
const path = document.querySelector(P + "mp"), L = path.getTotalLength(), ship = document.querySelector(P + "ship");
const st = {{ p: 0 }};
const place = () => {{ const a = path.getPointAtLength(L * st.p); ship.setAttribute("transform", `translate(${{a.x}} ${{a.y - 16}}) rotate(${{Math.sin(st.p * 22) * 4}})`); }};
tl.fromTo(st, {{ p: 0 }}, {{ p: 0.9, duration: 2.1, ease: "power1.inOut", onUpdate: place }}, 0.35); place();
pop("km", 1.3); pop("ten", 2.2);
["r1", "r2"].forEach((r, i) => tl.fromTo(P + r, {{ scale: 0.4, opacity: 0, transformOrigin: "50% 50%" }}, {{ keyframes: [{{ scale: 0.6, opacity: 1, duration: 0.1 }}, {{ scale: 1.6, opacity: 0, duration: 0.8 }}], repeat: 1 }}, 2.1 + i * 0.45));
tl.fromTo(P + "map", {{ scale: 1, svgOrigin: "{cx:.0f} {cy:.0f}" }}, {{ scale: 1.1, duration: 3.95, ease: "none" }}, 0);''',
f'<mask id="ban-do-m" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><path id="ban-do-mp" d="{route}" fill="none" stroke="#fff" stroke-width="40"/></mask>')

# ---------- 2. so-do-1 (s019): hai dãy, mỗi dãy 60 phòng
cells=''
for b,bx in enumerate((130,600)):
    cells+=f'<rect x="{bx-18}" y="452" width="386" height="1266" fill="#C9A24A" class="o"/>'
    for r in range(30):
        for c in range(2):
            cells+=f'<rect class="so-do-1-c{b}" x="{bx+c*180}" y="{470+r*41}" width="170" height="36" fill="#4B5358" stroke="#141414" stroke-width="4"/>'
write('so-do-1',4,'#F3E6C8',cells+'''<g id="so-do-1-dem"><text id="so-do-1-so" x="370" y="300" class="n" font-size="73" fill="#B5391F" style="text-anchor:end">0</text><text x="395" y="300" class="w" font-size="80" fill="#141414" style="text-anchor:start">phòng giam</text></g>
<g id="so-do-1-a"><rect x="188" y="1010" width="250" height="130" rx="20" fill="#FFF6DF" class="o"/><text x="313" y="1094" class="n" font-size="51" fill="#141414">60</text></g>
<g id="so-do-1-b"><rect x="658" y="1010" width="250" height="130" rx="20" fill="#FFF6DF" class="o"/><text x="783" y="1094" class="n" font-size="51" fill="#141414">60</text></g>''','''
const so = document.querySelector(P + "so"), st = { v: 0 };
[0, 1].forEach((b) => tl.fromTo(".so-do-1-c" + b, { opacity: 0 }, { opacity: 1, duration: 0.06, stagger: 0.018, ease: "none" }, 0.15 + b * 1.15));
tl.fromTo(st, { v: 0 }, { v: 120, duration: 2.25, ease: "none", onUpdate: () => { so.textContent = Math.round(st.v); } }, 0.15);
pop("a", 1.2); pop("b", 2.35);
tl.fromTo(P + "dem", { scale: 1, svgOrigin: "540 275" }, { scale: 1.06, duration: 0.14, yoyo: true, repeat: 1 }, 2.42);''')

# ---------- 3. so-do-2 (s020): mặt cắt, trần nhấc đi, song sắt trượt vào
bars=''.join(f'<rect x="{190+i*70}" y="770" width="18" height="84" fill="#7A4A2E" stroke="#141414" stroke-width="5"/>' for i in range(11))
man='''<g transform="translate(540 1440)"><path d="M-120 100 Q-130 -40 -60 -80 H60 Q130 -40 120 100Z" fill="#8C8474" class="o"/><path d="M-110 100 Q-60 20 0 60 Q60 20 110 100Z" fill="#6E675A" class="o"/><g id="so-do-2-dau"><ellipse cx="0" cy="-160" rx="84" ry="92" fill="#E3AE7C" class="o"/><path d="M-84 -176 Q-80 -262 0 -262 Q80 -262 84 -176 Q40 -216 0 -212 Q-44 -216 -84 -176Z" fill="#1B1B1B" class="o"/><circle cx="-30" cy="-168" r="21" fill="#fff" class="o" style="stroke-width:5"/><circle cx="30" cy="-168" r="21" fill="#fff" class="o" style="stroke-width:5"/><circle cx="-30" cy="-178" r="9" fill="#141414"/><circle cx="30" cy="-178" r="9" fill="#141414"/><path d="M-20 -108H20" fill="none" class="o" style="stroke-width:6"/></g></g>'''
write('so-do-2',5,'#2F3B57',f'''<rect x="150" y="850" width="780" height="700" fill="#A7ADAB"/>
<path d="M150 1550H930" class="o"/>{man}
<rect x="90" y="770" width="70" height="820" fill="#C9A24A" class="o"/><rect x="920" y="770" width="70" height="820" fill="#C9A24A" class="o"/><rect x="60" y="1550" width="960" height="60" fill="#7C6A55" class="o"/>
<g id="so-do-2-bars"><rect x="160" y="752" width="760" height="26" fill="#7A4A2E" class="o"/>{bars}<rect x="160" y="840" width="760" height="26" fill="#7A4A2E" class="o"/></g>
<g id="so-do-2-tran"><rect x="80" y="730" width="920" height="80" fill="#D9D2BF" class="o"/><text x="250" y="789" class="w" font-size="56" fill="#141414">trần</text></g>
<g id="so-do-2-x"><path d="M440 470L640 650M640 470L440 650" fill="none" stroke="#141414" stroke-width="46" stroke-linecap="round"/><path d="M440 470L640 650M640 470L440 650" fill="none" stroke="#D3401F" stroke-width="28" stroke-linecap="round"/></g>
<g id="so-do-2-chu"><text x="540" y="300" class="w" font-size="80" fill="#FFF6DF" stroke="#141414" stroke-width="14" stroke-linejoin="round" paint-order="stroke">song sắt</text></g>''','''
tl.fromTo(P + "tran", { y: 0, rotation: 0, opacity: 1, svgOrigin: "540 770" }, { y: -190, rotation: -4, duration: 0.5, ease: "back.out(1.3)" }, 0.45);
pop("x", 0.85, 0.25);
tl.to([P + "tran", P + "x"], { opacity: 0, duration: 0.25 }, 1.65);
tl.fromTo(P + "bars", { x: -1000 }, { x: 0, duration: 0.55, ease: "power3.out" }, 2.0);
pop("chu", 2.6);
tl.fromTo(P + "dau", { y: 0 }, { y: -10, duration: 0.5, ease: "power2.out" }, 2.5);''')

# ---------- 4. phong-1 (s058): mặt bằng 1,5 x 2,7 m (350 px/m)
write('phong-1',4.2,'#F3E6C8','''<rect x="277" y="560" width="525" height="945" fill="#A7ADAB" class="o" style="stroke-width:20"/>
<g id="phong-1-ng" transform="translate(540 1070)"><path d="M-78 -150H78L64 60H-64Z" fill="#8C8474" class="o"/><path d="M-64 60H64L56 190H6L0 110L-6 190H-56Z" fill="#6E675A" class="o"/><path d="M-46 190V330M46 190V330" stroke="#141414" stroke-width="44" stroke-linecap="round"/><path d="M-46 190V330M46 190V330" stroke="#E3AE7C" stroke-width="28" stroke-linecap="round"/><path d="M-88 -130V40M88 -130V40" stroke="#141414" stroke-width="42" stroke-linecap="round"/><path d="M-88 -130V40M88 -130V40" stroke="#E3AE7C" stroke-width="26" stroke-linecap="round"/><ellipse cx="0" cy="-215" rx="58" ry="66" fill="#E3AE7C" class="o"/><path d="M-58 -226Q-54 -286 0 -286Q54 -286 58 -226Q0 -256 -58 -226Z" fill="#1B1B1B" class="o"/></g>
<path id="phong-1-h" d="M277 490H802" fill="none" stroke="#B5391F" stroke-width="14"/><g id="phong-1-hm"><path d="M277 458V522M802 458V522" stroke="#B5391F" stroke-width="14"/><text x="540" y="430" class="n" font-size="51" fill="#B5391F">1,5 m</text></g>
<path id="phong-1-v" d="M225 560V1505" fill="none" stroke="#B5391F" stroke-width="14"/><g id="phong-1-vm"><path d="M193 560H257M193 1505H257" stroke="#B5391F" stroke-width="14"/><text transform="translate(168 1032) rotate(-90)" class="n" font-size="51" fill="#B5391F">2,7 m</text></g>
<text x="540" y="300" class="w" font-size="80" fill="#141414">một phòng giam</text>''','''
draw("h", 0.7, 0.6); pop("hm", 1.2);
draw("v", 1.8, 0.7); pop("vm", 2.4);
''')

# ---------- 5. phong-2 (s059): cùng một phòng, hai thước (diện tích gấp 4 = mỗi cạnh gấp 2), 150 px/m
write('phong-2',6.6,'#F3E6C8','''<g id="phong-2-to"><rect x="520" y="700" width="450" height="810" fill="#E8B84F" class="o" style="stroke-width:14"/><path d="M745 700V1510M520 1105H970" fill="none" stroke="#141414" stroke-width="6" stroke-dasharray="18 16"/></g>
<g id="phong-2-nho"><rect x="150" y="1105" width="225" height="405" fill="#A7ADAB" class="o" style="stroke-width:14"/></g>
<g id="phong-2-l1"><text x="262" y="965" class="w" font-size="56" fill="#141414">Đoàn khách</text><text x="262" y="1040" class="w" font-size="56" fill="#B5391F">đo được</text></g>
<g id="phong-2-l2"><text x="745" y="560" class="w" font-size="56" fill="#141414">Quan chức Mỹ</text><text x="745" y="635" class="w" font-size="56" fill="#B5391F">nói</text></g>
<g id="phong-2-x4"><circle cx="745" cy="1105" r="90" fill="#B5391F" class="o"/><text x="745" y="1131" class="n" font-size="73" fill="#fff">×4</text></g>
<g id="phong-2-hoi"><text x="540" y="300" class="w" font-size="80" fill="#141414">Cùng một căn phòng,</text><text x="540" y="400" class="w" font-size="80" fill="#B5391F">hai con số</text></g>''','''
pop("nho", 0.1); fade("l1", 0.2);
fade("l2", 0.6);
tl.fromTo(P + "to", { scale: 0.5, opacity: 0, svgOrigin: "520 1510" }, { scale: 0.5, opacity: 1, duration: 0.2 }, 0.7);
tl.to(P + "to", { scale: 1, duration: 0.9, ease: "back.out(1.2)" }, 1.3);
pop("x4", 2.2);
tl.fromTo(P + "hoi", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, 3.3);
tl.fromTo(P + "nho", { x: 0 }, { x: 8, duration: 0.07, yoyo: true, repeat: 5 }, 4.7);''')

# ---------- 6. hop-dong (s080)
lines=''.join(f'<path d="M230 {y}H{x}" stroke="#B9AE93" stroke-width="12" stroke-linecap="round"/>' for y,x in[(720,850),(780,850),(840,700),(1180,850),(1240,850),(1300,620)])
write('hop-dong',5,'#7A4A2E',f'''<path d="M0 420H1080M0 900H1080M0 1400H1080" stroke="#5F3720" stroke-width="10"/>
<g id="hop-dong-giay"><rect x="150" y="440" width="780" height="1180" fill="#FFF6DF" class="o"/>
<text x="540" y="585" class="w" font-size="56" fill="#141414">Hợp đồng</text><path d="M330 630H750" stroke="#B5391F" stroke-width="8"/>{lines}
<text id="hop-dong-so" x="540" y="1000" class="n" font-size="73" fill="#B5391F">0</text><text x="540" y="1090" class="w" font-size="56" fill="#141414">đô la Mỹ</text>
<path d="M480 1500H850" stroke="#141414" stroke-width="6"/><path id="hop-dong-ky" d="M510 1480C540 1370 590 1380 570 1460C560 1510 610 1440 640 1430C670 1425 630 1490 670 1475C710 1455 700 1420 735 1425C760 1435 735 1480 830 1440" fill="none" stroke="#23408E" stroke-width="13" stroke-linecap="round"/></g>
<g id="hop-dong-nam"><text x="540" y="300" class="w" font-size="80" fill="#FFF6DF" stroke="#141414" stroke-width="14" stroke-linejoin="round" paint-order="stroke">Đầu năm <tspan font-family="NotoB" font-size="73">1971</tspan></text></g>''','''
tl.fromTo(P + "giay", { y: 1500, rotation: 5, svgOrigin: "540 1030" }, { y: 0, rotation: -1.5, duration: 0.5, ease: "power3.out" }, 0);
pop("nam", 0.15);
const so = document.querySelector(P + "so"), st = { v: 0 };
tl.fromTo(st, { v: 0 }, { v: 400, duration: 1.5, ease: "power2.out", onUpdate: () => { const v = Math.round(st.v); so.textContent = v ? v + ".000" : "0"; } }, 1.2);
draw("ky", 3.0, 0.9);''')
