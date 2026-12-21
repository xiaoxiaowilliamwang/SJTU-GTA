"""Lake-facing teaching courts, low connecting walks and the west gallery.
Edge numbers follow the original GIS, counter-clockwise from each leading corner.
"""
from math import *
import shapely as S
from shapely.geometry.polygon import orient
from buildings import Batch,Frame,shell
from main_library import edge,window,volume
import courts12
BRICK='wall:#bf6953';CORNICE='#d3c7b3';FELT='#53535a'
# Local x runs along the facade. Negative y is outside.
SOFFIT='#ded4c7'
TILE='ceramic:#b66151'
EDGE='#9e5342'
RAIL='#4b4542'
TRIM='#373536'
PAVING='#a56151'
LEVEL=3.9
COURTS={'下院':[(7,24)],'中院':[(7,25)],'上院':[(5,43),(14,30)]}
def passages(d):
 # Each pair of vertices is joined by a mapped covered path.
 q=d['points']
 for i,j in COURTS[d['name']]:
  f,L=edge(None,q[i],q[j])
  yield f,L

def rect(f,u,v,w,t):
 return S.Polygon([f.p(x,y)[:2] for x,y in ((u,v),(w,v),(w,t),(u,t))])

def base_shape(d):
 solid=S.Polygon(d['points'])
 for f,L in passages(d):
  solid=solid.difference(rect(f,-.35,-2.23,L+.35,2.23))
 return solid

def hall_posts(L):
 n=ceil((L-.96)/4.7)
 for i in range(n+1):
  for side in (-1,1): yield .48+(L-.96)*i/n,side*1.81

def stair_sites(d):
 # Exterior flights point out of the south-facing galleries, across their axes.
 if d['name']=='上院':return [(31,7.29,5),(48,2.14,5)]
 return [(3,2.05,5),(16, None,4)]

def front_posts(d):
 if d['name']=='上院':return []
 q=d['points']
 g,L=edge(None,q[6],q[8])
 # Leave a clear bay about the west end of the covered path.
 return [g.p(L*t,-1.72)[:2] for t in ((.176,.674) if d['name']=='中院' else (.518,.854))]

def school_collision(d):
 # Share ground cuts with the browser. Upper galleries remain outside walk mode.
 walls=list(S.get_parts(base_shape(d)))
 for p in front_posts(d):walls.append(S.Point(p).buffer(.232,quad_segs=3))
 for f,L in passages(d):
  for x,y in hall_posts(L):walls.append(S.Point(f.p(x,y)[:2]).buffer(.264,quad_segs=3))
 for i,x,_ in stair_sites(d):
  f,L=edge(None,*d['points'][i:i+2]);x=x if x else L-2.04
  walls.append(rect(f,x-1.84,-5.58,x+1.84,-1.98))
 return [list(p.exterior.coords)[:-1] for p in walls if p.area>.01]

def through_halls(b,d):
 for idx,(f,L) in enumerate(passages(d)):
  f.b=b;B=f.box
  B('#98554e',L/2,0,-.04,L+.43,4.50,.106)
  B(SOFFIT,L/2,0,3.48,L+.21,4.52,.15)
  for x,y in hall_posts(L):
   f.post(TILE,x,y,.059,3.43,.264,16)
   if y>0:B(SOFFIT,x,0,3.29,.21,4.49,.21)
  for y in [-1.81,-.63,.63,1.81]:B(SOFFIT,L/2,y,3.32,L,.158,.171)
  for i in range(floor(L/1.68)):
   x=.83+1.68*i;B(SOFFIT,x,0,3.355,.15,4.47,.13)
   for y in (-.84,.84):
    v=[f.p(x+r*cos((j+.5)*pi/4),y+r*sin((j+.5)*pi/4),.074) for r in (.28,.36) for j in range(8)]
    b.put('#eadaca',v,[(j,j+8,8+(j+1)%8,(j+1)%8) for j in range(8)])
  # Pierced white concrete screen at the end of the passage. The centre stays free.
  if idx==0:
   for i in range(6):B('#ece4d7',L-2.84+i*.449,1.615,.074,.089,.17,3.27)
   for i in range(8):B('#ece4d7',L-1.71,1.615,.09+i*.45,2.32,.17,.086)
   B('#b6a691',L-1.71,1.36,.452,2.21,.392,.109)
   for i in (-.97,0,.97):B('#ad9f8c',L-1.71+i,1.36,.072,.136,.388,.38)

