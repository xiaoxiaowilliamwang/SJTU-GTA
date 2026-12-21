"""Four infill sites in existing west-side buildings. See WEST_ADD10.md.
Facades only. No freestanding duplicate shops or imported photos."""
from math import sin,cos,pi
from buildings import Batch,glyph
from shopletters12 import sign as shop_sign
from hall8 import volume
from street10 import DB,key,F,edge,frame,face,ball,trim,awning,rectangle,cleanup

RECORDS=[]
EVIDENCE={key(1):[30,252], key(4):[35,45], key(18):[13,38], key(33):[448,252]}
NOTES_APPEND={
 key(1):'思源西路一侧的麦咖啡、黑框橱窗和金色双拱，北侧转角的玉兰面包房，按校图店面照片估建。',
 key(4):'东北角全家的绿白蓝双招牌与东杰造型的红色窗楣共用折角门台，按两张校图实拍估建。',
 key(18):'咖啡店同排北端为蔬果每日，木边框、红色波边篷和蓝色冷柜见校图实拍。',
 key(33):'交椒菜篮与洱源特产共用橙色檐带，旁边转角是玉兰面包房。小院的折角与进深为估计。'}
ALIASES={key(1):['麦当劳','麦咖啡','McDonald’s','McCafé','玉兰面包房'],key(4):['全家便利店','FamilyMart','东杰造型','四餐理发店'],key(18):['蔬果每日'],key(33):['交椒菜篮']}
def attach(data):
 for b in data['buildings']:
  if b['id'] in ALIASES:
   b['aliases']=list(dict.fromkeys(b.get('aliases',[])+ALIASES[b['id']]))

def ref(i,b=None,turn=0):
 if i==18:
  g=F(18);g.b=b
  return frame(g,5.019,12,pi/2)
 q=DB[i]['points']
 j={1:15 if turn else 0,4:7,33:0}[i]
 f=edge(b,q[j],q[(j+1)%len(q)])[0]
 return frame(f,-18,0,0) if i==4 else f
def view(k,i,title,eye,aim,s,turn=0):
 p=ref(i,turn=turn).p
 return ('west10-'+k,key(i),title,p(*eye),p(*aim),s)
VIEWS=[
 view('cafe',1,'思源西路 · 一餐麦咖啡',(-5.617,-9.1,1.71),(.1,-.46,2.276),23),
 view('fruit',18,'校园咖啡北端 · 蔬果每日',(-6.633,-6.753,1.67),(.159,-.294,2.248),23),
 view('bread',33,'一餐北侧 · 洱源特产与玉兰面包房',(-4.762,-7.599,1.688),(4.51,-2.33,2.129),23),
 view('family',4,'四餐东北角 · 全家与东杰造型',(-8.137,-8.169,1.701),(-2.532,-1.361,2.446),24)]
def obstacles():
 # Only projections with solid mass at foot level, excluding steps and overhead fascias.
 out=[]
 for i,turn,rects in [
  (1,0,[(0,-.236,12.21,.471),(-3.461,-1.298,4.977,1.059),(3.96,-1.256,3.804,1.051)]),
  (4,0,[(-3.45,-.341,4.221,.677),(-.653,-2.145,1.177,4.294)]),
  (18,0,[(.288,-.265,9.704,.537),(-2.962,-.908,2.586,.752),(4.004,-.931,1.711,.768)]),
  (33,0,[(5.577,-.016,1.816,.597)]),(1,1,[(-.445,-.222,9.314,.447)])]:
  out.extend(rectangle(ref(i,turn=turn),*r) for r in rects)
 return out
def adjust(poses):
 cleanup(poses,[(ref(18),.263,-1.,10.011,2.267),(ref(1,turn=1),-.266,-3.123,9.855,6.492)])
def build_extra(data,mesh):
 for i,fn in ((1,cafe),(18,fruit),(33,veggie),(4,family)):
  b=Batch(key(i),mesh)
  fn(ref(i,b))
  if i==1:bakery(ref(1,b,1))
  b.flush()

