"""Set the photo-derived south entrance without altering the OSM source."""
import json
from shapely import LineString,Point
from pathlib import Path
p=Path('gis/campus.json')
d=json.loads(p.read_text())
b=next(b for b in d['buildings'] if b['id']=='w279301643')
assert b['points'][19]==[257.863,307.323]
entry=LineString(b['points'][19:21]).interpolate(32)
road=LineString(next(r for r in d['roads'] if r['id']=='w572409484')['points'])
def xy(pt):return [round(c,3) for c in pt.coords[0]]
b.update(entry=xy(entry),roadPoint=xy(road.interpolate(road.project(entry))),entryEstimated=True)
b['confidence']['entry']='photo-aligned estimate'
p.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
print(b['entry'],b['roadPoint'])
