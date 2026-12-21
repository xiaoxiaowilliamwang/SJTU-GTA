"""Export each atlas entry, with a reversible translation for placing it in the campus scene."""
from pathlib import Path
import json,re,hashlib
import numpy as np
from gltf import encode
import library10 as lib

def export():
 dst=Path('landmarks');dst.mkdir(exist_ok=True)
 old=dst/'index.json'
 prev={item['file'] for item in json.loads(old.read_text())['objects']} if old.is_file() else set()
 rows,m=lib.catalog();records=[];names=set()
 for b in rows:
  k=b['id'];x,y,z=b['position'];name=b['name']
  v,f=m[k];local=v-np.asarray([x,y,z],dtype='f')
  h=b['meshHeight10'];assert abs(h-float(v[:,2].max()))<.005,(k,h)
  stem=re.sub(r'[\\/:*?"<>|\n\r]','·',name).strip()[:56]
  path=dst/(stem+'-'+k+'.glb')
  assert path.name not in names;names.add(path.name)
  encode(path,[(k,(local,f))],[])
  assert np.allclose(v,local+[x,y,z],rtol=0,atol=.00017),k
  ref=b['module10']+'.py';assert Path(ref).is_file(),ref
  records.append(dict(id=k,name=name,file=path.name,translation=[x,z,-y],blenderXYZ=[x,y,z],source=ref,parts=b['parts'],height=h,
                     triangles=b['nTri'],note=b['note'],sha256=hashlib.sha256(path.read_bytes()).hexdigest()))
 for name in prev-names:
  path=dst/name
  if path.is_file() and path.parent==dst and path.suffix=='.glb':path.unlink()
 assert len(names)==len(rows)
 assert names=={f.name for f in dst.glob('*.glb')},'Unregistered GLB files'
 obj=dict(units='m',axes='east, up, south',translationFrame='glTF',blenderAxes='east, north, up',origin=json.loads(Path('gis/campus.json').read_text())['origin'],attribution='© OpenStreetMap contributors · ODbL 1.0',objects=records)
 old.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
 print(len(records),'individual GLB exports in',dst)
if __name__=='__main__':export()
