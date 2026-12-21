"""Eastern teaching complex. Local east/north rotated by .35 rad.
Heights follow the public floor guides and map silhouettes. See EAST8.md.
"""
from math import pi,sin,cos,hypot,atan2
from buildings import Frame,shell
import courts12
from shapely import Polygon,box,Point,LineString,get_parts
from shapely.geometry.polygon import orient
from shapely.affinity import affine_transform
R='wall:#a6493c';W='#ece9da';D='#343e48';G='glass:#405867';H='glass:#658397';M='#adb4b3'
T='#45444c';P='road:#cec4b2'; A=.35;C=cos(A);S=sin(A);L=3.98
def frame(f,x,y,a=0):
 return Frame(f.b,f.p(x,y),f.a+a)
def world(f,g):
 return affine_transform(g,(f.c,-f.s,f.s,f.c,*f.o[:2]))
def mass(f,poly,mat,base,top,roof):
 for p in get_parts(poly):
  if p.area>.005:shell(f.b,orient(world(f,p),1),mat,top,base,roof)
def grid(f,x,y,z,w,h,n,m=2):
 f.panel(G,x,y,z,w,h)
 for i in range(n+1):
  f.box(D,x+w*(i/n-.5),y-.04,z,.069,.114,h)
 for i in range(m+1):
  f.box(D,x,y-.048,z+(h-.055)*i/m,w,.108,.063)
def panes(f,len_,n,style):
 c=len_*.5
 if len_<1.7:return
 if style=='end':
  for k in range(n):
   for i in range(2):f.panel(G,c+(i-.5)*.92,-.015,k*L+1.3,.7,1.45)
  return
 if style=='glass':
  grid(f,c,-.07,.23,len_-.36,n*L-.37,max(2,round(len_/1.48)),n*2)
  for k in range(1,n):f.box('#535d64',c,-.14,k*L-.3,len_-.26,.23,.53)
  return
 cols=max(1,round(len_/4.7));w=len_/cols
 for k in range(n):
  z=k*L
  if style=='wing':
   f.box(W,c,-.09,z+.13,len_,.2,.088)
   f.box(W,c,-.12,z+3.55,len_,.29,.128)
  if style=='hall':
   f.box(W,c,-.11,z+.14,len_,.22,.095)
   grid(f,c,-.055,z+.58,len_-.6,2.68,max(2,int(len_/1.25)))
   f.box('#b3b3ab',c,-.15,z+.47,len_-.35,.39,.105)
   f.box('#dedace',c,-.25,z+3.28,len_-.35,.56,.118)
   continue
  if style=='step':
   f.box(W,c,-.109,z+.06,len_,.22,.133)
   if k>0:
    f.box('#cec6bc',c,-.74,z-.14,len_,1.54,.21)
    f.box(R,c,-1.43,z+.02,len_,.148,.85)
    f.box(W,c,-1.43,z+.87,len_,.206,.108)
    f.box(D,c,-1.43,z+1.063,len_,.056,.057)
   grid(f,c,-.064,z+.59,len_-.39,2.54,max(2,int(len_/1.16)))
   continue
  for i in range(cols):
   x=w*(i+.5);ww=w*(.68 if style=='band' else .80)
   if style=='band':
    f.panel('#e3e0d9',x,-.026,z,ww+.09,L+.008)
    f.box(W,x,-.14,z+.65,ww+.18,.32,.12)
   f.panel(D,x,-.05,z+.792,ww+.107,2.47)
   f.panel((G,H,'glass:#3b505f')[(i+k*2)%3],x,-.079,z+.84,ww,2.37)
   m=W if style=='band' else '#40464b'
   for j in (-1,0,1):f.panel(m,x+ww*.25*j,-.103,z+.82,.056,2.4)
   f.panel(m,x,-.107,z+2.57,ww,.068)
   if style=='wing':f.box('#c9c4b7',x,-.108,z+.69,ww+.21,.275,.115)
 if style in ('wing','step'):
  for i in range(1,cols):
   if i%2==0:f.box(W,w*i,-.133,L,.143,.28,L*(n-1)+.22)
def solar(f,x,y,w,d,h):
 n=int(w/1.05);r=max(1,int(d/2.18))
 for j in range(r):
  v=y-d/2+(j+.5)*d/r
  f.box('#b7bec5',x,v,h+.14,w,1.975,.137)
  for i in range(n):
   u=x-w*.5+(i+.5)*w/n
   f.box('#425480',u,v,h+.274,w/n-.036,1.906,.027)
