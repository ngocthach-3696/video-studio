# python make-scenes.py -> compositions/*.html (4 cảnh đồ họa tập Đường Trường Sơn) + index.html. Đường bờ: assets/dat.json (Natural Earth 10m, lấy lại từ tập Mậu Thân)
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

D0=json.load(open(OUT.parent/'assets/dat.json'))
K=0.64;TX,TY=482,1107
F=lambda lo,la:((540+(lo-107.8)*145.8+TX)*K,(1745-(la-8.55)*150+TY)*K)
def smooth(pts):  # Catmull-Rom -> bezier
    d=f'M{pts[0][0]:.0f} {pts[0][1]:.0f}'
    for k in range(len(pts)-1):
        a,b,c,e=pts[max(0,k-1)],pts[k],pts[k+1],pts[min(len(pts)-1,k+2)]
        d+=f'C{b[0]+(c[0]-a[0])/6:.0f} {b[1]+(c[1]-a[1])/6:.0f} {c[0]-(e[0]-b[0])/6:.0f} {c[1]-(e[1]-b[1])/6:.0f} {c[0]:.0f} {c[1]:.0f}'
    return d
SEA='#5FB8DC'
def land(cam): # bản đồ chung, camera đặt trong nhóm cam
    return f'<path d="{D0["lang"]}" fill="#E9DDBD" stroke="#141414" stroke-width="4" stroke-linejoin="round"/><path d="{D0["vn"]}" fill="#E8B84F" stroke="#141414" stroke-width="6" stroke-linejoin="round"/>'
