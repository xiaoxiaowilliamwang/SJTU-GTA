"""Third canteen precinct. Coordinates in metres. See THIRD11.md for sources."""
from math import *
from random import Random
import shapely as S
from buildings import Batch,Frame,tess,glyph
from shopletters12 import dining, sign as shop_sign
from main_library import volume,edge
from environment import Kit
from luckin_shape import deer,english
O=(-139.911,365.971)
A=atan2(.36,.933)
def local(p):
 x,y=p[0]-O[0],p[1]-O[1]
 return x*cos(A)+y*sin(A),y*cos(A)-x*sin(A)
def world(u,v):
 return [round(q,3) for q in Frame(None,O,A).p(u,v)[:2]]
def east(b,u=31):return Frame(b,world(u,0),A+pi/2)
W='#e7e6e1';M='#b8bdba';D='#303536';G='glass:#33464b';T='#797c7b';R='#742e3e';SIL='#d2d4cf';L='#eff1f3';ROOF='#79a7a4'
def skin(f,m,*pts):
 f.b.put(m,[f.p(*p) for p in pts],[tuple(range(len(pts)))])
def beams(f,m,p,q,r):
 g=Kit();g.rod(m,f.p(*p),f.p(*q),r,n=8,cap=True)
 for mat,v,fs in g.parts():f.b.put(mat,v,fs)
def grid(f,x,y,z,w,h,n,rows=(),glass=G,door=False):
 f.panel(glass,x,y,z,w,h)
 for i in range(n+1):
  u=x+w*(i/n-.5)
  f.box(SIL,u,y-.038,z,.062,.083,h)
  if door and i%2:
   for a in (-.063,.063):f.box(M,u+a,y-.126,z+.85,.023,.055,.63)
 for dz in (.025,*rows,h-.025):f.box(M,x,y-.044,z+dz,w,.089,.056)
def sign(f,poly,x,y,z,s,c,m,depth):
 def pt(p,d):return f.p(x+(p[0]-c)*s,d,z+(23.79-p[1])*s)
 for part in S.get_parts(poly.buffer(0)):
  v=[pt(p,y) for t in tess(part) for p in t[::-1]]
  f.b.put(m,v,[(i,i+1,i+2) for i in range(0,len(v),3)])
  for ring in [part.exterior,*part.interiors]:
   for a,b in zip(ring.coords, list(ring.coords)[1:]):
    f.b.put(D if m==L else m,[pt(a,y),pt(b,y),pt(b,y+depth),pt(a,y+depth)],[(0,1,2,3)])
def letters(f,s,x,y,z,h,c,spacing=1.15):
 # Raised metal letters. Only exposed contours need edge strips.
 f.label(c,s,x,y,z,h,spacing)
 for index,ch in enumerate(s):
  ox=x+h*(index-(len(s)-1)/2)*spacing
  edges=set()
  for tri in glyph(ch):
   for a,b in zip(tri,tri[1:]+tri[:1]):
    if (b,a) in edges:edges.remove((b,a))
    else:edges.add((a,b))
  for a,b in sorted(edges):
   def pt(q,d):return (ox+h*q[0],y+d,z+h*q[1])
   skin(f,D if c==L else '#5e2627',pt(a,0),pt(a,.101),pt(b,.101),pt(b,0))
def cafe_doors(f,x,z,width):
 # Two leaves recessed from the curtain wall. The two entrances have
 # different sill heights and frame pitches. Handles return to the glass.
 B=f.box
 half=width*.5
 for sign in (-1,1):
  u=x+sign*half
  B('#394342',u,.022,z,.091,.283,2.626)
  B('#b6b9b6',u,-.134,z+.036,.041,.027,2.54)
  cx=x+sign*(half*.5)
  B('glass:#1d2d31',cx,.137,z+.031,half-.018,.034,2.555)
  for a in (x+sign*.027,u-sign*.058):B('#242c2b',a,.082,z,.039,.081,2.598)
  for a in (.018,2.49):B('#303432',cx,.071,z+a,half,.074,.095)
  for a in (.142,2.348):B(M,u-sign*.123,.039,z+a,.088,.034,.115)
  a=x+.117*sign
  B('#855034',a,-.074,z+.775,.071,.073,1.102)
  B('#aa7350',a,-.115,z+.79,.054,.012,1.072)
  for k in (.893,1.715):B('#a3a49d',a,.004,z+k,.043,.188,.046)
  B('#d9ded6',a,-.126,z+1.348,.079,.012,.105)
  B('#626f78',a,-.136,z+1.36,.056,.01,.082)
 B('#454947',x,.024,z+2.582,width,.303,.058)
 B('#c8c6b8',x,.011,z+.017,width,.29,.034)
 # In the capture a small dark notice is fixed to the left-hand door.
 f.panel('#9eafaa',x-half*.563,.1,z+1.446,.466,.59)
 f.panel('#273638',x-half*.563,.091,z+1.461,.435,.56)
 for i,l in enumerate((.21,.28,.18,.26)):f.panel('#9aada7',x-half*.563,.084,z+1.585+i*.093,l,.026)
def dotted_glass(f,a,b,z):
 # Two staggered rows of white manifestation dots, as on the east windows.
 for i in range(1,int((b-a)/.068)):
  x=a+i*.068
  for j in (0,1):
   h=z+.043*j;u=x+.031*j;r=.012+.002*j
   skin(f,'#dce4e1',(u-r,-.033,h),(u,-.033,h-r),(u+r,-.033,h),(u,-.033,h+r))
def steps(f,x,y,w):
 for j in range(3):
  f.box('#9a9a94',x,y-.17-.34*j,.045,w,.339,.128*(3-j))
  f.box('#555653',x,y-.34-.34*j,.105+.128*(2-j),w,.014,.025)
  f.box('#b8bbb5',x,y-.342-.34*j,.164+.128*(2-j),w,.018,.012)
  for k in range(1,round(w/1.37)):
   u=x+w*(k/round(w/1.37)-.5)
   f.box('#666864',u,y-.169-.34*j,.174+.128*(2-j),.008,.333,.004)
   f.box('#706e65',u,y-.346-.34*j,.049+.128*(2-j),.006,.012,.102)
  for k in range(3):f.box('#686963',x,y-.282-.34*j+.025*k,.176+.128*(2-j),w,.009,.003)
