# python make-scenes.py <ne_10m_admin_0_countries.geojson>  -> compositions/*.html (3 cảnh đồ họa tập Tết Mậu Thân 1968) + index.html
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


import random
# CỠ CHỮ: chỉ 2 cỡ, IN HOA. Tiêu đề 80 (số Noto 73), nhãn 56 (số Noto 51).
K=150
X=lambda lo:540+(lo-107.8)*K*.972
Y=lambda la:1745-(la-8.55)*K
g=json.load(open(sys.argv[1],encoding='utf-8'))
land={};ring=[]
for f in g['features']:
    n=f['properties']['ADMIN']
    if n not in('Vietnam','Cambodia','Laos','Thailand','China'):continue
    geo=f['geometry'];polys=geo['coordinates'] if geo['type']=='MultiPolygon' else [geo['coordinates']]
    d=''
    for p in polys:
        r=[(X(a),Y(b)) for a,b in p[0]]
        if n=='China' and len(r)<2000:continue
        if n=='Vietnam' and len(r)>len(ring):ring=r
        q=[r[0]]
        for c in r[1:]:
            if math.dist(c,q[-1])>4:q.append(c)
        if len(q)>3:d+='M'+'L'.join(f'{x:.0f} {y:.0f}' for x,y in q)+'Z'
    land[n]=d
def inside(x,y):
    c=False
    for (a,b),(e,f) in zip(ring,ring[1:]+ring[:1]):
        if (b>y)!=(f>y) and x<(e-a)*(y-b)/(f-b)+a:c=not c
    return c
OUTL='stroke="#141414" stroke-width="%d" stroke-linejoin="round" paint-order="stroke"'
isl=lambda x,y,pts:''.join(f'<ellipse cx="{x+a}" cy="{y+b}" rx="{r}" ry="{r*.7:.0f}" fill="#E8B84F" stroke="#141414" stroke-width="4"/>' for a,b,r in pts)
def base(show=True):
    t=f'<path d="{"".join(v for k,v in land.items() if k!="Vietnam")}" fill="#E9DDBD" class="o" style="stroke-width:5"/><path d="{land["Vietnam"]}" fill="#E8B84F" class="o"/>'
    t+=isl(890,640,[(-60,0,12),(-25,-18,9),(10,6,14),(45,-14,10),(70,14,8)])+isl(890,1420,[(-70,10,9),(-35,-16,12),(0,14,9),(35,-6,13),(68,20,9),(20,40,8)])
    if show:
        for y,s in((735,'Hoàng Sa'),(1530,'Trường Sa')):t+=f'<text x="890" y="{y}" class="w" font-size="56" fill="#fff" {OUTL%11}>{s}</text>'
    return t