def dao(x,y): return ''.join(f'<circle cx="{x+a}" cy="{y+b}" r="{r}" fill="#E8B84F" stroke="#141414" stroke-width="3"/>' for a,b,r in((0,0,7),(22,-14,5),(-18,-18,5),(14,18,6),(-24,12,4)))
QD=dao(*F(111.0,16.4))+dao(*F(111.1,10.2))
def core(id,inner): return f'<g transform="scale({K}) translate({TX} {TY})">{inner}</g>'
# 1. vong-trai-dat (s023): quả địa cầu, đường đỏ quấn hơn một vòng
R=330;CX,CY=540,1010
RR=R+70
arc=f'M{CX} {CY-RR}A{RR} {RR} 0 1 1 {CX-0.1:.1f} {CY-RR}'
TRUCKLESS='<g class="o" stroke-width="6"><circle cy="-74" r="26" fill="#F0B98A"/><path d="M-26 -84C-24 -112 24 -112 26 -84Z" fill="#23201f"/><path d="M-20 -46H20L24 14H-24Z" fill="#7B4A2E"/><path d="M-10 14L-26 58M10 14L26 58" stroke="#23201f" stroke-width="16"/><rect x="-66" y="-92" width="42" height="96" rx="10" fill="#D9C08A"/></g>'
write('vong-trai-dat',2.9,'#1D2F57',f"""{''.join(f'<circle cx="{(k*397)%1080}" cy="{380+(k*283)%1500}" r="{3+k%3}" fill="#fff"/>' for k in range(46))}
<g id="vong-trai-dat-e"><circle cx="{CX}" cy="{CY}" r="{R}" fill="#4FA9D6" class="o"/><g clip-path="url(#vong-trai-dat-c)"><g id="vong-trai-dat-l" fill="#6DAF52" class="o"><path d="M300 760C380 700 520 690 640 740C740 720 820 780 860 860C800 900 780 960 720 960C700 1040 640 1080 600 1020C560 980 520 1000 470 960C400 960 320 880 300 760Z"/><path d="M620 1130C690 1100 790 1130 800 1200C770 1260 660 1260 620 1210Z"/><path d="M240 1040C320 1020 400 1080 390 1160C360 1260 310 1300 280 1240C250 1180 220 1110 240 1040Z"/></g></g></g>
<path id="vong-trai-dat-p" d="{arc}" fill="none" stroke="#D3401F" stroke-width="20" stroke-linecap="round"/>
<g id="vong-trai-dat-n">{TRUCKLESS}</g>
<g id="vong-trai-dat-k">{lab(540,1600,'Đường gùi hàng: '+num('41.025',51)+' km','#FF9A7A','middle')}</g><g id="vong-trai-dat-k2">{lab(540,1690,'Xích đạo: '+num('40.075',51)+' km','#9BD6F2','middle')}</g>
{title('vong-trai-dat-t','Hơn một vòng Trái Đất','#FFD34D')}""",f"""
fade("t",0.02,0.15); fade("k",0.15); fade("k2",0.5);
const p=document.querySelector(P+"p"),n=document.querySelector(P+"n"),L=p.getTotalLength(),st={{v:0}}; p.style.strokeDasharray=L;
const ve=()=>{{const a=st.v*2*Math.PI-Math.PI/2; p.style.strokeDashoffset=L*(1-Math.min(1,st.v)); n.setAttribute("transform",`translate(${{{CX}+{RR}*Math.cos(a)}} ${{{CY}+{RR}*Math.sin(a)}}) rotate(${{(a+Math.PI/2)*180/Math.PI}}) translate(0 -58)`);}};
ve(); tl.fromTo(st,{{v:0}},{{v:1.025,duration:2.0,ease:"power1.inOut",onUpdate:ve}},0.1);
tl.fromTo(P+"l",{{x:-40}},{{x:40,duration:2.8,ease:"none"}},0);""",f'<clipPath id="vong-trai-dat-c"><circle cx="{CX}" cy="{CY}" r="{R-4}"/></clipPath>')
# 2. duong-ong (s035): đường ống xăng từ Bắc vượt Trường Sơn tới miền Đông Nam Bộ
pp=[F(*q) for q in((106.5,20.95),(105.8,19.6),(105.6,18.5),(106.2,17.4),(106.55,16.6),(107.1,15.6),(107.35,14.6),(107.2,13.2),(106.9,12.0))]
RT=smooth(pp)
def ring(id,x,y,c='#D3401F'): return f'<g transform="translate({x:.0f} {y:.0f})"><circle id="{id}1" r="80" fill="none" stroke="{c}" stroke-width="12"/><circle id="{id}2" r="80" fill="none" stroke="{c}" stroke-width="12"/><circle r="20" fill="{c}" class="o"/></g>'
RING='["%s1","%s2"].forEach((q,i)=>tl.fromTo(P+q,{scale:0.2,opacity:0,transformOrigin:"50%% 50%%"},{keyframes:[{scale:0.4,opacity:1,duration:0.1},{scale:1.5,opacity:0,duration:0.7}],repeat:2},%s+i*0.4));'
bx,by=pp[-1]
write('duong-ong',6.4,SEA,core('m',land(0))+QD+f"""<path d="{RT}" fill="none" stroke="#141414" stroke-width="28" stroke-linecap="round" mask="url(#duong-ong-mask)"/><path d="{RT}" fill="none" stroke="#AEB9C4" stroke-width="20" stroke-linecap="round" mask="url(#duong-ong-mask)"/><path id="duong-ong-f" d="{RT}" fill="none" stroke="#D3401F" stroke-width="10" stroke-dasharray="26 30" stroke-linecap="round" mask="url(#duong-ong-mask)"/>
{ring('duong-ong-r',bx,by)}
<g id="duong-ong-a">{lab(F(106.9,20.2)[0]+60,F(106.9,20.2)[1],'Miền Bắc')}</g><g id="duong-ong-b">{lab(F(107.6,17.3)[0]+20,F(107.6,17.3)[1],'Trường Sơn')}</g><g id="duong-ong-c">{lab(by*0+bx+60,by+30,'Đông Nam Bộ')}</g>
{title('duong-ong-t','Đường ống xăng dầu')}""","""
fade("t",0.1); fade("a",0.4); fade("b",2.6); fade("c",4.6);
const d=document.querySelector(P+"d"),L=d.getTotalLength(); d.style.strokeDasharray=L; tl.fromTo(d,{strokeDashoffset:L},{strokeDashoffset:0,duration:4.3,ease:"power1.inOut"},0.4);
tl.fromTo(P+"f",{strokeDashoffset:0},{strokeDashoffset:-560,duration:6.3,ease:"none"},0);
"""+RING%('r','r',4.4),f'<mask id="duong-ong-mask" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1500" height="2400"><path id="duong-ong-d" d="{RT}" fill="none" stroke="#fff" stroke-width="60"/></mask>')
# 3. so-130-400 (s070): hai con đường ngang, xe đêm và xe ngày
def xe(id): # xe tải nhìn ngang, đầu bên phải
    return f'<g id="{id}"><g class="o" stroke-width="7"><path d="M-150 -96C-150 -120 30 -120 30 -96V0H-150Z" fill="#6E8F57"/><path d="M30 -84H84L112 -40H136V0H30Z" fill="#5C7B48"/><path d="M46 -70H78L96 -40H46Z" fill="#CFE6F2"/><path d="M-160 0H142V18H-160Z" fill="#3c4a33"/><circle cx="-104" cy="22" r="30" fill="#333"/><circle cx="-36" cy="22" r="30" fill="#333"/><circle cx="90" cy="22" r="30" fill="#333"/>'+''.join(f'<path d="M{x} -112q14 -34 30 0q-16 14 -30 0Z" fill="#4FA83D"/>' for x in(-142,-104,-66,-28))+'</g></g>'