def incline(g,m,x,w,y0,y1,z0,z1,h):
 # A skew prism with a horizontal cross-section and a sloping lower edge.
 v=[g.p(x+dx,y,z+dh) for dh in (0,h) for y,z,k in [(y0,z0,1),(y0,z0,2),(y1,z1,2),(y1,z1,1)] for dx in [(k-1.5)*w]]
 from buildings import BOX
 g.b.put(m,v,BOX if y0<y1 else [tuple(reversed(q)) for q in BOX])

def flight(g,x,levels):
 # The shared brick blade carries both projecting flights and the half landings.
 B=g.box;H=LEVEL;start=-2.11;end=-5.47;z0=.411
 B(TILE,x,(start+end)/2,0,.277,start-end,H*(levels-1)+1.82)
 # Rounded outer corners leave a straight portion between the bends.
 a=1.897;r=.72
 outline=[(x-a,end),(x-a,end-.75)]
 for side in (-1,1):
  for j in range(1 if side<0 else 0,9):
   ang=(1.5+side*j/16)*pi if side>0 else (1+j/16)*pi
   outline.append((x+side*(a-r)+r*cos(ang),end-.75+r*sin(ang)))
 outline+=[(x+a,end)]
 # Entry under the upper return flight, three short treads to raised classroom gallery.
 for k in range(3):
  B('#a25a49',x+1.045,start-.831+.31*k,.04+.124*k,1.61,.314,.124)
  B('#564944',x+1.045,start-.963+.31*k,.149+.124*k,1.61,.047,.016)
 for j in range(levels-1):
  near=z0+j*H;far=near+.5*H
  for side in (-1,1):
   # West side shows the rising flight. Return alongside it.
   y0,y1=(start,end) if side<0 else (end,start)
   z=near if side<0 else far
   rise=H/2
   mid=x+side*1.004;outer=x+side*1.876
   incline(g,SOFFIT,mid,1.768,y0,y1,z-.313,z+rise-.313,.317)
   for k in range(12):
    B('#a96a56',mid,y0+(y1-y0)*(k+.5)/12,z+k*rise/12-.123,1.747,abs(y1-y0)/12+.005,.123+rise/12)
   incline(g,TILE,outer,.154,y0,y1,z-.316,z+rise-.316,1.189)
   for h in (.903,1.105):incline(g,RAIL,outer,.039,y0,y1,z+h,z+rise+h,.04)
   for k in (0,.33,.67,1):B(RAIL,outer,y0+(y1-y0)*k,z+rise*k+.83,.032,.034,.282)
  # A down-facing soffit and metal pickets on the curved guard.
  volume(g,S.Polygon(outline),TILE,far,far-.268,PAVING)
  for t in S.get_parts(S.constrained_delaunay_triangles(S.Polygon(outline))):
   g.b.put(SOFFIT,[g.p(u,v,far-.268) for u,v in list(orient(t,-1).exterior.coords)[:3]],[(0,1,2)])
  for p,q in zip(outline,outline[1:]):
   h,w=edge(g.b,g.p(*p),g.p(*q))
   h.box(TILE,w/2,.045,far-.002,w+.02,.133,.19)
   h.box(RAIL,w/2,.052,far+1.093,w+.016,.054,.054)
   c=ceil(w/.19)
   for k in range(c):
    h.box(RAIL,k*w/c,.052,far+.18,.025,.026,.92)

