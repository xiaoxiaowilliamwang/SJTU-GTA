"""Minhang residence survey. See HOUSING10.md for evidence, versions and limits.
All geometry in east / north / up metres. Keep original GIS attributes intact.
"""
from math import sin,cos,atan2,hypot,pi,radians
import random
import shapely as sh
from shapely.geometry.polygon import orient
from buildings import Frame,shell,tess

# Stable IDs. Do not depend on array order in GIS input.
ID={
 '西9':'w279495026', '西8':'w279495027', '西10':'w279496279', '东13':'w283746450',
 '东11':'w283747041', '东10':'w283748187', '东8':'w283748270', '东5':'w283748310',
 '东2':'w283748395', '东1':'w283748403', '东6组':'w283748464', '东14':'w283748508',
 '东12':'w283748517', '东9':'w283748769', '东19':'w283749914', '东18':'w283749920',
 '东17':'w283749958', '东15':'w283749968', '东16':'w283749995', '东26':'w288168321',
 '东20':'w288168323', '东24':'w288168324', '东22':'w288168325', '东21':'w288168326',
 '西44':'w288169148', '西41':'w288250023', '西42':'w288250024', '西27':'w288250028',
 '西26':'w288250029', '西29':'w288250030', '西32':'w288250031', '西33':'w288250032',
 '西30':'w288250033', '西34':'w288250034', '西31':'w288250035', '西28':'w288250036',
 '西25':'w288250037', '西22':'w288250087', '西20':'w288250088', '西18':'w288250089',
 '西16':'w288250090', '西14':'w288250091', '西12':'w288250092', '西19':'w288250093',
 '西17':'w288250094', '西48':'w295066790', '西47':'w295066791', '西45':'w295066792',
 '西43':'w295066793', '西38':'w295066795', '西37':'w295066796', '西36':'w295066798',
 '西35':'w295066799', '东3组':'w295067267', '东28':'w295069280', '东29':'w295069281',
 '东30':'w295069282', '东32':'w295069283', '东31':'w295069284', '东33':'w295069285',
 '西67':'w295069286', '西63':'w295069287', '西52':'w295069288', '西65':'w295069289',
 '西13':'w297843414', '西15':'w304397428', '西11':'w304397429', '西21':'w304398384',
 '西23':'w304398385', '西24':'w304398386', '西39':'w539787326', '西40':'w539787327',
 '西46':'w539787328', '西49':'w539787329', '西50':'w539787330', '西51':'w539787331',
 '西53':'w539787332', '西55':'w539787333', '西54':'w539787334', '西56':'w539787335',
 '西59':'w539787336', '西57':'w539787338', '西58':'w539787339', '西64':'w539787340',
 '西66':'w539787341', '西70':'w539787342', '西68':'w539787343', '西69':'w539787344',
 '西62':'w539787345', '西60':'w539787346', '西61':'w539787347', '东34':'w885585997',
 '东35':'w885586924', '西85':'w1207394267', '西86':'w1207394268', '西82':'w1207394269',
 '西83':'w1207394270', '西81':'w1207394274', '西84':'w1207394275', '西87':'w1207394276',
}
WHO={i:k for k,i in ID.items()}
IDS=set(WHO)
def num(s):return int(s[1:].rstrip('组'))
def type_for(k):
 n=num(k)
 if k[0]=='东':
  return 'd1' if n<15 else 'd2' if n<20 else 'd3' if n<28 else 'd4' if n<34 else 'dhigh'
 return ('xguest' if n<11 else 'x1' if n<25 else 'x2' if n<35 else 'x3' if n<50 else
         'xnew' if n>=81 else 'xhigh' if n in (60,61,62,68,69,70) else 'xmid')
def floors(k):
 n=num(k);t=type_for(k)
 if t=='xhigh':return 15
 if t=='dhigh':return 13
 if t=='xmid':
  # West 4 has split heights on the riverward rows. Assignments from airborne views.
  if n in (50,51):return 6
  if n in (52,53,54,55):return 8
  return 9
 if t=='xnew':return 9
 return 6
LEVELS={i:floors(k) for k,i in ID.items()}
CLOUD='#eeeae0'; PARCH='#e6ddce'; SILL='#c4c2ba'; GRAY='#847e77'
WHITE='#f3eee5'; RED='#bb574a'; BLUE='#4682a2'; ICE='#aed2de'; BRICK='#9b4d3e'
STEEL='#535e67'; SHADE='#515b5b'; NUDE='#d8b18b'; CLAY='#c96e63'
GLASS=['glass:#55717e','glass:#506675','glass:#58717c','glass:#495e6a','glass:#697c7e']
def local(o,a,p):
 x=p[0]-o[0];y=p[1]-o[1]
 return x*cos(a)+y*sin(a),y*cos(a)-x*sin(a)
def face(f,m,*ps):f.b.put(m,[f.p(*p) for p in ps],[tuple(range(len(ps)))])
def sub(f,x,y,a=0):return Frame(f.b,f.p(x,y),f.a+a)
def edge(b,p,r):
 w=hypot(r[0]-p[0],r[1]-p[1])
 return Frame(b,p,atan2(r[1]-p[1],r[0]-p[0])),w
def pv(f,x,y,z,w,d,rise,rows):
 # PV strings on the south facing slope.
 cols=max(2,int(w/1.27));pitch=w/cols;depth=d/rows
 def p(u,t):return x+u,y+t,z+t*rise/d
 face(f,'#aaaead',p(0,0),p(w,0),p(w,d),p(0,d))
 for j in range(rows):
  for i in range(cols):
   u=pitch*i+.035;v=depth*j+.036
   def q(a,c):
    X,Y,Z=p(a,c);return X,Y,Z+.025
   face(f,'glass:#3d4c67' if (i+2*j)%5 else 'glass:#465570',q(u,v),q(u+pitch-.07,v),q(u+pitch-.07,v+depth-.068),q(u,v+depth-.068))
def hip(f,x,y,z,w,d,rise,col,hip=.82,fac=CLOUD):
 # Low roof over a single unit. Set hip=0 for an exposed triangular gable.
 w=w/2;d=d/2;u=w-min(d*hip,w*.89)
 f.box(fac,x,y,z-.1,2*w,2*d,.157)
 f.box(col,x,y,z+.056,2*w+.032,2*d+.032,.064)
 for s in (-1,1):
  g=sub(f,x,y,0 if s==1 else pi)
  v=z+.119
  face(g,col,(-w,-d,v),(w,-d,v),(u,0,v+rise),(-u,0,v+rise))
  face(g,col if hip else fac,(w,-d,v),(w,d,v),(u,0,v+rise))
 f.box(col,x,y,z+rise+.107,u*2+.052,.186,.115)
def roof_box(f,x,y,z,w=3.64,d=3.7,h=1.96):
 f.box('#d4d1c6',x,y,z,w,d,h);f.box(WHITE,x,y,z+h,w+.22,d+.29,.175)
 f.box('#8d9090',x,y,z+h+.176,w-.2,d-.23,.018)
 for j in range(4):f.panel('#697172',x,y-d*.5-.018,z+.46+j*.154,w*.53,.067)
def window(f,x,y,z,w,h,c,mull=True,frame=WHITE):
 f.panel(frame,x,y,z,w,h)
 f.panel(c,x,y-.025,z+.065,w-.118,h-.123)
 if mull:f.panel(frame,x,y-.04,z,.056,h)
def ac(f,x,y,z,w=.804):
 # Five faces, front grille and vent ribs visible from the street.
 b=w*.28;h=w*.695
 f.box('#cecabe',x,y-b,z,w,b*2,h)
 f.panel('#707776',x,y-2*b-.012,z+.068,w-.145,h-.123)
 for j in range(2):f.panel('#a8aba4',x,y-2*b-.025,z+h*(.39+.21*j),w-.153,.026)
def panel_glass(f,x,z,w,h,C,n=3,y=-.073):
 window(f,x,y,z,w,h,C,False)
 for j in range(1,n):f.panel(WHITE,x+(j/n-.5)*w,y-.048,z,.051,h)
 f.panel(PARCH,x,y-.056,z+h*.762,w,.053)
def rail(f,x,y,z,w,c,style):
 if style=='glass':
  f.panel('glass:#899a9e',x,y,z+.095,w,.789)
  for u in [-.46,0,.46]:f.panel('#d4d5d0',x+u*w,y-.022,z,.045,.935)
  f.panel(c,x,y-.036,z+.916,w,.064)
 elif style=='closed':
  f.panel(c,x,y,z,w,.828);f.panel(WHITE,x,y-.025,z+.81,w,.102)
 elif style=='grate':
  for u in (-.383,0,.383):f.panel(c,x+u*w,y,z,.046,.947)
  for j in range(6):f.panel(c,x,y-.038,z+.141+j*.148,w,.047 if j!=5 else .068)
 elif style=='high':
  for u in (-.437,0,.437):f.panel(c,x+u*w,y,z,.052,1.03)
  for j in range(3):f.panel(c,x,y-.026,z+.22+j*.394,w,.066)
def flatline(f,L,h):
 f.box(CLOUD,L/2,0,h-.115,L+.04,.29,.21)
 f.panel(SILL,L/2,-.108,h-.229,L,.11)
def doorway(f,x,t,k):
 P=f.panel;B=f.box
 uni=t=='x2';modern=t in ('dhigh','xnew')
 w=3.64 if modern else 2.79
 roof=('#2b5975' if t=='xnew' else '#b08260' if t=='dhigh' else '#a56447' if uni else '#9d6654' if t in ('d1','x1','xguest') else '#b6b6a8')
 B('#4a4743',x,-.102,0,w+.258,.212,2.729)
 for a in (-1,1):
  xx=x+a*w*.25
  window(f,xx,-.222,.134,w*.491,2.503,'glass:#35454e',True,SILL)
  B(SILL,x+a*.109,-.269,.822,.035,.066,.61)
  P('#9b3831',xx,-.282,1.362,w*.484,.121 if uni else .063)
  B(roof,x+a*(w*.5+.26),-.768,.091,.413,1.56,2.743)
  B('#ccc3b5',x+a*(w*.5+.26),-.768,.058,.463,1.599,.222)
 B('#b7b0a4',x,-.927,-.019,w+1.26,1.94,.132)
 B(roof,x,-.938,2.718,w+1.33,2.031,.426)
 if uni:
  # The shallow masonry arch in the West 27 / 26 entrance photograph.
  for j in range(16):
   p=j/8-1;q=p+.125
   face(f,'#b67f58',(x+p*1.5,-1.97,2.913-.476*p*p),(x+q*1.5,-1.97,2.913-.476*q*q),(x+q*1.5,-1.97,3.16),(x+p*1.5,-1.97,3.16))
   face(f,'#e7d8c6',(x+p*1.49,-1.972,2.916-.48*p*p),(x+q*1.49,-1.972,2.916-.48*q*q),(x+q*1.49,-1.972,2.948-.48*q*q),(x+p*1.49,-1.972,2.948-.48*p*p))
  for s in [-1,1]:
   for j in range(28):P('#c7997b',x+s*(w*.5+.26),-1.56,.3+.084*j,.419,.012)
 elif modern:B(roof,x,-1.957,2.827,w+1.21,.23,.419)
 else:B(CLOUD,x,-1.927,3.086,w+1.36,.117,.108)
 for s in (-1,1):
  P('#d4d2c6',x+s*(w*.5+.26),-1.565,1.651,.431,.223)
  P('#858780',x+s*(w*.5+.26),-1.584,1.728,.298,.028)
def tower(f,x,y,r,h,number):
 # West II: cylindrical end staircase with six horizontal reveals.
 f.post('#d4ccbe',x,y,-.027,h+.127,r,28)
 for j in range(7):f.post(WHITE,x,y,h*j/6-.03,.153,r+.048,28)
 f.post('#6f7477',x,y,h+.12,.081,r*.904,28)
 # West wall numbers follow the rounded stair tower, as seen at X25/28.
 g=sub(f,x,y,-pi/2+.28)
 g.label(BRICK,str(number),0,-r-.062,h-.28*h,1.024,.694)
