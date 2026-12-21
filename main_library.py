"""Main library and network centre. Metres in the south wall's local frame.
See MAIN.md for evidence and estimates. The campus OSM outlines remain editable.
"""
from math import *
from buildings import Frame, Batch, shell
import shapely as S
from campusletter12 import place,relief
from shapely.geometry.polygon import orient
ORIGIN=(257.863,307.323)
A=atan2(30.958,80.19)
IV='#e4e0d7';STONE='#d2c9ba';RIB='wall:#b76551';PANEL='wall:#a35142'
STEEL='#969fa4';DARK='#313940';GLASS='glass:#435864';ROOF='#b5b0a5'
def local(p):
 x=p[0]-ORIGIN[0];y=p[1]-ORIGIN[1]
 return (x*cos(A)+y*sin(A),y*cos(A)-x*sin(A))
def edge(b,p,q):
 return Frame(b,p,atan2(q[1]-p[1],q[0]-p[0])),dist(p[:2],q[:2])
def volume(f,poly,m,top,bottom=-.045,roof=ROOF):
 for g in S.get_parts(S.set_precision(poly,.001)):
  if g.geom_type!='Polygon' or g.is_empty:continue
  def ring(r):return [f.p(x,y)[:2] for x,y in r.coords]
  shell(f.b,orient(S.Polygon(ring(g.exterior),[ring(r) for r in g.interiors]),1),m,top,bottom,roof)
def window(f,x,y,z,w,h,n,shade=False,glass=GLASS):
 f.panel(DARK,x,y,z,w,h)
 for i in range(n):
  u=x+w*((i+.5)/n-.5)
  f.panel(glass,u,y-.023,z+.08,w/n-.064,h-.16)
 for i in range(1,4):
  f.box('#41494c',x,y-.059,z+h*i/4,w,.083,.045)
 if shade:
  for k in range(3):
   f.box(STEEL,x,y-.395,z+h-.32-.42*k,w,.74,.052)
  for u in (-.45,.45):f.box(STEEL,x+w*u,y-.425,z+h-1.25,.032,.054,1.28)
def door(f,x,y,z,w,n,h):
 # Full-height stainless frames, two pairs + sidelights per main bay.
 # Both main and NIC have two pairs of handles, not one at every pair of panes.
 ni=n==8
 sizes=[.087,.133,.133,.147,.147,.133,.133,.087] if ni else [.122,.189,.189,.189,.189,.122]
 th=2.765 if ni else 2.444
 a=x-w*.5
 f.panel(DARK,x,y,z,w,h)
 for i,r in enumerate(sizes):
  mid=a+.5*r*w
  f.panel('glass:#37474c' if ni else 'glass:#28373e',mid,y-.023,z+.04,r*w-.037,th-.077)
  f.panel('glass:#455256',mid,y-.023,z+th+.027,r*w-.038,h-th-.068)
  if 0<i<len(sizes)-1 and not ni:
   for s in (-1,1):f.box('#838884',mid+(r*w*.5-.032)*s,y-.083,z+.035,.05,.066,th-.072)
   for v in (.013,th-.064):f.box('#747d81',mid,y-.08,z+v,r*w-.014,.073,.056)
  f.box('#606764',a,y-.045,z,.035,.069,h)
  a+=r*w
 f.box('#606764',a,y-.045,z,.035,.069,h)
 for v in (th,h-.032):f.box('#52605e',x,y-.061,z+v,w,.072,.041)
 f.panel('enamel:#274d70',x,y-.121,z+1.085,w,.107)
 for i in range(1,round(w/.735)):
  u=x-w*.5+i*w/round(w/.735)
  f.panel('#acb8c5',u,y-.125,z+1.119,.106,.024)
 for sign in (-1,1):
  handle=x+sign*(.28 if ni else .189)*w
  for j in (-1,1):
   u=handle+j*(.124 if ni else .09)
   lo,hi=(.42,2.2) if ni else (.868,1.318)
   f.post('metal:#c2c4bb',u,y-.218,z+lo,hi-lo,.017,8)
   for ht in (lo+.056,hi-.056):f.box('metal:#a8ada9',u,y-.163,z+ht,.033,.139,.031)