BRIGHT='light:#f9f8f1';WHITE='#f3f1ec';AL='#b9bcba';BLACK='#232527';SLATE='#36393c'
def lettering(f,m,s,x,y,z,w,h,slant=0,gap=.061):
 # Width-aware advances, including the narrow i, l and apostrophe.
 items=[]
 for ch in s:
  tri=glyph(ch)
  if not tri:continue
  xs=[u for t in tri for u,_ in t]
  items.append((tri,min(xs),max(xs)-min(xs)))
 if not items:return
 total=sum(d+gap for _,_,d in items)-gap
 base=min(v for tri,_,_ in items for t in tri for u,v in t)
 high=max(v for tri,_,_ in items for t in tri for u,v in t)-base
 offset=0
 for tri,o,d in items:
  vs=[f.p(x+w*((offset+u-o)/total-.5)+slant*(v-base),y,z+h*(v-base)/high) for t in tri for u,v in t]
  f.b.put(m,vs,[(j,j+1,j+2) for j in range(0,len(vs),3)])
  offset+=d+gap

def glazing(f,x,y,z,w,h,n,top,bar=BLACK,cool=False):
 f.box(bar,x,y+.046,z,w,.089,h)
 for j in range(n):
  u=x+(j+.5-n/2)*w/n
  m=['glass:#3e4747','glass:#414546','glass:#373736','glass:#454647'] if not cool else ['glass:#586f77','glass:#425a66','glass:#475e61','glass:#4d585a']
  f.panel(m[j%4],u,y-.009,z+.051,w/n-.055,h-top-.082)
  f.panel('glass:#807259' if not cool else 'glass:#74878b',u,y-.009,z+h-top+.02,w/n-.058,top-.06)
 for j in range(n+1):f.box(bar,x+(j-n/2)*w/n,y-.023,z,.055,.062,h)
 f.box(bar,x,y-.034,z+h-top-.022,w,.054,.041)
def handles(f,x,y,z,bar=AL):
 for s in (-1,1):
  f.box(bar,x+s*.133,y-.157,z+.673,.034,.037,1.069)
  for h in (.712,1.694):f.box(bar,x+s*.133,y-.09,z+h,.033,.146,.029)
def pole(f,x,y,z,r=.057):
 for h in (0,.25):f.post('#342e29',x,y,z+h,.038,r*1.13)
 f.post('#55463c',x,y,z+.025,.238,r)
 ball(f,'leaf:#83914b',x,y,z+.528,r*1.525,r*1.496,.32,9)
def cafe(f):
 # Marker 30. A low black continuous frame with red central door canopy and two gold arches.
 f.box('#303031',0,-.235,.051,12.201,.192,4.284)
 f.box('#1c1c1e',0,-.409,3.138,12.237,.521,1.109)
 f.box('#d1b794',0,-.38,4.255,12.253,.549,.371)
 f.box('#594539',0,-.504,4.213,12.261,.351,.051)
 centres=[(-3.34,5.264),(3.791,4.364)]
 for x,w in centres:
  glazing(f,x,-.392,.384,w,2.746,4,.614)
  f.box('#242225',x,-.388,.017,w+.034,.129,.363)
  f.box('#857a67',x,-.449,.354,w+.044,.109,.051)
  for j in range(4):
   u=x+w*(j-1.5)/4
   f.panel(['#a74627','#e8b769','#983b28','#d9c599'][j],u,-.416,.574,w*.142,.333)
   f.panel(['#d6ad60','#9f4d2b'][j%2],u+.027,-.423,.63,w*.061,.217)
   f.box('light:#ffe0a3',u,-.592,3.102,.092,.061,.042)
 f.box(BLACK,.436,-.33,.069,2.222,.164,3.088)
 glazing(f,.436,-.433,.11,2.011,2.352,2,.298,bar='#343230')
 handles(f,.436,-.463,.082)
 for j in range(7):f.box('#463a34',.436,-.424,2.477+j*.082,2.108,.088,.052)
 # Underline sweeps right through the f of the actual script, on both fascia and glazing.
 shop_sign(f,'McCafé',BRIGHT,'metal:#837666',-3.153,-.777,3.381,2.242,.691,.118)
 shop_sign(f,"McDonald's",BRIGHT,'metal:#7a7267',3.843,-.777,3.376,3.967,.648,.118)
 shop_sign(f,'McCafé','#f3e5c6',None,-3.988,-.417,1.956,.283,.095,0)
 f.box('light:#b8181b',.241,-.934,3.014,2.273,1.216,.156)
 shop_sign(f,'双拱','light:#ffba0d','enamel:#c5800d',.235,-1.505,3.155,1.779,1.435,.17)
 f.box('road:#b5a898',.429,-2.172,-.037,2.867,3.986,.122)
 for x,w in [(-3.461,4.977),(3.96,3.804)]:
  f.box('#69635b',x,-1.301,-.035,w,1.008,.181)
  f.box('leaf:#546137',x,-1.309,.142,w-.024,.971,.265)
  for j in range(12):
   t=(j-5.5)*w/12
   ball(f,['leaf:#757e42','leaf:#7e6537','leaf:#756c40'][j%3],x+t,-1.563+.049*sin(j*3.21),.334,.257,.31,.143+.063*cos(j*1.31),6)
  for j in (-1,1):
   cx=x+w*.249*j
   ball(f,'leaf:#435532',cx,-1.192,.455,.539,.488,.42,10)
   for t in range(94):
    a=t*2.3999;r=((t+.5)/94)**.5
    u=cx+.541*r*cos(a);v=-1.192+.497*r*sin(a)
    z=.455+.428*(1-r*r)**.5+.016*sin(t)
    face(f,['leaf:#728342','leaf:#495a31','leaf:#576e39'][t%3],(u-.073,v,z),(u,v-.085,z+.054),(u+.074,v+.041,z+.036),(u-.024,v+.047,z-.021))
  for j in range(119):
   u=x+w*((j+.3)/119-.5);v=-1.729+.182*cos(j*2.3999);z=.396+.053*sin(j)
   face(f,['leaf:#9b5f3b','leaf:#6b8245','leaf:#977344','leaf:#a47044'][j%4],(u-.054,v-.052,z),(u+.028,v-.034,z+.137),(u+.083,v+.011,z+.078),(u-.017,v+.062,z-.033))
