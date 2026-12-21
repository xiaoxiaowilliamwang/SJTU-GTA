"""One registry shared by geometry builders, walk, catalogue, exports and QA."""
from math import atan2,atan,hypot
from pathlib import Path
import json,importlib
from street10 import DB,key
ROOT=Path(__file__).resolve().parent
MODULES=[importlib.import_module(m) for m in 'service10 street10 civic10 field10 support10 engineering10 humanities10 housing10'.split()]
EXTRAS=[importlib.import_module(m) for m in 'courts10 east_add10 neighborhood10 east13 south13'.split()]
import detail10,shore10,zhiyuan10
PARTS=MODULES+EXTRAS+[detail10]
RECORDS=[r for m in EXTRAS for r in getattr(m,'RECORDS',[])]
IDS={k:m.__name__ for m in MODULES for k in m.IDS}
# Keep the source survey intact: the facade builders use its original row numbers.
# The former kiosk between East 15 and East 16 is gone. Exclude it by OSM ID.
REMOVED={'w1213372079'}
def active_buildings(buildings):
 return [b for b in buildings if b['id'] not in REMOVED]
assert len(IDS)==sum(len(m.IDS) for m in MODULES)==241 and IDS.keys().isdisjoint(REMOVED)
LABELS={'service10':'新学服','street10':'校园餐饮','civic10':'公共建筑','field10':'教学与体育','support10':'生活与配楼','engineering10':'理工医农','humanities10':'文体与院系','housing10':'学生公寓','courts10':'运动场地','east_add10':'东部补建','neighborhood10':'生活服务'}
LABELS.update(east13='东转',south13='南体')
NAMES={k:v for m in MODULES for k,v in m.NAMES.items()}
NOTES={k:v for m in MODULES for k,v in m.NOTES.items()}
LEVELS={k:v for m in MODULES for k,v in m.LEVELS.items()}
assert set(LEVELS)==set(IDS)==set(NOTES)
SKIP_ROADS=set().union(*(getattr(m,'SKIP_ROADS',set()) for m in PARTS))
EXTRA_IDS={r['id']:m.__name__ for m in EXTRAS for r in getattr(m,'RECORDS',[])}
NAMES.update({r['id']:r['name'] for r in RECORDS})
VIEWS=[tuple(("wuHall10" if v[0]==key(13) else v[0],*v[1:])) for m in PARTS for v in getattr(m,'VIEWS',[])]
# Sightlines checked at standing height. Keep the same target and adjust the observer.
# Offsets are in metres, in camera-right / forward directions.
SIGHTLINES={'wings10':(7,6),key(8):(4,2),key(26):(-4,1),'w279302449':(7,6),key(242):(0,9),
 'w279306690':(-7,7),'w519940307':(4,2),'w283767929':(0,9),'w279313862':(0,9),
 'house_x14':(4,2),'house_d10':(0,9)}
def reposition(view):
 k,i,title,(x,y,z),(X,Y,Z),lens=view
 if k not in SIGHTLINES:return view
 dx,dy=X-x,Y-y;L=hypot(dx,dy);a,b=SIGHTLINES[k]
 return k,i,title,(x+(dy*a+dx*b)/L,y+(-dx*a+dy*b)/L,z),(X,Y,Z),lens
# Added offsets are relative to the previously checked poses.
SIGHTLINES.update({'w279301647':(-7,2),'w283276215':(-7,7),'engNorth':(0,16),'w295062872':(-13,20),'w519940307':(-2,15),'w539381144':(0,16)})
VIEWS=list(map(reposition,VIEWS))+[tuple(v) for m in PARTS for v in getattr(m,'MORE_VIEWS',[])]
import west_add10,north_add10
LATE=[shore10,zhiyuan10,west_add10]
LABELS['west_add10']='沿街店面'
LABELS['north_add10']='智慧能源'
LATE.append(north_add10)
EXTRAS.append(north_add10)
RECORDS+=north_add10.RECORDS
EXTRA_IDS.update({r['id']:'north_add10' for r in north_add10.RECORDS})
NAMES.update({r['id']:r['name'] for r in north_add10.RECORDS})
VIEWS+=[v for m in LATE for v in m.VIEWS]
PARTS+=LATE
LABELS['zhiyuan10']=LABELS['shore10']='湖岸与广场'
assert len(set(t[0] for t in VIEWS))==len(VIEWS)
FIRST=152
# Ground photos are listed separately from aerial or nearby facade analogues.
PICTURES={key(i):v for i,v in {0:12,2:254,8:238,13:1605,17:7,18:13,20:646,25:1598,26:62,33:448,37:36,46:122,49:211,52:32,53:205,106:20,109:193,201:130}.items()}
EVIDENCE={k:[v] for k,v in PICTURES.items()}
EVIDENCE.update({key(17):[7,34],key(26):[62,1599],key(25):[1598,8],key(46):[122,1614]})
LINKS={key(267):'https://jjc.sjtu.edu.cn/info/1042/8901.htm',key(17):'https://jfjt.sjtu.edu.cn/CampusServs_View.aspx?id=85',key(13):'https://acem.sjtu.edu.cn/news/86853.html',key(20):'https://news.sjtu.edu.cn/jdyw/20190409/99725.html'}
for m in PARTS:
 EVIDENCE.update(getattr(m,'EVIDENCE',{}))
 LINKS.update(getattr(m,'LINKS',{}))