def net_stone(f,x,y):
 # At the left end of the glazed tower, backed by a low clipped hedge.
 f.box('#cfc6b5',x,y,.095,4.33,.47,1.548)
 f.box('#e0d7c5',x,y,1.642,4.46,.54,.066)
 f.box('#775e50',x-1.137,y-.434,.126,2.27,.392,.32)
 f.box('#8b6f60',x-1.137,y-.445,.437,2.325,.452,.05)
 for j in range(1,5):f.box('#aa9c88',x-2.17+.854*j,y-.236,.135,.006,.004,1.463)
 mark='enamel:#1a314d';edge='#102237';v=y-.236
 c=S.Point(0,0)
 relief(f,c.buffer(.382,32)-c.buffer(.345,32),mark,edge,x-1.255,v,1.077,.037)
 relief(f,c.buffer(.294,32),mark,edge,x-1.255,v,1.077,.039)
 place(f,'network-ni',x-1.255,v-.041,.938,.328,.299,'enamel:#e1e7ed','#6b7c8c',.014)
 place(f,'network',x+.492,v,1.004,2.182,.346,mark,edge,.038)
 place(f,'network-en',x+.492,v,.763,2.17,.123,mark,edge,.024)
 # Purple ground cover visible under the sill, below the sign.
 from random import Random
 rg=Random(515)
 for j in range(71):
  u=rg.uniform(-2.56,2.06);v=rg.uniform(.11,.94)*(max(.1,1-(u/2.6)**2)**.6)
  h=rg.uniform(.092,.19)
  for k in range(4):
   a=pi*(k*.5+rg.uniform(-.14,.14));r=rg.uniform(.071,.16)
   pt=[(0,0,0),(.51*r,-.039,.6*h),(r,0,h),(.5*r,.039,.56*h)]
   f.b.put(rg.choice(['#726073','#7c6179','#665871','#526043','#714e6e']),
    [f.p(x+u+cos(a)*i-sin(a)*j,y-.52-v+sin(a)*i+cos(a)*j,.178+t) for i,j,t in pt],[(0,1,2),(0,2,3)])
def covers(f):
 # Two groups bracketing the tree bed, as seen in the ground-level tour.
 for start in (-12.37,17.41):
  f.box('road:#a09687',start+1.196,-11.59,.048,3.63,1.041,.081)
  for j in range(3):
   u=start+j*1.196;v=-11.58
   for i,(z,r) in enumerate([(0,.168),(.028,.201),(.081,.167),(.365,.219),(.597,.212),(.651,.215),(.746,.17),(.787,.072),(.79,.001)]):
    ring=[f.p(u+r*cos(t*pi/8)*(1+.058*sin(t*3.3+i)),v+r*.93*sin(t*pi/8),z+.129+.011*sin(t*4+i)) for t in range(16)]
    if i:f.b.put(['#92253e','#af2441','#a52740'][j],old+ring,[(k,(k+1)%16,(k+1)%16+16,k+16) for k in range(16)])
    old=ring
   f.post('#d7be8a',u,v,.70,.022,.226,16)
