"""Siyuan bridge. Local coordinates: x across deck, y into campus, metres.
Control curves fitted visually to the three views documented in SIYUAN.md."""
from math import *
from random import Random
from buildings import Frame
from environment import Kit
import numpy as np
import shapely as S
def gate(b,o):
 f=Frame(b,o,.355)
 ivory='#eeeef0';edge='#d7d9d9';soffit='#c6c6c2';metal='#525856';black='#303738'
 gold='#c49b50';red='#8e2028'
 def bar(p,q,r,col=metal,n=8):
  k=Kit();k.rod(col,f.p(*p),f.p(*q),r,n=n,cap=True)
  for m,v,faces in k.parts():b.put(m,v,faces)
 def sweep(points,width,thick):
  P=np.array(points,float)
  prev=None
  for j in range(81):
   t=j/80;u=1-t
   p=np.array([u**3,3*t*u*u,3*t*t*u,t**3])@P
   d=np.array([u*u,2*t*u,t*t])@np.diff(P,axis=0)
   d/=np.linalg.norm(d)
   a=np.cross(d,[0.,0.,1.]);a/=np.linalg.norm(a)
   h=np.cross(a,d)
   w=((1-t)*width[0]+t*width[1])/2
   z=((1-t)*thick[0]+t*thick[1])/2
   e=.027
   ring=[f.p(*(p+a*x+h*y)) for x,y in [(-w+e,z),(w-e,z),(w,z-e),(w,-z+e),(w-e,-z),(-w+e,-z),(-w,-z+e),(-w,z-e)]]
   if prev:
    for i in range(8):
     k=(i+1)%8;b.put((ivory,ivory,ivory,edge,soffit,edge,ivory,ivory)[i],[prev[i],ring[i],ring[k],prev[k]],[(0,1,2,3)])
   if j in (0,80):b.put(edge,ring,[tuple(range(8))])
   prev=ring
 for s in (-1,1):
  sweep([(s*9.28,-3.72,.004),(s*5.36,.04,6.38),(s*1.89,4.67,10.38),(s*1.095,6.7,6.15)],(.87,.685),(.79,.59))
  sweep([(s*1.095,6.7,6.15),(s*.83,7.36,4.77),(s*.824,11.64,2.66),(s*.392,13.16,1.67)],(.685,.77),(.59,.89))
  f.box(ivory,s*9.27,-3.65,.012,.91,1.06,.206)
 # Rear bracing, stone shoe and the negative space at the fork.
 f.box(ivory,0,6.73,5.947,2.5,.77,.425)
 f.box('#b0a28c',0,13.04,.34,1.67,1.56,1.754)
 f.box('#bbaa93',0,13.04,2.083,1.71,1.55,.08)
 f.panel('#7d746a',0,13.825,1.07,.78,.536)
 f.panel('#c9c7bc',0,13.832,1.097,.749,.487)
 for j in range(-3,4):
  a=(j*.341,6.529,5.987);z=(j*.052,1.492,1.234)
  bar(a,z,.024,'#373b3c',8)
  for l,h in [(0,.044),(.945,1)]:
   bar(tuple(i+(v-i)*l for i,v in zip(a,z)),tuple(i+(v-i)*h for i,v in zip(a,z)),.045,'#595b5e',8)
 # Real sign has one coloured front, a metal back, and a bracket.
 cy=6.24;cz=6.57
 def disc(r,y,m):
  v=[f.p(r*cos(i*pi/48),y,cz+r*sin(i*pi/48)) for i in range(96)]
  b.put(m,v,[(0,i,i+1) for i in range(1,95)])
 bar((0,cy,cz),(0,cy+.21,cz),.853,'#8e8881',64)
 for j in range(-1,2):bar((j*.52,cy+.25,6.28),(j*.52,cy+.25,7.01),.032)
 for z in (6.31,6.82):bar((-.72,cy+.26,z),(.72,cy+.26,z),.042)
 # The raised mark is fitted to the bridge disc, including the four
 # seal-script characters and the spaced rim text seen on photo 300.
 import gateletters12
 disc(.855,6.229,gold)
 disc(.847,6.223,red)
 gateletters12.seal(f,0,6.223,cz,1.669,'metal:#d6ad58','metal:#87572e',.014)
 # Flower-bed footprint, ceramic lining with a rounded bullnose.
 def ring(r,z,n=32,start=-2.45,end=12.94):
  return [f.p(r*cos(a),yc+r*sin(a),z) for yc,phi in [(start,pi),(end,0)] for a in [phi+pi*i/n for i in range(n+1)]]
 def shell(profile,start=-2.45,end=12.94):
  prev=None
  for r,z,m in profile:
   c=ring(r,z,32,start,end)
   if prev:
    for j in range(len(c)):
     k=(j+1)%len(c);b.put(m,[prev[j],prev[k],c[k],c[j]],[(0,1,2,3)])
   prev=c
  return prev
 shell([(1.016,.077,''),(1.041,.163,'#4d4944'),(1.089,.189,'#705f49'),(1.111,.215,'#877257'),(1.111,.669,'#9d8566'),(1.106,.708,'#b09878'),(1.081,.762,'#c2ab87'),(1.045,.795,'#cfb790'),(.998,.809,'#c6b08c'),(.95,.807,'#bb9e79'),(.91,.755,'#ad9272'),(.91,.707,'#826648')])
 soil=ring(.917,.725);b.put('#584331',soil,[tuple(range(len(soil)))])
 # Narrow ochre ceramic courses. Only the visible exterior is tiled.
 rng=Random(1428);colors=['#9e896c','#978367','#af956f','#b09a77','#948061','#b9a179','#a38d70']
 for row in range(7):
  z=.219+row*.064
  for sign in (-1,1):
   for k in range(216):
    a=-2.45+15.39*k/216;b1=a+15.39/216-.0025
    b.put(rng.choice(colors),[f.p(sign*1.115,t,h) for t,h in [(a,z),(b1,z),(b1,z+.061),(a,z+.061)]],[(0,1,2,3)] if sign==1 else [(3,2,1,0)])
   for k in range(48):
    a=k*pi/48+(pi if sign==-1 else 0)
    yc=-2.45 if sign==-1 else 12.94
    g=a+pi/48-.0022
    b.put(rng.choice(colors),[f.p(1.116*cos(t),yc+1.116*sin(t),h) for t,h in [(a,z),(g,z),(g,z+.061),(a,z+.061)]],[(0,1,2,3)])
 # The raised planting bed under the ties is set behind the low bronze plaque.
 top=shell([(.842,.728,''),(.89,.852,'#cbcac1'),(.855,1.061,'#e2e1d8'),(.81,1.134,'#eeece4'),(.755,1.144,'#e0ded5'),(.732,1.086,'#c4c1b6')],.93,11.73)
 b.put('#56483b',top,[tuple(range(len(top)))])
 f.box('#433e39',0,-1.929,.73,1.796,.45,.273)
 f.box('#272727',0,-1.924,.991,1.612,.243,.714)
 f.box('#3a3734',0,-1.924,1.702,1.63,.259,.028)
 # Narrow recessed surround and the four unequal gilt characters.
 for k in (-1,1):
  f.box('#1d1d1e',k*.784,-2.05,1.003,.044,.019,.692)
  f.box('#1d1d1e',0,-2.05,1.338+.333*k,1.53,.019,.027)
 gateletters12.bridge(f)
 rng=Random(667);u=rng.uniform
 for i in range(1280):
  x=u(-.88,.88);y=u(-3.32,12.76)
  if hypot(x,max(-2.45-y,0))>.88:continue
  if abs(x)<.84 and abs(y+1.925)<.154:continue
  d=hypot(x,max(.93-y,y-11.73,0))
  if .706<d<.887:continue
  z=(1.143 if d<.73 else .798)+u(.013,.138);r=u(.049,.102)
  for h,m in [(z-.091,'leaf:#344324'),(z,rng.choice(['#8c1a2b','#b81f3e','#be2443','#81202c','#bd2839']))]:
   v=[f.p(x+r*cos(a*pi/3),y+r*sin(a*pi/3),h) for a in range(6)]+[f.p(x,y,h+.065)]
   b.put(m,v,[(a,(a+1)%6,6) for a in range(6)])
 # Black railings, kerbs and brick side walks. No trees on bridge.
 for s in (-1,1):
  for j in range(10):
   y=-4+j*1.9;x=s*9.04
   f.box(black,x,y+.95,1.22,.078,1.92,.071)
   f.box(metal,x,y+.95,.33,.05,1.92,.05)
   f.post(black,x,y,.194,1.08,.054)
   for k in range(1,12):f.box(metal,x,y+k*1.9/12,.34,.027,.027,.89)
  f.box('#bcb7af',s*6.08,-17.45,.042,.235,65.1,.182)
  f.box('road:#a57b70',s*7.61,-27.045,-.06,2.89,45.91,.266)
  f.box('road:#adaa9e',s*7.61,5.51,-.06,2.89,19.18,.266)
  for j in range(76):f.box('#835f56',s*7.61,-49.91+j*.602,.206,2.89,.013,.005)
  for j in range(7):
   x=s*(6.32+j*.415)
   f.box('#88675f',x,-27.045,.207,.011,45.9,.005)
  for j in range(15):
   f.box('#94928a',s*7.61,-3.99+j*1.302,.207,2.88,.012,.006)
  f.box('#e0dfd1',s*5.6,-26.95,.101,.128,45.84,.009)
  for j in range(7):f.box('#dbd9d0',s*1.36,-8-j*6,.102,.123,2.65,.008)
  f.box('#d5d3c7',s*4.536,5.454,.104,.098,18.99,.006)
  # Slim approach poles seen from the street
  f.post('#cbcaca',s*6.27,-4.58,.22,3.53,.056,12)
  f.post('#b7b7b5',s*6.27,-4.58,.22,.25,.096)
  f.box('#d6d7d2',s*5.57,-4.59,3.66,1.5,.077,.09)
  f.box('#736e66',s*4.93,-4.59,3.75,.32,.18,.14)
  # kerbed entry separators seen in the modern film
  for j in range(2):
   x=s*(3.65+j*2.14)
   f.box('#cf9b43',x,-11.2,.1,.42,2.67,.12)
   f.box('#aaadaa',x,-11,.22,.32,.52,.92)
   f.box('#3d4042',x,-11,1.14,.33,.53,.07)
 # Dongchuan Road and the cycle lane are distinct alignments on the base map.
 f.box('road:#5c5d5d',0,-55.2,-.062,146,4.08,.107)
 f.box('road:#a29f98',0,-51.56,-.04,146,3.26,.088)
 f.box('road:#515457',0,-66.5,-.062,152,12.61,.124)
 f.box('road:#55585a',0,-55.04,-.06,12.0,10.69,.154)
 f.box('road:#505358',0,-27.4,-.06,12,46,.16)
 f.box('road:#a6a299',0,5.35,-.06,12,19.5,.16)
 for j in range(12):f.box('#928e87',0,-3.93+j*1.631, .101,11.96,.012,.004)
 for i in [-1,1]:
  for j in range(11):f.box('#d7aa5b' if j%2 else '#393735',i*(1.35+j*.397),-3.75,.107,.395,.31,.056)
