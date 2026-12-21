import json,html
from pathlib import Path
from shapely.geometry import Polygon
from site10 import active_buildings
d=json.load(open('gis/campus.json'))
d['buildings']=active_buildings(d['buildings'])
s=['''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3000 2220" width="3000" height="2220"><rect width="100%" height="100%" fill="#faf8f1"/>
<g font-family="Noto Sans CJK SC, sans-serif" fill="#183d41"><text x="118" y="112" font-size="52" font-weight="bold">上海交通大学　闵行校区</text><text x="120" y="162" font-size="24" letter-spacing="5">SJTU   /   MINHANG     +     31.025° N   121.430° E</text><text x="2820" y="132" font-size="32">↑ N</text>
<g transform="translate(1200 1430) scale(1 -1)" stroke-linejoin="round" stroke-linecap="round">''']
def path(p,c,stroke='none',w=1,end='Z',holes=[]):
 def pts(q):return 'M'+' '.join('%g,%g'%tuple(x[:2]) for x in q)+end
 s.append(f'<path fill-rule="evenodd" fill="{c}" stroke="{stroke}" stroke-width="{w}" d="{pts(p)}{"".join(pts(h) for h in holes)}"/>')
path(d['boundary'],'#e2ebda','#668677',3)
for a in d['areas']:path(a['points'],dict(water='#8cc6da',grass='#b4d8a3',wood='#91be90',parking='#d5d3c6',pitch='#79b995',track='#cb9174').get(a['kind'],'#dedbcc'),holes=a.get('holes',[]))
for j in [1,0]:
 for a in d['roads']:path(a['points'],'none','#bac2b4' if j else '#fffef9',a['width']+j*1.6,'')
for b in d['buildings']:path(b['points'],'#b57452' if '院' in b['name'] or '图书' in b['name'] else '#667e82','#364d54',.8,holes=b.get('holes',[]))
s.append('</g>')
labels=[]
for a in d['buildings']+d['areas']:
 t=a['name']
 if not t or not any(k in t for k in '图书馆 教学楼 东上院 东下院 东中院 上院 中院 下院 陈瑞球 思源湖 体育中心 菁菁堂 光彪 餐饮 同德湖 涵泽湖 机械与动力 图书信息'.split()):continue
 p=Polygon(a['points']).representative_point(); x,y=1200+p.x,1430-p.y
 if any(abs(y-b)<22 and abs(x-u)<(len(t)+v)*9 for u,b,v in labels):continue
 labels.append((x,y,len(t)))
 s.append(f'<text x="{x}" y="{y}" text-anchor="middle" font-weight="bold" font-size="17" stroke="#fffdf7" stroke-width="4" paint-order="stroke">{html.escape(t)}</text>')
s.append('''<path d="M120 2090v10h500v-10m-250 10v-10" stroke="#183d41" stroke-width="4" fill="none"/><text x="120" y="2142" font-size="23">0　　　　　　　　250　　　　　　　　500 m</text><text x="2880" y="2138" font-size="23" text-anchor="end">OSM 288249651　 /　 © OpenStreetMap contributors　 ·　 ODbL 1.0　 /　 非官方 · 仅供模型核对</text></g></svg>''')
Path('Minhang.svg').write_text(''.join(s))