X0,X1=190,950
write('so-130-400',7.8,'#1D2F57',f"""<rect id="so-130-400-day" x="0" y="1010" width="1080" height="910" fill="#7CCBEF"/><circle cx="880" cy="1160" r="62" fill="#FFD34D" class="o"/><circle cx="880" cy="500" r="50" fill="#F4F0DC" class="o"/>
<path d="M0 880H1080V1010H0Z" fill="#3B4F3A" class="o"/><path d="M0 1700H1080V1920H0Z" fill="#5FA14B" class="o"/>
<path d="M{X0} 880H{X1}" stroke="#fff" stroke-width="8" stroke-dasharray="6 34" stroke-linecap="round" opacity="0.5"/><path d="M{X0} 1700H{X1}" stroke="#fff" stroke-width="8" stroke-dasharray="6 34" stroke-linecap="round" opacity="0.8"/>
<path id="so-130-400-p1" d="M{X0} 880H{X0+(X1-X0)*130/400:.0f}" stroke="#D3401F" stroke-width="20" stroke-linecap="round"/><path id="so-130-400-p2" d="M{X0} 1700H{X1}" stroke="#D3401F" stroke-width="20" stroke-linecap="round"/>
<g transform="translate(0 830)">{xe('so-130-400-x1')}</g><g id="so-130-400-nua" ><g transform="translate(0 1650)">{xe('so-130-400-x2')}</g></g>
<g id="so-130-400-a">{lab(80,520,'Chạy đêm: '+num('130',51)+' km','#fff')}</g><g id="so-130-400-b">{lab(80,1180,'Chạy ngày: ','#fff')}{lab(80,1262,num('400',51)+' km','#FFD34D')}</g>
{title('so-130-400-t','Quãng đường mỗi ngày','#FFD34D')}""",f"""
fade("t",0.1); fade("a",0.5); draw("p1",0.7,2.2); tl.fromTo(P+"x1",{{x:{X0}}},{{x:{X0+(X1-X0)*130/400:.0f},duration:2.2,ease:"power1.inOut"}},0.7);
tl.fromTo(P+"x2",{{x:{X0}}},{{x:{X0},duration:0.1}},0); fade("b",4.1); draw("p2",4.3,2.6); tl.fromTo(P+"x2",{{x:{X0}}},{{x:{X1-60},duration:2.6,ease:"power1.inOut",immediateRender:false}},4.3);
tl.fromTo(P+"b",{{scale:1,svgOrigin:"80 1220"}},{{scale:1.08,duration:0.15,yoyo:true,repeat:1}},6.7);""")
K=1.0;TX,TY=140,290
QD=dao(*F(111.0,16.4))
# 4. mang-duong (s088): mạng đường lan ra khắp Trường Sơn
main=[(105.75,18.3),(106.1,17.6),(106.5,16.9),(106.9,16.1),(107.2,15.3),(107.4,14.5),(107.5,13.6),(107.2,12.7),(106.7,11.9)]
west=[(105.75,18.3),(105.5,17.4),(105.9,16.6),(106.2,15.8),(106.4,14.9),(106.5,14.0),(106.4,13.0),(106.3,12.2),(106.7,11.9)]
mid=[(105.9,17.4),(106.2,16.7),(106.5,15.9),(106.8,15.0),(106.95,14.1),(106.9,13.1),(106.7,11.9)]
br=[[main[0],mid[0]],[main[1],west[1]],[main[2],mid[1],west[2]],[main[2],(107.1,16.75)],[main[3],mid[2],west[3]],[main[3],(107.6,16.0),(107.9,15.8)],[main[4],mid[3],west[4]],[main[4],(107.9,15.2),(108.3,15.2)],[main[5],mid[4],west[5]],[main[5],(108.0,14.4),(108.5,14.3)],[main[6],mid[5],west[6]],[main[6],(108.0,13.2),(108.1,12.7)],[main[7],(107.7,12.3),(108.0,11.9)],[main[8],(106.4,11.6)],[main[8],(107.0,11.4)],[west[6],(105.9,12.6)],[west[4],(105.8,14.7)]]
sm=lambda q:smooth([F(*x) for x in q])
write('mang-duong',4.8,SEA,core('m',land(0))+QD+''.join(f'<path id="mang-duong-k{i}" d="{sm(q)}" fill="none" stroke="#141414" stroke-width="{24 if i==0 else 17}" stroke-linecap="round"/>' for i,q in enumerate([main,west,mid]+br))+''.join(f'<path id="mang-duong-p{i}" d="{sm(q)}" fill="none" stroke="#D3401F" stroke-width="{13 if i==0 else 8}" stroke-linecap="round"/>' for i,q in enumerate([main,west,mid]+br))+f"""
<g id="mang-duong-t"><text x="540" y="300" class="w" font-size="80" fill="#fff" {OUTL%16}>Gần <tspan id="mang-duong-so" font-family="NotoB" font-size="73">0</tspan> km đường</text></g>""",f"""
fade("t",0.05,0.2); const so=document.querySelector(P+"so"),st={{v:0}};
tl.fromTo(st,{{v:0}},{{v:20000,duration:3.0,ease:"power1.inOut",onUpdate:()=>{{const v=Math.round(st.v/100)*100; so.textContent=v>=1000?Math.floor(v/1000)+"."+String(v%1000).padStart(3,"0"):v;}}}},0.3);
["k0","p0"].forEach(q=>draw(q,0.2,1.2)); ["k1","p1"].forEach(q=>draw(q,0.9,1.0)); ["k2","p2"].forEach(q=>draw(q,1.3,0.9));
for(let i=0;i<{len(br)};i++) ["k","p"].forEach(q=>{{draw(q+(i+3),1.5+i*0.09,0.5); fade(q+(i+3),1.5+i*0.09,0.01);}});
tl.fromTo(P+"t",{{scale:1,svgOrigin:"540 275"}},{{scale:1.06,duration:0.14,yoyo:true,repeat:1}},3.35);""")
ids=['vong-trai-dat','duong-ong','so-130-400','mang-duong'];DS=[2.9,6.4,7.8,4.8];AT=[sum(DS[:k]) for k in range(4)]
(OUT.parent/'index.html').write_text('<!doctype html>\n<html lang="vi"><head><meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />\n<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>\n<style>*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;overflow:hidden;background:#f3e6c8}#root{position:relative;width:100%;height:100%}</style></head><body>\n'
 f'<div id="root" data-composition-id="main" data-start="0" data-duration="{sum(DS):.1f}" data-width="1080" data-height="1920">\n'
 +''.join(f'<div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{i}.html" data-start="{AT[k]:.1f}" data-duration="{DS[k]}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>\n' for k,i in enumerate(ids))
 +'</div>\n<script>window.__timelines["main"] = gsap.timeline({ paused: true });</script>\n</body></html>\n',encoding='utf-8')
