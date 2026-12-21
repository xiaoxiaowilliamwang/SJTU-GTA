"""Siyuan Lake. See lake.md for source observations and estimates. ENU metres."""
from math import pi,tau,cos,sin,atan2,dist,hypot
from random import Random
from shapely import Polygon,LineString,Point,union_all
from environment import Kit
from buildings import Batch,Frame
from stonework import SIGHT, FOUNTAIN, sculpture, memorial
from lakeside import shore,pavilion
def jet(g):
 x,y=FOUNTAIN
 # The press photographs show one white plume and smaller, slender arcs.
 # Submerge the previous solid square. Fine falling drops replace plastic tubes.
 rng=Random(351)
 g.box('#476967',(x,y,-.128),(2.18,2.18,.163))
 for i in range(23):
  a=i*2.399+.2;outer=i<5
  if outer:a=i*tau/5+.2
  L,H=(rng.uniform(6.95,7.6),rng.uniform(4.16,4.63)) if outer else (rng.uniform(.62,2.18),rng.uniform(5.36,6.97))
  def p(t):
   l=L*t+(.39 if outer else .056)
   return x+l*cos(a),y+l*sin(a),.036*(1-t)+4*t*(1-t)*H
  for j in range(23):
   r=(.036 if outer else .059)*(1-.55*j/23)
   col=rng.choice(('glass:#c0d8d9','#d5e3df','glass:#e2eae9'))
   if j<14 or rng.random()<.43:
    g.rod(col,p(j/23),p((j+(.985 if j<14 else .62))/23),r,n=4)
   if j<9:continue
   for m in range(3):
    px,py,pz=p((j+rng.random())/23)
    px+=rng.uniform(-.15,.15);py+=rng.uniform(-.15,.15)
    g.rod(col,(px,py,pz),(px,py,pz+rng.uniform(.045,.136)),.022,.011,n=3)
  if not outer:continue
  u,v,_=p(1)
  for r in (.32,.72,1.1):
   def pt(j):return u+r*cos(tau*j/24),v+r*sin(tau*j/24),.02
   for j in range(24):
    if j%7:g.rod('#b5d9dc',pt(j),pt(j+1),.017,n=3)
def generate(data,mesh):
 a=next(q for q in data['areas'] if q['id']=='w160630448')
 w=Polygon(a['points'])
 assert w.contains(Point(*SIGHT)) and w.contains(Point(*FOUNTAIN))
 from lawn import eagle
 g=Kit();eagle(g,data,mesh);g.flush("siyuan_lawn",mesh)
 g=Kit();memorial(g,data,mesh);g.flush('siyuan_pool',mesh)
 for label,fn in [('siyuan_sails',sculpture),('siyuan_jets',jet),('w292024319',lambda g:pavilion(g,next(b for b in data['buildings'] if b['id']=='w292024319'),mesh)),('siyuan_walk',lambda g:shore(g,w,data,mesh))]:
  g=Kit();fn(g);g.flush(label,mesh)
if __name__=='__main__':
 import json,collections
 counts=collections.Counter()
 def count(k,m,v,f):
  assert all(0<=j<len(v) for face in f for j in face)
  counts[k]+=sum(len(face)-2 for face in f)
 generate(json.load(open('gis/campus.json')),count)
 print(counts)