def coffee(b):
 f=east(b);B=f.box
 # Hypotenuse against the dining hall, glazed roof sloping to the pond.
 top=lambda x:5.36+.271*x
 skin(f,'glass:#7897ab',(0,0,top(0)),(16.4,0,top(16.4)),(0,17.5,10.05))
 # The three main fan beams run from the diagonal to the outside
 # corners of the glazed section. Keep the thinner glazing bars behind.
 def on_roof(x,y,h=.025):return (x,y,5.36+.271*x+.268*y+h)
 for i in range(1,12):
  x=16.4*i/12;y=17.5*i/12
  beams(f,'#788994',on_roof(x,0),on_roof(x,17.5-y),.022)
  beams(f,'#788994',on_roof(0,y),on_roof(16.4-x,y),.022)
 for x,y in ((0,0),(8.2,0),(0,8.75)):
  beams(f,'#92665e',on_roof(8.2,8.75,.073),on_roof(x,y,.073),.079)
 beams(f,'#986d65',on_roof(0,17.5,.093),on_roof(16.4,0,.093),.096)
 for a,k in [(0,8.2),(8.2,16.4)]:
  for j in range(6):
   x=a+j*(k-a)/6;l=(k-a)/6
   entry=a==0 and j>=4
   if not entry:
    skin(f,('glass:#253337','glass:#243136','glass:#26383c')[j%3],(x,0,.4),(x+l,0,.4),(x+l,0,3.08),(x,0,3.08))
    B('#90968e',x+l/2,-.022,.502,l-.072,.037,.041)
   if not (a==0 and j==5):B('#4b514e',x,-.028,.4,.108,.092,top(x)-.55)
   skin(f,'glass:#3d5364',(x,0,3.08),(x+l,0,3.08),(x+l,0,top(x+l)),(x,0,top(x)))
   low=3.08 if a==0 and j==5 else .4
   B(SIL,x,-.048,low,.072,.128,top(x)-low)
   B('#f7f3e8',x-.026,-.116,low,.013,.009,top(x)-low-.156)
  for z in (3.1,4.31,5.55,6.78,8.03):
   x=max(a,(z-5.36)/.271)
   if k>x:
    B(M,(x+k)*.5,-.075,z,k-x,.099,.058)
    B('#6d7574',(x+k)*.5,-.046,z-.021,k-x,.064,.019)
  end=k if a>0 else 8.2*4/6
  B(M,(a+end)/2,-.073,.449,end-a,.102,.054)
  dotted_glass(f,a+.119,end-.1,1.732)
 cafe_doors(f,8.2*5/6,.43,8.2/3)
 B('#2c3535',8.069,-.031,1.54,.098,.101,.226)
 for x in (0,8.2,16.4):
  B(W,x,-.08,0,.49,.57,top(x)+(.95 if x<10 else .16))
  if x<10:B(M,x,-.414,top(x)-.4,.23,.138,.81)
 skin(f,W,(0,-.13,5.17),(16.4,-.13,top(16.4)-.19),(16.4,-.13,top(16.4)+.37),(0,-.13,5.73))
 beams(f,M,(0,-.135,5.74),(16.4,-.135,top(16.4)+.38),.053)
 # The end post carries a narrow perpendicular dark blade and
 # the first pane north of the door has a small, pale poster.
 B('#202629',-.072,-.446,2.827,.247,.152,.917)
 B('#161e20',.085,-.429,2.827,.041,.1,.917)
 for z in (2.95,3.6):B('#474d4b',-.06,-.314,z,.18,.203,.034)
 f.panel('#9bafb1',8.893,-.024,1.297,.687,1.022)
 f.panel('#788d8e',8.893,-.029,1.43,.581,.696)
 B(T,8.22,-.27,0,16.26,.75,.43);steps(f,8.2,-.645,16.3)
 B('#743638',6.833,-.399,.432,2.46,.48,.018)
 for j in range(3):
  B('#843c3b',6.833,-.815-.34*j,.046+.128*(3-j),2.42,.337,.011)
  B('#733234',6.833,-.989-.34*j,.049+.128*(2-j),2.42,.013,.126)
 # Stainless steel skirt and small rim to the red carpet.
 for x in (0,8.2,16.4):
  B('#b4af9f',x,-.089,.432,.506,.578,.129)
 for i in range(3):
  for s in (-1,1):B('#733333',6.833+s*1.201,-.815-.34*i,.062+.128*(3-i),.019,.34,.005)
 # The street photo has 20/21/21-pixel gaps between letter centres.
 for ch,u,w in zip('瑞幸咖啡',(2.808,3.668,4.571,5.474),(.497,.528,.491,.515)):
  shop_sign(f,'瑞幸'+ch,'enamel:#f2f4f6','metal:#273039',u,-.245,3.437,w,.543,.166)
 sign(f,S.from_wkt(english),12.27,-.225,3.72,.0474,90,L,.126)
 disk=S.Point(16.365,23.79).buffer(14.76,quad_segs=32)
 mark=S.from_wkt(deer).buffer(0)
 sign(f,disk.union(mark),12.27,-.26,5.43,.0601,16.365,'#132784',.115)
 sign(f,disk.difference(mark),12.27,-.28,5.43,.0601,16.365,L,.023)
 # Lake side has its own door and the lettering is in the opposite order.
 f=Frame(b,O,A);B=f.box
 high=lambda x:5.36+(31-x)*.268
 for j in range(12):
  x=13.5+j*17.5/12;l=17.5/12
  if j not in (6,7):skin(f,'glass:#243239',(x,0,1.33),(x+l,0,1.33),(x+l,0,3.97),(x,0,3.97))
  skin(f,'glass:#394e60',(x,0,3.97),(x+l,0,3.97),(x+l,0,high(x+l)),(x,0,high(x)))
  low=3.97 if j==7 else 1.33
  B('#505855',x,-.021,low,.105,.071,high(x)-low-.14)
  B(SIL,x,-.04,low,.071,.12,high(x)-low)
 cafe_doors(f,22.25+17.5/12,1.36,17.5/6)
 for a,k in ((13.5,22.25),(22.25+17.5/6,31)):
  B(SIL,(a+k)*.5,-.074,1.383,k-a,.078,.054)
 for z in (3.98,5.12,6.36,7.6,8.84):
  x=min(31,31-(z-5.36)/.268)
  B(SIL,(13.5+x)/2,-.075,z,x-13.5,.079,.057)
 for x in (13.5,22.25,31):B(W,x,-.076,0,.48,.39,high(x)+.5)
 B(T,22.25,0,0,17.5,.35,1.36)
 skin(f,W,(13.5,-.12,high(13.5)-.14),(31,-.12,5.22),(31,-.12,5.78),(13.5,-.12,high(13.5)+.42))
 beams(f,M,(13.5,-.14,high(13.5)+.42),(31,-.14,5.78),.054)

 # Recover the wordmark order on the higher, water-facing curtain wall.
 for ch,u,w in zip('瑞幸咖啡',(25.11,26.027,26.97,27.92),(.524,.56,.521,.546)):
  shop_sign(f,'瑞幸'+ch,'enamel:#f2f4f6','metal:#273039',u,-.259,4.267,w,.571,.172)
 sign(f,S.from_wkt(english),17.93,-.26,4.57,.0485,90,L,.126)
 sign(f,disk.union(mark),17.93,-.26,6.17,.06,16.365,'#132784',.115)
 sign(f,disk.difference(mark),17.93,-.28,6.17,.06,16.365,L,.023)
 # White plant decals visible through the space between the tree and the
 # terrace window. Simplified stems and branching leaf veins, no extra type.
 def ink(a,b,w=.008):
  u,z=a;v,h=b;scale=w/max(.001,hypot(v-u,h-z))
  dx=(h-z)*scale;dz=(u-v)*scale
  skin(f,'#c7ccc5',(u-dx,-.082,z-dz),(u+dx,-.082,z+dz),(v+dx,-.082,h+dz),(v-dx,-.082,h-dz))
 for i in range(6):
  x=14.22+i*17.5/12
  z=1.49
  for j,side in enumerate((-1,1,-1,1)):
   h=1.56+j*.389+.16*cos(i*3+j)
   p=(x,h);tip=(x+side*(.54+.11*cos(3*i+j)),h+.52+.16*sin(i*3+j))
   ink((x,z),p,.013);z=h
   ink(p,tip)
   for flank in (-1,1):
    def leaf(t):
     bulge=flank*.17*sin(pi*t)
     return x+t*(tip[0]-x)+bulge,h+t*(tip[1]-h)-side*bulge
    for k in range(6):ink(leaf(k/6),leaf((k+1)/6))
    for t in (.25,.57):ink((x+t*(tip[0]-x),h+t*(tip[1]-h)),leaf(t+.186),.005)
