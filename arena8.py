"""Huo Ying Dong Sports Center. Roof height from the sports department.
Orientation and the displaced white canopy from the official oblique map."""
from math import *
from buildings import Frame
from hall8 import windows,frame,sector
from environment import Kit
import random
O=(-971.563,408.844)
A=-.45
al='#c9ccd0';edge='#f0ede6';slate='#717b84';glass='glass:#668490';sil='#a4a8ac'
def rim(t):
 # Different radii at opposite ends of the arena
 return ((65 if cos(t)>0 else 66.4)*cos(t),52.85*sin(t)*(1+.089*cos(t)))
def roof(f):
 # Seamed membrane pillows over spherical cap. Crest 29.341 m.
 n,m=300,54
 verts=[];faces=[]
 def pos(t,v):
  a=v*pi/2
  x=cos(t)*sin(a);y=sin(t)*sin(a)
  # Radial air cushions taper toward the crown. The lobes follow
  # meridians up from the perimeter, without intersecting roof ribs.
  lobe=(.5+.5*cos(30*t))**.47
  rise=sin(a)**.91
  bulge=rise*(.97*lobe-.34)*(.51+.49*sin(a))
  h=16.33+11.719*max(0,cos(a))**.683+1.292*(1-v**3.08)*(.51+.49*lobe*rise)
  return f.p(17+43.21*x+bulge*cos(t),44.51*y+bulge*sin(t),h)
 for j in range(m):
  for i in range(n):verts.append(pos(i*tau/n,(j+1)/m))
 verts.append(pos(0,0))
 for i in range(n):faces.append((len(verts)-1,i,(i+1)%n))
 for j in range(m-1):
  for i in range(n):
   u=j*n+i;v=j*n+(i+1)%n
   faces.extend([(u,u+n,v+n),(u,v+n,v)])
 f.b.put('#f6f5ee',verts,faces)
 # Thin welded seams at the valleys between inflated strips.
 for i in range(30):
  t=(i+.5)*tau/30
  def at(t,v):
   x,y,z=pos(t,v)
   return (x+.009*cos(t+f.a),y+.009*sin(t+f.a),z+.013)
  for j in range(4,m):
   f.b.put('#d4d4ce',[at(t+s*.0012,v/m) for s,v in [(-1,j),(-1,j+1),(1,j+1),(1,j)]],[(0,1,2,3)])
 # Grey wing and skylight infills
 for i in range(144):
  t=i*tau/144;u=(i+1)*tau/144
  def top(t,factor,h):return f.p(*[p*factor for p in rim(t)],h)
  f.b.put('#9e9d99',[f.p(0,0,16.42),top(t,1.021,16.42),top(u,1.021,16.42)],[(0,1,2)])
  f.b.put(al,[top(t,1.021,15.01),top(u,1.021,15.01),top(u,1.021,16.62),top(t,1.021,16.62)],[(0,1,2,3)])
  f.b.put(edge,[top(t,1.021,16.63),top(u,1.021,16.63),top(u,1.002,16.63),top(t,1.002,16.63)],[(0,1,2,3)])
  f.b.put('#858585',[top(t,1.021,15.01),top(t,.93,15.01),top(u,.93,15.01),top(u,1.021,15.01)],[(0,1,2,3)])
 for y in range(-46,47):
  d=65*sqrt(1-(y/53)**2)
  f.box('#888a8b',-d/2,y,16.42,d,.036,.025)
 for s in (-1,1):
  x0,y0=-46,37*s
  for i in range(7):
   v=[f.p(x0+2*j,y0,16.46) for j in (i,i+.92)]+[f.p(x0+2*j,y0+s*(j+1)*1.31,16.46) for j in (i+.92,i)]
   f.b.put('glass:#3e5368',v,[(0,1,2,3) if s>0 else (3,2,1,0)])
def palms(f):
 # Two short rows at the entry, no other substitutions of campus trees.
 g=Kit();rnd=random.Random(125)
 for sign in (-1,1):
  for j in range(6):
   t=sign*(.205+j*.06);x,y=67*cos(t),67*sin(t)
   z=rnd.uniform(6.3,8.7)
   for k in range(13):
    g.rod('#786353',f.p(x,y,z*k/13),f.p(x,y,z*(k+1)/13),.195,.138,8)
   for i in range(24):
    a=i*2.4;L=rnd.uniform(1.4,2.38);h=rnd.uniform(-1.95,.76)
    def v(t,r=0,d=0):
     return f.p(x+L*cos(a)*t-sin(a)*r,y+L*sin(a)*t+cos(a)*r,z+h*t+3.92*t*(1-t)+d)
    for k in range(6):
     u=k/6;e=u+.166667
     g.rod('#66734b',v(u),v(e),.035,.021,4)
     for s in (-1,1):
      for r in range(3):
       q=u+r*.0554;w=.47*(1-q)**.5
       g.add(rnd.choice(['leaf:#445738','leaf:#596a42','leaf:#465b3c']),[v(q),v(q+.05),v(q+.172,w*s,-.23),v(q+.134,w*s,-.214)],[(0,1,2),(0,2,3)])
 for m,v,fa in g.parts():f.b.put(m,v,fa)
