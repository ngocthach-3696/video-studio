# python make-scenes.py -> compositions/*.html (3 cảnh đồ họa tập Điện Biên Phủ trên không) + index.html. Đường bờ: assets/dat.json (Natural Earth 10m, lấy lại từ tập Mậu Thân)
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


# CỠ CHỮ: chỉ 2 cỡ, IN HOA. Tiêu đề 80 (số Noto 73), nhãn 56 (số Noto 51).
OUTL='stroke="#141414" stroke-width="%d" stroke-linejoin="round" paint-order="stroke"'
num=lambda s,z=73:f'<tspan font-family="NotoB" font-size="{z}">{s}</tspan>'
title=lambda i,s,c='#fff':f'<g id="{i}"><text x="540" y="300" class="w" font-size="80" fill="{c}" {OUTL%16}>{s}</text></g>'
lab=lambda x,y,s,c='#fff',a='start':f'<text x="{x:.0f}" y="{y:.0f}" class="w" font-size="56" fill="{c}" {OUTL%12} style="text-anchor:{a}">{s}</text>'
# B-52 nhìn từ trên, mũi hướng lên, rộng ~80
PL='M0 -40C5 -36 6 -28 6 -14L40 14V21L6 6L5 28L17 36V41L0 38L-17 41V36L-5 28L-6 6L-40 21V14L-6 -14C-6 -28 -5 -36 0 -40Z'
ENG=''.join(f'<rect x="{x-2.5}" y="{y}" width="5" height="9" rx="2"/>' for x,y in((14,-10),(26,0),(-14,-10),(-26,0)))
def plane(x,y,s,c,cls='',id='',rot=0):
    return f'<g transform="translate({x:.0f} {y:.0f}) rotate({rot}) scale({s})"><g {f'class="{cls}"' if cls else ''} {f'id="{id}"' if id else ''} fill="{c}" stroke="#141414" stroke-width="3" stroke-linejoin="round">{ENG}<path d="{PL}"/></g></g>'