def bay(f,x,h):
 # Projecting, splayed jambs, continuous caps.
 for z in (5.06,5.18+h):f.box(M,x,-.34,z,1.84,.76,.116)
 # Each front has a short fanlight over the pair of opening panes.
 # The bottom sash has an inner metal liner. No full-height thirds.
 row=[h-.427] if h<2.1 else [1.01,h-.483]
 if h>3.2:row.insert(1,(1.01+h-.483)*.5)
 grid(f,x,-.59,5.169,1.19,h,1,row)
 f.box(SIL,x,-.633,5.177,.053,.082,h-.46)
 for a in (-.529,-.044,.044,.529):f.box(M,x+a,-.685,5.217,.039,.028,row[0]-.102)
 for dz in (.046,row[0]-.058):f.box(M,x,-.687,5.17+dz,1.079,.033,.034)
 for side in (-1,1):
  a=(x+.82*side,0);k=(x+.6*side,-.59)
  if side==1:a,k=k,a
  sub,l=edge(f.b,f.p(*a),f.p(*k));grid(sub,l/2,0,5.17,l,h,1,[h-.53])
 f.box('#958f84',x,-.008,3.94,.018,.02,1.115)
def wing(f,start,end,off=0):
 B=f.box
 for a in range(2):
  w=(end-start)*.5;x=start+(a+.5)*w
  # Distinct narrow ends and broad centre panes on Wenjun Road.
  grid(f,x,-.035,.34,w-.25,3.68,1,[2.58],'glass:#243131')
  for d in (-.301,0,.301):
   B(SIL,x+d*w,-.081,.34,.084,.11,3.69)
  for dz in (.362,2.952,4.023):B('#91988f',x,-.126,dz,w-.24,.052,.031)
  B(W,x,-.04,.02,w,.12,.339)
 for j in range(4):
  x=start+(j+.5)*(end-start)/4+off
  bay(f,x,1.38+.765*j)
  B('#95928a',x,-.013,6.6+.765*j,.016,.021,3.02-.19*j)
def slope(f,pts):
 # (u,v,z) eaves; individual folded roof sections.
 for p,q in zip(pts,pts[1:]+pts[:1]):
  skin(f,W,(*p[:2],7.49),(*q[:2],7.49),q,p)
  a=(p[0],p[1],p[2]+.17);c=(q[0],q[1],q[2]+.17)
  skin(f,M,p,q,c,a)
  beams(f,M,a,c,.065)
 for j in range(1,len(pts)-1):
  skin(f,ROOF,*[(x,y,z+.159) for x,y,z in (pts[0],pts[j],pts[j+1])])