def fruit(f):
 # Marker 38. The projected orange lip of TIMO appears at the left of the source photo.
 timber='#b8834e';w=9.704;x=.288
 f.box('#52443a',x,-.442,.037,w,.082,3.987)
 f.box('#343538',x,-.576,2.96,w,.303,1.372)
 f.box(timber,x,-.533,4.314,w,.522,.118)
 f.box(timber,x,-.548,2.946,w,.504,.099)
 for s in (-1,1):
  f.box(timber,x+s*(w/2-.225),-.528,2.988,.45,.523,1.375)
  for j in range(13):f.panel('#96613e',x+s*(w/2-.225),-.797,3.055+.099*j,.45,.009)
 shop_sign(f,'蔬果每日','enamel:#e7e9eb','metal:#24262c',x,-.894,3.208,5.416,.939,.178)
 glazing(f,.815,-.517,.123,4.273,2.773,4,.394,'#38342f',True)
 handles(f,.815,-.547,.158)
 for j in range(4):
  f.panel('#176f52',.815+(j-1.5)*1.068,-.581,1.34,1.02,.116)
  lettering(f,WHITE,'CIAO FRESH',.815+(j-1.5)*1.068,-.589,1.363,.566,.073)
 for u,d in [(-2.935,3.224),(4.04,2.16)]:
  for j in range(26):
   f.box(['#b77c4c','#b98254','#af7649','#ba8656'][j%4],u,-.489,.054+j*.113,d,.083,.109)
 f.box('#38302b',-2.83,-.551,1.226,1.14,.058,1.238)
 f.panel('#c9b598',-2.83,-.586,1.268,1.066,1.152)
 for j in range(8):ball(f,['#a94e48','#9eae55','#c38433'][j%3],-2.88+.233*sin(j*2.39),-.593,1.928+.146*sin(j),.116,.007,.117,5)
 shop_sign(f,'蔬果每日','#67814e',None,-2.83,-.605,1.46,.692,.131,0)
 awning(f,.388,-.539,2.534,8.898,1.182,.343,'#b72b34',True)
 f.box('#dededc',.388,-1.718,2.524,8.91,.043,.046)
 for u in (-3.5,.408,4.222):
  trim(f,AL,(u,-.557,2.674),(u,-1.632,2.515),.028)
 # Two blue chest freezers and the upright, three-door cooler at the opposite jamb.
 for j in (0,1):
  u=-3.596+1.302*j
  f.box(['#294691','#344993'][j],u,-.908,.103,1.282,.711,.731)
  f.panel(['#495fa5','#e2c372'][j],u,-1.272,.19,1.09,.57)
  f.box(AL,u,-.908,.831,1.298,.733,.067)
  for k in (-1,1):
   f.box('glass:#81949b',u+k*.306,-.909,.901,.551,.654,.021)
   f.box('#43494c',u+k*.529,-.935,.919,.049,.273,.03)
   f.post('#313438',u+k*.513,-1.179,.054,.052,.041,8)
  ball(f,'#534687',u,-1.282,.476,.276,.014,.264,9)
 f.box('#b8b7b1',4.004,-.933,.096,1.702,.753,2.259)
 for j in (-1,0,1):
  u=4.004+j*.554
  f.panel('glass:#73929c',u,-1.319,.228,.49,1.782)
  f.box(AL,u-.158,-1.351,.861,.018,.045,.265)
  for k in range(4):f.panel('#acb0ac',u,-1.324,.424+.375*k,.485,.033)
 f.box('#d3cdc0',4.004,-1.311,2.058,1.535,.07,.244)
 for j in (-1,0,1):
  for k in range(4):
   for t in (-1,0,1):
    u=4.004+.554*j+.124*t
    f.panel(['#92a58f','#b89877','#889d9d','#94aba3'][(j+k+t)%4],u,-1.326,.468+.375*k,.097,.197)
    f.panel('#adb2ac',u,-1.328,.545+.375*k,.096,.054)
 # The darker reveal joins the timber fruit shop to the adjacent TIMO fascia.
 f.box('#3d3d3f',-4.874,-.313,2.978,.646,.414,.927)
 f.box('#bb592e',-4.845,-.504,2.934,.689,.131,.078)
 f.box('road:#948c84',-4.936,-.812,.001,.723,1.603,.056)
 f.box('road:#968d81',.271,-.962,.011,9.903,1.448,.047)
 f.box('road:#ac9e8d',.271,-.124,.009,9.903,.242,.048)

