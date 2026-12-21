"""Update estimates for the Wenjun Road side without editing surveyed outlines.

The GIS entry remains on each enclosing facade. The recessed actual door or
shop threshold is stored separately so the route can continue into the porch.
"""
import json
from shapely import LineString,Point
from pathlib import Path
from third import world
p=Path('gis/campus.json')
d=json.loads(p.read_text())
roads={r['id']:r for r in d['roads']}
road=LineString(roads['w130800017']['points'])
features={b['id']:b for b in d['buildings']}
def projected(line,pt):
 return [round(x,3) for x in line.interpolate(line.project(Point(pt))).coords[0]]
for key,i,j,u,v,h,levels,names in [
 ('w279301641',8,9,25.7,35.2,14.2,2,['三餐','第三餐厅','第三食堂','学生餐厅']),
 ('w539852457',2,0,31,6.7,10.6,1,['瑞幸','三餐瑞幸','瑞幸咖啡三餐店','luckin coffee']),
 ('w539852458',1,2,30.76,76,9.1,2,['捭阖坊'])]:
 b=features[key]
 door=world(u,v)
 entry=projected(LineString([b['points'][i],b['points'][j]]),door)
 b.update(entry=entry,walkDoor=door,roadPoint=projected(road,entry),entryEstimated=True,
          height=h,levels=levels,heightEstimated=True,levelsEstimated=True)
 b['confidence']['entry']='photo-aligned estimate'
 b['aliases']=list(dict.fromkeys([*b.get('aliases',[]),*names]))
pond=next(a for a in d['areas'] if a['id']=='w130800047')
pond['aliases']=list(dict.fromkeys([*pond.get('aliases',[]),'捭阖塘','九曲桥','三餐湖']))
pond['walkDoor']=roads['w279307546']['points'][2]
p.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