def lobby(f):
 B=f.box
 B('#92938e',38.825,2.65,0,15.65,5.3,.429);steps(f,38.825,0,15.65)
 # Cut the actual landing out of the soffit, so the bright ceiling
 # edge stops at the up escalator rather than passing through it.
 for x,y,w,d in [(38.825,.7625,15.65,1.645),(38.825,4.42,15.65,1.96),(32.52,2.5125,3.04,1.855),(42.225,2.5125,8.85,1.855)]:
  B('#bebeb8',x,y,4.18,w,d,.21)
 B('#3e4243',35.92,2.5125,5.39,3.76,1.855,.045)
 for xx in (34.04,37.8):B('#777a74',xx,2.5125,4.18,.025,1.855,1.225)
 for yy in (1.585,3.44):B('#878981',35.92,yy,4.18,3.76,.025,1.225)
 # Granite joints, narrow dark base and glazed reveals to the porch.
 for j in range(1,24):B('#706f69',31+15.65*j/24,2.61,.43,.008,5.18,.003)
 for j in range(1,9):B('#706f69',38.825,.627*j,.4298,15.54,.008,.003)
 for x,r in [(32.125,-1),(45.865,1)]:
  t=Frame(f.b,f.p(x-.031*r,0),f.a-r*pi/2)
  if r<0:
   grid(t,2.99,-.015,.74,4.25,3.14,4,[2.21],'glass:#283735')
  else:
   grid(t,-4.63,-.015,.74,1.21,3.14,2,[2.21],'glass:#253131',True)
   t.panel('#494844',-2.315,-.064,1.34,2.415,2.068)
   t.panel('#bfc3bb',-2.315,-.074,1.393,2.318,1.964)
   for u in (-3.07,-1.57):t.box('#4c4c47',u,-.126,3.742,.073,.182,.114)
  B('#414446',x-.051*r,2.84,.439,.124,4.91,.29)
 # Relief around the curtain wall and steel soffit drip.
 B('#a5a7a0',38.825,-.062,4.177,15.619,.043,.052)
 for u,w in [(34.97,7.36),(41.51,5.05),(45.38,2.1)]:
  B('#959e99',u,-.036,5.021,w+.073,.142,.079)
  B(SIL,u,-.05,7.897,w+.081,.132,.032)
  for s in (-1,1):B('#a5aba7',u+s*(w/2+.026),-.027,5.082,.063,.092,2.81)
 for i in range(1,8):
  for v,d in ([(.762,1.61),(4.42,1.95)] if 34<31+i*1.95<37.8 else [(2.61,5.26)]):
   B('#a1a49f',31+i*1.95,v,4.172,.013,d,.016)
 B(W,38.825,.41,4.33,15.65,.84,5.19)
 for x,w,n in [(34.97,7.36,4),(41.51,5.05,3),(45.38,2.1,1)]:
  grid(f,x,-.027,5.1,w,2.79,n,[2.018])
  for j in range(n):B('#bdc4c1',x+w*((j+.5)/n-.5),-.063,5.107,.042,.073,2.006)
 dining(f,'第三餐饮大楼',R,38.825,-.143,8.242,.926,1.223,.148)
 for x in (31.18,38.9,44.2,46.49):
  B(W,x,.301,.396,.518,.66,3.82);B(T,x,.301,.362,.528,.674,.354)
 for x in (31.98,46.01):B(W,x,2.656,.398,.29,5.32,3.8)
 for x,w,n in [(35.2,6.39,8),(42.2,6.52,6)]:grid(f,x,5.249,.43,w,3.69,n,[2.33],'glass:#1d2727',True)
 B('#886841',35.21,5.06,2.78,6.44,.43,1.031);B('light:#fff3df',35.21,4.826,2.821,6.36,.053,.944)
 f.label('#bb752c','学生餐厅',35.21,4.779,3.16,.425,1.55)
 f.label('#985620','student cafeteria',35.48,4.779,2.928,.134,.652)
 for j in range(8):
  x=32.43+j*.801
  f.panel('#a7a194',x,5.218,1.612,.272,.353)
  for k in range(4):f.panel('#82847f',x,5.207,1.687+k*.052,.166,.012)
  for a in (-1,1):B('#515654',x+.344*a,5.201,.451,.022,.073,2.249)
 for x in (32.822,34.419,36.017):
  for a in (-1,1):
   for h in (1.316,1.862):
    B('#cfd1c9',x+.064*a,5.168,h,.027,.127,.029)
 # Stanchions and a thin cord visible beneath the escalator.
 for j in range(3):
  x=39.329+j*.92
  f.post(M,x,3.69,.44,.838,.027,8)
  f.post(T,x,3.69,.435,.064,.159,12)
  if j:
   for k in range(5):
    def cord(t):return (x-.92+.92*t,3.69,1.212-.057*sin(t*pi))
    beams(f,'#9c3542',cord(k/5),cord((k+1)/5),.019)
 # Upper landing and diagonal run, with two continuous handrails.
 for j in range(26):
  B('#6a6b66',42.35-.237*j,2.48,.43+.147*j,.25,1.59,.15)
  B('#c2b990',42.47-.237*j,2.48,.56+.147*j,.025,1.56,.018)
 for y in (1.62,3.34):
  for low,hi,col in [(-.72,.06,'#979996'),(.06,.85,'glass:#879696')]:
   skin(f,col,(36.18,y,4.298+low),(42.56,y,.409+low),(42.56,y,.409+hi),(36.18,y,4.298+hi))
  beams(f,D,(36.18,y,3.621),(41.36,y,.457),.067)
  for k in range(5):
   x=36.99+1.049*k;z=4.298-(x-36.18)*.60956
   beams(f,'#757b7a',(x,y-.013,z-.679),(x+.343,y-.013,z-.161),.01)
  beams(f,D,(42.56,y,1.28),(37.65,y,4.26),.063)
  beams(f,D,(43.1,y,1.28),(42.56,y,1.28),.063)
 # Close the sloping underside that is visible over the menu boards.
 skin(f,'#515350',(36.18,1.62,3.578),(36.18,3.34,3.578),(42.56,3.34,-.311),(42.56,1.62,-.311))
 B('#858886',35.23,2.48,3.565,2.048,1.77,.643)
 for j in range(9):B('#676e6d',34.34+j*.222,2.48,3.552,.012,1.753,.022)
 # Brushed-metal counter and two shelves in the left return.
 B('#686d6c',32.48,1.135,.449,.59,.824,1.038)
 for z in (.536,.983,1.438):B('#9b9f98',32.48,2.016,z,.615,1.022,.049)
 for xx in (32.201,32.759):
  for yy in (1.545,2.49):B('#707571',xx,yy,.432,.034,.034,1.138)
 # Left pilaster returns into the side window, supporting the plate.
 B(W,31.633,.398,.428,.971,.794,3.738)
 B(T,31.633,.398,.428,.979,.804,.266)
 # Small restriction plate on left jamb. Indicate the symbol only.
 B('#9e9a90',31.754,-.029,1.871,.413,.066,.54)
 for i in range(20):
  def circle(k):return (31.754+.131*cos(k*pi/10),-.069,2.19+.131*sin(k*pi/10))
  beams(f,'#89222e',circle(i),circle(i+1),.015)
 beams(f,'#89222e',circle(7),circle(17),.015)

 B('#dcdfdc',38.094,4.43,.43,.89,.85,1.92);B(G,38.094,3.99,.6,.75,.048,1.5)
 for i,c in enumerate(('#9a2431','#8b9c3c','#cf3833','#dfa432')):
  x=39.715+i*.956
  B(c,x,.97,.535,.843,.07,1.992);B(M,x,.94,.468,.866,.28,.075)
  for z,w in [(2.33,.55),(2.184,.687),(.762,.57)]:B(W,x,.922,z,w,.025,.064)
  for r,y,m in [(.402,.91,'#f2dcab'),(.35,.892,'#79402a'),(.265,.872,('#ba4231','#588843','#c38132','#9f5235')[i])]:
   beams(f,m,(x,y,1.49),(x,y-.019,1.49),r)
 for x in (40.2,42.65):
  B('#45484a',x,5.103,3.664,.086,.212,.144)
  beams(f,D,(x,4.996,3.776),(x,4.847,3.659),.05)