def flight(f,w,z=.45,n=3):
 for j in range(n):
  d=(n-j)*.37
  f.box('road:#c2bbaf',0,-d*.5,j*z/n,w,d,z/n)
def door(f,w,h,depth):
 # Opening cut from the outline. Glazed doors stand at the back of a deep soffit.
 f.box(P,0,depth/2,.02,w+.09,depth+.1,.37)
 f.box(W,0,depth/2,h,w+.08,depth+.02,.15)
 f.box(D,0,depth,.35,w,.14,h-.3)
 grid(f,0,depth-.1,.43,w-.08,h-.48,6,2)
 for i in range(2):f.box(M,(i-.5)*.22,depth-.222,1.11,.046,.06,.68)
 for s in (-1,1):
  f.box(W,s*w/2,depth/2,.34,.18,depth+.1,h-.25)
 for j in range(4):f.box(W,0,depth*(j+.5)/4,h-.1,w,.115,.13)
 flight(f,w+2,.39,3)
def apron(f,x,y,w,d):
 f.box(P,x,y,-.035,w,d,.072)
 for axis in range(2):
  a,b=(w,d) if not axis else (d,w)
  for k in range(1,round(a/4)):
   u=a*(k/round(a/4)-.5)
   f.box('road:#918f89',x+(0 if axis else u),y+(u if axis else 0),.037,b if axis else .29,.29 if axis else b,.004+axis*.003)
def tower(f,x,y,r,n):
 # Half-round stair enclosures project toward the south.
 poly=Point(x,y).buffer(r,16).union(box(x-r,y,x+r,y+4.35))
 for k in range(n):
  z=k*L
  mass(f,poly,R,z,z+1.17,'#c2bdb2')
  mass(f,poly.buffer(-.21),'glass:#566675',z+1.17,z+L,T)
  mass(f,poly.buffer(.06),W,z+1.094,z+1.23,W)
  mass(f,poly.buffer(.04),W,z+L-.135,z+L,W)
  for j in range(9):
   a=pi*j/8;f.post(D,x+(r-.20)*cos(a),y-(r-.2)*sin(a),z+1.21,2.65,.052,6)
 mass(f,poly,R,n*L,n*L+.43,T)
 f.box(W,x,y+1.81,n*L,.21,6.35,1.47)
def deck(f,x,y,w,d,z):
 f.box('road:#c19370',x,y,z,w,d,.084)
 for i in range(3):
  a=x+(i-1)*5.04
  for j in (-1,1):
   f.box(W,a+j*1.936,y,z+.07,.72,5.1,.57)
   f.box('leaf:#587239',a+j*1.936,y,z+.64,.55,4.9,.2)
  f.box(W,a,y+2.22,z+.07,3.8,.67,.57)
  f.box('leaf:#638744',a,y+2.22,z+.64,3.68,.5,.22)
  f.box('#54a8ac',a-1.33,y,z+.08,.49,4,.43)
  for k in (-1,0,1):
   f.post(D,a+.31,y+k*1.48,z+.07,.76,.061)
   f.post(W,a+.31,y+k*1.48,z+.83,.067,.455)
def vestibule(f):
 courts12.western_lower(f)
def east_lower(f):
 courts12.eastern_lower(f)
 # Entry paving connects the landing to the mapped path.
 f.box('road:#c3bbb1',0,-6.52,-.033,13.96,13.12,.078)
 for j in range(1,9):f.box('road:#aaa49d',0,-1.52*j,.045,13.96,.05,.004)
 for j in range(-4,5):f.box('road:#aaa49d',1.48*j,-6.52,.045, .044,13.12,.003)