def grey_window(g,x,z,w,h,n=4,door=0,inside=False):
 # Four tall lights over two short ones. Door leaf takes one light.
 B=g.box
 tone='glass:#3c4145' if inside else 'glass:#45505a'
 g.panel(TRIM,x,-.033,z,w,h)
 for i in range(n):
  u=x+w*((i+.5)/n-.5)
  g.panel(tone,u,-.057,z+h*.30,w/n-.048,h*.70-.066)
  if door and i==(0 if door<0 else n-1):
   B('#41403f',u,-.059,z-.864,w/n-.027,.086,.878)
   g.panel('glass:#374147',u,-.079,z+.031,w/n-.067,h*.30-.072)
   B('metal:#bea994',u+.29*door*w/n,-.15,z+.153,.034,.095,.29)
   B('metal:#46464a',u,-.102,z-.059,w/n-.023,.047,.061)
   B('metal:#444748',u,-.093,z+h-.434,w/n-.031,.085,.063)
   for t in (-1,1):B('metal:#393836',u+t*(w/n-.04)/2,-.074,z-.85,.033,.078,h+.826)
   B('metal:#636264',u,-.113,z-.834,w/n-.034,.058,.059)
  if not door and i%2==0:
   span=min(2,n-i)
   g.panel(tone,u+(span-1)*.5*w/n,-.059,z+.05,w/n*span-.05,h*.30-.09)
  elif door and i!=(0 if door<0 else n-1):
   g.panel(tone,u,-.059,z+.05,w/n-.05,h*.30-.09)
 B(TRIM,x,-.075,z+h*.30-.04,w,.08,.052)
 if inside or z<2.5:
  # Steel-edge sash reveals where they are visible from a covered passage.
  B(TRIM,x,-.066,z+h-.053,w+.028,.139,.058)
  for s in (-1,1):B(TRIM,x+s*(w-.044)/2,-.069,z+.005,.042,.115,h-.028)
  if door:
   B('#bfbdb4',x,-.095,z+h+.146,.149,.173,.105)
   B('#edede1',x,-.157,z+h+.152,.133,.073,.063)
 B('#99604d',x,-.059,z-.056,w+.13,.174,.056)
 for side in (-1,1):B(EDGE,x+side*(w/2+.046),-.038,z-.03,.087,.119,h+.093)

def gallery(g,L,n,stair=None,pillars=False):
 B=g.box
 d=2.11
 for j in range(n+1):
  z=.411+j*LEVEL if j<n else n*LEVEL
  top=j==n
  B(SOFFIT,L/2,-d/2,z-.204,L+.04,d+.05,.181)
  B(PAVING if not top else FELT,L/2,-d/2,z-.042,L+.04,d+.05,.043)
  for k in range(ceil(L/3.75)):
   B(SOFFIT,(k+.33)*L/ceil(L/3.75),-d/2,z-.379,.17,d,.188)
  if not j:continue
  cutout=stair is not None and not top
  spans=[(0,L)] if not cutout else [(0,stair-1.94),(stair+1.94,L)]
  for a,c in spans:
   if c-a<.08:continue
   B(TILE,(a+c)/2,-d,z-.27,c-a,.208,1.069 if not top else .735)
   if not top:
    B(RAIL,(a+c)/2,-d,z+1.046,c-a,.047,.04)
    for k in range(ceil((c-a)/1.74)+1):
     B(RAIL,a+k*(c-a)/ceil((c-a)/1.74),-d,z+.79,.028,.033,.26)
    B('#be7a66',(a+c)/2,-d,z+.781,c-a+.024,.247,.046)
   B(EDGE,(a+c)/2,-d,z-.277,c-a,.232,.043)
  if pillars:
   B('#435879',L/2,-1.246,z-.374,L,.083,.109)
   for k in range(ceil(L/3.75)):
    B('metal:#857e75',(k+.33)*L/ceil(L/3.75),-1.246,z-.394,.042,.142,.208)
  if stair is not None and top:
   # Curved stair canopy projects beyond the gallery eave.
   outline=S.box(stair-1.24,-6.20,stair+1.24,-2.44).buffer(.66,quad_segs=6)
   volume(g,outline,EDGE,z,z-.266,FELT)
   for p in S.get_parts(S.constrained_delaunay_triangles(outline)):
    g.b.put(SOFFIT,[g.p(u,v,z-.266) for u,v in list(orient(p,-1).exterior.coords)[:3]],[(0,1,2)])
 if pillars:
  bays=max(2,round(L/4.1))
  for k in range(1,bays):
   B(TILE,L*k/bays,-1.914,.404,.273,.261,n*LEVEL-.406)
 if stair is not None:flight(g,stair,n)