def utilities(f):
 B=f.box
 for x,h in [(17.9,1.61),(19.48,1.59),(21.48,.97),(23.63,.95),(24.98,.97),(29.16,1.61)]:
  B('#e3e1d8',x,-.644,.22,1.11,.71,h)
  for sign in (-1,1):
   side=x+sign*.558
   B('#515c5b',side,-.64,.345,.014,.524,h-.218)
   for k in range(8):B('#c5c4bb',side+sign*.013,-.89+.072*k,.343,.024,.018,h-.206)
   for k in range(1,round(h*7)):B(SIL,side+sign*.02,-.64,.343+(h-.21)*k/round(h*7),.026,.532,.019)
  B('#b3b3ac',x,-1.005,.235,1.083,.018,.027)
  B('#c4c4bc',x,-1.007,h+.114,1.096,.021,.022)
  if h>1:
   B(M,x,-.65,h+.222,.9,.59,.156)
   B('#707a7a',x,-.65,h+.378,.811,.507,.012)
   for j in range(15):B(SIL,x,-.897+j*.0355,h+.391,.81,.017,.018)
   for j in range(3):B('#858981',x,-1.015,h+.085-j*.044,1.016,.014,.016)
   B('#385071',x,-1.008,h-.116,.32,.023,.077)
  else:
   cx=x-.134
   beams(f,'#939c9b',(cx,-1.001,.689),(cx,-1.033,.689),.394)
   beams(f,'#495257',(cx,-1.028,.689),(cx,-1.044,.689),.338)
   beams(f,M,(cx,-1.033,.689),(cx,-1.052,.689),.103)
   for j in range(-9,10):
    a=j*.038;d=sqrt(.368**2-a*a)
    B('#d1d2ca',cx+a,-1.058,.689-d,.016,.01,2*d)
    B('#b6b7b4',cx,-1.065,.689+a,2*d,.009,.014)
   B('#9b9d97',x+.288,-1.009,.257,.012,.022,h-.103)
   B('#385071',x+.407,-1.018,h+.017,.174,.021,.067)
  for a in (-.39,.39):B(D,x+a,-.64,.13,.11,.65,.09)
 for x in (17.1,23.8,29.58):
  beams(f,M,(x,-.17,.26),(x,-.17,4.27),.051)
  beams(f,M,(x,-.17,4.27),(x+.38,-.024,4.89),.048)