def fascia(f,x,y,w,text):
 f.box('#ce8652',x,y-.117,3.418,w,.227,.536)
 f.box('#2a2827',x,y-.197,3.339,w,.372,.079)
 for s in (-1,1):f.box('#383738',x+s*(len(text)*.291),y-.392,3.391,.046,.451,.059)
 for z in (3.446,3.914):f.box('#373839',x,y-.426,z,len(text)*.614,.044,.03)
 # The right edge of the image cuts off 房, retained from the previous name.
 shop_sign(f,'玉兰面包','enamel:#efeef0','metal:#292829',x-.312,y-.581,3.439,2.279,.551,.151)
 shop_sign(f,'房续字','enamel:#efeef0','metal:#292829',x+1.219,y-.581,3.447,.463,.538,.151)
def veggie(f):
 # Marker 448 anchors Eryuan on this frontage. Marker 252 shows the two adjacent canopies.
 volume(f,[(4.701,-.137),(6.883,-.137),(6.883,.74),(4.701,.004)],4.083,.113,'#373538','#767371')
 f.box('road:#aca598',5.862,-1.429,.012,2.132,2.998,.058)
 glazing(f,4.968,-.245,.167,3.751,3.187,4,.63,'#303138',True)
 handles(f,4.968,-.266,.161,BLACK)
 f.box('#ca8351',5.837,-.129,3.421,2.227,.41,.528)
 f.box('#24262a',4.963,-.227,3.346,3.932,.403,.063)
 for x in (3.646,6.25):f.box(SLATE,x,-.386,3.409,.043,.373,.053)
 for z in (3.45,3.926):f.box(SLATE,4.943,-.537,z,2.701,.043,.027)
 shop_sign(f,'交椒菜篮','enamel:#e9e8ea','metal:#292829',4.945,-.685,3.438,2.344,.553,.164)
 awning(f,4.968,-.329,2.959,2.539,.93,.349,'#a59b99')
 pole(f,6.483,-1.093,.073,.195)
 f.box('road:#978a7c',4.938,-.613,.069,2.202,.733,.091)
 # Visible paved court in markers 252 and 448. Low enough for the existing shop platforms.
 paving=[(-7.4,-12.711),(8.919,-10.691),(7.45,-2.591),(5.31,-2.591),(4.77,-3.527),(-7.4,-3.527)]
 volume(f,paving,.052,-.039,'road:#958d82','road:#aca397')
 for u in (-3.251,2.903):
  for j in range(9):
   ball(f,['leaf:#849440','leaf:#5d7931','leaf:#92a64f'][j%3],u-.856+j*.214,-1.673+.099*cos(1.7*j),.954,.131,.157,.099+.033*sin(j),6)
 for j in range(11):
  z=-4.164-j*.602
  f.box('road:#998f85',-.678,z,.052,12.668,.014,.003)
 for u in (-5.999,-4.609,-3.219,-1.829,-.439,.951,2.341,3.731,5.121):
  f.box('road:#92867c',u,-7.044,.053,.013,6.617,.003)
 for u in (-1.52,1.561):pole(f,u,-1.19,.073,.182)