def lake_front(f,L,name):
 # All three plaques are mounted within the first gallery parapet, between
 # the two nearest circular piers. Follow the actual court, not the map pin.
 B=f.box
 upper=name=='上院';mid=name=='中院'
 if upper:
  posts=[L*t for t in (.146,.365,.623,.851)]
  for x in posts:f.post(TILE,x,-1.68,.054,19.31,.231,16)
  seats=[(posts[0]+posts[1])/2,(posts[2]+posts[3])/2]
  plaque=L*.499
 else:
  posts=[L*t for t in ((.176,.674) if mid else (.518,.854))]
  for x in posts:f.post(TILE,x,-1.72,.017,19.376,.232,16)
  plaque=sum(posts)/2
  seats=[L*(i+.5)/3 for i in range(3)]
 for j in range(1,6):
  z=LEVEL*j+.411 if j<5 else LEVEL*j
  B(SOFFIT,L/2,-.913,z-.216,L+.07,1.93,.208)
  B(TILE,L/2,-1.86,z-.343,L+.17,.247,1.424 if j<5 else .837)
  B('#974d3e',L/2,-1.89,z-.359,L+.152,.244,.045)
  if j<5:B('#bc735c',L/2,-1.861,z+1.071,L+.17,.264,.039)
  for x in posts:
   B(SOFFIT,x,-.843,z-.444,.209,1.63,.257)
  if j<5:
   for x in seats:
    if upper:
     # The through-landing is flanked by two recessed classroom doors.
     B('#584c42',x,-.051,z,.886,.085,2.419)
     f.panel('glass:#393934',x,-.101,z+.786,.789,1.554)
     B('metal:#c6b8a7',x+.298,-.14,z+.95,.036,.073,.194)
    else:
     grey_window(f,x,z+.645,min(2.76,L*.233),1.994,4,0,True)
  if upper:
   # Blue service line visible beneath each slab in map 103.
   B('#3e5472',L/2,-1.159,z-.337,L,.119,.116)
   for x in posts:B('#796957',x,-1.168,z-.351,.053,.149,.167)
  else:
   # Short dark drip outlets pierce the vertical red tile.
   for x in (.397,L-.397):
    B('#72594c',x,-2.069,z+.694,.054,.237,.053)
    B('#523d34',x,-2.19,z+.66,.063,.044,.083)
  if not upper and j in (1,2,3):
   x=.499
   B('#a6998a',x,-.216,z+1.861,.34,.451,.591)
   f.panel('#4c4c4a',x,-.451,z+1.921,.241,.456)
   for i in range(4):f.panel('#877e75',x,-.455,z+1.944+i*.101,.236,.019)
   # The return pipe heads to the left side of each wall cassette.
   B('#c0ad92',.149,-.107,z+1.515,.032,.104,.605)
   B('#c0ad92',.274,-.107,z+2.074,.283,.104,.039)
 if not upper:
  # A square screen closes the shaded side bay, leaving the through-path
  # untouched. The older central white grid is visible in marker 104.
  if mid:
   x0,x1=8.656,L-.258
   for j in range(10):
    B('#d3c7b6',x0+(x1-x0)*j/9,-.168,.116,.071,.177,3.235)
   for j in range(8):B('#d3c7b6',(x0+x1)*.5,-.168,.099+j*.46,x1-x0,.161,.077)
  else:
   # The 2025 JJC photograph shows a white coffered soffit above both posts.
   for r in range(6):
    B(SOFFIT,.555+r*1.09,-.959,3.858,.135,1.818,.237)
   B(SOFFIT,L/2,-1.061,3.873,L,.176,.239)
   B(SOFFIT,L/2,-.134,3.87,L,.182,.232)
   # The glazed return on the right shows a tall pair of lights.
   x=(posts[1]+L)*.5
   B(TRIM,x,-.027,.305,.841,.078,2.94)
   for i in (-1,1):f.panel('glass:#423c38',x+i*.19,-.079,.396,.334,2.716)
 courts12.lake_plaque(f,plaque,-1.984,4.383,name)