def restaurant(b):
 f=Frame(b,O,A);front=east(b)
 south=[(0,0,11.66),(13.51,0,9.89),(31,16.4,9.88),(31,31,11.66),(0,31,8.84)]
 north=[(-1.55,52.15,8.75),(31,52.15,9.03),(31,71,11.66),(-1.55,71,8.55)]
 for poly in (south,north):
  volume(f,S.Polygon([p[:2] for p in poly]),W,7.51)
  slope(f,poly)
  for a,c in zip(poly,poly[1:]+poly[:1]):
   ff,l=edge(b,f.p(*a),f.p(*c))
   skin(ff,W,(0,-.59,a[2]+.16),(0,-.59,a[2]),(l,-.59,c[2]),(l,-.59,c[2]+.16))
   skin(ff,M,(0,-.59,a[2]),(0,0,a[2]),(l,0,c[2]),(l,-.59,c[2]))
   skin(ff,ROOF,(0,-.59,a[2]+.16),(l,-.59,c[2]+.16),(l,0,c[2]+.16),(0,0,a[2]+.16))
 # Fan of narrow seams at the diagonal eaves, derived from their mesh.
 for pts in [south,north]:
  for j in range(1,len(pts)-1):
   p,q,r=pts[0],pts[j],pts[j+1]
   for i in range(1,24):
    def mix(c,a):return tuple(u+i*(v-u)/24+(0.015 if k==2 else 0) for k,(u,v) in enumerate(zip(c,a)))
    a=mix(p,q);d=mix(p,r)
    beams(f,'#7da6a4',(*a[:2],a[2]+.152),(*d[:2],d[2]+.152),.024)
 # Rotated glass lantern
 lantern=Frame(b,world(15.47,15.43),A+pi/4)
 B=lantern.box
 B(M,0,0,10.45,10.9,10.9,1.516)
 for i in range(4):
  ff=Frame(b,lantern.o,lantern.a+i*pi/2)
  skin(ff,'glass:#a0bbb9',(-5.45,-5.45,12),(5.45,-5.45,12),(0,0,14.19))
  ff.box(D,0,-5.42,11.76,11,.085,.26)
  for j in range(-6,7):
   x=j*5.45/6
   beams(ff,'#718887',(x,-5.45,12.018),(x,-abs(x),14.208-abs(x)*2.19/5.45),.036)
  for j in range(1,6):
   a=j*5.45/6;z=14.207-j*2.19/6
   beams(ff,'#718887',(-a,-a,z),(a,-a,z),.043)
  beams(ff,M,(-5.45,-5.45,12),(0,0,14.19),.082)
 # Centre notch & upper roof, stair tower and rear service spine
 volume(f,S.Polygon([(0,31),(25.7,31),(25.7,46.65),(31,46.65),(31,52.15),(0,52.15)]),W,9.16,roof='#555b5b')
 volume(f,S.box(25.7,31,31,46.65),W,9.15,4.21,roof='#555b5b')
 f.box(W,29.77,49.4,0,7.82,5.49,10.77)
 grid(east(b,33.68),49.39,-.025,.81,1.93,8.78,2,[1.19,2.63,4.01,5.46,6.82,7.83])
 # Service sink beneath the staircase slot, with open lower frame.
 f.box(T,34.03,49.4,.681,.67,3.28,.057)
 for x in (33.744,34.319):
  f.box(SIL,x,49.4,.735,.045,3.28,.129)
  f.box(M,x,49.4,.188,.043,3.19,.056)
 for y in (47.786,49.4,51.014):
  f.box(SIL,34.03,y,.735,.613,.027,.121)
  for x in (33.789,34.27):f.box(M,x,y,.044,.045,.045,.643)
 f.box('#969d99',33.738,49.4,.84,.058,3.25,.315)
 for i in range(5):
  y=48.122+i*.641
  beams(f,M,(33.746,y,1.01),(33.918,y,1.01),.018)
  beams(f,M,(33.918,y,1.01),(33.918,y,.951),.018)
 f.box(W,-3.076,42.07,0,6.142,52.68,8.34)
 for z in (.66,4.75):
  back=Frame(b,world(-6.16,68.41),A-pi/2)
  for j in range(12):grid(back,2.23+j*4.38,-.012,z,3.62,2.41,3,[1.77])
 # Campus aerial shows a dark central field and two rear roof sections.
 for x in range(14):
  for y in range(10):
   if x>11 and y>=7:continue
   f.box('#4c5664',1.18+2.1*x,32.24+1.97*y,9.165,2.069,1.938,.081)
 for y,d in [(22.36,12.73),(55.97,24.55)]:
  f.box(ROOF,-3.08,y,8.35,5.88,d,.16)
 for y in (19.62,25.54):
  f.box('#626771',-3.08,y,8.52,4.15,4.57,.09)
  for j in range(5):f.box('#a9afac',-3.08,y-2.19+j*1.095,8.612,4.15,.036,.012)
 for y in (34.32,40.21):f.box(M,-3.08,y,8.34,5.92,.25,.37)
 # South elevation and its steel exterior stair
 grid(f,6.89,-.02,.45,12.56,3.59,10,[2.49])
 for i in range(3):bay(f,1.55+i*3.36,4.18-i*.72)
 for j in range(19):
  x=3.75+.35*j;z=2.42+.151*j
  f.box(M,x,-1.22,z,.355,1.65,.114)
  if j%2==0:beams(f,M,(x,-2,z),(x,-2,z+1.02),.029)
 for h in (0,.51,1.018):beams(f,M,(3.55,-2,2.46+h),(10.31,-2,5.34+h),.055)
 f.box(M,2.68,-1.2,2.34,1.94,1.69,.2)
 for a in (1.94,3.48):f.post(T,a,-1.88,0,2.34,.072)
 for j in range(15):
  x=3.76+j*.32;z=2.29-.15*j
  f.box(M,x,-2.98,z,.326,1.65,.129)
  if j%2==0:beams(f,M,(x,-3.76,z),(x,-3.76,z+1.07),.031)
 f.box(M,2.68,-2.92,2.34,1.94,1.76,.2)
 for x in (1.87,3.49):f.post(T,x,-3.68,0,2.36,.075)
 for h in (0,.51,1.018):
  beams(f,M,(3.55,-3.76,2.46+h),(8.41,-3.76,.174+h),.048)
  beams(f,M,(1.77,-3.76,2.46+h),(3.55,-3.76,2.46+h),.048)
  beams(f,M,(1.77,-3.76,2.46+h),(1.77,-.41,2.46+h),.048)
 for y in (-.52,-2.01,-3.72):beams(f,M,(1.77,y,2.46),(1.77,y,3.54),.044)
 f.box(T,11.43,-1.2,5.02,2.79,1.73,.232)
 grid(f,11.43,-.058,5.26,2.15,2.21,2,[1.88],G,True)
 for y in (-.49,-1.94):
  beams(f,M,(3.59,y,2.32),(10.24,y,5.082),.099)
  beams(f,M,(3.59,y-1.78,2.27),(8.29,y-1.78,.142),.092)
 for x in (10.32,12.59):beams(f,T,(x,-1.99,4.98),(x,-.15,3.33),.069)
 # The short side facing the service court is only partially visible.
 side=Frame(b,world(0,15.65),A-pi/2)
 for i in range(4):
  grid(side,2.06+i*3.82,-.018,.71,1.64,2.55,2,[1.84])
  grid(side,2.06+i*3.82,-.018,5.11,1.64,2.82,2,[2.21])
 wing(front,16.51,30.96);wing(front,54.26,70.9)
 grid(front,53.25,-.012,.44,1.89,3.57,2,[2.62])
 grid(front,53.25,-.012,6.36,1.89,1.06,1)
 utilities(front);lobby(front)
def beihe(b):
 f=Frame(b,O,A);e=east(b,30.76)
 p=S.Polygon([(-1.55,71),(30.76,71),(30.76,82.3),(22.3,82.3),(22.3,86.1),(-6.4,86.1),(-6.4,71)])
 volume(f,p,W,9.1,roof='#889391')
 grid(e,76.49,-.021,.39,10.45,3.48,10,[2.54],G,True)
 grid(e,76.49,-.027,4.29,9.68,2.98,8,[2.03])
 letters(e,'捭阖坊',76.49,-.14,7.71,.818,R,1.984)
 steps(e,76,0,8.6)
 for z in (.6,4.55):
  g=Frame(b,world(22.3,86.1),A+pi)
  for j in range(6):grid(g,2.4+4.75*j,-.027,z,3.81,2.82,3,[2.15])
def building(b,d):
 {'w539852457':coffee,'w279301641':restaurant,'w539852458':beihe}[d['id']](b)