EVIDENCE.update({'housing10-bridge52':[56],'housing10-parking84':[10000569]})
PRIOR={key(i) for i in (13,106)}
def build(b,d):importlib.import_module(IDS[d['id']]).build(b,d)
def extra(data,mesh):
 for m in PARTS:
  if hasattr(m,'build_extra'):m.build_extra(data,mesh)
def adjust(poses):
 for m in PARTS:
  if hasattr(m,'adjust'):m.adjust(poses)
def obstacles():
 out=detail10.obs()+[p for m in PARTS if hasattr(m,'obstacles') for p in m.obstacles()]
 for m in EXTRAS:
  if m.__name__!='courts10':
   for r in getattr(m,'RECORDS',[]):out.extend(r.get('courtFootprints',[r['points']]))
 return out
def size_register(objects):
 heights={k:round(float(v[:,2].max()),3) for k,(v,fs) in objects.items() if k in IDS or k in EXTRA_IDS or k in {b['id'] for b in DB}}
 (ROOT/'build/height10.json').write_text(json.dumps(heights))
def roads(d):
 for m in PARTS:
  if hasattr(m,'roads'):m.roads(d)
 d['roads']=[r for r in d['roads'] if r['id'] not in SKIP_ROADS]
def attach(d):
 d['buildings']=active_buildings(d['buildings'])
 meta=json.loads((ROOT/'build/height10.json').read_text())
 roads(d)
 for b in d['buildings']:
  k=b['id']
  b['meshHeight10']=meta[k]
  if k==key(124):
   b['aliases']=list(dict.fromkeys(b.get('aliases',[])+['思源楼','有光咖啡','Coffee Togo','咖啡窗']))
   b['note10']='学生创新中心思源楼门厅和西侧广场。北面停车巷的咖啡窗、白色窗框、低花坛与红色水平线脚参考思源交境巴黎学院点位。'
  if k not in IDS:continue
  b['modelLevels10']=LEVELS[k];b['module10']=IDS[k];b['note10']=NOTES[k]
  if k in NAMES and NAMES[k]!=b['name']:
   b['sourceName']=b['name']
   if k not in (key(18),key(26),key(91),key(223)) and b['name'] and not (b['name'] in ['西53','西55','学生公寓']):
    b['aliases']=list(dict.fromkeys(b.get('aliases',[])+[b['name']]))
   b['name']=NAMES[k]
 for m in PARTS:
  if hasattr(m,'attach'):m.attach(d)
 for b in d['buildings']:
  for m in PARTS:
   if b['id'] in getattr(m,'NOTES_APPEND',{}):b['note10']=b.get('note10','')+m.NOTES_APPEND[b['id']]
 import ground10
 d['site10Floors']=[row[:3] for row in ground10.records()]
 import east13,south13
 d['site10Floors'].extend(east13.floors())
 d['site10Floors'].extend(south13.floor_surfaces())
 d['eastIslands']=[east13.ring(p) for p in east13.plan()[1][:2]]
 d['site10Solids']=obstacles()
 d['extra10']=RECORDS
 areas={f['id']:f for f in d['areas']}
 for item in RECORDS:
  k=item['id']
  item['module10']=EXTRA_IDS[k]
  item['modelLevels10']=item.get('levels')
  item['meshHeight10']=meta.get(k,item.get('height'))
  item['kind']=item.get('kind','building')
  if k in areas:areas[k].update({f:v for f,v in item.items() if f in ('name','meshHeight10','modelLevels10','module10','aliases')})

 d['views10']={}
 for j,(k,i,title,(x,y,z),(X,Y,Z),lens) in enumerate(VIEWS):
  d['views10'][k]=dict(pose=[round(v,6) for v in (x,y,atan2(X-x,Y-y),atan2(Z-1.7,hypot(X-x,Y-y)),2*atan(10.67/lens))],title=title,place=i,shot=j+FIRST,group=LABELS['courts10'] if k.startswith('court') else '沿街店面' if k.startswith('west10-') and k!='west10-south2' else '湖岸与广场' if i in ('w130800051','w279309245','w279309246','w279309249') else LABELS.get(IDS.get(i,EXTRA_IDS.get(i,'')),'校园'))
