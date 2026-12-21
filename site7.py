"""Photo-aligned west shore. Distances and shoreline are estimates, not a survey.
The frame runs southeast along the walk, +y towards water. See LAKE7.md."""
from math import *
from buildings import Frame
from shapely import LineString,Polygon,Point
O=(-513.6,-300.1)
F=Frame(None,O,-1.19)
def xy(x,y):return tuple(round(v,4) for v in F.p(x,y)[:2])
def uv(p):
 x,y=p[0]-O[0],p[1]-O[1]
 return x*F.c+y*F.s,y*F.c-x*F.s
def curve(pts,n=6):
 q=[pts[0],*pts,pts[-1]]
 out=[]
 for a,b,c,d in zip(q,q[1:],q[2:],q[3:]):
  for i in range(n):
   t=i/n
   out.append(tuple(.5*(2*B+(C-A)*t+(2*A-5*B+4*C-D)*t*t+(3*(B-C)-A+D)*t**3) for A,B,C,D in zip(a,b,c,d)))
 return out+[pts[-1]]
# Control points derived in the plane of survey.py, constrained by the rings
# and the two ends of the unaltered water polygon. No adjustment to other banks.
def bank(src):
 q=[uv(src[12]),(-9.12,-6.8),(-7.27,-4.88),(-6.79,-1.85),(-6.12,1.47),(-4.5,3.92),
    (-1.76,5.63),(1.6,6.79),(5.5,7.49),(10,7.39),(16,6.97),(25,6.72),
    (34.2,6.39),(40.7,7.72),uv(src[21]),uv(src[22])]
 return src[:12]+[list(xy(*p)) for p in curve(q)[:-1]]+src[22:]
def spans(coords):
 extra=len(coords)-113
 return [LineString(coords[i:j+1]) for i,j in [(6,39+extra),(52+extra,63+extra),(63+extra,74+extra)]]
def register():
 import json
 from pathlib import Path
 f=Path('gis/campus.json');d=json.loads(f.read_text())
 a=next(a for a in d['areas'] if a['id']=='w160630448')
 old=a.setdefault('sourcePoints',a['points'])
 assert len(old)==112
 a.update(points=bank(old),shoreEstimated=True,walkDoor=list(xy(4.98,-.14)))
 assert Polygon(a['points']).is_valid
 m=next(a for a in d['pois'] if a['id']=='n2835240260')
 m.setdefault('sourcePoints',m['points'])
 m.update(points=[[-418.3,-178.9]],positionEstimated=True,walkDoor=[-412,-186])
 f.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
if __name__=='__main__':register()