kx,ky=X(106.73),Y(16.62);sx,sy=X(106.68),Y(10.78)
title=lambda i,s,c='#fff':f'<g id="{i}"><text x="540" y="300" class="w" font-size="80" fill="{c}" {OUTL%16}>{s}</text></g>'
lab=lambda x,y,s,c='#fff',a='start':f'<text x="{x:.0f}" y="{y:.0f}" class="w" font-size="56" fill="{c}" {OUTL%12} style="text-anchor:{a}">{s}</text>'
SEA='#5FB8DC'
# 1. khe-sanh (s030): vùng sáng thu về Khe Sanh, Sài Gòn chìm trong bóng tối
write('khe-sanh',4.6,SEA,base(False)+f"""
<path fill-rule="evenodd" id="khe-sanh-toi" d="" fill="#0E1730" fill-opacity=".82"/>
<g transform="translate({kx:.0f} {ky:.0f})"><circle id="khe-sanh-r1" r="90" fill="none" stroke="#D3401F" stroke-width="10"/><circle id="khe-sanh-r2" r="90" fill="none" stroke="#D3401F" stroke-width="10"/><circle r="20" fill="#D3401F" class="o"/></g>
<g id="khe-sanh-l">{lab(kx+50,ky+20,'Khe Sanh')}</g>
<g id="khe-sanh-sg"><circle cx="{sx:.0f}" cy="{sy:.0f}" r="20" fill="#FFD34D" class="o"/>{lab(sx+45,sy+20,'Sài Gòn','#FFD34D')}</g>
{title('khe-sanh-t','Mắt dồn cả về đây')}""",f"""
const toi=document.querySelector(P+"toi"),st={{r:1900}};
const ve=()=>toi.setAttribute("d",`M-200 -200H1280V2120H-200ZM${{{kx:.0f}-st.r}} {ky:.0f}a${{st.r}} ${{st.r}} 0 1 0 ${{2*st.r}} 0a${{st.r}} ${{st.r}} 0 1 0 ${{-2*st.r}} 0Z`);
ve(); tl.fromTo(st,{{r:1900}},{{r:250,duration:1.5,ease:"power2.inOut",onUpdate:ve}},0.4);
pop("l",0.15); pop("t",1.3);
["r1","r2"].forEach((r,i)=>tl.fromTo(P+r,{{scale:0.3,opacity:0,transformOrigin:"50% 50%"}},{{keyframes:[{{scale:0.5,opacity:1,duration:0.1}},{{scale:1.7,opacity:0,duration:0.9}}],repeat:3}},0.2+i*0.5));
pop("sg",2.7);
tl.to(P+"sg",{{opacity:0.35,duration:0.3,yoyo:true,repeat:3}},3.2);""")
# 2. hai-tet (s039): hai tờ lịch
def lich(i,x,c,mien,so):
    return f"""<g id="hai-tet-{i}"><rect x="{x}" y="620" width="410" height="620" rx="18" fill="#FFFDF4" class="o"/><path d="M{x} 780V638Q{x} 620 {x+18} 620H{x+392}Q{x+410} 620 {x+410} 638V780Z" fill="{c}" class="o"/>
<circle cx="{x+110}" cy="622" r="20" fill="#141414"/><circle cx="{x+300}" cy="622" r="20" fill="#141414"/>
<text x="{x+205}" y="722" class="w" font-size="56" fill="#fff">{mien}</text>
<text x="{x+205}" y="940" class="n" font-size="73" fill="{c}">{so}</text><text x="{x+205}" y="1030" class="w" font-size="56" fill="#141414">tháng <tspan font-family="NotoB" font-size="51">1</tspan></text>
<path d="M{x+50} 1080H{x+360}" stroke="#141414" stroke-width="5" stroke-dasharray="14 12"/><text x="{x+205}" y="1170" class="w" font-size="56" fill="{c}">mùng <tspan font-family="NotoB" font-size="51">1</tspan> Tết</text></g>"""
write('hai-tet',4.6,'#F3E6C8',lich('a',90,'#B5391F','Miền Bắc','29')+lich('b',580,'#2F5D8C','Miền Nam','30')+f"""
<path id="hai-tet-m" d="M295 1330C360 1450 700 1450 765 1345" fill="none" stroke="#141414" stroke-width="14" stroke-linecap="round"/>
<g id="hai-tet-k"><rect x="300" y="1470" width="480" height="130" rx="20" fill="#FFD34D" class="o"/><text x="540" y="1554" class="w" font-size="56" fill="#141414">lệch <tspan font-family="NotoB" font-size="51">1</tspan> ngày</text></g>
<g id="hai-tet-t"><text x="540" y="300" class="w" font-size="80" fill="#141414">Một nước,</text><text x="540" y="400" class="w" font-size="80" fill="#B5391F">hai cái Tết</text></g>""","""
fade("t",0.05,0.2);
tl.fromTo(P+"a",{y:-1300,rotation:-8,svgOrigin:"295 620"},{y:0,rotation:-2,duration:0.55,ease:"back.out(1.1)"},0.25);
tl.fromTo(P+"b",{y:-1300,rotation:8,svgOrigin:"785 620"},{y:0,rotation:2,duration:0.55,ease:"back.out(1.1)"},1.5);
fade("m",2.38,0.02); draw("m",2.4,0.5); pop("k",2.8);
tl.to(P+"k",{scale:1.06,transformOrigin:"50% 50%",duration:0.3,yoyo:true,repeat:3},3.3);""")
# 3. do-thi (s046): hơn 100 đô thị, thị trấn; điểm đầu là đô thị thật, phần còn lại rải minh họa
C=[(16.46,107.59),(16.75,107.19),(16.07,108.21),(15.88,108.33),(15.57,108.48),(15.12,108.8),(13.78,109.22),(13.98,108.0),(14.35,108.0),(12.67,108.04),(13.09,109.3),(12.24,109.19),(11.94,108.44),(11.57,108.99),(10.93,108.1),(10.95,106.82),(10.97,106.65),(11.31,106.1),(10.54,106.41),(10.36,106.36),(10.24,106.38),(10.25,105.97),(10.03,105.78),(10.38,105.44),(10.7,105.12),(10.01,105.08),(9.6,105.97),(9.29,105.72),(9.18,105.15),(9.93,106.34),(10.46,105.63),(10.35,107.08),(11.54,106.9),(11.65,106.6),(9.78,105.47),(10.29,105.76),(11.55,107.81),(12.0,107.69)]
random.seed(68);P=[(X(b),Y(a)) for a,b in C]
while len(P)<104:
    x,y=random.uniform(60,800),random.uniform(Y(16.9),Y(8.7))
    if inside(x,y) and min(math.dist((x,y),p) for p in P)>30:P.append((x,y))
