"""Chen Ruiqiu teaching building. Articulated volumes and corner atrium.
The red auditorium bays, north wing and roof are based on the campus aerial."""
from hall8 import windows,frame,volume
from buildings import Frame,shell
from math import *
import shapely as sh
from shapely.geometry.polygon import orient
from shapely.affinity import affine_transform
BR='wall:#9b4939';DARK='wall:#883a31';ST='#e3dfd4';BAND='#d3cbb8'
def build(b,d):
 o=d['position']
 f=Frame(b,o,.35)
 p=sh.Polygon(d['points'])
 c=f.c;s=f.s
 poly=affine_transform(p,[c,s,-s,c,-c*o[0]-s*o[1],s*o[0]-c*o[1]])
 # Separate heights on the living roof, theatre and connecting spine.
 def chunk(cut,z,m):
  nonlocal poly
  g=poly.intersection(cut)
  poly=poly.difference(cut)
  for part in sh.get_parts(g):
   if part.area<.01:continue
   volume(f,list(part.exterior.coords)[:-1],z,-.05,m,'#898480')
 chunk(sh.box(-20,-15,19,12),12.35,'#c8c0b4')
 chunk(sh.box(-33,19,75,52),17.61,BR)
 chunk(sh.box(-23,-52,52,-20),17.65,BR)
 chunk(sh.box(-80,-80,80,80),12.46,BR)
 # Stepped western walls, inset windows and pale lecture boxes.
 for j,(x,y,w) in enumerate([(-44.15,-35.9,13.5),(-44.55,-18.48,12.1),(-45.45,-1.54,15.55),(-39.38,13.4,13.26)]):
  z=12.23
  a=frame(f,x,y,-pi/2)
  a.box(DARK,0,.53,-.04,w,1.8,12.49)
  a.box(ST,0,6.27,z,w-.67,11.83,7.03)
  a.box('#b0a89b',0,6.21,z+7.03,w-.99,11.48,.07)
  for h in (4.12,8.25,12.02):
   a.box(ST,0,-.52,h,w+.15,.62,.326)
   a.panel('glass:#566769',0,-.385,h-.76,w-.75,.69)
  a.panel('#99958e',0,.32,15.68,w-.67,.075)
  for h in (1.3,5.38,9.51):
   windows(a,-w*.26,-.44,h,w*.27,1.99,3,2)
  for k in (-1,1):
   g=frame(a,k*w*.5,0,k*pi/2)
   windows(g,k*5.83,.36,15.95,8.47,.89,10)
 # Full-height glazing at the north-west corner with a hollow top storey.
 a=frame(f,-33.06,33.41,-pi/2)
 a.box(ST,0,5.1,-.01,14.4,10.14,20.94)
 windows(a,0,-.04,.36,13.8,20.35,10,14)
 for z in (4.05,8.25,12.41,16.49):a.box(ST,0,-.163,z,14.26,.23,.71)
 for k in (-1,1):a.box(ST,k*6.92,-.13,0,.38,.37,20.89)
 a.box(ST,0,5.12,21,14.74,10.53,.49)
 a.box(ST,-6.95,4.93,18,.47,9.87,3.38)
 a.box(ST,6.95,4.93,18,.47,9.87,3.38)
 a.box(ST,0,9.96,17.51,14.42,.52,3.77)
 a=frame(f,-27.91,41.95,pi)
 a.box(ST,0,.85,-.02,10.1,2.2,17.48)
 a.box(ST,0,1.21,21,10.1,3.61,.49)
 for t in (-4.81,4.81):a.box(ST,t,.83,17.4,.46,2.18,3.62)
 # Camera at the bridge sees the inscription on the left return of the
 # glass tower. Keep the shadowed metal edge separate from the brass cap.
 from campusletter12 import place
 place(a,'chen',1.762,-.253,9.138,1.486,7.108,'metal:#c49a4e','#624424',.112)
 for z in (4.125,8.25,12.368,15.111):
  a.box('#c4bfb5',0,-.254,z,10.04,.009,.027)
 for t in range(1,7):
  a.box('#898d8a',-4.77+t*1.364,-.374,21.414,.052,.036,.282)
 a.box('#949b9a',0,-.375,21.688,9.845,.043,.048)
 for t in range(4):a.box(ST,0,1.057+2.418*t,20.741,10.01,.192,.282)
 for t in (-2.245,.05,2.395):a.box(ST,t,4.648,20.745,.173,9.863,.241)
 for z in (4.1,8.2,12.32):windows(a,-2.57,-.31,z,1.37,2.75,1,2)
 # North/south classroom bars, white frame, brick piers and small parapet.
 for X,Y,W in ((19.4,29.55,83.8),(17.7,-34.51,63)):
  for t in (-1,1):
   v=frame(f,X,Y+t*(11.62 if Y>0 else 9.03),pi if t>0 else 0)
   v.box(BR,0,1.49,.001,W,3,17.62)
   n=round(W/5.22)
   for j in range(n):
    for k in range(4):
     xx=(j-(n-1)*.5)*W/n
     windows(v,xx,-.056,k*4.15+.75,W/n-.98,2.82,3,2)
    if j%4!=3:v.box(ST,xx-W/n*.5,-.248,.28,.271,.536,12.59)
   for h in (4.02,8.14,12.28,17.42):v.box(ST,0,-.212,h,W+.04,.472,.36)
  for k in range(4):
   for j in range(int(W/2.32)-3):
    u=X-W*.5+4+2.32*j
    f.box('#454851',u,Y-5+3.14*k,17.65,2.29,2.94,.18)
    for dx in (-.57,.57):f.box('glass:#405375',u+dx,Y-5+3.14*k,17.83,1.09,2.84,.08)
 # Terracotta and grey paving on the west forecourt.
 f.box('road:#aea8a1',-52.12,-16.88,-.047,19.81,47,.118)
 for i in range(6):
  for j in range(14):
   f.box('road:#c18571',-59.8+3.14*i,-37.68+3.14*j,.072,2.92,2.89,.013)
