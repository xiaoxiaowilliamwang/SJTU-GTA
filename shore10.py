"""Hanze Lake. Local coordinates use the same axes as service10.
Campus photo 217 and overhead outline match the three bays and tee pier by Yifu.
"""
import json,shapely as sh
from math import *
from pathlib import Path
from buildings import Frame,Batch,BOX
from food8 import edge
from hall8 import volume
from service10 import A,O,ID,P,ramp
from random import Random
K='hanze10-terrace'
LAKE='w130800051'
EVIDENCE={K:[217]}
VIEWS=[
 ('newWave10',ID,'新学服 · 蓝白玻璃波纹',P(-10.41,-15.652,1.694),P(-4.619,-12.414,1.584),19),
 (LAKE,LAKE,'涵泽湖 · 白石栏杆',P(-29.161,-59.826,1.746),P(26.,-129.,2.73),45),
 ('hanzeSteps',LAKE,'涵泽湖 · 逸夫楼一侧的台阶',P(11.864,-129.487,1.684),P(1.32,-130.94,.812),24)]
SHORE=next(i for i in json.loads((Path(__file__).parent/'gis/campus.json').read_text())['areas'] if i['id']==LAKE)['points']
def local(p):
 dx,dy=p[0]-O[0],p[1]-O[1]
 return dx*cos(A)+dy*sin(A),dy*cos(A)-dx*sin(A)
Q=[local(p) for p in SHORE]
IVORY='#d4d0bf';LIMESTONE='#c4bfae';ASH='#a9a295'
def rail(f,a,b,lo,hi,posts=True):
 g,w=edge(f.b,f.p(*a),f.p(*b));n=max(1,round(w/1.476))
 # Cap, two openings with short balusters and a thicker plinth.
 for z,h,d,c in ((-.18,.26,.318,'#9c958a'),(.055,.182,.231,LIMESTONE),(.435,.126,.113,IVORY),(.811,.141,.16,IVORY),(.942,.032,.184,'#e1ded2')):
  ramp(g,-w*.5,w*.5,-d*.5,d*.5,lo+z+h,hi+z+h,c,h)
 for i in range(n):
  x=(i/n-.5)*w;z=lo+(hi-lo)*i/n
  g.box(IVORY,x,0,z,.178,.178,1.11)
  g.box('#e4e0d3',x,0,z+1.098,.212,.212,.072)
  g.box(LIMESTONE,x,0,z+1.169,.157,.157,.039)
  g.box(LIMESTONE,x,0,z+.086,.251,.251,.174)
  u=x+.5*w/n
  g.box('#ccc5b5',u,0,z+(hi-lo)*.5/n+.465,.086,.098,.387)
def build_extra(data,mesh):
 b=Batch(K,mesh);f=Frame(b,O,A)
 # Down to the landing, over the neck of the pier. The platform is lower
 # than the east bank. The changes of grade all fit inside the mapped footprint.
 volume(f,Q[43:49],.174,-.142,ASH,'road:#c3bfb1')
 def cross(u):
  x,y=Q[48];v,w=Q[49]
  return (u,y+(w-y)*(u-x)/(v-x))
 def near(u):
  x,y=Q[43];v,w=Q[42]
  return (u,y+(w-y)*(u-x)/(v-x))
 for i in range(4):
  rail(f,Q[44+i],Q[45+i],.174,.174)
 rail(f,Q[43],Q[44],.174,.174)
 run=[(2.53,.174),(5.258,.174),(7.163,.824),(9.829,.824),(12.299,.174)]
 for j,((x,z),(u,w)) in enumerate(zip(run,run[1:])):
  if j==0:
   a=Q[43];p=Q[48]
  else:a=near(x);p=cross(x)
  d=near(u);r=cross(u)
  rail(f,d,a,w,z);rail(f,p,r,z,w)
  n=5 if w!=z else 1
  for t in range(n):
   lerp=lambda a,c,j:tuple(i+(k-i)*j/n for i,k in zip(a,c))
   v=z+(w-z)*((t+1 if w>z else t)/n)
   volume(f,[lerp(a,d,t),lerp(a,d,t+1),lerp(p,r,t+1),lerp(p,r,t)],v,-.14,ASH,'road:#c9c4b5' if t%2 else 'road:#c3bdad')
 # White rail follows indentations of the bank seen in the campus panorama.
 for a,c in [(near(12.299),Q[41]),(cross(12.299),Q[49])]+list(zip(Q[49:59],Q[50:60]))+[(Q[59],Q[0])]:
  rail(f,a,c,.174,.174)
  g,w=edge(b,f.p(*a),f.p(*c))
  g.box('#918c81',0,-.36,-.173,w,.712,.32)
  g.box('road:#b6b09e',0,-.36,.129,w,.712,.053)
 for a,c in [(50,51),(54,55),(58,59)]:
  volume(f,Q[a-1:c+2],.167,-.083,ASH,'road:#c7c1b3')
 for i in range(-3,4):
  g,w=edge(b,f.p(*Q[45]),f.p(*Q[46]))
  g.box('#9c9285',i*1.18,-2.921,.174,.014,5.582,.006)
 b.flush()
def adjust(poses):
 for k,v in poses.items():
  if not k.startswith(('tree','reeds','shrub','bench','fallen','lamp','sign')):continue
  def keep(p):
   u,z=local(p)
   if -5.4<u<16.46 and -137.07<z<-125.08:return False
   if -35.8<u<-28.2 and -65.6<z<-33.45:return False
   if k.startswith('reeds') and 12<u<76 and -131<z<-115:return False
   if 20<u<26 and -128<z<-122:return False
   return True
  v[:]=[p for p in v if keep(p)]
 # The crowns behind the white railing are visible in marker 217.
 # Keep them on the building side of the existing lakeside road.
 for j,(x,y) in enumerate([(30.1,-130.61),(38.95,-130.01),(47.38,-128.96),(64.13,-126.64),(73.08,-125.92),(82.04,-125.08)]):
  poses['tree_camphor_near'].append([*P(x,y,-.033),1.791*j,.593+.045*sin(2.6*j)])
def obstacles():
 # Land-side guards on the landing. End short of the cycle path.
 edges=[(Q[43],Q[44])]+list(zip(Q[44:48],Q[45:49]))+[(Q[43],Q[42]),(Q[48],Q[49])]
 return [list(sh.LineString([P(*a)[:2],P(*c)[:2]]).buffer(.08,cap_style=2).exterior.coords)[:-1] for a,c in edges]
def attach(d):
 r=next(r for r in d['areas'] if r['id']==LAKE)
 r['aliases']=['白石栏杆','涵泽湖平台','逸夫科技楼西侧']
 r['walkDoor']=P(15.3,-129.19)[:2]