def bakery(f):
 # Marker 252: adjoining return with five fixed characters, cool grey fabric awning and low display lights.
 f.box('#39393a',-.445,-.198,.091,9.32,.133,3.968)
 glazing(f,-.445,-.326,.251,9.18,3.078,8,.598,'#29292b',True)
 fascia(f,-.445,-.29,9.294,'玉兰面包房')
 awning(f,-.49,-.451,2.963,7.852,1.038,.351,'#a6a09e')
 handles(f,.68,-.422,.26,BLACK)
 for j in range(2):
  d=1.716-.313*j
  f.box('road:#766450',-.439,-.224-d/2,.031+.105*j,9.432,d,.105)
  f.box('#af9a87',-.439,-.238-d,.111+.105*j,9.44,.035,.021)
 for j in range(8):
  u=-.445+(j-3.5)*1.1475
  if j not in (4,5):
   f.panel('glass:#414343',u,-.355,1.441,1.066,1.181)
   f.box('#9e8159',u,-.356,1.408,1.079,.02,.05)
   for k in (-1,0,1):
    for z in (1.501,2.021):
     ball(f,'#997952',u+.255*k,-.37,z+.027,.111,.017,.064,5)
     f.box('#6f513a',u+.255*k,-.372,z-.042,.251,.052,.032)
     f.panel('#bb956b',u+.255*k,-.389,z+.036,.119,.021)
  f.box('#171717',u,-.374,1.373,1.163,.062,.049)
 for u in (-4.53,3.654):pole(f,u,-1.271,.239,.213)