def portal1a(g):
 # 1A is the entrance the guided view reaches after passing the palms.
 from campusletter12 import place
 from gates9 import trim
 p=frame(g,0,0,pi/2)
 # Project slightly past the neighbouring faceted panels to form the soffit.
 p.box('#aaaaa6',0,-61.67,.085,8.232,.621,5.43)
 p.box('#6c7070',0,-62.005,.081,4.773,.048,3.909)
 p.box('#c5c6c3',0,-62.051,2.946,4.86,.115,1.074)
 windows(p,0,-62.06,.115,4.766,2.861,6,1,['glass:#596164','glass:#455554'])
 p.box('#9fa6a7',0,-62.188,2.481,4.803,.119,.073)
 for k in (-1,1):
  p.box('metal:#c9ccc8',k*.118,-62.219,1.024,.041,.061,.739)
  p.box('#bfc1bd',k*2.435,-62.302,.089,.242,.91,4.089)
 p.box('#c3c5c1',0,-62.32,4.098,5.121,1.11,.174)
 place(p,'gym1a',0,-62.111,3.218,.931,.564,'enamel:#173a4a','#1f2c32',.032)
 p.box('road:#9d9b96',0,-64.897,.052,5.092,5.91,.104)
 for k in (-2.17,-.534):
  for j in range(6):
   p.post('metal:#a8acaa',k,-62.82-j*.95,.149,.82,.023,8)
  for z in (.422,.681,.974):trim(p,'metal:#b5b9bb',(k,-62.819,z),(k,-67.597,z),.024,8)
 for t in (3.416,4.501,5.571):
  p.box('#cccac2',t,-62.313,.17,.949,.588,1.34)
  for j in range(7):p.box('#8b8d89',t,-62.616,.474+j*.084,.695,.032,.029)
 for j in range(30):p.box('#6f7271',0,-62.108-j*.265,5.381,7.179,.042,.054)
 for j in (0,1,2):
  for s in (-1,1):p.post('light:#ddded4',s*1.798,-63.184-2.136*j,5.352,.055,.084,10)