def site(data,mesh,poses):
 rng=Random(8534);b=Batch('third-street',mesh);f=Frame(b,O,A);g=Kit();B=f.box
 def replaced(q):
  u,v=local(q)
  return 30.15<u<52.31 and -2<v<83.2 or 39.71<u<52.31 and -50<v<0
 for arr in poses.values():arr[:]=[p for p in arr if not replaced(p)]
 paint='#ede8d8';road='road:#727579'
 # End of the service road and paved apron, from the campus map.
 B('road:#a39288',-6.55,7.04,-.042,12.98,11.24,.084)
 B('road:#b8b1a7',-3.07,14.11,-.042,6.07,3.05,.084)
 for x,y in [(-4,-.66),(.31,-1.82),(11.9,-3.46)]:
  poses['tree_camphor_0'].append((*world(x,y),0,A+x,.72 if x<3 else .615))
 # Roadside paved strip, edge bollards and lane divider.
 B('road:#b2a693',43.03,-24.92,-.045,6.09,50.33,.102)
 for i in range(50):B('#827e75',43.04,-i,.057,6.05,.016,.005)
 for i in range(1,6):B('#827e75',40+i,-24.92,.057,.012,50,.005)
 for v in range(-48,0,3):
  x=49+.007*v
  f.post('#a7372d',x,v,.03,.729,.048,8)
  f.post('#982820',x,v,.03,.062,.109,8)
  for h in (.48,.61):f.post(paint,x,v,h,.041,.051,8)
 for j in range(50):
  v=-49.5+j
  if abs(v+9.5)>1.5:B('#e1a248',46+.008*v,v,.035,.127,1,.093)
 B(road,38.54,41.25,-.06,15.86,82.5,.105)
 for v,w in [(6.7,2.56),(35.2,4.44),(76,3.77)]:
  B('road:#bdb2a0',38.5,v,.045,15.67,w,.011)
  for i in range(1,round(w/.39)):
   B('#928778',38.5,v+w*(i/round(w/.39)-.5),.056,15.65,.009,.003)
  for j in range(round(w/.39)):
   for i in range(19):B('#928778',31+i*.805+.4*(j%2),v+w*((j+.5)/round(w/.39)-.5),.056,.011,.377,.003)
 def line(a,c):g.line(paint,f.p(*a),f.p(*c),.045,.006,.059)
 def cycle(x,y):
  for v in (-.41,.41):
   for j in range(11):
    def pt(i):return (x+.188*sin(tau*i/11),y+v+.188*cos(tau*i/11))
    line(pt(j),pt(j+1))
  for a,c in [((0,-.41),(0,0)),((0,0),(.291,.234)),((.29,.228),(0,.41)),((.27,-.109),(0,-.41)),((.385,-.17),(0,0)),((.28,.24),(.288,-.103)),((.374,-.26),(.374,-.075)),((.286,.233),(.426,.293))]:
   line((x+a[0],y+a[1]),(x+c[0],y+c[1]))
 for lo,hi,u,n in [(.65,5.27,33.3,2),(8.17,32.78,33.48,11),(37.71,46.52,33.46,4),(47.7,73.76,35.1,12),(78.22,82.35,33.1,2)]:
  for x in (u,45.22):B(paint,x,(lo+hi)*.5,.047,.086,hi-lo,.006)
  for j in range(n+1):
   v=lo+j*(hi-lo)/n
   B(paint,(45.22+u)/2,v,.046,45.31-u,.079,.006)
   if j==n:continue
   if j%2==0:cycle(44.05,v+1.1)
   for x in (u+1.37,38.13,40.19,44.04):
    if rng.random()>(.745 if v<19 or v>59 else .218) or abs(v-68)<2 and x>42:continue
    poses[rng.choice(('roadbike','bike','scooter_ink','scooter_gray','scooter_rose','scooter_ink','scooter_ivory'))].append((*world(x+rng.uniform(-.18,.18),v+1.11+rng.uniform(-.35,.35)),.052,A+rng.uniform(-.62,.62)+rng.choice([0,pi]),rng.uniform(.87,1.07)))
 for v in range(1,83,2):
  if min(abs(v-y) for y in (6.7,35.2,76))<2.32:continue
  x=45.58+.005*v
  f.post('#847c71',x,v,.05,.084,.211,12)
  # Revolve the granite ball above a round plinth. Close the crown.
  n=20;bands=11;points=[]
  for j in range(bands):
   t=-.88+j*(pi/2+.88)/bands
   for k in range(n):
    a=tau*k/n
    points.append(f.p(x+.23*cos(t)*cos(a),v+.23*cos(t)*sin(a),.303+.23*sin(t)))
  points.append(f.p(x,v,.533))
  faces=[(i+k,i+(k+1)%n,i+(k+1)%n+n,i+k+n) for i in range(0,n*(bands-1),n) for k in range(n)]
  i=n*(bands-1)
  faces.extend((i+k,i+(k+1)%n,i+n) for k in range(n))
  g.add('#b7ac9b',points,faces)
 # Red-tipped hedge along both glazed wings, set behind a light stone kerb.
 for a,c in [(16.45,30.83),(52.35,70.8)]:
  B('#4b493b',31.78,(a+c)/2,.047,1.52,c-a,.116)
  B('#c6c4b9',32.521,(a+c)/2,.047,.113,c-a,.176)
  for y in (a,c):B(M,31.8,y,.055,1.54,.1,.167)
  for j in range(int((c-a)/.398)):
   y=a+.2+j*.398
   # Gap for the paired condensers on the left, visible from the kerb.
   if 22.971<y<25.5:continue
   poses['shrub'].append((*world(32.132,y),.152,rng.random()*tau,.425))
   for k in range(9):
    v=y+rng.uniform(-.21,.21);u=32.12+rng.uniform(-.24,.24)
    z=rng.uniform(.46,.69)
    skin(f,rng.choice(('leaf:#a3372f','leaf:#83332b','leaf:#788241')),(u-.027,v-.076,z-.136),(u,v+.059,z-.126),(u+.06,v,z))
 B('#997968',36.46,-.133,0,8.85,.237,.91)
 B('#b7aa92',36.46,-.134,.91,8.92,.291,.056)
 poses['tree_camphor_0'].append((*world(38,-3),0,A,1.039))
 g.rod('#e8e5db',f.p(38,-3,-.03),f.p(38,-3,1.23),.264,.227,n=19,cap=True)
 # Strip of grasses in the foreground of the real corner planting bed.
 grass=Random(38332)
 for j in range(815):
  x=grass.uniform(35.43,39.91);y=grass.uniform(-3.6,-.37)
  if hypot(x-38,y+3)<.24:continue
  for k in range(4):
   a=grass.random()*tau;len1=grass.uniform(.065,.22)
   r=grass.uniform(.04,.164);u=x+r*cos(a);v=y+r*sin(a)
   w=grass.uniform(.008,.025);m=grass.choice(('leaf:#779245','leaf:#5c762e','leaf:#637737','leaf:#8f9a60'))
   skin(f,m,(x-w*sin(a),y+w*cos(a),-.028),(x+w*sin(a),y-w*cos(a),-.028),(u,v,len1))
 for j in range(1,8):
  B('#725844',32.02+1.11*j,.011,.09,.008,.017,.803)
 for i in range(31):
  x=rng.uniform(35.18,39.89);y=rng.uniform(-3.69,-.52)
  if hypot(x-38,y+3)>.56:poses['shrub'].append((*world(x,y),.05,rng.random()*tau,rng.uniform(.25,.58)))
 for m,v,fs in g.parts():b.put(m,v,fs)
 b.flush()