def family(f):
 # Markers 35 + 45 show the blue-striped shop at lower left and a perpendicular red salon fascia to the right.
 green='#009d54';blue='#0086b7';pale='#e5e5e1'
 f.box('road:#aaa9a7',-2.895,-2.289,-.036,5.814,4.235,.28)
 volume(f,[(-6.075,-4.471),(6.713,-4.811),(6.713,-.237),(-6.075,-.237)],.073,-.032,'road:#8d8c8a','road:#8d8c8a')
 # Tilted vent lights on the dining hall return wall, left of the FamilyMart pole sign.
 # Left face in this north-facing frame is towards -x.
 g=frame(f,-6.241,2.968,-pi/2)
 for j in range(4):
  x=(j-1.5)*1.096
  g.box('#e3e2dd',x,-.227,.59,1.13,.098,3.512)
  for z in (.79,2.541):
   g.panel('glass:#62717b',x,-.291,z,.966,1.413)
   if z>1:
    face(g,'glass:#788892',(x-.412,-.563,z+.061),(x+.412,-.563,z+.061),(x+.412,-.307,z+1.368),(x-.412,-.307,z+1.368))
    for side in (-1,1):
     trim(g,AL,(x+side*.434,-.564,z+.05),(x+side*.434,-.308,z+1.382),.041,4)
    g.box(AL,x,-.56,z+.031,.911,.076,.078)
   g.box('#ceccc7',x,-.302,z+1.411,1.142,.286,.073)
 for j in range(5):f.box('#888988',-3.47,-.72-j*.816,.244,4.59,.014,.005)
 f.box('road:#918d88',-3.41,-4.447,.007,4.72,.088,.117)
 f.box('#f0efe8',-3.46,-.428,.245,4.372,.349,4.165)
 glazing(f,-3.288,-.685,.304,3.346,2.619,4,.381,'#aeb0ad',True)
 handles(f,-3.288,-.712,.312)
 for i in range(4):
  x=-3.288+(i-1.5)*.837
  f.panel(green,x,-.748,1.392,.786,.096)
  f.panel(blue,x,-.748,1.362,.786,.024)
 f.box('#cfcdca',-5.187,-.839,.25,.695,.622,3.901)
 f.box(pale,-3.577,-.942,2.994,3.953,1.294,1.318)
 f.box('#b8b9b6',-3.603,-.859,4.312,4.017,1.285,.199)
 f.panel('light:#009e56',-3.577,-1.596,3.886,3.884,.378)
 f.panel('light:#0083bd',-3.577,-1.596,3.061,3.884,.075)
 # Marker 35 shows a left-offset join in the flat box and two raised cyan wordmarks.
 f.box('metal:#959e99',-4.574,-1.602,3.011,.015,.026,1.286)
 for z in (3.009,4.266):
  f.box('metal:#c5c6bd',-3.577,-1.608,z,3.959,.037,.032)
 for x in (-5.532,-1.625):
  f.box('metal:#ccccc6',x,-1.609,3.008,.028,.038,1.294)
 for key,x,z,w,h in [('全家',-4.089,3.273,.824,.43),('FamilyMart',-2.688,3.198,1.79,.412)]:
  shop_sign(f,key,'light:#0087b9','enamel:#06658e',x,-1.655,z,w,h,.074)
 for u in (-3.618,-1.758):shop_sign(f,'注册标',blue,None,u,-1.619,3.281,.057,.057,0)
 # The secondary sign is legible on the approach from the dorm lane.
 for h in (3.251,4.421):f.box('#656666',-5.578,-.876,h,.51,.053,.067)
 f.box(pale,-5.808,-1.007,2.943,.108,1.317,1.66)
 for s in (-1,1):
  a=frame(f,-5.808+s*.054,-1.007,s*pi/2)
  a.panel(green,0,-.007,4.027,1.234,.537)
  a.panel(blue,0,-.007,3.369,1.234,.128)
  shop_sign(a,'FamilyMart',blue,None,-.012,-.024,3.673,1.142,.239,0)
  shop_sign(a,'注册标',blue,None,.583,-.021,3.713,.034,.034,0)
  for j in (-1,0,1):a.panel('#744a3d',j*.368,-.016,3.012,.294,.245)
  for name,u,z,w,h in [('杯盘',-.368,3.073,.195,.127),('刀叉',0,3.04,.117,.187),('24h',.368,3.064,.238,.127)]:
   shop_sign(a,name,WHITE,None,u,-.023,z,w,h,0)
  for u in (-.643,.643):a.box('metal:#b6b3ab',u,-.015,2.958,.027,.03,1.631)
  for z in (2.949,4.573,3.302):a.box('metal:#b6b3ab',0,-.015,z,1.31,.03,.019)
 f.box('#e4e0d8',-4.053,-.723,4.52,1.074,.566,.699)
 f.panel('#858887',-4.193,-1.01,4.601,.706,.545)
 for j in range(8):f.box(AL,-4.191,-1.024,4.621+j*.064,.684,.035,.012)
 # Small wall projecting north. Restrict its depth to stay behind the service lane.
 f.box('#deddd9',-.662,-2.248,.246,1.235,4.0,4.16)
 f.box('#cccac5',-.966,-2.232,4.354,2.398,4.201,.16)
 g=frame(f,-1.278,-2.287,-pi/2)
 glazing(g,0,-.092,.27,3.708,3.957,6,1.483,'#c7c6be',True)
 handles(g,.008,-.105,.272)
 g.panel('#b13032',.357,-.174,2.75,1.448,1.427)
 for j in (-1,1):
  for k in (0,1):
   for a in (0,1):
    x=j*(1.014+.526*k)+.337;z=2.784+.681*a
    if x>1.72:continue
    g.panel(['#798a90','#948785','#8f6974','#635859'][2*k+a],x,-.147,z,.488,.631)
    g.panel(['#424649','#2d3036'][a],x,-.153,z+.141,.24,.39)
 # Marker 45. A single red print wedged between the two portrait columns.
 for name,x,z,w,h,margin in [('東杰造型',.36,3.065,1.236,.897,.022),('专业美发',.655,2.838,.59,.136,.016)]:
  shop_sign(g,name+'边线','#f2ede1',None,x,-.185,z-margin/2,w+margin,h+margin,0)
  shop_sign(g,name,'#282429',None,x,-.191,z,w,h,0)
 # Small, contrasting colour swatches stand in for the private portrait prints.
 for j in (-1,1):
  for k in (0,1):
   u=1.337*j
   g.panel(['#bcc2bc','#bfbdc3'][k],u,-.168,.736+.87*k,.304,.56)
   for t in range(4):g.panel('#788282',u,-.172,.814+.87*k+.068*t,.222,.017)
 g.box('#bc7e3c',0,-.166,1.481,3.667,.027,.108)
 for j in (-1,1):g.box('#393636',j*1.176,-.245,4.203,.13,.273,.074)
 # Empty AC basket visible just above the salon canopy.
 for j in (-1,1):
  g.box(AL,1.015+j*.411,-.29,4.511,.034,.507,.071)
  g.box(AL,1.015+j*.411,-.528,4.536,.034,.034,.162)
 for h in (4.554,4.706):g.box(AL,1.015,-.527,h,.892,.044,.041)