def front(f):
 # The white bays either side of the two banks of eight terracotta blades.
 B=f.box
 strips=[(-20.1,-10.5,2,True),(-10.5,17.5,7,False),(17.5,46.5,6,True),(46.5,74.5,7,False),(74.5,86,2,True)]
 for a,c,n,shade in strips:
  w=(c-a)/n
  for i in range(n):
   x=a+w*(i+.5)
   for j in range(3):
    z=5.54+4.56*j
    window(f,x,-.14,z,w-.13,3.66,3 if a==17.5 else 5 if shade else 3,shade)
    B(IV,x,-.22,z+3.68,w+.02,.56,.85)
   if shade:B(IV,x-w*.5,-.38,5.35,.226,.66,13.8)
  if not shade:
   for i in range(8):
    x=a+i*w
    B(RIB,x,-.835,5.3,2.24,1.92,15.29)
    for z in (9.91,14.47,19.03):B('#965140',x,-1.801,z,2.235,.023,.031)
  B(IV,(a+c)/2,-.28,19,c-a,.69,1.11)
 B(IV,32.98,-1.01,4.42,106.27,2.37,1.09)
 # Stone-clad lower screen, narrow openings under the red fins.
 for x0,x1 in [(-20,22.8),(41.2,86)]:
  n=round((x1-x0)/3.32);w=(x1-x0)/n
  for i in range(n):
   x=x0+(i+.5)*w
   B(STONE,x,-.1,.08,w-.016,.35,4.36)
   window(f,x,-.29,.54,1.35,3.08,2)
  for i in range(1,6):B('#a9a195',(x1+x0)/2,-.286,.15+.71*i,x1-x0,.015,.014)
 # Three banks of glazed doors, four round piers. There is no through-route.
 for i in (-1,0,1):door(f,32+i*6,1.52,.529,5.93,6,3.91)
 for x in (23,29,35,41):
  f.post(STONE,x,1.15,.492,3.97,.425,24)
  for i in range(1,6):f.post('#a7a096',x,1.15,.49+.65*i,.016,.43,24)
 for x in (22.94,41.06):B(STONE,x,.63,.5,.41,1.87,4.01)
 B('#bcb7ae',32,.31,4.369,18.72,3.25,.096)
 bronze='#515853'
 # Only the figure on the left of the approach is visible in the walkthrough.
 u,v=23.98,-5.86
 B('#6b716a',u,v,.535,1.18,.96,.158)
 for s in [-1,1]:B(bronze,u+.192*s,v-.065,.693,.195,.397,.141)
 def form(rows,flute=0):
  for i,(z,x,y,rx,ry) in enumerate(rows):
   ring=[f.p(u+x+rx*cos(a),v+y+ry*sin(a)*(1+flute*cos(8*a)),z+.69) for a in (j*pi/16 for j in range(32))]
   if i:f.b.put(bronze,old+ring,[(j,(j+1)%32,(j+1)%32+32,j+32) for j in range(32)])
   old=ring
  f.b.put(bronze,ring,[(0,j,j+1) for j in range(1,31)])
 form([(.12,-.14,0,.546,.32),(.48,-.086,0,.48,.31),(1.36,0,0,.34,.237),(1.79,0,.02,.369,.235),(2.14,0,.045,.375,.22),(2.24,0,.051,.172,.16)],.078)
 for s in (-1,1):
  form([(1.11,.426*s,-.066,.057,.064),(1.24,.444*s,-.057,.067,.088),(1.4,.46*s,-.02,.089,.114),(1.75,.442*s,.029,.11,.143),(2.08,.362*s,.043,.134,.166),(2.195,.278*s,.04,.109,.127)])
 form([(2.18,0,.051,.133,.132),(2.31,0,.014,.115,.118),(2.36,0,-.043,.141,.155),(2.52,0,-.016,.167,.199),(2.68,0,.012,.152,.16),(2.74,0,.022,.08,.102)])
 # Match the straight-on elevation, right character slightly wider and taller.
 place(f,'main',32.043,-2.196,4.514,8.769,.864,'enamel:#1b3261','#11203d',.081)
 B('#bfbbae',32.98,-2.184,4.423,106.24,.034,.024)
 for i in range(63):
  B('#ccc9c0',-19.819+1.687*i,-2.196,4.461,.005,.004,1.033)
 # Shallow recessed lights in the soffit of the entrance.
 for j in range(8):
  for v in [-1.377,.318]:
   x=24.243+2.21*j
   f.post('#666968',x,v,4.349,.024,.102,12)
   f.post('light:#e8e3d6',x,v,4.347,.007,.079,12)
 # Wide grey landing and three treads.
 for k in range(3):
  end=-9.54+.39*k
  B('road:#bfb9ae',32,(end+1.67)*.5,.049+.16*k,20.44,1.67-end,.16)
 for i in range(1,17):B('#958e82',32,-8.76+.596*i,.53,20.38,.011,.005)
 for j in range(17):
  for i in range(16):
   B('#999288',22.64+i*1.17+(j%2)*.58,-8.46+j*.596,.53,.01,.59,.005)
 for x in (21.35,42.65):
  B(STONE,x,-3.46,.09,.81,7.15,1.08)
  B('#c9c4b5',x,-3.46,1.17,.87,7.25,.095)
 for j in range(212):B(STEEL,-20+j*.5,-.45,20.1,.028,.034,.66)
 B(STEEL,32.95,-.45,20.76,106,.06,.048)