def build(b,d):
 f=Frame(b,O,A);roof(f)
 n=84
 for i in range(n):
  a=(i-.5)*tau/n;c=(i+.5)*tau/n;x,y=rim(a);u,v=rim(c)
  F=frame(f,x,y,atan2(v-y,u-x));w=hypot(v-y,u-x);l=w/2
  back=abs(i-42)<10
  F.box('#c1c3c3',l,1.05,-.04,w+.048,2,15.5)
  if back or min(i,n-i)<2:
   windows(F,l,.003,.21,w-.46,5.18,4,3,[glass,'glass:#799098'])
   F.box(sil,l,-1.24,5.37,w+.17,2.78,.17)
   for k in range(12):F.box(al,l+w*(k-5.5)/12,-1.33,5.52,.105,2.7,.097)
  else:
   windows(F,l,.012,1.08,2.16,3.14,2,2,[glass])
   F.panel(slate,l,.004,4.48,2.24,.42)
  centre=min(i,n-i)<=4
  if centre:
   windows(F,l,-.139,5.79,w-.033,3.692,3,2,['glass:#69838b','glass:#536d7a'])
   F.box('#e4e2da',l,-.131,9.466,w+.062,.46,5.64)
   for j in range(3):
    F.box('#c5c7c1',(j+.115)*w/3,-.371,9.47,.029,.024,5.64)
  else:F.panel('glass:#404f58',l,.001,5.9,w,9.27)
  for j in range(0 if centre else 15):
   h=6.16+.573*j
   F.box('#bec2c3',l,-.363,h,w+.07,.682,.133)
   F.box('#e2e4e4',l,-.706,h,w+.075,.038,.139)
  for x0 in ( (.085,) if centre else (.085,l) ):
   F.box(al,x0,-.287,5.65,.135,.87,3.832 if centre else 9.51)
  F.box('#d3d2ce',.086,-.049,.03,.185,.23,5.73)
  if back:
   F.box('#dadbd8',.065,-.55,.04,.18,1.31,14.92)
 # Pair of raised bridges and their curved landings
 for s in (-1,1):
  g=frame(f,0,0,.78*s)
  g.box(al,56.1,0,5.51,10.92,10.6,9.46)
  g.box('#dfded7',59,0,14.94,9.51,10.88,.42)
  windows(frame(g,0,0,pi/2),0,-61.61,6.53,9.35,6.58,6,3)
  g.box(edge,68.4,0,5.42,17.43,7.44,1.114)
  for y in (-3.63,3.63):
   g.box('glass:#94aab1',69,y,6.52,16,.12,.96)
   for k in range(11):g.box(slate,61.6+k*1.49,y,6.41,.072,.072,1.23)
   g.box(slate,69,y,7.58,16,.11,.098)
  for x in (62.12,66.34,76):
   for y in (-3,3):
    g.post('metal:#b9b9b5',x,y,.044,5.43,.445,28)
    for z in (.08,2.7,5.36):g.post('#8e9695',x,y,z,.017,.449,28)
  if s>0:portal1a(g)
  # Circular stair, opening towards the sign.
  sector(g,edge,76.8,0,.1,8.88,0,tau,5.49,1.07,48)
  sector(g,'glass:#94aab1',76.8,0,8.68,8.83,-.9,3.91,6.56,.985,32)
  sector(g,slate,76.8,0,8.68,8.88,-.9,3.91,7.545,.104,32)
  for j in range(38):
   y=s*(19.97-j*.405);g.box('road:#b7b4af',76.7,y,.042,7.87,.41,.17*(j+1))
  # Opposite side external flight flanking the glazed rear.
  for j in range(34):
   g2=frame(f,-47,s*32,pi+s*.39)
   g2.box('road:#b6b4ac',13.63-.396*j,0,.006, .404,5.56,.168*(j+1))
 # Foreground name frame, canopy and entry garden
 p=frame(f,0,0,pi/2)
 from campusletter12 import place
 # Four central bays stay open to the full width of the canopy.
 # Only the upper two horizontal rails continue across the opening.
 for j in range(9):
  z=7.837 if abs(j-4)<2 else .067
  p.box('#e2e3e2',(j-4)*3.34,-79.2,z,.497,.47,10.643-z)
 for j in range(4):
  z=.684+2.478*j
  if j==3:p.box('#e3e5e4',0,-79.2,z,27.16,.52,.412)
  elif j:
   for s in (-1,1):p.box('#e3e5e4',s*10.026,-79.2,z,6.886,.52,.412)
 p.box('#e3e5e4',0,-79.2,10.593,27.16,.52,.491)
 for j in range(7):
  for h in (8.996,9.678):p.box('#949b9f',(j-3)*3.34,-79.487,h,.266,.146,.066)
 place(p,'fok',-.039,-79.564,8.669,22.049,1.867,'enamel:#223662','#4f5660',.169)
 for s in (-1,1):
  p.box('#976651',s*15.74,-79.1,.022,18.96,6.43,.365)
  p.box('#b79077',s*15.74,-79.1,.381,19.03,6.52,.061)
  p.box('grass:#70934a',s*15.74,-79.1,.438,18.86,6.19,.059)
  p.box('leaf:#576c36',s*15.74,-77.46,.496,18.77,1.721,.569)
  from humanities10 import low_bush
  for j in range(22):
   x=s*(6.937+j*.831)
   low_bush(p,x,-80.973+.126*sin(j*2.47),.426,.617+.08*cos(j),['leaf:#506738','leaf:#4b522d','leaf:#602f2e','leaf:#543436'][(j//5)%4],7)
  p.box(al,s*6.22,-72.08,7.521,.276,14.972,.408)
  p.post('metal:#d3d4cc',s*18.36,-82.7,.02,3.74,.063,12)
  p.post(edge,s*18.36,-82.7,3.75,.127,.344,18)
  p.post('#a2a7a5',s*18.36,-82.7,3.872,.047,.355,20)
 # Thin supports below the gridded glass roof.
 for i in range(11):
  p.box(al,0,-65.003-1.399*i,7.486,12.633,.153,.331)
  if i<10:
   for j in range(5):p.box('glass:#99afb5',(j-2)*2.436,-65.71-i*1.399,7.797,2.39,1.29,.031)
 for j in range(4):p.box('#969b9e',(j-1.5)*2.436,-72.03,7.585,.081,14.10,.234)
 p.box('#969b9e',0,-79.093,7.501,12.66,.221,.287)
 palms(f)
 # Ring paving. Two distinct radii at the end courts.
 for x,r,R,a,u,N in [(0,59,116,-.897,.885,14),(0,58,93,2.39,3.88,8)]:
  sector(f,'road:#c4bdb0',x,0,r,R,a,u,-.056,.105,72)
  for j in range(N):
   rad=R-.8-j*(3.66 if x==0 and N==14 else 3.1)
   sector(f,'road:#797e82',x,0,rad-.64,rad,a,u,.049,.008,62)
  for i in range(1,53):
   t=a+(u-a)*i/53
   sector(f,'road:#a39e96',x,0,r,R,t,t+.00061,.05,.003,1)