# 1. b52-129 (s028)
pts=[(112+c*95,470+r*100) for r in range(13) for c in range(10)][:129]
write('b52-129',4.6,'#1D2F57',''.join(plane(x,y,1,'#AEB9C4','b52-129-p') for x,y in pts)+f"""
<g id="b52-129-t"><text x="540" y="300" class="w" font-size="80" fill="#FFD34D" {OUTL%16}><tspan id="b52-129-so" font-family="NotoB" font-size="73">0</tspan> chiếc B-{num(52)}</text></g>""","""
const so=document.querySelector(P+"so"),st={v:0};
tl.fromTo(".b52-129-p",{opacity:0,y:60},{opacity:1,y:0,duration:0.2,stagger:0.019,ease:"power1.out"},0.3);
tl.fromTo(st,{v:0},{v:129,duration:2.55,ease:"none",onUpdate:()=>{so.textContent=Math.round(st.v);}},0.3);
fade("t",0.1);
tl.fromTo(P+"t",{scale:1,svgOrigin:"540 275"},{scale:1.07,duration:0.14,yoyo:true,repeat:1},2.9);
tl.to(".b52-129-p",{y:-14,duration:0.8,ease:"sine.inOut"},3.2);""")
# 2. duong-bay (s030): từ Thái Lan qua Lào, vòng xuống Hà Nội từ hướng tây bắc
D0=json.load(open(OUT.parent/'assets/dat.json'))
K=1.32;TX,TY=276,740
F=lambda lo,la:((540+(lo-107.8)*145.8+TX)*K,(1745-(la-8.55)*150+TY)*K)
hx,hy=F(105.85,21.03);nx,ny=F(105.25,18.95);p=[F(*q) for q in((102.6,16.6),(102.7,19.2),(103.0,21.6),(104.9,21.95),(105.75,21.2))]
R=f'M{p[0][0]:.0f} {p[0][1]:.0f}C{p[1][0]:.0f} {p[1][1]:.0f} {p[2][0]:.0f} {p[2][1]:.0f} {p[3][0]:.0f} {p[3][1]:.0f}Q{F(105.6,21.8)[0]:.0f} {F(105.6,21.8)[1]:.0f} {p[4][0]:.0f} {p[4][1]:.0f}'
write('duong-bay',4.6,'#5FB8DC',f"""<g transform="scale({K}) translate({TX} {TY})"><path d="{D0['lang']}" fill="#E9DDBD" stroke="#141414" stroke-width="4" stroke-linejoin="round"/><path d="{D0['vn']}" fill="#E8B84F" stroke="#141414" stroke-width="6" stroke-linejoin="round"/></g>
<path d="{R}" fill="none" stroke="#D3401F" stroke-width="16" stroke-dasharray="34 24" stroke-linecap="round" mask="url(#duong-bay-mask)"/>
<g transform="translate({hx:.0f} {hy:.0f})"><circle id="duong-bay-h1" r="90" fill="none" stroke="#D3401F" stroke-width="12"/><circle id="duong-bay-h2" r="90" fill="none" stroke="#D3401F" stroke-width="12"/><circle r="24" fill="#D3401F" class="o"/></g>
<g transform="translate({nx:.0f} {ny:.0f})"><circle id="duong-bay-r1" r="150" fill="none" stroke="#2E8B57" stroke-width="10"/><circle id="duong-bay-r2" r="150" fill="none" stroke="#2E8B57" stroke-width="10"/><path d="M-26 -26A34 34 0 0 0 26 26Z M0 0L20 -20 M0 26L-16 56H22Z" fill="#fff" stroke="#141414" stroke-width="7" stroke-linejoin="round"/></g>
{lab(hx+50,hy+20,'Hà Nội')}{lab(nx+70,ny+60,'Nghệ An')}
<g id="duong-bay-m0">{plane(0,0,1.25,'#56616B')}</g><g id="duong-bay-m1">{plane(0,0,1.25,'#56616B')}</g><g id="duong-bay-m2">{plane(0,0,1.25,'#56616B')}</g>
{title('duong-bay-t','Hướng về Hà Nội')}""",f"""
const r=document.querySelector(P+"d"),L=r.getTotalLength(),st={{v:0}};
r.style.strokeDasharray=L; const m=[0,1,2].map(i=>document.querySelector(P+"m"+i));
const ve=()=>{{const s=st.v*L; r.style.strokeDashoffset=L-s; m.forEach((g,i)=>{{const a=Math.max(0,s-i*105),b=r.getPointAtLength(a),c=r.getPointAtLength(Math.min(L,a+4)),d=r.getPointAtLength(Math.max(0,a-4)); g.setAttribute("transform",`translate(${{b.x}} ${{b.y}}) rotate(${{Math.atan2(c.y-d.y,c.x-d.x)*180/Math.PI+90}})`); g.style.opacity=(i==0||s>i*105)?1:0;}});}};
ve(); tl.fromTo(st,{{v:0}},{{v:0.97,duration:2.5,ease:"power1.inOut",onUpdate:ve}},0.15);
["r1","r2"].forEach((q,i)=>tl.fromTo(P+q,{{scale:0.2,opacity:0,transformOrigin:"50% 50%"}},{{keyframes:[{{scale:0.4,opacity:1,duration:0.1}},{{scale:1.5,opacity:0,duration:1}}],repeat:3}},0.1+i*0.55));
["h1","h2"].forEach((q,i)=>tl.fromTo(P+q,{{scale:0.2,opacity:0,transformOrigin:"50% 50%"}},{{keyframes:[{{scale:0.4,opacity:1,duration:0.1}},{{scale:1.6,opacity:0,duration:0.7}}],repeat:3}},1.6+i*0.4));
fade("t",0.1);""",f'<mask id="duong-bay-mask" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1500" height="2400"><path id="duong-bay-d" d="{R}" fill="none" stroke="#fff" stroke-width="40"/></mask>')
# 3. so-34-15 (s080)
A=[(120+(i%4)*110,760+(i//4)*105) for i in range(34)];B=[(630+(i%4)*110,760+(i//4)*105) for i in range(15)]
write('so-34-15',4.6,'#F3E6C8',f"""<path d="M540 420V1760" stroke="#141414" stroke-width="8" stroke-dasharray="26 20" stroke-linecap="round"/>
<g id="so-34-15-t"><text x="540" y="300" class="w" font-size="80" fill="#141414">B-{num(52)} rơi: hai con số</text></g>
<g id="so-34-15-a"><text x="285" y="500" class="w" font-size="56" fill="#B5391F">Việt Nam ghi</text><text x="285" y="620" class="n" font-size="73" fill="#B5391F">34</text></g>
<g id="so-34-15-b"><text x="795" y="500" class="w" font-size="56" fill="#2F5D8C">Mỹ nhận</text><text x="795" y="620" class="n" font-size="73" fill="#2F5D8C">15</text></g>"""
+''.join(plane(x,y,1.1,'#D3401F','so-34-15-pa',rot=145) for x,y in A)+''.join(plane(x,y,1.1,'#5B8FC2','so-34-15-pb',rot=145) for x,y in B),"""
fade("t",0.05,0.2); pop("a",0.25); pop("b",2.1);
tl.fromTo(".so-34-15-pa",{opacity:0,y:120},{opacity:1,y:0,duration:0.2,stagger:0.04},0.45);
tl.fromTo(".so-34-15-pb",{opacity:0,y:120},{opacity:1,y:0,duration:0.2,stagger:0.045},2.25);""")
# ── 3 cảnh giải thích cách đánh (bản 2). SAM(x,y,s): tên lửa mũi hướng lên, dài ~150
SAMP='M0 -78C7 -66 9 -54 9 -42V30L26 52V62L9 56V70H-9V56L-26 62V52L-9 30V-42C-9 -54 -7 -66 0 -78Z'
def sam(id,s=1): return f'<g id="{id}"><g transform="scale({s})"><path d="M-7 72C-16 98 0 100 0 128C0 100 16 98 7 72Z" fill="#FF9A2E" stroke="#141414" stroke-width="4" stroke-linejoin="round"/><path d="{SAMP}" fill="#8FB573" stroke="#141414" stroke-width="5" stroke-linejoin="round"/></g></g>'
def side(x,y,s=1,id=''):  # B-52 nhìn ngang, mũi sang trái
    return f'<g transform="translate({x} {y}) scale({s})"><g {f'id="{id}"' if id else ''} fill="#56616B" stroke="#141414" stroke-width="5" stroke-linejoin="round"><path d="M-150 6C-146 -12 -120 -18 -95 -18H95L128 -70H150L140 -14C142 -4 130 6 110 8L-120 18C-140 18 -152 14 -150 6Z"/><path d="M-30 0L60 34H90L30 -4Z"/><rect x="-22" y="20" width="34" height="14" rx="6"/><rect x="26" y="34" width="34" height="14" rx="6"/><path d="M-138 -4L-118 -12H-106L-112 -2Z" fill="#CFE6F2"/></g></g>'
def dai(x,y,id=''): return f'<g transform="translate({x} {y})"><g {f'id="{id}"' if id else ''} class="o" fill="#6E8F57"><path d="M-70 60H70L56 10H-56Z"/><circle cx="-44" cy="66" r="16" fill="#333"/><circle cx="44" cy="66" r="16" fill="#333"/><path d="M-8 10V-20H8V10Z"/><path d="M-54 -66C-50 -14 50 -14 54 -66Z" fill="#E9DDBD"/><path d="M0 -40V-78" fill="none"/><circle cy="-82" r="8" fill="#D3401F"/></g></g>'
NEN='<path d="M0 1660Q270 1610 540 1650T1080 1640V1920H0Z" fill="#4F7A45" class="o"/>'
# 4. tam-cao: trục độ cao, tên lửa vượt xa trên B-52
D4=5.2
H=lambda km:1650-km*46
write('tam-cao',D4,'#1D2F57',f"""{NEN}
<path d="M150 1650V{H(26)-30:.0f}" stroke="#fff" stroke-width="8" stroke-linecap="round"/>{''.join(f'<path d="M150 {H(k):.0f}h34" stroke="#fff" stroke-width="8" stroke-linecap="round"/>' for k in(5,10,15,20,25))}
<g id="tam-cao-l"><path d="M190 {H(10):.0f}H1040" stroke="#FF8A5B" stroke-width="8" stroke-dasharray="26 20" stroke-linecap="round"/></g>
<g id="tam-cao-b">{side(800,H(10)-10,1.25)}</g><g id="tam-cao-bl">{lab(800,H(10)+120,'B-'+num(52,51)+' bay: '+num(10,51)+' km','#FFB08F','middle')}</g>
<path id="tam-cao-d" d="M430 1600V{H(25)+90:.0f}" fill="none" stroke="#E8EEF2" stroke-width="22" stroke-linecap="round" opacity="0.85"/>
{sam('tam-cao-s',1.5)}
<g id="tam-cao-sl">{lab(740,H(25)+20,'SAM-'+num(2,51)+' với tới','#BFE39B','middle')}{lab(740,H(25)+90,'trên '+num(20,51)+' km','#BFE39B','middle')}</g>
{title('tam-cao-t','Tầm cao: đã đủ')}""",f"""
fade("t",0.1); fade("l",0.2); tl.fromTo(P+"b",{{x:420}},{{x:0,duration:1.1,ease:"power2.out"}},0.2); pop("bl",1.0);
const d=document.querySelector(P+"d"),L=d.getTotalLength(); d.style.strokeDasharray=L;
tl.fromTo(d,{{strokeDashoffset:L}},{{strokeDashoffset:0,duration:1.6,ease:"power1.in"}},1.4);
tl.fromTo(P+"s",{{x:430,y:1560}},{{x:430,y:{H(25):.0f},duration:1.6,ease:"power1.in"}},1.4); pop("sl",2.9);
tl.fromTo(P+"b",{{y:0}},{{y:-10,duration:0.9,yoyo:true,repeat:3,ease:"sine.inOut"}},1.3);""")
# 5. ba-diem: đài – tên lửa – B-52 luôn thẳng hàng khi máy bay di chuyển
D5=7.2
write('ba-diem',D5,'#1D2F57',f"""{NEN}
<path id="ba-diem-n" d="" fill="#fff" opacity="0.28"/>
<path id="ba-diem-g" d="" fill="none" stroke="#FFD34D" stroke-width="10" stroke-dasharray="30 22" stroke-linecap="round"/>
<g id="ba-diem-b">{side(0,0,1.15)}<circle id="ba-diem-c3" r="26" cy="0" fill="#FFD34D" class="o"/></g>
<g id="ba-diem-s"><g id="ba-diem-sr">{sam('ba-diem-sq',1.2)}</g><circle id="ba-diem-c2" r="26" fill="#FFD34D" class="o"/></g>
{dai(220,1590)}<circle id="ba-diem-c1" cx="220" cy="1510" r="26" fill="#FFD34D" class="o"/>
<g id="ba-diem-l1">{lab(220,1750,'Đài ra-đa','#fff','middle')}</g>
<g id="ba-diem-l2">{lab(0,0,'Tên lửa')}</g><g id="ba-diem-l3">{lab(0,0,'B-'+num(52,51),'#fff','middle')}</g>
{title('ba-diem-t','Cách '+num(1)+': ba điểm','#FFD34D')}""","""
fade("t",0.1); pop("c1",1.5); pop("c2",2.1); pop("c3",2.8); fade("l1",1.5); fade("l2",2.1); fade("l3",2.8);
const q=s=>document.querySelector(P+s),st={v:0,k:0.22,g:0},X0=220,Y0=1510;
const ve=()=>{const bx=930-st.v*300,by=640+st.v*20,sx=X0+(bx-X0)*st.k,sy=Y0+(by-Y0)*st.k,a=Math.atan2(by-Y0,bx-X0),dx=Math.sin(a),dy=-Math.cos(a);
q("b").setAttribute("transform",`translate(${bx} ${by})`); q("s").setAttribute("transform",`translate(${sx} ${sy})`); q("sr").setAttribute("transform",`rotate(${a*180/Math.PI+90})`);
q("l2").setAttribute("transform",`translate(${sx+70} ${sy+50})`); q("l3").setAttribute("transform",`translate(${bx} ${by-110})`);
q("g").setAttribute("d",`M${X0} ${Y0}L${X0+(bx-X0)*st.g} ${Y0+(by-Y0)*st.g}`);
q("n").setAttribute("d",`M${X0} ${Y0}L${bx+dx*110} ${by+dy*110}L${bx-dx*110} ${by-dy*110}Z`);};
ve(); tl.fromTo(st,{v:0},{v:1,duration:6.9,ease:"none",onUpdate:ve},0.1); tl.fromTo(st,{k:0.22},{k:0.72,duration:6.2,ease:"power1.in",onUpdate:ve},0.8); tl.fromTo(st,{g:0},{g:1,duration:1,onUpdate:ve},3.0);""")
# 6. don-dau: tên lửa bay tới điểm hẹn phía trước máy bay
D6=5.2
write('don-dau',D6,'#1D2F57',f"""{NEN}
<path d="M940 640H330" stroke="#FF8A5B" stroke-width="8" stroke-dasharray="22 20" stroke-linecap="round"/>
<path id="don-dau-r" d="M220 1510C420 1330 560 1080 400 700" fill="none" stroke="#FFD34D" stroke-width="12" stroke-dasharray="30 22" stroke-linecap="round" mask="url(#don-dau-mask)"/>
<g transform="translate(400 640)"><circle id="don-dau-h1" r="90" fill="none" stroke="#FFD34D" stroke-width="12"/><circle id="don-dau-h2" r="90" fill="none" stroke="#FFD34D" stroke-width="12"/><circle r="20" fill="#FFD34D" class="o"/></g>
<g id="don-dau-hl">{lab(400,500,'Điểm hẹn','#FFD34D','middle')}</g>
<g id="don-dau-b">{side(0,0,1.15)}</g><g id="don-dau-s">{sam('don-dau-sq',1.2)}</g>{dai(220,1590)}
<g id="don-dau-x" transform="translate(400 640)"><path id="don-dau-xp" d="M0 -170L45 -70L140 -120L95 -20L190 30L80 55L95 160L0 90L-95 160L-80 55L-190 30L-95 -20L-140 -120L-45 -70Z" fill="#FF7A2E" class="o"/></g>
{title('don-dau-t','Cách '+num(2)+': đón đầu','#FFD34D')}""","""
fade("t",0.1); pop("hl",0.5);
const q=s=>document.querySelector(P+s),r=q("d"),L=r.getTotalLength(),st={v:0}; r.style.strokeDasharray=L;
["h1","h2"].forEach((k,i)=>tl.fromTo(P+k,{scale:0.2,opacity:0,transformOrigin:"50% 50%"},{keyframes:[{scale:0.4,opacity:1,duration:0.1},{scale:1.5,opacity:0,duration:0.8}],repeat:3},0.4+i*0.45));
const ve=()=>{const s=st.v*L,b=r.getPointAtLength(s),c=r.getPointAtLength(Math.min(L,s+4)),d=r.getPointAtLength(Math.max(0,s-4)); r.style.strokeDashoffset=L-s;
q("s").setAttribute("transform",`translate(${b.x} ${b.y}) rotate(${Math.atan2(c.y-d.y,c.x-d.x)*180/Math.PI+90})`); q("b").setAttribute("transform",`translate(${940-st.v*540} 640)`);};
ve(); tl.fromTo(st,{v:0},{v:1,duration:3.1,ease:"none",onUpdate:ve},0.7); tl.set(P+"s",{opacity:0},3.8); tl.fromTo(P+"xp",{scale:0,opacity:0,transformOrigin:"50% 50%"},{scale:1.25,opacity:1,duration:0.35,ease:"back.out(2)"},3.75);""",
'<mask id="don-dau-mask" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1500" height="2400"><path id="don-dau-d" d="M220 1510C420 1330 560 1080 400 700" fill="none" stroke="#fff" stroke-width="40"/></mask>')
ids=['tam-cao','ba-diem','don-dau'];DS=[D4,D5,D6];AT=[sum(DS[:k]) for k in range(3)]  # b52-129, duong-bay, so-34-15 đã render xong
(OUT.parent/'index.html').write_text('<!doctype html>\n<html lang="vi"><head><meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />\n<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>\n<style>*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;overflow:hidden;background:#f3e6c8}#root{position:relative;width:100%;height:100%}</style></head><body>\n'
 f'<div id="root" data-composition-id="main" data-start="0" data-duration="{sum(DS):.1f}" data-width="1080" data-height="1920">\n'
 +''.join(f'<div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{i}.html" data-start="{AT[k]:.1f}" data-duration="{DS[k]}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>\n' for k,i in enumerate(ids))
 +'</div>\n<script>window.__timelines["main"] = gsap.timeline({ paused: true });</script>\n</body></html>\n',encoding='utf-8')