def building(b,d):
 f=Frame(b,ORIGIN,A);q=[local(p) for p in d['points']]
 poly=S.Polygon(q)
 # Four storeys facing the plaza, three taller volumes beyond the connecting spine.
 back=poly.intersection(S.box(-125,37.89,105,104))
 low=poly.intersection(S.box(-125,-20,105,37.89))
 well=S.box(-2,6.7,68,16.8)
 volume(f,low.difference(S.box(22.8,-3,41.2,1.61)),IV,4.41)
 volume(f,low.difference(well),IV,20.08,4.38)
 volume(f,back,IV,25.2)
 front(f)
 for i,(p,r) in enumerate(zip(q,q[1:]+q[:1])):
  if 12<=i<=19:continue
  g,L=edge(b,f.p(*p),f.p(*r));rear=(p[1]+r[1])/2>37.93
  h=25.2 if rear else 20.08
  if L<3.3:continue
  g.box(IV,L/2,0,h,L+.06,.26,.38)
  count=max(1,round(L/5));w=L/count
  for k in range(count):
   x=w*(k+.5)
   if rear and abs(g.c*cos(A)+g.s*sin(A))>.81 and (k in (0,count-1) or L<16):
    g.box(PANEL,x,-.17,0,w,.36,h)
    for j in range(6):window(g,x,-.39,j*4.2+1.15,1.18,1.87,1)
   else:
    for j in range(6 if rear else 4):
     dh=h/(6 if rear else 4)
     window(g,x,-.075,j*dh+.72,w-.26,dh-1.07,max(2,round(w/1.35)))
    g.box(IV,x-w*.5,-.12,.13,.212,.37,h-.13)
 # West block with five blades.
 g,L=edge(b,*d['points'][11:13])
 for i in range(5):g.box(RIB,3.5+4*i,-.85,4.55,2.04,1.85,15.96)
 for j in range(4):window(g,L*.5,-.34,j*4.95+.53,L-.24,3.66,17)
 # Roof arrays over the reading rooms, interrupted by the central roof lights.
 for u,v,w in [(-85.4,62.3,41),(-7.1,62.4,40),(69,62,39)]:
  for j in range(10):
   for i in range(8):
    if (u<0 and 3<=i<=4 and 3<=j<=7) or (u>0 and i+j>12):continue
    x=u+w*((i+.5)/8-.5);y=v+4.17*(j-4.5)
    f.box('#b3b6b5',x,y,25.22,w/8-.1,3.51,.12)
    f.box('#425878',x,y,25.34,w/8-.24,3.28,.057)
  if u<0:f.box('glass:#384452',u,v+1.9,25.27,9.1,18.54,.56)
 for i in range(9):
  f.box(IV,-2+8.75*i,11.75,20.1,.256,10.99,.32)
 for y in (6.7,16.8):f.box(IV,33,y,20.08,70.5,.34,.51)
 for x in (4,64,74):
  for j in range(3):f.box('#50607a',x,22+j*3.1,20.1,8,2.77,.23)

def tower_outline(d):
 q=[local(p) for p in d['points']]
 # Smooth single front between the masonry returns. No seams at internal OSM vertices.
 def bow(t):
  return ((1-t)**2*q[2][0]+2*t*(1-t)*-52+t*t*q[6][0],
          (1-t)**2*q[2][1]+2*t*(1-t)*-27.84+t*t*q[6][1])
 arc=[bow(i/42) for i in range(43)]
 return q,arc,S.Polygon(q[:2]+arc+q[7:])
def tower(b,d):
 f=Frame(b,ORIGIN,A);q,arc,poly=tower_outline(d)
 def bow(t):return arc[round(42*t)]
 volume(f,poly,'#465461',44.65,roof='#9c968d')
 for i in (0,1,6,7,8):
  g,L=edge(b,f.p(*q[i]),f.p(*q[(i+1)%9]))
  g.box(PANEL,L/2,0,0,L+.21,.45,48.44)
  for k in range(1,11):
   z=4.4*k
   g.box('#c4876c',L/2,-.246,z,L,.036,.046)
   g.panel('glass:#303c45',L*(.77 if i==1 else .27),-.26,z+.9,.84,1.69)
  for k in range(1,5):g.box('#ca927b',L*k/5,-.25,.12,.032,.035,48.33)
  g.box('#b88773',L/2,0,48.44,L+.24,.52,.088)
 # Open upper screen and roof ring around the circular service core.
 for i in range(56):
  def ellipse(t):return f.p(-46+21.36*cos(t*tau/56),4.6+18.64*sin(t*tau/56))
  g,L=edge(b,ellipse(i),ellipse(i+1))
  for z in (44.67,46.9,49.68):g.box(STEEL,L/2,0,z,L+.06,.31,.22)
  g.box('#727b83',0,0,44.63,.136,.24,5.31)
  if i%2==0:
   p=g.p(0,0,44.8);r=g.p(L,0,49.7)
   b.put(STEEL,[p,r,(r[0],r[1],49.89),(p[0],p[1],44.99)],[(0,1,2,3),(3,2,1,0)])
 f.post('#d4d0c6',-46,4.6,44.64,1.07,7.14,48)
 f.post('#464751',-46,4.6,45.71,.23,6.83,48)
 for i,(p,r) in enumerate(zip(arc,arc[1:])):
  g,L=edge(b,f.p(*p),f.p(*r))
  for k in range(10):
   z=4.52+k*4.014
   g.panel('glass:#405466' if i%7 else 'glass:#43596c',L/2,-.043,z,L,3.98)
   for j in range(1,4):g.box('#708392',L/2,-.12,z+j*.986,L+.016,.137,.058)
   g.box('#bbc3c3',L/2,-.21,z,L+.026,.395,.218)
  g.box('#b6bfc1' if not i%3 else '#708391',0,-.148,4.56,.137 if not i%3 else .058,.222,40.23)
  if not 17<=i<25:
   window(g,L/2,-.041,.485,L+.012,4.035,1,False,'glass:#39474a')
   g.box('#28517b',L/2,-.135,1.62,L+.01,.041,.123)
  if 9<=i<33:
   g.box('#bfbcb0',L/2,-1.55,4.45,L+.53,3.55,.19)
   g.box(IV,L/2,-3.36,4.42,L+.52,.12,.24)
 x,y=bow(.5)
 door(f,x,y-.164,.5,9.22,8,3.83)
 for s in (-1,1):f.box(IV,x+s*4.79,y-.21,.51,.5,.65,3.95)
 f.box(IV,x,y-.21,4.06,10.07,.7,.4)
 for i in range(3):f.box('road:#bdb8ad',x,y-2.66+.2*i,.05+i*.152,14,7.82-.4*i,.153)
 f.box('grass:#56623e',x-10.8,y-2.76,.048,6.86,5.06,.129)
 f.box('leaf:#3d532c',x-9.73,y-2.11,.177,4.93,2.62,1.03)
 net_stone(f,x-9.9,y-4.21)