def north_return(g,L,name):
 # Four window groups, with the wider six-light replacements at lower court.
 mid=name=='中院'
 n=4 if mid else 6
 for j in range(4):
  z=1.148+j*LEVEL
  for i in range(4):
   x=(i+.5)*L/4
   w=(.177 if mid else .211)*L
   grey_window(g,x,z,w,1.896,n)
   # Narrow upper steel mullions, bottom divisions in pairs.
   for k in range(1,n):
    g.panel('metal:#34393c',x+(k/n-.5)*w,-.104,z+.548,.043,1.327)
   g.box(TRIM,x,-.074,z+1.858,w+.061,.163,.064)
  if mid:
   for x in (L*.476,L*.949):
    for u in (x,x+.174):
     g.box('#babab5',u,-.064,z+1.779,.11,.194,.104)
     g.panel('#4b5053',u,-.167,z+1.783,.088,.071)
 if mid:g.post('#caa896',L*.479,-.129,.071,14.963,.027,7)

def stair_slot(g,L):
 # Recess and rain leader on the narrow west return, markers 104 / 105.
 x=L*.556
 g.post('metal:#513c31',.271,-.129,.023,15.365,.081,10)
 g.box('#56463c',.271,-.105,15.296,.263,.286,.249)
 for k in range(4):
  z=k*LEVEL+.224
  g.box('#654130',.271,-.088,z+1.113,.192,.224,.057)
  g.panel('#654235',x,.719,z,1.256,3.067)
  g.panel('#3b3029',x-.229,.712,z+.048,.707,2.929)
  g.box('ceramic:#af624a',x,.307,z+3.052,1.294,.788,.856)
  g.box('#9d5843',x,.279,z-.063,1.371,.846,.109)
  g.box('#98533f',x,.319,z+3.021,1.274,.777,.053)
  if k==0:g.box('#a65a47',x,.318,.002,1.275,.796,z-.028)