def atrium(f):
 for s in (-1,1):
  grid(f,4.38*s,-.052,.44,2.89,11.32,2,6)
  for z in (3.78,7.72):f.box('#3e4952',4.38*s,-.106,z,2.86,.24,.65)
  f.box(D,2.86*s,-.22,0,.354,.51,11.86)
 # Two open levels under the link, seen through the west forecourt.
 f.box(P,0,6.23,.015,5.44,12.49,.374)
 f.box(W,0,6.18,3.88,5.54,12.48,.38)
 f.box(W,0,6.18,7.78,5.54,12.48,.11)
 for y in (1.8,5.3,8.8,12.18):
  for z in (3.74,7.57):f.box(W,0,y,z,5.46,.20,.22)
 for z in (3.78,7.62):f.box(W,0,6.23,z,.18,12.36,.175)
 for x in (-1.24,1.24):f.box(R,x,10.97,4.16,.45,.42,3.59)
 f.box(R,0,11.85,4.16,5.41,.201,.62)
 f.box(W,0,11.85,4.78,5.41,.201,.09)
 for s in (-1,1):f.box(R,2.57*s,3.1,.37,.33,.48,3.53)

 f.box(R,0,-.051,3.93,5.61,.33,.421)
 f.box(W,0,-.039,4.351,5.55,.31,1.249)
 courts12.middle(f)
 for s in (-1,1):
  # Seams at each spandrel and aluminium trim returning around the reveals.
  for z in (3.926,4.812,7.795,8.985):
   f.box('#262c30',s*2.86,-.483,z,.348,.016,.021)
  f.box('#3d4950',s*2.647,-.115,.432,.068,.496,3.491)
  f.box(R,2.488*s,.532,.41,.342,.352,3.147)
 for j in range(3):f.box(W,0,.503+2.251*j,3.555,5.261,.194,.201)

 for j in range(26):f.box(M,.213*(j-12.5),-.216,5.6,.032,.054,.86)
 for j in (-1,1):f.box(M,j*1.636,-.237,5.58,.056,.078,.893)
 f.box(M,0,-.216,6.45,5.51,.055,.062)
 f.box('#dedad0',0,-.375,7.63,5.55,.92,1.58)
 for j in range(4):f.box('#afa687',(-1.5+j)*1.096,-.864,7.64,.027,.034,1.55)
 grid(f,0,-.061,9.28,5.33,2.54,4)
 flight(f,11.66,.39,4)
def wave(f):
 # Staggered, semicircular balcony returns on the north wall of the middle court.
 for k in range(1,5):
  x=16.2-3.69*k;z=L*k
  g=Point(x,21.45).buffer(4.18,20).intersection(box(-20,15,20,22.19))
  mass(f,g,'#c6bcaf',z-.17,z,'#d3cbbd')
  ring=g.difference(g.buffer(-.22)).intersection(box(-20,15,20,19.97))
  mass(f,ring,R,z,z+.91,W)
  mass(f,ring,W,z+.91,z+1.019,W)
def auditorium(f):
 p=Polygon([(-15.44,29.1),(-29.11,34.57),(-32.72,38.95),(-33.01,44.01),(-30.37,53.21),(-25.54,57.35),(-19.1,58.07),(-12.72,56.69),(-4.2,40.36),(-4.2,31.8)])
 p=p.buffer(-2.35).buffer(2.35,quad_segs=6)
 mass(f,p,R,-.06,8.49,W)
 mass(f,p.buffer(.22),W,8.49,8.81,W)
 # Shallow segmented white dome over room 100.
 origin=(-19.4,43.5)
 edge=list(orient(p,1).exterior.coords)
 def q(p,t):return f.p(origin[0]+(p[0]-origin[0])*t,origin[1]+(p[1]-origin[1])*t,8.81+2.02*(1-t*t))
 for a,b in zip(edge,edge[1:]):
  for j in range(1,6):
   t=j/6;v=(j+1)/6
   f.b.put('#eeeae3',[q(a,v),q(b,v),q(b,t),q(a,t)],[(0,1,2,3)])
  f.b.put('#eeeae3',[q(a,1/6),q(b,1/6),q(a,0)],[(0,1,2)])
 p=frame(f,-29.11,34.57,-.38)
 for i in range(2):
  x=3.7+4.56*i;grid(p,x,-.1,1,3.41,4.66,3,3)
  p.box(W,x-2.1,-.129,.51,.364,.39,7.68)
