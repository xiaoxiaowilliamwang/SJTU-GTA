"""Create an interoperable WGS84 GIS layer and compare point observations to outlines."""
from clean import ROOT,lonlat,xy
from shapely import Polygon,Point
from shapely.geometry.polygon import orient
import json,csv
d=json.loads((ROOT/'campus.json').read_text(encoding='utf8'))
features=[];footprints={}
def ring(points):return [lonlat(*p) for p in points+[points[0]]]
for layer in ('boundary','buildings','roads','areas','pois'):
 items=[dict(id=d['boundaryId'],name='上海交通大学（闵行校区）',points=d['boundary'])] if layer=='boundary' else d[layer]
 for a in items:
  p=a['points'];meta={k:v for k,v in a.items() if k not in ['points','holes','entry','position','roadPoint','centerline','lonlat']}
  if layer=='roads':kind,coords='LineString',[lonlat(*q) for q in p]
  elif layer=='pois':kind,coords='Point',lonlat(*p[0])
  else:
   g=orient(Polygon(p,a.get('holes',[])),1)
   footprints[a['id']]=g
   kind,coords='Polygon',[ring(list(r.coords)[:-1]) for r in [g.exterior,*g.interiors]]
   if 'entry' in a:meta['entry_lon'],meta['entry_lat']=lonlat(*a['entry'])
  meta['layerName']=layer
  features.append(dict(type='Feature',id=a['id'],properties=meta,geometry=dict(type=kind,coordinates=coords)))
(ROOT/'campus.geojson').write_text(json.dumps(dict(type='FeatureCollection',features=features,attribution=d['source']),ensure_ascii=False,separators=(',',':')),encoding='utf8')
if (ROOT/'verification.csv').exists():
 with (ROOT/'verification.csv').open(encoding='utf-8-sig') as f:
  rows=list(csv.DictReader(f))
 for row in rows:
  p=Point(xy(float(row['lon']),float(row['lat'])))
  if row['osm_id']:assert abs(p.distance(footprints[row['osm_id']])-float(row['distance_to_area_m']))<.02,row
 print('Point observations checked:',len(rows))
print('GeoJSON features:',len(features))