def context(d,g,poses,frame):
 # Location of the open parking court and both reaches of the river are inherited from OSM.
 from gis.clean import ROOT,xy,ET
 f=frame
 xml=ET.parse(ROOT/'campus.osm');ws=[w for w in xml.findall('way') if w.get('id') in ('292024323','292024324')]
 ids={n.get('ref') for w in ws for n in w.findall('nd')}
 nodes={p.get('id'):xy(float(p.get('lon')),float(p.get('lat'))) for p in xml.findall('node') if p.get('id') in ids}
 for w in ws:
  ps=[nodes[n.get('ref')] for n in w.findall('nd')]
  poly=S.Polygon(ps).buffer(0)
  g.fill('water:#475951',poly,-.013)
  for a,c in zip(ps,ps[1:]):g.line('#a6a194',a,c,.22,.23,.04)
 def local(x,y):
  dx=x-f.o[0];dy=y-f.o[1];return dx*f.c+dy*f.s,dy*f.c-dx*f.s
 for v in poses.values():
  v[:]=[p for p in v if not (-33<local(*p[:2])[0]<32 and -40<local(*p[:2])[1]<90)]
 # The east and west parking strips are not mirror images. Use surveyed OSM edges.
 g.box('road:#aaa69e',f.p(1.5,48.58,.046),(57.3,66.98,.18),f.a)
 for j in range(25):
  g.box('#938f8a',f.p(1.5,15.24+j*2.779,.141),(57.18,.018,.006),f.a)
 for j in range(20):
  g.box('#99968f',f.p(-26.81+j*2.97,48.58,.141),(.019,66.8,.006),f.a)
 def stripe(x,y,u,v,w=.09,col='#dcdacf',ht=.144):
  g.line(col,f.p(x,y)[:2],f.p(u,v)[:2],w,.007,ht)
 import parking12
 parking12.court_lines(g,f)
 g.box('road:#7e7d7a',f.p(1.5,86.1,.046),(57.25,8.08,.034),f.a)
 for side in [-1,1]:
  for j in range(4):
   g.box('#dedbd3',f.p(side*(8.65+j*5.1),86.91,.069),(2.89,.124,.012),f.a)
 # Crosshatched pale road box visible in the school aerial, directly opposite the lawn.
 for x in (-6.42,3.74):stripe(x,82.29,x,90.72,.115,'#dac991',.072)
 for y in (82.29,90.72):stripe(-6.42,y,3.74,y,.115,'#dac991',.072)
 for u,v in [(-6.42,3.74),(3.74,-6.42)]:stripe(u,82.29,v,90.72,.109,'#dac991',.074)
 # Retain the open approach. Trees are placed only in the bank canopy visible on both aerials.
 for x,y,k,sc in [(-17,-7,'willow',1.05),(18,-6,'willow',1.01),(-23,-13,'camphor',.95),(24,-16,'camphor',1.1),(-33,-8,'camphor',1.15),(30,-7,'camphor',1.03)]:
  poses['tree_'+k+'_0'].append([*f.p(x,y,-.038),abs(x)%6,sc])