def plaza(mesh,poses):
 # The mapped parking, tree verges and riverside road remain outside this footprint.
 b=Batch('main-library-plaza',mesh);f=Frame(b,ORIGIN,A)
 def slab(x,y,w,h,c,z=.041):
  f.box('road:'+c,x,y,-.057,w,h,z+.057)
 slab(-21,-17.5,158,35,'#898681',.022)
 slab(40,-44,31,18,'#8e8983',.023)
 slab(72,-6,28,12,'#aea79b',.024)
 for i in range(-11,9):
  for j in range(4):
   x=32+8*(i-5);y=-4.375-8.75*j
   if x<-98 or x>54 or (-73<x<-21 and y>-13):continue
   slab(x,y,7.73,8.49,'#c49781' if (i+j)%2 else '#d7c7ae',.037)
 # Grout lines in the foreground are separate from the broad grey strips.
 for i in range(100):
  f.box('#948777',10.4+i*.468,-16.68,.038,.009,13.52,.003)
 for i in range(29):f.box('#948777',33.65,-23.33+.468*i,.038,46.56,.011,.003)
 for i in range(5):
  for j in range(7):
   slab(27.65+6.14*i,-50.27+4.18*j,5.92,3.99,'#d1c4b3' if (i+j)%2 else '#dbcebb',.045)
 # Leave the path across the centre clear. Low semicircular planting on either side.
 for s in (-1,1):
  for r,z,c in [(7.97,.244,'#968a7b'),(7.64,.255,'#594838'),(7.39,.73,'leaf:#3d542d')]:
   disk=S.Point(34,-34.5).buffer(r,quad_segs=42)
   half=disk.intersection(S.box(35.6 if s>0 else 24,-45,44 if s>0 else 32.4,-24))
   volume(f,half,c,z,.046,c)
 slab(34,-34.5,3.2,16.1,'#bc8e76',.05)
 for arr in poses.values():
  def keep(q):
   x,y=local(q)
   return not (-101<x<57.9 and -35.1<y<3 or 24<x<55.5 and -52.5<y<-34 or 57.9<x<86.6 and -12<y<1)
  arr[:]=[q for q in arr if keep(q)]
 covers(f)
 for i,(a,c,y) in enumerate([(-89,-70,-13),(-12,20.88,-7)]):
  f.box('grass:#55653b',(a+c)/2,y,0,c-a,8,.19)
  f.box('leaf:#465936',(a+c)/2,y-3.34,.19,c-a,1.32,.617)
  f.box('#928c80',(a+c)*.5,y-4.02,.054,c-a,.152,.192)
  if i:
   for x in (a+.04,c-.04):f.box('#928c80',x,y,.051,.141,8.05,.207)
  for j in range(5):
   x=a+3+(c-a-6)*j/4
   poses['tree_camphor_'+str(j%2)].append((*f.p(x,y+sin(j*3.5),.183),j*2.23,.84+.106*cos(j*2.19)))
 for s in (-1,1):
  for i in range(18):
   a=(i/17-.5)*2.34
   poses['shrub'].append((*f.p(34+s*6.26*cos(a),-34.5+6.26*sin(a),.57),i*.94,.84+.1*cos(i)))
 b.flush()