# Stepthrough scooters parked on the two marked aprons in the street capture.
scooters={'scooter_ink':'#39424a','scooter_ivory':'#efe5ce','scooter_rose':'#a24b4a','scooter_gray':'#848f94'}
def scooter(c):
 g=Kit();black='#202326';R=g.rod
 def body(col,rings):
  n=12
  v=[(x+a*cos(tau*j/n),b*sin(tau*j/n),z) for x,z,a,b in rings for j in range(n)]
  k=len(v)-n
  faces=[(m+i,m+(i+1)%n,m+(i+1)%n+n,m+n+i) for m in range(0,k,n) for i in range(n)]
  g.add(col,v,faces+[(0,i+1,i) for i in range(1,n-1)]+[(k,k+i,k+i+1) for i in range(1,n-1)])
 # Rounded tyre shoulders, hubs, rims and paired fork tubes.
 for x in (-.54,.54):
  for mat,r,w in [(black,.224,.038),('#252829',.207,.056),('#15191c',.187,.061),('#989891',.15,.064),('#303637',.134,.067),(M,.059,.081)]:
   R(mat,(x,-w,.224),(x,w,.224),r,n=16,cap=True)
  for s in (-1,1):
   R(D,(x,s*.09,.224),(x*.69,s*.09,.619),.025)
   for i in range(7):
    a=tau*i/7; y=s*.071
    R('#858785',(x+.043*cos(a),y,.224+.043*sin(a)),(x+.135*cos(a+.35),y,.224+.135*sin(a+.35)),.009,n=4)
   R(M,(x,s*.078,.224),(x,s*.126,.224),.022,n=8,cap=True)
   R(M,(x*.936,s*.09,.305),(x*.826,s*.09,.444),.029,n=8)

 body(c,[(-.4,.255,.234,.153),(-.4,.43,.424,.222),(-.412,.591,.389,.213),(-.407,.671,.336,.168)])
 body(black,[(-.402,.665,.342,.169),(-.418,.72,.346,.175),(-.425,.779,.297,.137)])
 body(c,[(.348,.191,.086,.12),(.459,.414,.116,.201),(.476,.763,.089,.231),(.428,.896,.059,.159)])
 body(c,[(.557,.41,.225,.108),(.54,.505,.152,.102)])
 g.box(c,(.112,0,.213),(.709,.37,.083));g.box(D,(.119,0,.264),(.611,.353,.023))
 R('#8e3025',(-.774,0,.572),(-.8,0,.572),.074,n=10,cap=True)
 R(black,(.423,0,.82),(.369,0,1.01),.048)
 R(black,(.371,-.351,.998),(.371,.351,.998),.027,n=8,cap=True)
 for side in (-1,1):
  R(D,(.381,side*.191,.985),(.45,side*.359,1.215),.013)
  R(D,(.445,side*.359,1.215),(.48,side*.359,1.217),.064,n=9,cap=True)
  R(M,(.444,side*.359,1.215),(.44,side*.359,1.215),.05,n=8,cap=True)
 R(c,(.284,0,1.016),(.503,0,1.016),.122,n=14,cap=True)
 R('#dbe2dd',(.503,0,1.016),(.525,0,1.016),.094,n=14,cap=True)
 # Rubber grips, front light bezel, turn indicators and brake levers.
 for side in (-1,1):
  R('#171b1f',(.37,side*.212,.994),(.339,side*.365,.991),.034,n=10,cap=True)
  R(M,(.395,side*.177,1.014),(.416,side*.326,.99),.009,n=6,cap=True)
  R('#e5aa41',(.501,side*.148,.701),(.545,side*.148,.701),.024,n=9,cap=True)
  R('#adada2',(-.36,side*.151,.663),(-.731,side*.16,.704),.014)
  R(M,(-.731,side*.16,.704),(-.793,side*.128,.689),.013)
  R(D,(-.099,.11*side,.213),(-.16,.173*side,.007),.011)
  for i in range(0 if side<0 else 12):
   a=tau*i/12;q=tau*(i+1)/12
   R('#9d9c91',(.518,.1*cos(a),1.016+.1*sin(a)),(.518,.1*cos(q),1.016+.1*sin(q)),.009,n=5)
  R('#898882',(-.58,.19*side,.296),(-.54,side*.207,.514),.017)
 for j in range(6):
  g.box('#151c1d',(.113,.05*j-.125,.277),(.499,.009,.009))
 R('#9b9b97',(-.793,-.128,.689),(-.793,.128,.689),.015)
 g.box('#1f2629',(-.814,0,.446),(.045,.249,.152))
 g.box('#c2c8bf',(-.843,0,.446),(.014,.221,.119))
 g.box('#c95340',(-.813,0,.585),(.041,.173,.06))
 if c in ('#39424a','#a24b4a'):
  for j in (-1,1):R(D,(-.715,j*.127,.64),(-.78,j*.1,.902),.014)
  body(black,[(-.768,.866,.06,.146),(-.781,.935,.072,.165),(-.782,.987,.052,.145)])
 return g.parts()
