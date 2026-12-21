"""Join the editable GIS, building registry, visual model and navigation."""
from pathlib import Path
import json,csv
import generate as g
from shapely.geometry import LineString,Point
from collections import Counter
D=json.load(open('gis/campus.json'))
import site8
site8.attach(D)
import site9
site9.attach(D)
import site10
site10.attach(D)
nav=json.load(open('gis/navigation.json'))
links=json.load(open('gis/building_routes.json'))
ref=list(csv.DictReader(open('gis/verification.csv',encoding='utf-8-sig')))
obs,_=g.load('buildings')
objects=[]
for b in D['buildings']:
 k=b['id'];v,f=obs[k];name=b['name']
 photo=k in ['w279301645','w539852457','w539852458','w279301641','w279301638','w279302448','w279302446','w279309910','w154427164','w292024319','w279309242','w279301643','w1467754477','w279302450','w279306694','w279494332','w279301639']
 ep=Point(b['entry']);door=False
 for p in [b['points']]+b['holes']:
  for a,c in zip(p,p[1:]+p[:1]):
   l=LineString([a,c])
   if k not in ('w279309242','w292024319') and l.length>=5 and l.distance(ep)<.035:door=True
 b['model']={'precision':'LOD2 approximation' if door or photo else 'LOD1–2 approximation','photoReference':photo,'triangles':sum(map(len,f.values())),'entranceGeometry':door,'meshBounds':[v.min(0).tolist(),v.max(0).tolist()],'facadeEstimated':True,'surveyVerified':False}
 if k in ['w154427164','w279495026','w292024319','r17362243']:b['model']['detailNote']={'w154427164':'photo-informed facade, entrance estimated','w279495026':'inferred from west 15','w292024319':'pavilion, dimensions estimated','r17362243':'inferred from nearby academic buildings'}[k]
 b['officialChecks']=[r['label'] for r in ref if r['osm_id']==k]
 b['routeNodes']=links[k]
 b['spawn']={mode:nav['nodes'][i] for mode,i in links[k].items()}
 b['walkable']='exterior only, subtract footprint except holes' if b['collision']!='none' else 'open passage; gate posts not tested'
 if 'walkDoor' in b:
  b['model']['detailNote']='Wenjun Road, photo-aligned entrance estimate. walkDoor refers to the recessed threshold.'
  if k=='w279301641':b['walkable']='exterior and recessed entrance porch only'
 if k in ('w279302450','w279301645'):
  b['model']['detailNote']='Photo-based stepped west elevation, windows and columned portal. Mesh height estimated independently of the original map.' if k=='w279302450' else 'Photo-based courtyard link and window divisions. Roof and depth estimated.'
 passages={'w279301638':['w372434935'],'w279302448':['w971865658'],'w279302446':['w372434932','w372434933']}
 if k in passages:
  b['model']['detailNote']='Photo-based gallery, windows, stairs and open passage geometry. Dimensions estimated.'
  b['model']['groundPassages']=passages[k]
  b['walkable']='exterior and listed ground passages only'
 if k in site8.IDS:
  b['model'].update(precision='LOD2 approximation',photoReference=True,detailNote='See CAMPUS8.md and '+site8.IDS[k]+'.py for observed features and estimates.',meshMaxZ=round(float(v[:,2].max()),3),entranceGeometry=k!='w292024321')
  if k=='w292024321':b['walkable']='open bus stop, roof supports and screens excluded'
  if k=='w279306694':b['walkable']='exterior and ground passage'
 if k in site9.IDS:
  b['model'].update(precision='LOD2 approximation',photoReference=True,detailNote='Photo-informed exterior, see CAMPUS9.md and '+site9.IDS[k]+'.py.',meshMaxZ=round(float(v[:,2].max()),3),entranceGeometry=True)
  if k=='w279309242':b['walkable']='central portal and side passages'
 if k in site10.IDS:
  b['model'].update(module=site10.IDS[k],precision='Exterior approximation',photoReference=bool(k in site10.EVIDENCE or k in site10.LINKS),meshMaxZ=b['meshHeight10'],modelLevels=site10.LEVELS[k],detailNote=site10.NOTES[k])
  # The software school door follows the curved rotunda outside the GIS ring.
  if k=='w283142157':b['model']['entranceGeometry']=True
  if 'courtFootprints' in b:b['walkable']='exterior and openings defined by courtFootprints'
 objects.append(b)
out={'origin':D['origin'],'projection':D['projection'],'source':D['source'],'buildings':objects}
Path('gis/buildings.json').write_text(g.dump(out))
with open('gis/buildings.csv','w',newline='',encoding='utf-8-sig') as file:
 w=csv.writer(file);w.writerow('id name kind lon lat x y mesh_height source_height levels source_levels entryX entryY entry_est walk_node bike_node triangles modeled_entry reference official_marker'.split())
 for b in objects:
  m=b['model'];w.writerow([b['id'],b['name'],b['kind'],*b['lonlat'],*b['position'][:2],b['meshHeight10'],b['height'],b.get('modelLevels10',b['levels']),b['levels'],*b['entry'],b['entryEstimated'],b['routeNodes']['walk'],b['routeNodes']['bike'],m['triangles'],m['entranceGeometry'],m['photoReference'],' / '.join(b['officialChecks'])])
print('official',sum(bool(b['officialChecks']) for b in objects),'doors',sum(b['model']['entranceGeometry'] for b in objects),'photo',[(b['name'],b['id']) for b in objects if b['model']['photoReference']],Counter(b['kind'] for b in objects))