def stair_end(f,L,n,dh,t,label,rng,door):
 h=dh*n
 if t in ('x1','xguest','x2','d1','d3','d4'):
  for j in range(1,n):f.panel('#c0ab97' if t=='x1' else SILL,L/2,-.048,dh*j,L,.032)
 if label:
  C='#41465e' if t=='xnew' and label in (84,85) else BRICK if t not in ('dhigh','x1') else '#784c42'
  f.label(C,str(label),L*.488,-.097,h-(5.88 if n<12 else 8.4),1.14 if n<12 else 1.59,.756)
 if L<5.61:return
 if t=='xnew' and label in (84,85):
  for j in range(n):
   z=dh*j
   f.panel('#c0bcb5',L*.5,-.043,z+.019,L,.027)
   if j or not door:
    f.panel('#938476',L*.704,-.061,z+.824,1.721,2.112)
    f.panel('#d1c3b6',L*.703,-.078,z+.872,1.653,1.991)
    window(f,L*.845,-.083,z+.895,.865,1.66,'glass:#608397',False)
    f.panel(WHITE,L*.845,-.136,z+1.58,.791,.054)
    if j%3:
     x=L*.845
     face(f,'glass:#597786',(x-.385,-.473,z+.941),(x+.385,-.473,z+.941),(x+.385,-.154,z+1.572),(x-.385,-.154,z+1.572))
  return
 if t in ('x1','d4','d1') and not door:return
 if t=='x2':
  for j in range(n):
   if door and j==0:continue
   window(f,L*.172,-.08,j*dh+.817,.937,1.426,rng.choice(GLASS))
 elif t in ('x3','xmid','xhigh','d2','d3','d1','xguest','xnew','dhigh'):
  for j in range(n):
   x=L*.218
   if t in ('x3','xmid','xhigh','d3'):
    f.panel('#837d73',L-x,-.06,j*dh+.22,1.39,dh-.339)
    window(f,L-x,-.085,j*dh+.377,1.096,dh*.68,rng.choice(GLASS))
    rail(f,L-x,-.155,j*dh+.18,1.38,SILL,'high')
   if not (j==0 and door):
    if t not in ("d3","dhigh","d1"):window(f,x,-.073,j*dh+.781,1.26,1.618,rng.choice(GLASS))
    if t in ('d3','dhigh','d1'):
     window(f,x,-.075,j*dh+.781,1.845,1.618,rng.choice(GLASS))
     f.panel(CLOUD,x,-.131,j*dh+1.868,1.82,.076)
   if t=='dhigh':f.panel(WHITE,L*.71,-.087,j*dh+.316,.676,1.426)