def school(b,d):
 q=d['points'];name=d['name'];upper=name=='上院';mid=name=='中院'
 assert len(q)==(63 if upper else 37 if mid else 36)
 brick='wall:#ae5549' if name=='下院' else 'wall:#b56048' if mid else 'wall:#ac5c48'
 full=S.Polygon(q)
 stop=23 if mid else 22
 # A narrow recessed window stack on the west return. This never changes the
 # ground collision: the sill closes the bottom and the recess has a back.
 profile=base_shape(d)
 if not upper:
  side,length=edge(b,q[9],q[10])
  slot=rect(side,.556*length-.628,-.41,.556*length+.628,.734)
  profile=profile.difference(slot)
 # Do not seal the mapped through-passages with the old full-height footprint.
 for p in S.get_parts(profile):
  if p.area>.01:shell(b,orient(p,1),brick,3.55,roof=SOFFIT)
 if upper:
  main=S.Polygon(q[:15]+q[30:])
  for p in S.get_parts(full.difference(main)):
   if p.area>1:shell(b,orient(p,1),brick,5.26,3.55,FELT)
  # Unobstructed, shaded centre on the entrance elevation above the
  # upper court's ground passage. Keep the upper stair lights to the west.
  face,L=edge(b,q[42],q[44])
  reveal=rect(face,.386*L,-.52,.606*L,7.664)
  for p in S.get_parts(main.difference(reveal)):
   if p.area>.001:shell(b,orient(p,1),brick,19.5,3.55,FELT)
  for j in range(1,6):
   z=.411+LEVEL*j if j<5 else LEVEL*j
   face.box(SOFFIT,L*.496,3.825,z-.268,.22*L,7.714,.254)
   face.box(PAVING,L*.496,3.825,z-.061,.22*L,7.712,.057)
   if j<5:face.panel('#473a31',L*.496,7.648,z,.217*L,3.574)
 else:
  south=S.Polygon(q[8:stop+1])
  shell(b,orient(south.difference(slot),1),brick,15.6,3.55,FELT)
  shell(b,orient(S.Polygon(q[:9]+q[stop:]),1),brick,19.5,3.55,FELT)
 through_halls(b,d)
 stairs={i:x for i,x,_ in stair_sites(d)}
 openings=[rect(f,-.6,-2.28,L+.6,2.28) for f,L in passages(d)]
 for i,(a,c) in enumerate(zip(q,q[1:]+q[:1])):
  g,L=edge(b,a,c);B=g.box
  if upper and 14<=i<30:continue  # Wu Hall has a separate stepped envelope in field10.
  n=(1 if 14<=i<30 else 5) if upper else (4 if 8<=i<stop else 5)
  h=5.26 if n==1 else n*LEVEL
  B(brick,L/2,.023,h,L+.052,.185,.36)
  B('#bbb1a3',L/2,.025,h+.36,L+.094,.227,.062)
  # The lower court has a 1.62 m stub at edge six. Merge the two halves
  # before rejecting short GIS edges, otherwise its entire gallery is lost.
  if (upper and i in (42,43)) or (not upper and i in (6,7)):
   if i in (6,42):
    f,length=edge(b,q[i],q[i+2])
    lake_front(f,length,name)
   continue
  if not upper and i==8:
   north_return(g,L,name)
   continue
  if not upper and i==9:
   stair_slot(g,L)
   continue
  if L<2.27:continue
  if i in ((0,2,8,9,10,11,13,29,30,32,35,38,40,45,47,49,52,55,57,59) if upper else (0,4,9,11,13,14,17,19,21,stop-1)):continue
  walk=i in ((3,31,33,44,46,48,50) if upper else (1,3,5,16,18,20,stop))
  if walk:
   gallery(g,L,n,(stairs[i] or L-2.04) if i in stairs else None,upper and i in (44,46,48))
  if upper and i in (4,5):
   # One wide central stair window, flanked by two narrow openings per side.
   if i==5:continue
   g,L=edge(b,q[4],q[6])
   for j in range(5):
    z=1.28+LEVEL*j
    if j:grey_window(g,L/2,z,4.24,1.49,6)
    for s in (-1,1):
     for k in (5.19,8.79):grey_window(g,L/2+s*k,z,1.28,1.51,2)
     if j:
      u=L/2+s*10.47
      g.box('#c6c2b6',u,-.261,z-.08,.727,.479,.632)
      g.panel('#595b58',u,-.51,z+.013,.562,.423)
      for m in range(4):g.box('#aaa8a0',u,-.529,z+.066+.095*m,.57,.027,.023)
   g.box(brick,L/2,2.23,h,6.19,4.46,2.73)
   g.box(FELT,L/2,2.21,h+2.73,6.39,4.68,.126)
   # Three vents, a corner downpipe and a slender roof mast from marker 103.
   top=Frame(b,g.p(L/2,4.457),g.a+pi)
   for x in (-1.27,0,1.27):
    top.box(TRIM,x,-.042,h+.746,.736,.135,.803)
    top.panel('glass:#3d4446',x,-.123,h+.803,.636,.682)
   top.post('#5f463c',2.491,-.099,h,2.69,.062,8)
   top.post('#b0b3ad',2.745,.236,h+2.81,2.397,.025,6)
   for s in (-1,1):
    # Drains and grille strips at the stair tower air-conditioning units.
    x=L/2+s*10.91
    g.post('#9d8e7d',x,-.143,.114,h-.61,.031,8)
    for k in range(1,5):
     g.box('#988c7c',x-s*.267,-.132,1.59+k*LEVEL,.565,.067,.043)
     g.box('metal:#74695d',x-s*.433,-.241,1.16+k*LEVEL,.64,.416,.04)
   continue
  if not upper and i==15:
   for j in range(n):
    for s in (-1,1):grey_window(g,L/2+s*1.385,j*LEVEL+1.14,1.174,1.49,2)
   continue
  count=max(1,round(L/3.34))
  for j in range(n):
   step=L/count
   for k in range(count):
    x=(k+.5)*step;w=step*(.865 if walk else .724)
    if j==0:
     ln=S.LineString([g.p(x+u,0)[:2] for u in (-w/2,w/2)])
     if any(p.intersects(ln) for p in openings):continue
    court_door=walk and step>=2.85 and k in (0,count-1)
    grey_window(g,x,1.275+LEVEL*j,w,1.975,4,(-1 if k==0 else 1) if court_door else 0,walk)
  if i in ((4,37,50,62) if upper else (0,12,15,27,30,33)):
   g.post('#805447',.244,-.121,.033,h+.27,.064,8)
 if not upper:
  g,L=edge(b,q[5],q[6])
  g.box(brick,L*.58,3.59,19.5,5.67,4.29,3.1)
  g.box(FELT,L*.58,3.59,22.6,5.92,4.55,.136)
  for x in (-1,0,1):g.panel('#474445',L*.58+x,1.436,20.67,.58,.92)
  g.post('metal:#66483b',L*.58+2.601,1.351,19.5,3.044,.066,8)
  if not mid:
   # Spaced pale vertical screens around the low roof equipment, marker 105.
   for k in (-2,-1,0,1,2):
    x=L*.58+k*.832
    g.box('#cccac0',x,3.012,22.731,.406,.681,.885 if abs(k)!=2 else .693)
    g.panel('#aaa9a3',x,2.662,22.771,.328,.569)
   g.post('#8a8982',L*.58-.684,3.142,22.73,1.037,.019,6)