P=[P[0]]+sorted(P[1:],key=lambda p:p[1]+random.uniform(-260,260))
dots=''.join(f'<path class="do-thi-d" transform="translate({x:.0f} {y:.0f})" d="M0 -20L6 -7L20 -6L9 4L13 18L0 10L-13 18L-9 4L-20 -6L-6 -7Z" fill="#E2401C" stroke="#141414" stroke-width="4" stroke-linejoin="round"/>' for x,y in P)
write('do-thi',4.6,'#24406B',base()+dots+f"""
<g id="do-thi-sg"><circle cx="{sx:.0f}" cy="{sy:.0f}" r="30" fill="#FFD34D" class="o"/>{lab(sx-45,sy-45,'Sài Gòn','#FFD34D','end')}</g>
<g id="do-thi-dem"><text x="540" y="300" class="w" font-size="80" fill="#FFD34D" {OUTL%16}><tspan id="do-thi-h"></tspan><tspan id="do-thi-so" font-family="NotoB" font-size="73">0</tspan> đô thị</text></g>""","""
const so=document.querySelector(P+"so"),h=document.querySelector(P+"h"),st={v:0};
tl.fromTo(".do-thi-d",{opacity:0},{opacity:1,duration:0.08,stagger:0.021,ease:"none"},0.5);
tl.fromTo(st,{v:0},{v:100,duration:2.2,ease:"none",onUpdate:()=>{so.textContent=Math.round(st.v);h.textContent=st.v>=99.9?"hơn ":"";}},0.5);
pop("sg",0.1); fade("dem",0.3);
tl.fromTo(P+"dem",{scale:1,svgOrigin:"540 275"},{scale:1.06,duration:0.14,yoyo:true,repeat:1},2.75);""")
ids=['khe-sanh','hai-tet','do-thi'];D=4.6
(OUT.parent/'index.html').write_text('<!doctype html>\n<html lang="vi"><head><meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />\n<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>\n<style>*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;overflow:hidden;background:#f3e6c8}#root{position:relative;width:100%;height:100%}</style></head><body>\n'
 f'<div id="root" data-composition-id="main" data-start="0" data-duration="{D*3:.1f}" data-width="1080" data-height="1920">\n'
 +''.join(f'<div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{i}.html" data-start="{k*D:.1f}" data-duration="{D}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>\n' for k,i in enumerate(ids))
 +'</div>\n<script>window.__timelines["main"] = gsap.timeline({ paused: true });</script>\n</body></html>\n',encoding='utf-8')