def rear(f,L,n,dh,t,number,door,x0,rng):
 # North sides have paired windows instead of the front balcony grille.
 P=f.panel;B=f.box
 rows=max(1,round(L/(3.20 if t=='dhigh' else 3.45)));pitch=(L-.36)/rows
 modern=t in ('xhigh','xmid','xnew','dhigh')
 shaft=(n>6 and L>16)
 for j in range(n):
  z=j*dh
  if t in ('d3','x1','x2','xnew','d4'):P(CLOUD,L*.5,-.04,z+.051,L,.081 if t!='x2' else .189)
  for k in range(rows):
   x=.18+(k+.5)*pitch
   if j==0 and door and abs(x-x0)<2.61:continue
   if t=='d1' and k in (rows//2,rows//2-1) and L>20:
    P(CLOUD,x,-.06,z+.12,pitch-.083,dh-.089)
    P('#cbb59d',x,-.08,z+.56,pitch-.232,dh-.844);continue
   if t=='d2' and k%6==0:
    P('#b7c7c7',x,-.071,z+.01,pitch*.73,dh)
    window(f,x,-.104,z+.328,.939,dh-.668,rng.choice(GLASS),False)
   elif t=='xnew':
    P('#5488a4' if number in (84,85) else '#657e8c',x,-.054,z+.183,pitch-.274,dh-.44)
    window(f,x,-.092,z+.928,pitch*.503,1.328,rng.choice(GLASS),True,PARCH)
   else:
    w=min(pitch*.613,1.475 if t in ('x1','xguest') else 1.925)
    window(f,x-.156,-.069,z+.916,w,dh*.492,rng.choice(GLASS))
    if j!=0 and k%3==0 and pitch>2.9:ac(f,x+w*.47,-.088,z+.273,.733)
 if shaft:
  for pos in ([.257,.743] if L>45 else [.479]):
   X=pos*L;W=3.83 if t!='xhigh' else 4.45
   if door and abs(x0-X)<4.53:continue
   B(CLOUD,X,-.624,.018,W,1.61,n*dh+.329)
   for j in range(n):
    window(f,X,-1.463,j*dh+.092,1.416,dh-.179,rng.choice(GLASS))
    P(SILL,X,-1.539,j*dh+1.554,1.381,.061)
def ribbons(f,L,n,dh,t,number,door,x0,rng):
 # Enclosed southern loggias. Narrow piers and rendered lintels sit outside the glazing.
 P=f.panel;B=f.box;h=dh*n
 count=max(1,round((L-.22)/(3.26 if t=='x2' else 3.54)))
 pitch=(L-.23)/count
 x1=t in ('x1','xguest')
 split=(3 if t=='x1' and L>40 else 2 if t in ('x1','xguest') and L>25 else 1)
 piers={round(count*i/split) for i in range(1,split)}
 m=PARCH if x1 else CLOUD
 depth=.643 if t=='x1' else .525 if t=='x2' else .41
 for j in range(n):
  z=dh*j
  base=1.13 if x1 else .826 if t=='x2' else .944
  col=(BRICK if t=='x2' and j<5 else SILL if t=='d4' else m)
  if not (j==0 and door):
   if j<n-1 or not x1:
    B(m,L/2,-depth*.51,z,L+.038,depth+.19,base)
    B(col,L/2,-depth-.134,z+.064,L+.129,.177,.191)
    B(m,L/2,-depth*.47,z+dh-.261,L+.032,depth+.197,.262)
  for k in range(count):
   x=.115+(k+.5)*pitch
   if j==0 and door and abs(x-x0)<2.53:continue
   w=pitch-.115-(.363 if k in piers or k+1 in piers else 0)
   if k in piers:x+=.169
   if k+1 in piers:x-=.169
   if j==n-1 and x1:
    window(f,x-.214,-.072,z+.856,w*.62,1.525,rng.choice(GLASS))
    ac(f,x+.689,-.061,z+.199,.762)
   elif j==0 and door:panel_glass(f,x,z+.845,w-.189,1.583,rng.choice(GLASS),3,-.127)
   else:
    B(m,x-w*.5,-depth*.535,z+base-.03,.141,depth+.193,dh-base-.196)
    panel_glass(f,x,z+base,w,dh-base-.243,rng.choice(GLASS),4 if t=='x2' else 3,-depth-.077)
    if (t=='x2' and j==0):
     for col_ in range(7):P('#797e7a',x+(.144*col_-.432)*w,-depth-.191,z+.758,.034,1.786)
    if j>0 and ((k+j)%2==0 or t=='x2'):
     ac(f,x+w*.315,-depth-.246,z+.221,.735)
    if x1 or t=='x2':
     P('#9d9f9a',x,-depth-.137,z+base-.081,w-.04,.098)
     if k%3==1:
      P('glass:#354852',x-.25*w,-depth-.148,z+base+.111,w*.189,dh-base-.995)
 for k in piers:
  X=k*pitch+.115
  B('#d8c1ae',X,-depth*.566,.084,.95,depth+.408,h-.145)
  for j in range(1,n):P(SILL,X,-depth-.301,j*dh,.957,.051)
 for s in (0,1):
  X=.113+(L-.226)*s
  B(m,X,-depth*.54,.01,.228,depth+.324,h-(dh*.95 if x1 else .074))
 if t=='d4':
  for k in range(1,count,3):
   x=.115+(k+.5)*pitch
   B(CLOUD,x,-depth-.193,.064,.379,.436,h-.063)
   for j in range(1,n):
    P('#989989',x,-depth-.421,j*dh+.205,.273,.44)
def galleries(f,L,n,dh,t,number,door,x0,rng):
 P=f.panel;B=f.box;h=dh*n
 club=t in ('x3','xhigh','xmid')
 D=t in ('d2','d3')
 H=t=='xhigh'
 new=t=='xnew'
 width=3.28 if not H else 3.61
 rows=max(1,round((L-.29)/width));pitch=(L-.25)/rows
 depth=(1.124 if not new else 1.275)
 blue=(club and number not in [35,43,44,46,47,48,49,56,57,58,59])
 railtype='grate' if t=='d3' else 'glass' if new else 'high'
 color=('#cfd8d4' if t=='d3' else '#ddc178' if t=='d2' else '#e0e0db' if not new else '#bac9cb')
 for j in range(n):
  z=dh*j
  if not(j==0 and door):
   B(CLOUD,L*.5,-depth*.5,z+.031,L,depth+.118,.161)
  elif not club:
   for a,b in ((0,x0-2.24),(x0+2.24,L)):
    if b>a:B(CLOUD,(a+b)/2,-depth*.5,z+.031,b-a,depth+.118,.161)
  if not (j==0 and door):
   if not new and (club or D):
    B(PARCH,L*.5,-depth*.5,z+dh-.17,L,depth+.131,.204)
  for k in range(rows):
   x=.125+(k+.5)*pitch
   if j==0 and door and abs(x-x0)<2.565:continue
   g=rng.choice(GLASS)
   if j==0 and (club or t=='d3'):
    window(f,x,-.095,.662,pitch*.777,1.833,g)
    if club:
     for a in range(-3,4):P(STEEL,x+a*.285,-.162,.676,.033,1.83)
    else:
     P('#ecd6b3',x,-.187,.056,pitch-.12,.727)
     P('#ecd6b3',x,-.17,2.473,pitch-.12,.354)
    continue
   window(f,x-.12,-.065,z+.236,pitch*.688,dh*.745,g)
   P(PARCH,x-.128,-.131,z+2.086,pitch*.689,.052)
   p=depth+(.39 if new and (j+k)%2==0 else 0)
   if new:
    if p>depth:
     B(CLOUD,x,-depth-.141,z+.046,pitch-.05,.525,.222)
    P('#eef1ef',x,-p-.068,z+.06,pitch-.041,.254)
   rail(f,x,-p-.117,z+.204,pitch-.101,color,railtype)
   if club and j and k%4==2:
    P('#c79471',x,-p-.143,z+.188,pitch-.19,.861)
   if t=='xmid' and number>=63 and j:
    panel_glass(f,x,z+1.081,pitch-.172,dh-1.318,g,4,-p-.089)
   if t=='d3' and k%2==1:
    x2=x-pitch*.49
    B('#cce2da',x2,-depth*.753,z+.196,.605,1.002,1.666)
    P('#738385',x2,-depth-.289,z+.349,.46,1.36)
    for a in range(4):P(SILL,x2,-depth-.313,z+.55+.309*a,.467,.052)
   elif k%2==0 and j and not H:
    ac(f,x+pitch*.372,-.095,z+1.903,.738)
   elif H:
    P('#dbd9d4',x+pitch*.392,-.164,z+1.805,.633,.503)
    P('#787d7e',x+pitch*.391,-.191,z+1.887,.472,.331)
  if club and j>0: P('#bfad9e',L*.5,-depth-.061,z,L,.075)
 for k in range(rows+1):
  x=.125+k*pitch
  m=('#b7d2cc' if t=='d3' else CLOUD)
  w=.257 if k%2==0 or k in (0,rows) else .165
  if not (door and abs(x-x0)<2.05):B(m,x,-depth*.521,.052,w,depth+.36,h-.02)
  else:B(m,x,-depth*.521,dh+.133,w,depth+.36,h-dh-.09)
  if club and k%4==2 and k<rows:
   B('#d4b09c',x,-depth-.231,dh if door and abs(x-x0)<2.08 else .028,.505,.281,h-(dh+.141 if door and abs(x-x0)<2.08 else .141))
   for j in range(n):P(WHITE,x,-depth-.381,j*dh,.732,.123)
 if blue and rows>=5:
  for lo in range(1,rows-3,4):
   a=.125+pitch*lo;b=.125+pitch*min(lo+3,rows-1)
   for x in (a,b):
    z0=dh if door and abs(x-x0)<2.2 else .025
    B(BLUE,x,-depth-.291,z0,.371,.436,h-dh+.293-z0)
   B('#6298b8',(a+b)/2,-depth-.309,h-dh-.383,b-a+.274,.463,.846)
 if new:
  for k in (0,rows):
   x=.127+k*pitch
   B(CLOUD,x,-depth-.031,.025,.39,.551,h-.01)
  B(CLOUD,L*.5,-.54,h-.06,L,1.633,.216)
 if club and L>24:
  for j in range(2 if L>38 else 1):
   x=L*(.25+j*.5 if L>38 else .5)
   B(CLOUD,x,-depth*.527,h,4.62,1.57,.991)
   for k in range(4):P(STEEL,x,-depth-.24,h+.25+k*.103,3.538,.04)
def east_high(f,L,n,dh,door,x0,rng):
 P=f.panel;B=f.box
 rows=max(1,round(L/3.61));pitch=L/rows
 for j in range(n):
  z=j*dh
  for i in range(rows):
   x=(i+.5)*pitch
   if door and j==0 and abs(x-x0)<4.8:continue
   window(f,x-.337,-.079,z+.851,pitch*.67,1.597,rng.choice(GLASS),True,CLOUD)
   P('#b5c1c7',x+pitch*.391,-.085,z+.02,.746,dh-.01)
   P('#6d7982',x+pitch*.391,-.103,z+.333,.719,1.122)
   for k in range(3):P('#bfcbd2',x+pitch*.391,-.151,z+.477+k*.379,.721,.091)
  B('#ebebe7',L/2,-.091,z,L+.056,.228,.21)
 B('#c9d6dc',L/2,-.121,n*dh-.571,L+.027,.274,1.124)
 if door:
  B('#bb916d',x0,-1.367,3.05,9.37,2.916,.719)
  for sign in (-1,1):B('#be9779',x0+4.496*sign,-2.518,.02,.391,.589,3.12)

# Nominal eave heights. Not survey elevations, and do not include ridges or lift overruns.
HEIGHTS={i:round(n*(3.05 if n==15 else 3.1),2) for i,n in LEVELS.items()}
def plan(poly,b,k,t):
 # Fit a longitudinal axis in the campus frame. The bent West II wings
 # retain separate ridge lines rather than flattening their V into a rectangle.
 n=num(k)
 a0=radians(14 if t in ('x1','xguest') else 20.5)
 if k in ('西27','西30','西33'):a0-=radians(30)
 points=list(poly.exterior.coords)
 a=a0
 if k not in ('西25','西28','西31','西10','西12','西14','西15','西17','西20','西22','西24'):
  ax=[]
  for p,q in zip(points,points[1:]):
   x,y=local(p,a0,q);L=hypot(x,y)
   if abs(y)<.24*abs(x):ax.append((L,atan2(y,x) if x>0 else atan2(-y,-x)))
  if ax:a+=sum(d*angle for d,angle in ax)/sum(d for d,angle in ax)
 o=poly.centroid.coords[0]
 r=sh.Polygon([local(o,a,p) for p in points])
 x0,y0,x1,y1=r.bounds
 f=sub(Frame(b,o,a),(x1+x0)/2,(y1+y0)/2)
 return f,sh.Polygon([local(f.o,a,p) for p in points]),x1-x0,y1-y0

def crown(f,r,W,D,h,t,k):
 n=num(k)
 def section(x):
  _,bot,_,top=r.intersection(sh.LineString([(x,-50),(x,50)])).bounds
  return (top+bot)/2,top-bot
 def solar(x,y,w,depth=3.24,z=h+.326):
  pv(f,x,y,z,w,depth,.63,2)
 if t=='xguest':
  if n==10:
   for j in range(3):
    x=(j-1)*W/3;y,d=section(x);hip(f,x,y,h,W/3-.36,d+.44,1.971,RED,.65)
  else:
   hip(f,0,0,h,W+.56,D+.57,2.76,RED,.68)
   if n==9:
    for s in (-1,1):
     x=W*.211*s
     f.box(PARCH,x,-D*.344,h+.225,3.24,3.73,1.556)
     window(f,x,-D*.344-1.903,h+.677,1.77,.92,'glass:#465463')
     hip(f,x,-D*.344,h+1.77,3.45,4.11,.91,RED,.49)
 elif t=='x1':
  for j in range(3):
   x=(j-1)*W/3;y,d=section(x)
   hip(f,x,y,h,W/3-(.89 if W>40 else .24),d+.44,1.737,RED,.51)
   if W>40 and j<2:roof_box(f,x+W/6,y+1.83,h+.014,2.35,3.63,1.026)
 elif t=='x2':
  if n in (25,28,31):
   hip(f,-W*.262,D*.163,h,W*.473,10.65,1.35,CLAY,.41)
   hip(sub(f,W*.214,-D*.134,-.508),0,0,h,W*.531,11.56,1.38,CLAY,.52)
   tower(f,-W*.551+({25:1.754,28:1.616}.get(n,0)),D*.185,2.282 if n in (25,28) else 2.51,h,n)
   dormer(f,-W*.262,D*.163-2.947,h)
   dormer(sub(f,W*.214,-D*.134,-.508),0,-2.951,h)
  elif n in (27,30,33):hip(f,0,0,h,W+.204,D-.372,1.51,CLAY,.38)
  else:
   pieces=3 if W>45 else 2
   for j in range(pieces):
    x=W*((j+.5)/pieces-.5)
    hip(f,x,0,h,W/pieces-1.344,D+.38,1.68,CLAY,.492)
   tower(f,-W*.502,3.11,2.475,h,n)
 elif t=='x3':
  for j in (-1,1):
   x=j*W*.256;y,d=section(x)
   hip(f,x,y,h,W*.488-(1.427 if n==49 else .834),d+.508,1.54,'#757c80',.714)
  roof_box(f,0,D*.212,h,3.41,D*.412,1.779)
 elif t in ('xmid','xnew','xhigh','dhigh'):
  for p in ([-.247,.247] if W>35 else [.0]):
   roof_box(f,W*p,D*.157,h,5.43,4.53,3.032 if t!='xnew' else 2.603)
  if t in ('xnew','dhigh'):
   for j in range(3):
    w=W*.277
    pv(f,-W*.444+j*W*.298,-D*.398,h+.367,w,2.093,1.64 if t=='xnew' else .63,2)
  else:
   f.box('#878988',0,0,h+.015,W-.52,D-.72,.093)
 elif t=='d1':
  # Separate roof courts for the paired east-wing records.
  count=2 if n in (1,3,6) else 1
  for j in range(count):
   x=W*((j+.5)/count-.5);w=W/count-1.235
   y,d=section(x);riser=1.37
   if n in (11,13):
    solar(x-w*.454,y-d*.415,w*.914,d*.369)
    solar(x-w*.454,y+.33,w*.914,d*.345)
   else:
    for s in (-1,1):
     hip(f,x+s*w*.286,y,h,w*.363,d-.379,1.591,RED,.037)
    hip(f,x,y-d*.344,h,w*.267,d*.274,.854,RED,.53)
    hip(f,x,y+d*.344,h,w*.261,d*.256,.794,RED,.53)
    if n<=8:
     for s in (-1,1):solar(x+w*(s*.286-.136),y-d*.414,w*.271,d*.324,h+.511)
   roof_box(f,x,y+d*.066,h,3.45,2.82,1.162)
 elif t=='d2':
  for j in (-1,1):
   x=j*W*.253;y,d=section(x)
   hip(f,x,y,h,W*.468,d+.221,1.639,RED,.143)
   if n in (15,16):solar(x-W*.156,y-d*.384,W*.312,d*.186,h+.797)
  roof_box(f,0,.03,h,3.62,6.36,1.995)
 elif t=='d3':
  for j in range(2):
   x=W*((j+.5)/2-.5);y,d=section(x);w=W*.419
   roof_box(f,x,y+d*.301,h,3.887,4.22,2.158)
   for c in range(3):solar(x-w/2,y-d*.4+c*3.89,w,3.46)
 elif t=='d4':
  s=-1 if n in (31,33) else 1
  x=s*W*.108;y,d=section(x)
  hip(f,x,y,h,W*.761,d+.39,1.963,CLAY,.18)
  roof_box(f,-s*W*.391,.04,h,4.533,5.86,2.054)
  solar(-s*W*.391-W*.074,-D*.392,W*.148,D*.183)
  for a in (-.181,.181):
   for v in (-1,1):
    X=x+a*W
    f.box('#666866',X,y+v*d*.411,h+.559,4.77,1.167,.231)
    for i in range(4):f.box('#aa9d87',X-1.63+1.077*i,y+v*d*.411,h+.708,.067,1.246,.095)

EAST_PARTY={'西39','西43','西45','西48','西50','西54','西57','西60','西63','西66','西68'}
WEST_PARTY={'西40','西43B','西46','西49','西51','西55','西58','西61','西64','西67','西69'}
FACADES={'xguest':'#d6bcab','x1':'#e1c4b2','x2':'#ddd3c2','x3':'#dfd5bf',
          'xmid':'#e1d5bd','xhigh':'#e1d8c8','xnew':'#e0e2df','d1':'#dfc7b6',
          'd2':'#e1e2db','d3':'#e0e3da','d4':'#dec2b1','dhigh':'#e0e2df'}
def build(b,d):
 uid=d['id'];k=WHO[uid];t=type_for(k);n=LEVELS[uid];h=HEIGHTS[uid]
 number=num(k);dh=h/n;rng=random.Random(uid)
 pol=orient(sh.Polygon(d['points'],d.get('holes',[])),1)
 f,r,W,D=plan(pol,b,k,t)

 site=Frame(b,(0.,0.),AX)
 grounds(site,k)
 if k=='西43':
  west43b(b)
  west_court(site)
 if k=='东26':east_court(site)
 if k=='西65':x65_locker(site)
 if k=='西52':hip(f,0,-.277,h+.21,W*.664,D*.796,.879,'#6b7375',.988)
 if k=='西8':x8_entry(site)
 if k in PAIRS:west_link(b,PAIRS[k])
 if k=='西87':
  west87(f,W,D)
  pol=orient(pol.intersection(sh.Polygon([f.p(u,v)[:2] for u,v in ((-W,-D),(W,-D),(W,-D/2+15.83),(-W,-D/2+15.83))])),1)
  f,r,W,D=plan(pol,b,k,t)
 shell(b,pol,'wall:'+('#e6e3d8' if k in ('西8','西9') else FACADES[t]),h,roof='#9d9b92')
 crown(f,r,W,D,h,t,k)
 pts=list(pol.exterior.coords)
 sections=[(*edge(b,p,q),sh.LineString([p,q])) for p,q in zip(pts,pts[1:])]
 ent=sh.Point(d['entry'])
 if k in ('东34','东35'):ent=sh.Point(f.p(-3.87 if k=='东34' else 3.87,-D/2-2)[:2])
 if k in ('西25','西61'):ent=sh.Point(f.p(-W*.23,-D/2-2)[:2])
 door_idx=min((j for j,(fr,L,line) in enumerate(sections) if L>=5.244),key=lambda j:sections[j][2].distance(ent))
 tags={}
 for j,(fr,L,line) in enumerate(sections):
  if abs(cos(fr.a-f.a))<.559 and L>6.93:
   key=sin(fr.a-f.a)>0
   if key not in tags or L>sections[tags[key]][1]:tags[key]=j
 for j,(fr,L,line) in enumerate(sections):
  if L<.11:continue
  flatline(fr,L,h)
  fr.panel('#a49b90',L*.5,-.035,-.019,L,.382)
  if t in ('xnew','dhigh','d3','xmid','xhigh'):
   fr.box(CLOUD,L*.5,.069,h+.072,L,.207,.392)
   fr.box(WHITE,L*.5,.056,h+.462,L,.282,.082)
  door=j==door_idx and k not in PAIRS and k not in ('西27','西30','西33')
  x0=min(L-2.44,max(2.44,line.project(ent))) if door else -12
  if door:doorway(fr,x0,t,k)
  if L<3.03:continue
  a=cos(fr.a-f.a)
  if abs(a)<.638:
   if ((sin(fr.a-f.a)<0 and k in EAST_PARTY) or (sin(fr.a-f.a)>0 and k in WEST_PARTY)):
    continue
   label=number if not '组' in k and j in tags.values() else ''
   if t=='x2' and sin(fr.a-f.a)<0 and number not in (27,30,33):label=''
   if k in ('西27','西30','西33') and sin(fr.a-f.a)>0:continue
   if '组' in k and j in tags.values():label=number+(1 if sin(fr.a-f.a)<0 else 0)
   stair_end(fr,L,n,dh,t,label,rng,door)
  elif a<0:
   back=d2_back if t=='d2' else rear
   back(fr,L,n,dh,t,number,door,x0,rng)
  elif t=='dhigh':east_high(fr,L,n,dh,door,x0,rng)
  elif k in ('西8','西9'):west_eight(fr,L,n,dh,t,number,door,x0,rng)
  else:
   render=east_four if t=='d4' else d1_plan if t=='d1' else ribbons if t in ('x1','xguest','x2') else galleries
   render(fr,L,n,dh,t,number,door,x0,rng)

AX=radians(20.5)
CAMPUS=Frame(None,(0.,0.),AX)

# Camera eyes sampled on walkable road axes. Aims in campus ENU, lenses in mm.
VIEWS=[
 (ID['西9'],ID['西9'],'西9 · 红瓦老公寓',(-119.17,-453.57,1.68),(-104.34,-425.77,9.42),17),
 ('house_x14',ID['西14'],'西14 · 折进的楼翼',(-209.25,-394.88,1.68),(-225.94,-358.66,9.6),21),
 ('house_x25',ID['西25'],'西25 · 圆楼梯与折翼',(-262.19,82.08,1.68),(-250.81,111.87,9.7),16),
 ('house_x36',ID['西36'],'西36 · 蓝框阳台',(-420.76,245.23,1.68),(-456.69,268.12,9.42),20),
 ('house_x54',ID['西54'],'西54 · 高低错落的宿舍',(-551.11,472.14,1.68),(-553.51,521.34,12.54),24),
 ('house_x68',ID['西68'],'西68 · 北排高层',(-679.74,549.69,1.68),(-720.53,586.12,20.3),17),
 ('house_x81',ID['西81'],'西81 · 错层玻璃阳台',(-576.24,391.3,1.68),(-621.28,430.26,13.91),25),
 ('house_d10',ID['东10'],'东10 · 老楼转角',(231.42,-188.43,1.68),(203.15,-162.93,9.58),20),
 ('house_d19',ID['东19'],'东19 · 两段式红屋面',(67.44,76.8,1.68),(40.84,105.31,9.1),17),
 ('house_d26',ID['东26'],'东26 · 围合庭院',(-16.22,451.8,1.68),(-14.8,495.39,8.52),21),
 ('house_d31',ID['东31'],'东31 · 粉墙与白窗',(-171.37,656.51,1.68),(-202.93,687.73,9.79),24),
 ('house_d34',ID['东34'],'东34、35 · 两栋高层',CAMPUS.p(101.56,769.95,1.68),CAMPUS.p(82.89,801.07,13.53),16),
]

# Captions refer to the observed family or plan when individual façades were obscured.
def caption(k):
 n=num(k);t=type_for(k)
 if t=='xguest':
  return {8:'西一区南端，西8和西9并列，保留短板楼的独立红顶。',9:'西一区南端，西9保留浅色墙面、深色窗框和红瓦上的两处小屋窗。',10:'西10的双人公寓进深多次变化，南北墙线沿斜向依次错开。'}[n]
 if t=='x1':
  return k+('沿长边分为三个单元，红坡顶间留低槽，最上层开独立窗。' if n in (11,13,16,18,19,21,23) else '借原有折线分出三翼，突出中段与两侧窗带前后错开。')
 if t=='x2':
  if n in (25,28,31):return k+'转折两翼相接，粉色屋面下的楼梯间向路边呈半圆形。'
  if n in (27,30,33):return k+'斜接西'+str(n-1)+'，短翼顺道路转向，首层窗外加密栏杆。'
  if n in (26,29,32):return k+'与西'+str(n+1)+'搭成一组，长墙由砖红色腰线分层。'
  return '西34独立位于西二区北端，屋顶按双单元分开。'
 if t=='x3':
  if n==43:return '沿西43西侧补入西43B，参考实景制作蓝框楼梯间、小阳台和西端楼号。'
  return k+('有折入的北墙，南面分格为独立阳台。' if n==44 else '按西三区六层套间楼处理，南面阳台与北面窗组分开。')
 if t=='xmid':
  return k+'按西'+('四' if n<63 else '五')+'区航拍前后排高差估作'+str(floors(k))+'层，阳台按竖向分组。'
 if t=='xhigh':
  return k+'位于北侧高层一排，按片区资料估作15层，北侧有凸出楼梯间。'
 if t=='xnew':
  return ('西87北侧商业平台有转角 DQ 与罗森招牌，按家园网 2023 年照片还原。' if n==87 else k+'属于西五区新公寓组，浅墙外侧阳台交替出挑，屋顶南缘有深色集热板。')
 if t=='d1':
  if n in (3,6):return '东'+str(n)+'居东、东'+str(n+1)+'居西，原始轮廓合并，按校图拆分两侧窗组与屋面。'
  if n in (11,13):return k+'在东一区西排，深色屋面与邻近红色坡顶不同。'
  return k+'按东一区航拍中的浅色端墙、两片红顶和内收屋面处理。'
 if t=='d2':return k+'位于涵泽湖以南，分段红顶之间留有楼梯间，阳台与端墙分开。'
 if t=='d3':
  if n==26:return '东26靠近中心广场北端，留出端墙楼号、白色张拉伞和黄白相间的长椅。'
  return k+'保留东三区独有的薄荷色阳台边框和设备格栅，屋面分组布置深色板列。'
 if t=='d4':return k+'沿东四区长排展开，红坡顶'+('东' if n in (31,33) else '西')+'端留有低平平台。'
 return k+'与东'+str(69-n)+'呈镜像布置，白色立面上有深窗、设备格栅和浅棕色门廊。'
NOTES={i:caption(k) for k,i in ID.items()}
NAMES={ID['东3组']:'东3、东4学生公寓',ID['东6组']:'东6、东7学生公寓',ID['西53']:'西53',ID['西55']:'西55'}
SKIP_ROADS={'w482033500','w482033501'}
GREEN=[(108.46,395.4),(119.2,384.66),(132.8,384.66),(135.79,387.65),(135.79,445.74),(133.1,448.43),(111.3,448.43),(108.46,445.59)]
def world(q):
 return [[round(v,4) for v in CAMPUS.p(x,y)[:2]] for x,y in q]
def obstacles():
 solids=[world(GREEN),world(X43B),*[world(p) for p in PAIRS.values()]]
 for x,y,r in ((-370.21,451.95,7.361),(-370.82,483.29,2.532),
               (-214.166,192.925,2.28),(-215.099,223.521,2.28),(-213.164,260.504,2.51),
               (-283.511,196.163,2.475),(-283.517,230.369,2.475),(-285.176,263.061,2.475),(-267.333,300.232,2.475)):
  solids.append(world([(x+r*cos(k*pi/12),y+r*sin(k*pi/12)) for k in range(24)]))
 return solids+add_obstacles()
def adjust(poses):
 canopies=[(x,y,L*.5+.79,cos(a),sin(a)) for blocks in SHELTERS.values() for x,y,L,a in blocks]
 def keep(p):
  if p[0]>548 or p[0]<-895 or p[1]<-583:return True
  x,y=local((0,0),AX,p)
  if -410.06<x<-405.68 and 728.37<y<749.37:return False
  if -476.58<x<-463.71 and 693.77<y<727.62:return False
  if -237.49<x<-223.98 and -345.69<y<-333.91:return False
  if -354.89<x<-346.19 and 577.38<y<611.73:return False
  if -457.72<x<-412.15 and 706.51<y<724.34:return False
  if 779.44<y<782.01 and (5.6<x<34.13 or 51.53<x<73.95 or 103.74<x<114.13 or 130.62<x<159.36):return False
  if any(abs(x-ox)<r+1 and abs(y-oy)<3.37 and abs((x-ox)*c+(y-oy)*s)<r and abs((y-oy)*c-(x-ox)*s)<2.12 for ox,oy,r,c,s in canopies):return False
  return not (107.35<x<136.84 and 383.4<y<449.55 and x+y>502.22
   or -346.8<x<-301.24 and 480.6<y<496.34
   or hypot(x+370.21,y-451.95)<9.74 or hypot(x+370.82,y-483.29)<8.78)
 for key,items in poses.items():
  if key.startswith(('tree','lamp','planter','bench','shrub','fallen','shelter','bike','roadbike','ebike','notice','locker','vending')):
   items[:]=[p for p in items if keep(p)]
 bikes(poses)

# --- Ground-level works in the dormitory courtyards ---
# h1034 photos and campus map. Service ring retained. Two outdated OSM
# footways cutting through the raised lawn are excluded by SKIP_ROADS.
def slab(f,m,z,points):
 for tri in tess(orient(sh.Polygon(points),1)):
  face(f,m,*[(x,y,z) for x,y in tri])

def stripe(f,points,w,z,c):
 for (x1,y1),(x2,y2) in zip(points,points[1:]):
  L=hypot(x2-x1,y2-y1);g=sub(f,x1,y1,atan2(y2-y1,x2-x1))
  g.box(c,L/2,0,z-.128,L+.007,w,.128)

def ring(f,x,y,r0,r1,z,c,n=48,start=0,stop=pi*2):
 for j in range(n):
  q=start+(stop-start)*j/n;r=start+(stop-start)*(j+1)/n
  def p(t,u):return x+u*cos(t),y+u*sin(t),z
  if z<.11:
   def basept(t,u):return x+u*cos(t),y+u*sin(t),-.039
   face(f,'#9d9990',basept(q,r1),basept(r,r1),p(r,r1),p(q,r1))
   if stop-start<2*pi-.005:
    if j==0:face(f,'#9d9990',basept(q,r0),basept(q,r1),p(q,r1),p(q,r0))
    if j==n-1:face(f,'#9d9990',basept(r,r1),basept(r,r0),p(r,r0),p(r,r1))
  if r0>0:face(f,c,p(q,r0),p(q,r1),p(r,r1),p(r,r0))
  else:face(f,c,(x,y,z),p(q,r1),p(r,r1))

def shade_parasol(f,x,y):
 # Square tensile canopy with corner spars. Heights are estimated from
 # the relative sizes of the bench, pole and nearest first-floor opening.
 f.post(CLOUD,x,y,.15,3.356,.086,10)
 f.post('#dad9cf',x,y,2.513,.532,.144,10)
 for j in range(4):
  g=sub(f,x,y,j*pi*.5)
  def cloth(u,v):
   return u*v*1.584,-v*1.584,3.199+.963*(1-v)**2-.238*v*(1-u*u)
  for i in range(4):
   a=i*.5-1;b=a+.5
   for m in range(4):
    p=m*.25;q=p+.25
    if not m:face(g,'#f6f0da',cloth(0,0),cloth(a,q),cloth(b,q))
    else:face(g,'#f6f0da',cloth(a,p),cloth(a,q),cloth(b,q),cloth(b,p))
   p,q=cloth(a,1),cloth(b,1)
   face(g,'#beb6a7',p,q,(q[0],q[1],q[2]-.054),(p[0],p[1],p[2]-.054))
  beam=sub(g,0,0,-pi*.25)
  for s in (-1,1):
   face(beam,'#928b80',(0,s*.038,2.779),(2.294,s*.038,3.176),(2.294,s*.038,3.232),(0,s*.038,2.866))
 f.post('#aba999',x,y,4.15,.076,.124,8)

def east_court(f):
 # The lawn and bench share one perimeter so no supports hover at the corners.
 shell(f.b,sh.Polygon(world(GREEN)),'#acaaa2',.492,z=.012,roof='grass:#628348')
 strip=sh.Polygon(GREEN).buffer(1.47,join_style=2)
 slab(f,'road:#bd947e',.057,list(strip.exterior.coords))
 trim=sh.Polygon(GREEN).buffer(.22,join_style=2)
 stripe(f,list(trim.exterior.coords),.285,.498,'#d0cfc4')
 island=[(117.6,414.6),(122.8,414.6),(122.8,419.8),(117.6,419.8)]
 slab(f,'road:#c1b8a7',.506,island)
 stripe(f,island+[island[0]],.19,.523,'#e2d6c9')
 f.box('road:#968673',120.2,417.2,.509,.061,4.91,.013)
 f.box('road:#968673',120.2,417.2,.509,4.91,.062,.013)
 for j,(p,q) in enumerate(zip(GREEN,GREEN[1:]+GREEN[:1])):
  L=hypot(q[0]-p[0],q[1]-p[1]);g=sub(f,*p,atan2(q[1]-p[1],q[0]-p[0]))
  if L<5:continue
  if j==3:places=(.217,.318,.66,.779)
  elif j==7:places=(.152,.279,.581,.701)
  elif j==0:places=(.268,.661)
  elif j==5:places=(.371,.646)
  else:places=()
  g.box('#929390',L/2,-.075,.082,L,.285,.692)
  g.box('#b9bab6',L/2,-.075,.768,L,.306,.045)
  g.box('#6e6655',L/2,-.438,.054,L,.647,.382)
  g.box('#ebe5d9',L/2,-.446,.434,L,.824,.091)
  for t in places:
   x=L*t
   g.box('#efba2e',x,-.061,.481,1.527,.358,.346)
   g.box('#efba2e',x,-.44,.519,1.522,.852,.027)
   shade_parasol(g,x,.216)
 # Paving in front of the southern end seen from the road to Dong 21.
 slab(f,'road:#c19687',.048,[(107.7,388.4),(118.25,378.2),(136.6,377.9),(136.6,386.64),(119.9,385.23),(109.4,395.6)])

def letters(f,txt,x,y,z,size,depth):
 # Extruded freestanding letters. Internal triangulation edges are not walls.
 from buildings import glyph
 for i,ch in enumerate(txt):
  X=x+(i-(len(txt)-1)/2)*size*.734
  tris=glyph(ch)
  if not tris:continue
  coords=[q for tri in tris for q in tri];bottom=min(v for u,v in coords)
  mid=(min(u for u,v in coords)+max(u for u,v in coords))/2
  boundary={}
  def p(q,b=0):return (X+(q[0]-mid)*size,y+b,z+(q[1]-bottom)*size)
  for tri in tris:
   face(f,'#c03e33',*[p(q) for q in tri])
   face(f,'#af352c',*[p(q,depth) for q in reversed(tri)])
   for a,b in zip(tri,tri[1:]+tri[:1]):
    if (b,a) in boundary:del boundary[b,a]
    else:boundary[a,b]=True
  for a,b in boundary:face(f,'#ae3d2f',p(a),p(a,depth),p(b,depth),p(b))

def west_court(f):
 # The two circles are registered to GIS 395101661 and 395101662.
 # The northern stepped grey disc has a central stone seat ring and a timber screen.
 x,y=-370.82,483.29
 ring(f,x,y,0,8.061,.057,'road:#9f9e99')
 for r in (2.681,3.914,5.717,7.597):
  ring(f,x,y,r,r+.243,.068,'road:#dbd6ca')
 for j in range(12):
  g=sub(f,x,y,2*pi*j/12)
  g.box('#625f5b',0,-2.174,.069,1.024,.775,.363)
  g.box('#797673',0,-2.174,.423,1.026,.78,.091)
 for j in range(6):
  angle=.825+j*.289
  g=sub(f,x,y,pi/2+angle)
  g.box('#c0b3a1',0,-7.143,.076,2.081,.886,.392)
  g.box('#ede3ce',0,-7.106,.459,2.095,.899,.124)
  g.box('#725541',-.939,-7.504,.493,.253,.247,2.68)
  g.box('#7f624b',-.936,-6.484,3.017,.261,3.154,.266)
  for k in range(5):g.box('#7b5940',0,-7.716+k*.534,3.274,2.062,.297,.126)
  if j==5:g.box('#735340',.938,-7.504,.489,.26,.27,2.779)
 # Pale circle and SJTU sculpture at its southern edge.
 x,y=-370.21,451.95
 ring(f,x,y,0,7.438,.104,'grass:#7e994d')
 ring(f,x,y,7.45,9.818,.072,'road:#e2ded4')
 ring(f,x,y,9.815,10.311,.068,'road:#c8ab74')
 f.box('road:#d6cfc3',x,y-8.27,.059,5.93,2.633,.113)
 letters(sub(f,x,y-8.24,pi),'SJTU',0,-.221,.173,1.488,.539)
 # Preserve the two diagonal routes and overpaint their warm pavement.
 for sx,sy,ex,ey in ((-383.0,457.7,-371.8,477.9),(-357.6,457.5,-369.7,477.9)):
  stripe(f,[(sx,sy),(ex,ey)],2.65,.052,'road:#dec086')
 stripe(f,[(-370.81,459.57),(-370.82,477.51)],4.72,.053,'road:#d6b879')
 # White raised edging on the axial path.
 for d in (-1,1):stripe(f,[(-370.81+d*2.08,460.16),(-370.82+d*2.08,475.57)],.168,.061,'road:#f1e6d6')

# Supplemental footprint present in the SJTU campus map and absent from
# the V9 outline layer. Both geographic and collision references use this ring.
X43B=[(-345.91,481.56),(-301.92,481.52),(-301.94,495.62),(-345.90,495.59)]
def west43b(b):
 f=Frame(b,(0.,0.),AX);pts=world(X43B)
 shell(b,orient(sh.Polygon(pts),1),'wall:#e6ddca',18.6,roof='#86878a')
 rng=random.Random('SJTU-X43B')
 for j,(p,q) in enumerate(zip(pts,pts[1:]+pts[:1])):
  g,w=edge(b,p,q);P=g.panel;B=g.box
  flatline(g,w,18.61);B(CLOUD,w/2,.068,18.635,w,.24,.459)
  for z in range(1,6):P('#b7b4a7',w/2,-.044,z*3.1+.048,w,.051)
  if j==1:continue
  if j==3:
   for z in range(6):
    for t,d in ((.138,.789),(.526,1.923),(.66,.65)):
     window(g,w*t,-.075,3.1*z+.61,d,1.78,rng.choice(GLASS),d>1.6)
    B(CLOUD,w*.931,-.061,z*3.1,1.73,.473,.204)
    P('#778181',w*.931,-.099,z*3.1+.218,1.584,2.391)
    rail(g,w*.931,-.337,z*3.1+.239,1.679,CLOUD,'high')
   g.label('#483e36','43(B栋)',w*.313,-.15,13.26,.753,.782)
   continue
  if j==0:doorway(g,w/2,'x3','西43B')
  cols=14;pitch=(w-.25)/cols
  for i in range(cols):
   x=.125+(i+.5)*pitch
   for z in range(6):
    if j==0 and z==0 and abs(x-w/2)<2.567:continue
    if i in (3,4,9,10) and j==2:
     window(g,x,-.127,z*3.1+.594,1.026,1.895,rng.choice(GLASS))
    else:
     window(g,x,-.105,z*3.1+.36,pitch*.677,2.32,rng.choice(GLASS))
     if z:
      B(CLOUD,x,-.389,z*3.1+.045,pitch-.226,.942,.167)
      rail(g,x,-.888,z*3.1+.243,pitch-.204,'#d9dadd','high')
  if j==2:
   for c in (.288,.712):
    x=w*c
    for s in (-1,1):B('#4c88a6',x+s*3.063,-.122,.08,.508,.442,18.897)
    B('#548dab',x,-.121,18.468,6.497,.417,.645)
 for s in (-1,1):roof_box(f,-323.9+s*9.746,491.472,18.64,4.45,4.77,2.126)
 pv(f,-341.725,482.829,18.889,35.533,3.699,1.303,2)

# West II paired wings. The small western block is rotated in plan and
# joined with a glazed stair / corridor. The west road-facing round tower
# is separate from the entrances.
PAIRS={'西26':[(-288.67,193.68),(-283.29,191.49),(-283.33,197.22),(-285.92,198.14)],
       '西29':[(-288.98,227.74),(-283.22,225.28),(-283.37,232.41),(-286.24,233.63)],
       '西32':[(-291.99,261.05),(-284.79,258.22),(-285.10,265.61),(-288.36,266.42)]}
def west_link(b,points):
 pts=world(points)
 shell(b,orient(sh.Polygon(pts),1),'wall:#e1d3ca',18.197,roof='#888985')
 for i,j in ((0,1),(2,3)):
  f,w=edge(b,pts[i],pts[j])
  if i==0:
   doorway(f,w/2,'x2','')
   f.box('road:#bdb6a9',w/2,-2.691,-.031,w+.601,5.553,.079)
  for n in range(6):
   if i==0 and n==0:continue
   f.box('#ddcec0',w/2,-.07,n*3.056,w,.217,.249)
   panel_glass(f,w*.51,n*3.056+.55,w*.44,1.894,'glass:#667e83',3)
  f.box(CLOUD,w/2,.027,18.181,w,.221,.23)

# Flat service end, two rows of small rooftop sunshades and alternating
# open / closed parapets visible at Dong 28, 30–33.
def east_four(f,L,n,dh,t,number,door,x0,rng):
 rows=max(1,round((L-.29)/3.45));pitch=(L-.28)/rows
 P=f.panel;B=f.box;depth=1.183;h=dh*n
 for i in range(rows+1):
  x=.14+i*pitch
  z0=dh if door and abs(x-x0)<2.18 else .031
  B('#e9e0d2',x,-.621,z0,.208,1.403,h-z0+.081)
  if i==rows:continue
  x+=pitch*.5
  glassbay=i%8 in (4,5)
  plain=i%5 in (2,3)
  for j in range(n):
   if door and j==0 and abs(x-x0)<3.36:continue
   z=j*dh;g=rng.choice(GLASS)
   if glassbay or j==0:
    B('#e2d0bf',x,-.64,z,pitch-.09,1.361,dh+.014)
    window(f,x,-1.379,z+.655,pitch*.812,1.891,g)
    B(CLOUD,x,-1.429,z+.552,pitch*.861,.356,.111)
    if j==0:
     for c in range(-4,5):P('#656763',x+c*.267,-1.441,z+.675,.024,1.822)
   else:
    B('#e8e2d9',x,-.571,z,pitch-.114,depth+.227,.204)
    panel_glass(f,x,z+.278,pitch*.753,2.157,g,3,-.107)
    # Ourhome lists closed loggias. Retain the earlier visible rail
    # pattern beneath the glass, following the D28 end photograph.
    panel_glass(f,x,z+1.159,pitch-.213,dh-1.372,g,3,-1.207)
    if plain:
     P('#d7b08e',x,-1.302,z+.194,pitch-.171,.963)
     P(CLOUD,x,-1.319,z+1.117,pitch-.163,.076)
    else:
     P('#dededb',x,-1.297,z+1.015,pitch-.184,.082)
     for c in range(-6,7):P('#dcdcd4',x+c*.064*pitch,-1.287,z+.2,.049,.875)
     if (i+j)%2:ac(f,x+pitch*.33,-.213,z+2.11,.676)
  if i%8 in (6,7):
   B(CLOUD,x,-.618,h+.746,pitch,1.691,.216)
   for c in (-.413,.413):B('#d8cabb',x+c*pitch,-.641,h,.235,1.578,.793)
 B(CLOUD,L*.5,-.655,h-.251,L+.086,1.422,.37)

def d1_plan(f,L,n,dh,t,number,door,x0,rng):
 # D1 central glazing is articulated by solid end bays, unlike the
 # uninterrupted glass fronts on many of the older West I dormitories.
 if L<17:
  ribbons(f,L,n,dh,t,number,door,x0,rng);return
 count=2 if L>45 else 1
 w=L/count;B=f.box;P=f.panel
 for a in range(count):
  x=a*w;side=w*.147
  g=sub(f,x+side,0)
  ribbons(g,w-2*side,n,dh,t,number,door and x+side<x0<x+w-side,x0-x-side,rng)
  for s in (-1,1):
   u=x+w/2+s*(w-side)/2
   B('#e1c8ad',u,-.209,.012,side-.043,.632,n*dh)
   for j in range(n):
    if door and j==0 and abs(u-x0)<3.317:continue
    window(f,u,-.573,j*dh+.857,min(side*.572,1.824),1.588,rng.choice(GLASS))
    if j and j%2:ac(f,u+.631,-.586,j*dh+.174,.716)
  proj=x+w/2
  if w>20:
   for j in range(n):
    if j==0 and door and abs(proj-x0)<3.041:continue
    B(CLOUD,proj,-.742,j*dh+.019,4.066,.871,.211)
    B(CLOUD,proj,-.748,j*dh+.186,3.967,.849,.746)
    panel_glass(f,proj,j*dh+.919,3.882,dh-1.004,rng.choice(GLASS),4,-1.185)
    for s in (-1,1):B(CLOUD,proj+s*1.967,-.757,j*dh+.924,.147,.889,dh-.935)
   B(CLOUD,proj,-.703,n*dh-.164,4.315,1.184,.241)

def d2_back(f,L,n,dh,t,number,door,x0,rng):
 # The lake-facing side has a deep corridor at the centre. Split the core
 # from the residential bays, as on the Ourhome frontal photograph.
 if L<15:rear(f,L,n,dh,t,number,door,x0,rng);return
 B=f.box;P=f.panel
 count=max(2,round(L/3.22));pitch=(L-.143)/count
 for i in range(count):
  x=.071+(i+.5)*pitch
  for j in range(n):
   if door and j==0 and abs(x-x0)<2.617:continue
   z=j*dh
   B(CLOUD,x,-.445,z,pitch+.015,.966,.225)
   panel_glass(f,x,z+.524,pitch*.759,1.87,rng.choice(GLASS),3,-.096)
   if i%6==0:
    B('#d7dcda',x,-.473,z+.086,pitch-.173,1.247,dh-.125)
    window(f,x,-1.131,z+.277,1.282,dh-.5,rng.choice(GLASS),False)
   else:
    rail(f,x,-.977,z+.208,pitch-.16,CLOUD,'high')
    if j:ac(f,x+pitch*.278,-.078,z+.232,.687)
  u=x-pitch*.477
  zz=dh if door and abs(u-x0)<2.233 else .019
  B('#eeece7',u,-.482,zz,.162,1.124,n*dh-zz+.18)
 B(CLOUD,L*.5,-.507,n*dh-.171,L+.188,1.252,.239)

# West 87. The school map shows a notch behind the podium. X63 appears
# beyond the west end of this shopfront in the flat-on shop photograph.
def west87(f,W,D):
 y0=D/2-7.904;xx=W/2
 # Covered service / access wing at the east end. Keep the gap transparent.
 f.box('wall:#dbd7ce',xx-1.84,y0-2.777,-.025,3.68,5.59,3.688)
 f.box('#b2b1aa',0,y0+3.991,-.024,W,7.981,3.667)
 f.box('#c8c5b9',0,y0+3.991,3.648,W+.379,8.246,.176)
 f.box('#9f9e94',0,y0+3.991,3.825,W-.102,7.956,.068)
 for i in range(3):
  f.box('road:#c9c2b6',0,D/2+.701-i*.246,.142*i,W+.613,1.462-i*.486,.148)
 f.box('road:#d2c9bd',0,D/2+.352,.401,W+.43,.837,.061)
 f.box('road:#cbc3b3',-xx-.549,D/2-3.51,.007,1.437,8.466,.446)
 f.box('road:#cfc9bd',-xx-.452,D/2-8.361,.025,1.63,1.933,.231)
 for j in range(3):
  f.box(STEEL,-xx-1.216,D*.5-6.94+j*2.165,.421,.063,.063,.781)
 for z in (.738,1.174):f.box(STEEL,-xx-1.216,D*.5-4.779,z,.062,4.39,.046)
 def mall(g,w):
  g.box('#393f44',w*.5,-.013,.405,w,.207,3.191)
  count=max(2,round(w/2.94))
  for j in range(count):
   x=w*(j+.5)/count
   window(g,x,-.189,.496,w/count-.07,2.769,'glass:#314558' if j%2 else 'glass:#465d6f',True,'#393f44')
   g.panel('#252d32',x,-.239,2.546,w/count-.047,.079)
   if j%4==3:g.box('#b3aba1',x-w/(2*count),-.243,.446,.712,.359,2.964)
   g.panel('glass:#96b1b6',x,-.091,3.894,w/count-.034,.862)
   g.panel('#767d82',x-w/(2*count),-.121,3.88,.079,.948)
  g.box('#394249',w*.5,-.169,3.135,w+.071,.456,.673)
  g.box('#7d8787',w*.5,-.122,4.747,w,.073,.065)
 from shopletters12 import sign as shop_sign
 def dq(g,w,word=True):
  # West 87, 2023 guide: three coral strips, pale panel and two-tone swooshes.
  if word:
   g.box('#faf3ea',w/2,-.401,3.144,w,.191,.781)
   for j in range(3):g.box('#ca6556',w/2,-.512,3.227+j*.221,w-.02,.078,.091)
   g.box('#e3e0d9',w*.511,-.539,3.179,w*.567,.085,.713)
   shop_sign(g,'Dairy Queen','light:#faf7eb','metal:#4e5253',w*.591,-.711,3.32,2.496,.414,.142)
  x=w*(.367 if word else .5)
  for name,col,y,z,width,h in [('DQ白边','#f1eae1',-.617,3.203,1.093,.653),
   ('DQ红底','#b92e34',-.644,3.236,.976,.583),('DQ上翅','#e09740',-.67,3.711,.797,.167),
   ('DQ下翅','#07589e',-.671,3.183,.786,.159),('DQ','light:#f9f6eb',-.698,3.286,.716,.421)]:
   shop_sign(g,name,col,'metal:#717472',x,y,z,width,h,.262 if name=='DQ白边' and not word else .053)
 west=sub(f,-xx,D/2,-pi*.5)
 north=sub(f,xx,D/2,pi)
 east=sub(f,xx,y0,pi*.5)
 mall(west,7.985);mall(north,W);mall(east,7.985)
 dq(west,7.98)
 for s in (-1,1):
  window(west,2.166+s*.511,-.301,.492,1.028,2.338,'glass:#374f55',False,'#2a3239')
  west.box('#978e7e',2.166+s*.093,-.37,1.352,.035,.065,.56)
 dq(sub(north,W-4.75,0),4.75,False)
 north.box('#273f70',W*.609,-.49,3.206,W*.489,.172,.482)
 # Marker 1122. Under the light box is a solid pier. The glazed entrance
 # sits to its right. The white frieze stops at the black mullions.
 c=W*.609
 north.box('#9f988e',c,-.365,.46,2.086,.273,2.764)
 north.box('#7c7974',c,-.498,.459,2.092,.039,.126)
 for s in (-1,1):
  for j in range(3):
   u=c+s*(1.69+j*1.271)
   north.box('#23282b',u,-.466,.472,1.271,.109,2.734)
   north.panel('glass:#36454c',u,-.535,.541,1.216,2.589)
   north.box('#242628',u,-.552,2.697,1.245,.049,.059)
   if s==1 and j==1:
    north.box('#242628',u,-.56,.527,.052,.058,2.177)
    for k in (-1,1):
     north.box('metal:#bfbcb4',u+k*.092,-.614,1.177,.026,.037,.724)
     for z in (1.203,1.834):
      north.box('metal:#a2a3a1',u+k*.092,-.578,z,.026,.078,.024)
   else:
    north.panel('#c0c0b8',u,-.541,2.261,1.215,.173)
    north.panel('#aeb0a7',u,-.541,2.218,1.215,.015)
 for offset in (-1,1):
  north.panel(WHITE,W*.609,-.612,3.437+.234*offset,W*.487,.033)
 # The two illuminated cap strips and the blank central pier differ
 # from the separate '便利店' plaque at Yulan Garden.
 for idx in range(2):
  north.box('enamel:#2049a3',W*.609,-.63,3.235+idx*.415,W*.488,.041,.035)
 for idx in range(36):
  x=W*.609+W*.487*((idx+.5)/36-.5)
  for level in range(3):
   north.panel(('#26265a','#1d2867','#202461','#243281','#1c2972')[(idx*3+level+idx//4)%5],
               x,-.608,3.293+.117*level,W*.487/36,.117)
 for side in (-1,1):
  north.box('metal:#727685',W*.609+.878*side,-.626,3.226,.011,.041,.463)
 shop_sign(north,'LAWSON','light:#f6f4e8','metal:#777b7d',W*.609-.074,-.684,3.338,1.533,.24,.118)
 shop_sign(north,'罗森','light:#f6f4e8','metal:#777b7d',W*.609+.786,-.684,3.339,.109,.238,.118)
 # Campus shop card 1123. The black plate sits on a pale pier beside the glazing.
 mid=W*.243;ink='light:#ede7d8'
 north.box('#c7bbae',mid,-.329,.455,2.035,.253,3.301)
 north.box('#262932',mid,-.487,1.493,1.588,.121,.947)
 # Marker 1123. All five groups were surveyed on the same plane.
 for name,x,z,width,height in [('西87校名',0,2.094,1.231,.286),('西87校名外文',.002,1.961,1.279,.091),
  ('兰猫标',-.445,1.56,.401,.36),('兰猫洗衣',.218,1.722,.829,.172),('Laundry and more',.218,1.583,.84,.072)]:
  shop_sign(north,name,ink,'#19191f',mid+x,-.571,z,width,height,.029)
 for i in range(3):
  north.box(STEEL,4.84+i*2.38,-1.487,.106,.053,.054,.786)
 north.box(STEEL,7.22,-1.487,.846,4.824,.064,.069)

def eye(name,k,title,origin,goal,lens):
 return ('house_'+name,ID[k],title,CAMPUS.p(*origin,1.68),CAMPUS.p(*goal),lens)
VIEWS.extend([
 eye('sjtu','西43','西三区 · 双圆广场',(-370.64,477.69),(-370.21,444.11,1.89),33),
 eye('west43b','西43','西43B · 蓝框与长廊',(-390.99,468.11),(-323.01,489.16,9.33),28),
 eye('dq','西87','西87 · DQ 街角',(-459.11,724.77),(-447.24,720.33,2.79),24),
 eye('lawson','西87','西五区 · 罗森门面',(-431.88,726.18),(-434.72,721.57,2.41),17),
 eye('parasol','东26','东三区 · 白伞与黄座椅',(104.42,430.71),(139.31,460.13,5.02),23),
 eye('x26','西26','西二区 · 连体门廊',(-296.32,181.09),(-285.36,193.04,3.52),26),
])

# Blue arched shelters. Coordinates are fitted to visible roofs and the nearest
# road edge, not measured. The fourth coordinate is the angle in the campus grid.
SHELTERS={
 '东13':[(84.7,-166.89,34,0)],
 '东11':[(87.8,-203.78,33,0)],
 '东8':[(85.6,-235.06,27,0)],
 '东10':[(130.02,-235.26,15.7,0)],
 '东9':[(197.32,-239.38,18,-.033)],
 '东14':[(147.46,-176.23,14.26,-.19)],
 '东12':[(183.03,-207.75,16,.016)],
 '东6组':[(182.24,-275.48,41,-.014)],
 '东3组':[(181.28,-313.73,44,-.021)],
 '东5':[(86.18,-280.77,23,-.031)],
 '东15':[(157.31,15.83,22,.025),(188.93,16.17,25,.008)],
 '东17':[(171.06,55.37,44,.004)],
 '东18':[(162.18,90.94,17,.003),(187.49,91.01,16,.003)],
 '东19':[(93.95,70.67,29,-.028)],
 '东20':[(184.15,365.67,30,-.046)],
 '东22':[(174.01,407.86,40,.024)],
 '东24':[(168.38,444.99,33,.013)],
 '东29':[(112.79,660.99,23,.168)],
 '东30':[(124.71,731.06,12,.01),(145.15,731.16,14,.01),(136.18,741.81,32,.01)],
 '东31':[(54.94,740.67,14,-.221),(54.94,745.11,14,-.221)],
 '西43': [(-334.23,473.14,13,.024),(-314.21,473.19,11.36,.024)],
 '西81':[(-441.62,636.34,12,.001),(-421.94,636.36,11,.001)],
 '西82':[(-504.27,641.46,30,-.012)],
 '西83':[(-557.01,641.87,37,.009)],
 '西84':[(-438.02,673.9,23,.01)],
 '西86':[(-557.42,686.44,31,.015)],
}
def shelter(f,L):
 n=max(2,round(L/4.35));pitch=L/n
 C='#405865';h=2.313
 f.box('road:#9a9b97',0,0,-.015,L+.428,3.44,.049)
 for side in (-1,1):
  f.box(C,0,side*1.457,h-.024,L,.062,.081)
  f.box('#fbefe1',0,side*1.516,.032,L,.068,.01)
 def profile(i,x,z=0):
  v=(i/4)-1
  return x,v*1.489,h+.513*(1-v*v)+z
 for i in range(8):
  face(f,'glass:#6599b1' if i%2==0 else 'glass:#619ab8',profile(i,-L/2),profile(i,L/2),profile(i+1,L/2),profile(i+1,-L/2))
  face(f,'#6196a9',profile(i,-L/2,-.033),profile(i+1,-L/2,-.033),profile(i+1,L/2,-.033),profile(i,L/2,-.033))
 for j in range(n+1):
  x=-L/2+j*pitch
  f.box(C,x,.06,.01,.106,.146,h+.534)
  f.box(C,x,0,h-.025,.094,2.889,.097)
  f.box('#c7c7bc',x,.06,.02,.293,.319,.196)
  for i in range(8):
   face(f,C,profile(i,x,-.096),profile(i+1,x,-.096),profile(i+1,x,.039),profile(i,x,.039))
   face(f,C,profile(i,x-.051,.04),profile(i,x+.051,.04),profile(i+1,x+.051,.04),profile(i+1,x-.051,.04))

def bikes(poses):
 if not all(k in poses for k in ('bike','roadbike','ebike')):return
 # Existing GIS parking groups retain their positions outside these exact roof strips.
 rng=random.Random(430726)
 for blocks in SHELTERS.values():
  for x,y,L,a in blocks:
   g=sub(CAMPUS,x,y,a)
   n=max(2,round(L/4.35));pitch=L/n
   for j in range(n):
    for cell in (1,2,3,4):
     if rng.random()<.38:continue
     u=-L*.5+(j+.2*cell)*pitch
     p=g.p(u,rng.uniform(-.26,.19),.034)
     typ=rng.choice(('bike','bike','roadbike','ebike'))
     poses[typ].append([*p,AX+a+pi/2+rng.uniform(-.139,.107),1.])

 # Two visible bands in the southern row of the Dong 34 / Dong 35
 # forecourts. Avoid the longitudinal road and the striped central clearances.
 for left,right in ((6.,33.),(52.,73.),(104.,113.),(131.,159.)):
  for j in range(round(right-left)):
   if rng.random()<.31:continue
   x=left+j+.21
   p=CAMPUS.p(x,780.71+rng.uniform(-.128,.128),.103)
   poses[rng.choice(('bike','bike','roadbike','ebike'))].append([*p,AX+pi*.5+rng.uniform(-.108,.108),1.])

def north_apron(f,number):
 # H1039_2. Two service / fire access aprons, with a clear centre and
 # paired ranks of cycle parking. Offset row in front of the projecting wing.
 X=125.86 if number==34 else 38.9
 x0,x1=(89.27,161.51) if number==34 else (3.25,76.38)
 y=792.29
 f.box('road:#a09e97',(x0+x1)/2,y-7.71,-.019,x1-x0,17.12,.076)
 x=X+(-3.67 if number==34 else 3.88)
 for t in (-1,1):
  f.box('#cfc9b8',x+6.613*t,y-7.522,.056,.143,13.362,.012)
  f.box('#cfc9b8',x,y-7.522+6.602*t,.057,13.33,.143,.012)
  stripe(f,[(x-6.53,y-7.56+6.53*t),(x+6.53,y-7.56-6.53*t)],.126,.069,'#e1d9bb')
  l,r=(x0,x-7.438) if t<0 else (x+7.438,x1)
  for j in range(2):
   yc=y-5.693-j*5.79
   f.box('road:#a9aaaf',(l+r)/2,yc,.058,r-l,2.482,.039)
   for v in (-1,1):f.box('#efe3c8',(l+r)/2,yc+v*1.165,.093,r-l,.073,.017)
   m=round((r-l)/3.044)
   for a in range(m+1):f.box('#ddd6c1',l+a*(r-l)/m,yc,.095,.057,2.337,.015)
 # Existing GIS road ends near the point between D34 and D35.
 if number==35:
  f.box('road:#777b7d',43.87,786.54,.027,84.31,4.259,.042)
  f.box('road:#777b7d',53.611,774.441,.015,92.577,3.979,.061)
 else:f.box('road:#777b7d',130.846,775.427,.014,63.483,3.839,.052)

def garden_four(f):
 # West circular plaza between D29 and D31. Pale ring, planted islands
 # and pale-blue path around the east lawn are distinct on the official aerial.
 x,y=48.71,682.38
 ring(f,x,y,4.336,8.674,.053,'road:#dbd3c7',48,.316,2*pi-.319)
 ring(f,x,y,0,5.103,.054,'road:#e5ddd0')
 for a,b,r in ((-1.9,-2.4,1.48),(1.48,2.09,1.772),(-.15,.252,.73)):
  ring(f,x+a,y+b,0,r,.084,'grass:#648447',20)
 stripe(f,[(52.7,682.3),(62.8,682.52),(71.21,684.64)],2.392,.051,'road:#ded2bf')
 x,y=151.71,689.49
 ring(f,x,y,1.341,4.753,.08,'road:#79a2bb',32)
 ring(f,x,y,0,1.423,.093,'grass:#648249',16)
 stripe(f,[(82.12,694.91),(91.2,692.47),(98.13,690.35),(104.71,688.65),
           (110.43,687.96),(119.46,688.72),(129.41,690.84),(137.47,691.36),(147.85,689.37)],2.577,.077,'road:#88abc3')

def garden_east(f,zone):
 # D1 / D2 campus-internal pocket spaces, from the aerial views.
 if zone==1:
  x,y=134.02,-264.8
  ring(f,x,y,0,3.082,.059,'road:#be8b80',28)
  ring(f,x,y,3.078,3.62,.064,'road:#dfccbb',28)
  for a,b in ((117.73,-279.18),(119.82,-249.07),(146.93,-272.16)):
   stripe(f,[(x,y),((x*2+a)/3,(y*2+b)/3),((x+a*2)/3,(y+b*2)/3),(a,b)],1.254,.05,'road:#be9386')
  return
 x,y=70.9,37.2
 ring(f,x,y,0,8.721,.061,'road:#d9c7ad',36)
 ring(f,x,y,8.726,9.286,.067,'road:#c7b695',36)
 stripe(f,[(74.39,44.53),(80.56,48.41),(83.12,48.54)],2.72,.06,'road:#d0c3aa')
 stripe(f,[(76.42,32.51),(89.76,31.25),(101.24,32.97),(109.41,34.86)],1.661,.074,'road:#c2b69c')
 stripe(f,[(64.62,29.41),(70.74,32.08)],1.827,.071,'road:#c2b69c')

# Paved edges were traced next to visible entrances only. Endpoint positions
# are local to the 20.5-degree campus grid. No new GIS road is invented.
PADS={
 '西9':[(-266.04,-361.43,6.34,4.76,-.113)],
 '西25':[(-203.63,185.07,7.31,5.65,0)],
 '西34':[(-226.28,297.49,8.89,4.86,.0)],
 '西43':[(-324.01,477.13,6.29,8.12,0),(-322.64,472.74,44.69,4.89,0)],
 '西81':[(-431.51,633.94,5.71,10.98,0)],
 '西82':[(-503.11,635.86,6.83,5.61,0)],
 '西83':[(-562.26,634.31,6.87,5.61,.0)],
 '西84':[(-454.95,660.42,7.51,5.41,0)],
 '西85':[(-503.21,681.13,5.86,5.02,0)],
 '西86':[(-563.25,680.64,5.86,5.07,0)],
 '西87':[(-454.26,716.31,6.87,16.61,-.013),(-431.80,723.12,42.42,3.783,.008)],
 '东1':[(178.05,-322.15,6.79,4.51,0)],
 '东2':[(119.29,-346.25,5.63,4.98,.0)],
 '东3组':[(154.45,-298.28,4.81,6.89,.0)],
 '东5':[(65.48,-297.57,5.92,4.63,0)],
 '东6组':[(152.97,-257.16,4.16,5.783,0)],
 '东8':[(64.46,-258.58,5.15,6.76,0)],
 '东9':[(180.87,-228.78,4.66,4.23,0)],
 '东10':[(118.04,-222.69,4.526,6.24,0)],
 '东11':[(88.6,-211.56,5.772,4.481,0)],
 '东12':[(157.55,-184.84,5.873,5.288,0)],
 '东13':[(88.63,-174.54,6.037,5.622,0)],
 '东14':[(162.53,-167.17,8.91,5.12,0)],
 '东15':[(177.64,5.87,6.31,8.69,.013)],
 '东16':[(83.36,4.66,6.73,10.88,.003)],
 '东17':[(178.52,46.63,6.393,6.774,-.021)],
 '东18':[(175.88,90.72,6.47,7.044,0)],
 '东19':[(73.79,70.65,6.26,8.14,0)],
 '东20':[(204.47,346.51,9.92,5.94,.036)],
 '东21':[(91.15,349.6,9.69,5.84,0)],
 '东22':[(142.42,382.17,5.51,6.16,.0)],
 '东24':[(185.32,437.69,6.22,4.89,.0)],
 '东26':[(137.78,458.66,6.279,4.96,-.02)],
 '东28':[(123.72,643.98,7.17,11.36,0)],
 '东29':[(143.46,672.22,8.95,5.986,0)],
 '东30':[(134.22,729.54,6.346,14.12,.004)],
 '东31':[(79.48,714.81,10.779,6.36,0)],
 '东32':[(105.72,759.47,8.92,5.819,.139)],
 '东33':[(22.83,756.09,11.903,5.773,0)],
}
def grounds(f,k):
 for j,(x,y,w,d,a) in enumerate(PADS.get(k,())):
  g=sub(f,x,y,a)
  g.box('road:#b8b2a8',0,0,-.039,w,d,.056+j*.006)
  for s in (-1,1):
   if w>d:g.box('#d8cdbb',0,s*(d/2-.18),.016+j*.006,w-.023,.126,.012)
   else:g.box('#d8cdbb',s*(w/2-.18),0,.016+j*.006,.126,d-.023,.012)
 for x,y,L,a in SHELTERS.get(k,()):shelter(sub(f,x,y,a),L)
 if k in ('东34','东35'):north_apron(f,num(k))
 if k=='东29':garden_four(f)
 if k=='东8':garden_east(f,1)
 if k=='东16':garden_east(f,2)

def attach(data):
 # Only override walk destinations with an explicitly placed public entrance.
 # Keep each original GIS entry and name in the source layer.
 doors={'西25':(-203.26,186.05),'西61':(-327.2,789.75),'东34':(121.56,793.53),'东35':(42.98,792.71)}
 for key,poly in PAIRS.items():
  x,y=poly[0];u,v=poly[1];w=hypot(u-x,v-y)
  tgt=((x+u)*.5+(v-y)*2.178/w,(y+v)*.5-(u-x)*2.178/w)
  doors[key]=tgt;doors['西'+str(num(key)+1)]=tgt
 aliases={'西43':['西43B','西43B栋','西三区广场'],'西87':['罗森','DQ','Dairy Queen','西五区购物区','兰猫洗衣'],
  '东3组':['东3','东4'],'东6组':['东6','东7'],'东26':['东三区中心广场']}
 for d in data['buildings']:
  k=WHO.get(d['id'])
  if k in doors:d['walkDoor']=list(CAMPUS.p(*doors[k])[:2])
  if k in aliases:d['aliases']=list(dict.fromkeys(d.get('aliases',[])+aliases[k]))

def west_eight(f,L,n,dh,t,number,door,x0,rng):
 # Photo 52 and campus 3D distinguish the end pair from the X11–24 suites.
 # The wall stands proud between dark aluminium-framed windows.
 B=f.box;P=f.panel
 count=max(2,round((L-.4)/3.567));pitch=(L-.43)/count
 for j in range(n):
  z=dh*j
  P('#c7c5ba',L*.5,-.047,z+.07,L,.034)
  for i in range(count):
   x=.215+(i+.5)*pitch
   if door and j==0 and abs(x-x0)<2.97:continue
   side=i in (0,count-1)
   w=pitch*(.628 if side else .749)
   g=rng.choice(GLASS)
   if i%4==0 and j:
    B('#f0ede2',x,-.114,z+.088,pitch-.045,.439,dh-.091)
    y=-.342
   else:y=-.073
   window(f,x,y,z+.746,w,1.656,g,False,'#3f4548')
   for sign in (-1,1):P('#404948',x+sign*w*.213,y-.053,z+.778,.05,1.607)
   P('#37444a',x,y-.061,z+2.063,w,.047)
   B(CLOUD,x,y-.023,z+.654,w+.118,.217,.108)
   if j and (i+j)%4==1:ac(f,x+.447,y-.018,z+.105,.705)
 for i in range(1,count):
  if i%4!=2:continue
  x=.215+i*pitch
  stop=dh if door and abs(x-x0)<2.25 else .04
  B('#dddcd4',x,-.161,stop,.319,.402,n*dh-stop)
 B('#ece8db',L*.5,-.142,n*dh-.212,L+.349,.641,.272)

def dormer(f,x,y,h):
 f.box('#e6dacc',x,y,h+.413,1.828,2.619,1.241)
 window(f,x,y-1.339,h+.773,1.21,.736,'glass:#415261',True)
 hip(f,x,y,h+1.646,2.052,2.864,.473,CLAY,.318)

# Confirmed images only. Campus AED points and shared bike signs are reused
# by dozens of POIs and therefore do not count as photographs of a dorm.
EVIDENCE={ID[k]:[n] for k,n in {
 '西8':52,'西14':53,'西29':54,'西40':55,'西43':55,'西46':55,'西52':56,
 '东10':57,'东16':58,'东24':59,'东28':60,'西65':452,'西84':10000569,'西85':10000569}.items()}
EVIDENCE[ID['西87']]=[1122,1123]

def x52_bridge(f,L):
 # Local y goes north. Keep the surface at the same elevation as the default
 # bridge, and add the two raised brick strips visible in campus photograph 56.
 from gates9 import trim
 rail='#a2b0b5';stone='#b9b6aa'
 f.box(stone,0,L/2,-.372,7.112,L+.052,.434)
 f.box('road:#8c8c8c',0,L/2,.06,4.042,L+.129,.036)
 count=10
 for side in (-1,1):
  x=side*3.559
  f.box(stone,side*2.761,L/2,.049,1.492,L+.092,.162)
  f.box('road:#ad8576',side*2.763,L/2,.204,1.438,L+.052,.041)
  f.box('#939089',side*2.051,L/2,.044,.103,L,.189)
  f.box(rail,x,L/2,.209,.186,L+.113,.162)
  for z in (.994,1.198):
   f.box(rail,x,L/2,z,.089,L+.143,.072)
  for i in range(count+1):
   v=i*L/count
   f.box(rail,x,v,.171,.191,.207,1.156)
   f.box('#c4c7c3',x,v,1.292,.239,.254,.076)
   if i==count:continue
   for j in range(14):
    y=v+(j+.5)*L/(count*14)
    f.box(rail,x,y,.361,.028,.033,.641)
   for j in range(6):
    k=v+L/count*(j+.5)/6
    for a in (-1,1):trim(f,rail,(x,k-L/(count*12),1.117+a*.087),(x,k+L/(count*12),1.117-a*.087),.017,4)
  for y,step in ((0,-1),(L,1)):
   a=side*2.04;b=side*3.497
   pts=[(a,y,.226),(b,y,.226),(b,y+step*2.593,.035),(a,y+step*2.593,.035)]
   face(f,'road:#b48472',*(pts if side*step>0 else pts[::-1]))
   for u in (a,b):
    face(f,stone,(u,y,.017),(u,y+step*2.593,.017),(u,y+step*2.593,.035),(u,y,.226))
   f.box('road:#b88472',side*2.765,y+step*3.77,-.022,1.455,2.412,.057)
 f.post('#49474b',3.244,-1.716,.054,2.866,.041)
 for z,r,q in ((2.63,.347,'慢'),(1.837,.312,'5t')):
  for t,c,v in ((1,'#ae292c',0),(.812,'#f6f6e9' if q=='5t' else '#332f31',-.014)):
   for i in range(16):
    def pt(j):return 3.244+t*r*cos(j*pi/8),-1.777+v,z+t*r*sin(j*pi/8)
    face(f,c,(3.244,-1.777+v,z),pt(i),pt(i+1))
  f.label('#d4463b' if q=='慢' else '#222326',q,3.253 if q=='慢' else 3.319,-1.816,z-.152,.296,.701)
 for i in range(16):
  f.box('#edbd5b' if i%2 else '#41423e',(i-7.5)*.246,-2.243,.031,.245,.31,.063)
 for j in range(7):
  f.box('road:#e2dfcf',(j-3)*.574,-4.544,.038,.333,2.31,.01)
 for j in range(10):
  f.box('road:#e6e0d1',5.567,-17.211+.572*j,.038,2.579,.314,.009)

def build_extra(data,mesh):
 from buildings import Batch
 b=Batch('housing10-bridge52',mesh)
 # The road remains in the GIS graph. Only the generic mesh is replaced.
 x0,y0=-350.482,583.1639;x1,y1=-350.6831,610.7834
 f=Frame(b,CAMPUS.p(x0,y0),AX+atan2(x0-x1,y1-y0))
 x52_bridge(f,hypot(x1-x0,y1-y0))
 b.flush()
 b=Batch('housing10-parking84',mesh)
 west_parking(Frame(b,(0,0),AX))
 b.flush()

def x65_locker(f):
 # Marker 452. Three banks per map description, 03 on the visible bank.
 from shopletters12 import sign as shop_sign
 g=sub(f,-408.404,738.803,pi/2)
 g.box('road:#b9b6ab',0,-.123,-.053,20.641,2.258,.173)
 g.box('road:#bbb5aa',0,-1.848,-.018,20.511,1.225,.066)
 g.box('road:#b0ab9f',0,.129,.11,20.378,1.487,.092)
 for k in range(3):
  x=(k-1)*6.716
  g.box('#24517a',x,0,.286,6.621,.754,1.755)
  g.box('#204970',x,-.092,2.067,6.822,1.271,.062)
  g.box('#bfbeb7',x,-.409,1.988,6.535,.066,.04)
  for i in range(19):
   u=x+(i-9)*.36
   g.panel('#163e63',u,-.393,.283,.012,1.686)
   if i%2==0:
    g.box('#194775',u,-.017,.195,.072,.762,.116)
    g.box('#21547c',u,-.227,2.012,.059,.961,.063)
  seams=(.482,.661,.834,1.004,1.178,1.349,1.522,1.695)
  for z in seams:
   g.panel('#163959',x,-.397,z,6.52,.009)
  for i in range(18):
   if i!=8:g.panel('#236094' if i%2==0 else '#2a6599',x+(i-8.5)*.36,-.385,.303,.345,1.664)
  for i in range(9):
   u=x+(i-4)*.72
   if i==4:continue
   for a in (-1,1):
    face(g,'#1b507f',(u+.328*a,-.402,.647),(u+.238*a,-.402,.647),(u-.029*a,-.402,1.225),(u+.04*a,-.402,1.302))
  shop_sign(g,'IA','#578043',None,x+1.261,-.405,.321,.315,1.626,0)
  shop_sign(g,'菜鸟标',WHITE,None,x+1.621,-.406,.357,.297,.079,0)
  g.panel('#6a8f3f',x-.176,-.407,.428,.324,1.265)
  g.panel('#1c242c',x-.176,-.419,.893,.316,.79)
  g.panel('#b14a33',x-.176,-.43,1.204,.241,.421)
  g.panel('#edab57',x-.176,-.443,1.421,.203,.122)
  g.panel('#d8bd85',x-.176,-.444,1.353,.167,.026)
  g.panel('#31577c',x+.179,-.412,1.741,.299,.193)
  shop_sign(g,'菜鸟驿站',WHITE,None,x-.181,-.427,1.798,.282,.072,0)
  shop_sign(g,'菜鸟0'+str(3-k),WHITE,None,x+.184,-.427,1.795,.106,.096,0)
  for i in range(22):
   a=i*2*pi/22;b=a+2*pi/22
   def q(t,r):return (x-.176+cos(t)*r,-.442,1.065+sin(t)*r)
   face(g,'#878d8d',q(a,.063),q(b,.063),q(b,.058),q(a,.058))
  for i in range(5):
   g.panel('#34638b',x-.172,-.438,.426+i*.042,.317,.02)

def x8_entry(f):
 # Glass service booth between the two short residential slabs on Nanyang Road.
 g=sub(f,-230.812,-342.477,pi-.123)
 g.box('road:#b3afa6',0,-.357,-.029,12.832,5.93,.107)
 g.box('road:#b0ada4',0,-6.977,-.017,12.979,8.161,.066)
 g.box('road:#bcb7ac',0,-11.228,-.015,4.445,1.035,.067)
 g.box('road:#d3cab7',0,-10.964,.039,12.725,.144,.041)
 g.box('#657375',0,0,.074,9.623,2.622,2.489)
 g.box('#7c7b73',0,-.104,2.553,10.218,3.164,.162)
 for i in range(2):
  h=sub(g,0,0,pi*i)
  for j in range(7):
   x=(j-3)*1.352
   window(h,x,-1.326,.154,1.34,2.345,'glass:#566769',False,'#555d58')
   h.panel('#2358a1',x,-1.371,1.063,1.339,.109)
  t=sub(h,4.82,0,pi/2)
  window(t,0,-.01,.139,2.568,2.331,'glass:#626e64',True,'#656964')
  t.panel('#204c93',0,-.073,1.081,2.573,.11)
 g.box('#67734a',1.945,-1.404,.112,1.439,.142,2.312)
 for j in range(6):g.panel('#b5bba6',1.951,-1.507,.258+j*.31,1.268,.232)
 g.box('#a48672',-4.232,-1.51,.071,.497,.453,2.529)
 g.box('#605953',-4.22,-1.947,.071,1.39,.726,.827)
 for i in (-1,1):g.panel('#393a32',-4.219+i*.292,-2.332,.479,.51,.288)

def west_parking(f):
 # Marker 10000569. Gate faces north, toward the lane west of West 87.
 # Existing terrain is continuous. Model only the visible lip and wall caps.
 g=sub(f,-470.11,719.352,pi)
 g.box('road:#979692',0,-2.97,-.026,12.511,12.705,.077)
 g.box('road:#989996',0,13.01,-.022,9.853,24.174,.057)
 for side in (-1,1):
  # Staggered wall heights remain above the terrain along the ramp edge.
  for j in range(9):
   y=1.433+j*2.688
   z=.309+j*.068
   g.box('#d8d1bf',side*4.587,y,.048,.392,2.681,z)
   g.box('#eee8d7',side*4.585,y,z+.052,.433,2.679,.083)
   g.box('#707c7e',side*4.584,y,z+.122,.086,.086,.724)
   for t in (.316,.722):g.box('#959d9e',side*4.584,y,z+t,.073,2.689,.063)
  g.box('#d7ae3f',5.869*side,-2.093,.058,.158,10.965,.088)
  g.box('#f0d07a',5.124*side,-3.717,.054,.088,5.22,.012)
  g.box('#e7c26d',0,-3.717+2.608*side,.055,10.262,.09,.011)
  h=sub(g,0,-3.717,side*.47)
  h.box('#efd17d',0,0,.056,11.423,.091,.012)
  a=sub(g,side*2.104,.093,pi if side==1 else 0)
  a.box('#ebe9d9',0,0,.057,.149,1.691,.019)
  for k in (-1,1):
   b=sub(a,k*.234,.638,.821*k)
   b.box('#ebe9d9',0,0,.058,.141,.748,.019)
  g.box('#f4eddb',side*2.169,1.347,.989,4.101,.101,.113)
  for k in range(4):g.panel('#c54842',side*(.717+k*.94),1.284,1.002,.459,.081)
 g.box('#b7b0a4',0,1.14,.052,.931,5.043,.271)
 for x in (-.233,.233):
  g.box('#343a3e',x,1.312,.316,.328,.649,1.179)
  g.panel('#eeeeea',x, .971,.543,.186,.569)
  g.box('#272f34',x,.905,1.341,.312,.241,.327)
 for j in range(23):
  g.box('#494946' if j%2 else '#cfad54',(j-11)*.357,-.972,.057,.354,.302,.066)
 # Darkening paving and low return mimic the part of the opening visible from street level.
 for j in range(12):
  c=122-7*j
  g.box('road:#%02x%02x%02x'%(c,c+3,c+5),0,4.191+1.64*j,.038,8.754,1.638,.026)
 g.box('#d8d4c5',0,23.43,.043,9.173,.591,1.022)
 g.panel('#2d3540',0,23.113,.058,8.673,.617)
 g.box('#989f9c',-5.301,.821,.053,.093,.097,2.768)
 g.box('#38659a',-5.301,.811,2.347,2.054,.102,.621)
 g.label(WHITE,'地库入口',-5.388,.737,2.485,.269,1.083)
 g.label(WHITE,'P',-4.542,.732,2.451,.319,.67)
 g.box('#eeece1',5.681,1.377,.062,.792,.184,1.974)
 g.label('#384053','P',5.68,1.261,1.502,.363,.58)
 g.label('#434649','地下',5.688,1.26,.873,.163,1.024)
 g.label('#434649','停车场',5.688,1.26,.646,.163,1.024)

def add_obstacles():
 def rect(x,y,w,d,a=0):
  f=sub(CAMPUS,x,y,a)
  return [list(f.p(u*w,v*d)[:2]) for u,v in ((-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5))]
 return [rect(-408.414,738.803,.86,20.082),rect(-230.812,-342.477,9.75,2.74,-.123),
         rect(-470.11,706.901,9.581,23.689),
         rect(-354.155,597.0,.201,27.54,.0073),rect(-347.055,597.0,.201,27.54,.0073)]

NOTES.update({ID['西65']:'楼东南角沿路设三组蓝色菜鸟柜，参照校图西65南侧快递柜照片。',ID['西52']:'由南洋北路过桥可见西52东端楼号和阳台外浅蓝框边。',ID['西8']:'参照西8号墙、深框窗及两楼之间带蓝色标带的玻璃小屋。'})

MORE_VIEWS=[
 eye('bridge52','西52','西52 · 南洋北路桥头',(-349.712,571.294),(-358.882,609.178,5.841),28),
 eye('locker65','西65','西65 · 菜鸟快递柜',(-403.441,731.764),(-408.412,732.08,1.383),21),
 eye('parking84','西84','八期公寓 · 地库入口',(-469.894,730.132),(-470.123,702.718,3.83),24),
]
LINKS={ID['西43']:'https://ourhome.sjtu.edu.cn/article/669',
       ID['西87']:'https://ourhome.sjtu.edu.cn/article/1033',
       ID['东26']:'https://ourhome.sjtu.edu.cn/article/1034',
       ID['东34']:'https://ourhome.sjtu.edu.cn/article/1039',
       ID['东35']:'https://ourhome.sjtu.edu.cn/article/1039',
       ID['西81']:'https://ourhome.sjtu.edu.cn/article/749'}