def connectors(data,mesh):
 # Two second-storey open walks, with terracotta side walls and a row of round columns.
 b=Batch('siyuan-connectors',mesh)
 root=Frame(b,(0,0),0)
 for road in data['roads']:
  if road['id'] not in ('w279491477','w279491478'):continue
  path=S.LineString(road['points'])
  def band(r):return path.buffer(r,cap_style='flat',join_style='mitre')
  floor=band(1.54)
  volume(root,floor,TILE,4.287,3.919,PAVING)
  volume(root,floor.difference(band(1.337)),TILE,5.17,4.267,'#c18c73')
  volume(root,floor,'#a75e50',.052,-.033,'road:#aa6456')
  for g in S.get_parts(S.constrained_delaunay_triangles(floor)):
   b.put(SOFFIT,[(x,y,3.919) for x,y in list(orient(g,-1).exterior.coords)[:3]],[(0,1,2)])
  for i in range(ceil(path.length/4.76)):
   p=path.interpolate((i+.5)*path.length/ceil(path.length/4.76))
   root.post(TILE,p.x,p.y,.045,3.899,.285,16)
 b.flush()

def gallery_outline(d):
 # Curved wings and triangular roof light, fitted to mapped end walls.
 q=d['points']
 def bez(a,c,r,m):
  return [tuple((1-t)**2*x+2*t*(1-t)*y+t*t*z for x,y,z in zip(a,c,r)) for t in [k/m for k in range(m+1)]]
 west=bez(q[5],(-553.2,-201.7),q[10],26)
 lake=bez(q[13],(-538,-235.65),q[0],24)
 outline=S.Polygon(q[:5]+west+q[11:13]+lake[:-1])
 return lake,west,outline
def art(b,d):
 q=d['points'];white='#e6e4dc';base=Frame(b,(0,0),0)
 lake,west,outline=gallery_outline(d)
 inner=S.Polygon([(-550.4,-224.36),(-542.45,-215.43),(-538.62,-224.62)])
 assert outline.contains(inner)
 volume(base,outline,white,4.21,roof='#7b7977')
 volume(base,outline.difference(inner),white,7.55,4.208,'#969391')
 volume(base,inner,'#8c9090',6.4,4.21,'glass:#596877')
 # The light paved forecourt is visible on the south-west side.
 apron=S.Polygon([(-562,-231),(-553,-228),(-541,-232),(-541,-238),(-556,-243),(-563,-240)])
 volume(base,apron.difference(outline), '#b8b0a3',.043,-.033,'road:#cbc7bd')
 for ring in (outline.exterior,inner.exterior):
  for a,c in zip(ring.coords,list(ring.coords)[1:]):
   g,L=edge(b,a,c)
   g.box(white,L/2,.016,7.55,L+.034,.29,.35)
   g.box('#bfb9ac',L/2,.016,7.9,L+.067,.34,.063)
 for side in (lake,west):
  for i,(a,c) in enumerate(zip(side,side[1:])):
   g,L=edge(b,a,c)
   g.box(white,L/2,-.28,3.66,L+.05,.64,.39)
   window(g,L/2,-.045,4.38,L+.012,2.42,1,False,'glass:#46575b')
   window(g,L/2,-.052,.29,L+.012,3.29,1)
   if i%3==0:
    g.box(white,0,-.13,4.03,.51,.35,3.42)
    g.post(white,0,-.38,0,3.75,.205,12)
   g.box(white,L/2,-.091,6.86,L+.04,.275,.81)
 for i in (1,2,3,4):
  g,L=edge(b,q[i],q[i+1]);window(g,L/2,-.07,4.22,L-.59,2.42,round(L/1.54))
  window(g,L/2,-.07,.25,L-.6,3.34,round(L/1.42))