def build(b,d):
 x0,y0=d['position'][:2]
 f=Frame(b,(x0,y0),A)
 plan=affine_transform(Polygon(d['points'],d.get('holes',[])),(C,S,-S,C,-x0*C-y0*S,x0*S-y0*C))
 ds=d['id']=='r17362243';dx=d['id']=='w279306693'
 zones=[]
 def part(x,y,X,Y,n,key):
  nonlocal plan
  crop=box(x,y,X,Y)
  region=plan.intersection(crop)
  plan=plan.difference(crop)
  if n:zones.append((region,n,key))
 if ds:
  part(-70,29.11,-7.4,70,0,'100')
  part(-30,-65,47,-21.3,4,'south')
  part(16,-2.61,28,22.48,2,'link')
  part(24,21,52,37,2,'end')
  part(-20,-21.3,50,53,5,'north')
  auditorium(f)
  # The full-resolution SJTU photograph shows five piers, four dark
  # return doorways, and a vertical inscription on the middle pier.
  courts12.upper(frame(f,-15.39,9.4,-pi/2))
  apron(f,-24,7,16.93,33.9)
  apron(f,-36.09,21.35,7.25,9.87)
  apron(f,6.87,11.71,20.36,18.55)
  for args in [(-9,10,8,33),(13,-8.1,36,8),(12,28,18,8)]:solar(f,*args,L*5+.17)
  for args in [(-17.8,-47.6,21,9),(9.7,-45,23,6),(-10,-30,5,10)]:solar(f,*args,L*4+.17)
 elif dx:
  part(-49,-48,-21.19,-24,4,'end')
  part(-21.19,-50,52,-27.91,3,'terrace')
  part(-45,19,-20.7,48,4,'end')
  part(-20.71,26,42,49,5,'north')
  # The articulated west lobby uses the surveyed chord as its tangent.
  arc=[(-31.53+.021*j*j+.24,j) for j in range(-10,11)]
  lobby=Polygon([*arc,(-20.95,14),(-20.95,-13)])
  plan=plan.difference(box(-40,-16,-21.2,17)).union(lobby)
  part(-37,-16,-21.2,17,2,'vest')
  part(26.78,-7.3,49,7,2,'vest')
  part(26.79,-29,47,29,3,'link')
  zones.append((plan,4,'middle'))
  # Connect the actual arc and wall behind it without the old flat west edge.
  a=frame(f,-31.53,0,-pi/2)
  vestibule(a)
  east_lower(frame(f,45.27,-.39,pi/2))
  apron(f,-38.84,0,13.81,20.63)
  for args in [(-30.6,34,14,5),(1.4,35,40,10)]:solar(f,*args,L*(4 if args[0]<-21 else 5)+.18)
  deck(f,4,-34,31,10.4,L*3+.05)
  for x,y,n in [(15.98,21,5),(16.98,-11.79,4),(16.1,-45.8,3)]:tower(f,x,y,2.41,n)
  for x in (-17.83,29.43):
   for y in (-18.7,18.7):
    f.box('glass:#7997a7',x,y,L*3+.15,3.44,17,.148)
    for i in range(5):
     u=y-8.21+i*4.11
     for side in (-1,1):f.box(R,x+side*1.58,u,0,.29,.53,L*3+.19)
    for k in range(1,4):
     f.box('#b2bfcc',x,y,L*k-.21,3.41,16.7,.28)
     for side in (-1,1):
      f.box(W,x+side*1.57,y,L*k-.09,.16,16.71,.17)
      f.box(R,x+side*1.57,y,L*k+.08,.15,16.71,.78)
    for j in range(-4,5):f.box(M,x,y+j*1.9,L*3+.27,3.51,.056,.134)
 else:
  part(-60,-86,48,-51.98,2,'fan')
  part(-60,-52,48,-36.92,3,'south')
  part(-50,56.86,55,98,5,'four')
  part(-46,17.58,49,40,4,'wave')
  part(-50,-22.04,50,-1.56,4,'two')
  zones.append((plan,3,'link'))
  a=frame(f,-18.77,7.23,-pi/2-.095)
  atrium(a)
  wave(f)
  apron(f,-29.47,7.65,21.27,17.39)
  apron(f,9.77,8.58,30,24.92)
  for x,y,n in [(25.64,-18.65,4)]:tower(f,x,y,2.4,n)
  solar(f,6.5,62.41,60,5.2,L*5+.20)
  solar(f,-5,27.86,45,5.6,L*4+.14)
  solar(f,36,26.72,15,6.9,L*4+.14)
  solar(f,-.61,-8.45,49,6.1,L*4+.14)
  for x,y,h in [(-10.23,45.3,2.8),(11.94,-27.36,6.25)]:
   f.box('glass:#8294a4',x,y,12.74,h,23,.184)
   for k in range(-4,5):f.box(M,x,y+k*2.53,12.92,h+.21,.082,.091)
 for region,n,key in zones:
  h=L*n+.12
  roofs= T
  if key=='vest':roofs='grass:#506536'
  for poly in get_parts(region):
   if poly.area<.15:continue
   poly=orient(poly,1)
   # The front openings are clipped to reveal recessed soffits and doors.
   inset=None
   if ds and key=='north':
    inset=box(-18,1.36,-12.732,3.385)
    for i in range(1,4):
     inset=inset.union(box(-18,1.36+i*4.68,-12.732,3.385+i*4.68))
    z=3.797
   if dx and key=='vest':
    if poly.centroid.x<0:
     inset=box(-37,-2.02,-27.28,2.02);z=3.058

    else:inset=box(40.38,-3.461,49,2.681);z=5.893
   if not dx and not ds and key=='link':
    inset=world(Frame(None,(-18.77,7.23),-pi/2-.095),box(-2.70,-2,2.70,14));z=7.84
   if inset is not None and poly.intersects(inset):
    mass(f,poly.difference(inset),R,-.03,z,R)
    if ds:
     # The western return of the stair block is one floor lower than
     # the adjoining bays. The solar array stays on the deep roof behind.
     low=box(-25,-10.01,-13.09,-.36)
     mass(f,poly,R,z,16.085,roofs)
     mass(f,poly.difference(low),R,16.085,h,roofs)
    elif dx and poly.centroid.x<0:
     # The cap floats above an open clerestory. Under it one can see the
     # higher window wall behind the projecting crescent.
     mass(f,poly,R,z,6.63,roofs)
     mass(f,poly.difference(box(-36,-10,-25.85,10)),R,6.63,h,roofs)
    else:mass(f,poly,R,z,h,roofs)
   else:mass(f,poly,R,-.044,h,roofs)
   for ring in [orient(poly,1).exterior,*orient(poly,1).interiors]:
    for (x,y),(X,Y) in zip(ring.coords,list(ring.coords)[1:]):
     w=hypot(X-x,Y-y)
     if w<.08:continue
     m=(x+X)/2;v=(y+Y)/2
     s=frame(f,x,y,atan2(Y-y,X-x))
     if not (key=='vest' or (ds and key=='north' and m<-15)):
      s.box(W,w/2,0,h,w,.214,.162)
     if key=='vest' or (key=='north' and ds and m<-15 and 0<v<20):continue
     if dx and -21.5<m<-20.7 and abs(v)<9:
      grid(s,w/2,-.109,8.5,w-.05,6.8,max(2,round(w/1.18)),4)
      s.box(R,w/2,-.174,11.50,w,.22,.68)
      s.box(W,w/2,-.205,11.42,w,.27,.113)
      s.box(W,w/2,-.205,12.19,w,.27,.113)
      for i in (-1,1):s.box(W,w/2+i*w*.29,-.227,8.47,.153,.256,7.56)
      continue
     if key=='fan':
      if w>8:s.panel(G,w/2,-.053,5.3,w*.69,.37)
      continue
     if not dx and not ds and -21<m<-16 and -1.63<v<18:continue
     if not dx and not ds and key=='link' and -8<m<-4 and -1<v<16:
      grid(s,w*.5,-.04,8.39,w-.15,3.17,round(w/1.63))
      for a,b in [(0,4.93),(10.52,w)]:
       if b>a:grid(s,(a+b)*.5,-.047,.4,b-a,7.42,round((b-a)/1.6),4)
      continue
     # Keep cladding off internal joins.
     test=Point(m+(Y-y)*.12/w,v-(X-x)*.12/w)
     if any(other.contains(test) for other,_,_ in zones if other is not region):continue
     if key=='link':style='glass'
     elif w<5.3:style='end'
     elif key=='end':style='hall'
     elif X-x>w*.9 and w>13:style='band' if key=='four' or (ds and m<-4) else 'step'
     elif abs(Y-y)>w*.90 and w<10:style='end'
     else:style='wing'
     panes(s,w,n,style)
def middle_collision(d):
 f=frame(Frame(None,d['position'][:2],A),-18.77,7.23,-pi/2-.095)
 cut=world(f,box(-2.33,-2,2.33,14))
 g=Polygon(d['points'],d.get('holes',[])).difference(cut)
 return [[list(pt) for pt in p.exterior.coords[:-1]] for p in get_parts(g) if p.area>.01]
