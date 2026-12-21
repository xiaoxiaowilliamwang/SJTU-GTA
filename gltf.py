"""Write GLB 2.0, globally aligned, metres X east Y up Z south."""
from generate import *
from struct import pack
from collections import defaultdict
from functools import lru_cache

# Match the ENU origin, axis and joint geometry used in web/render.js.
# Four repeats across and 34 courses high keep the tile seamless in both
# directions. Only exports that include the plaza need the procedural texture.
FAN_ORIGIN=(46.31,-39.364)
FAN_ANGLE=.355
FAN_SIZE=(.84*4,.098*34)

@lru_cache(None)
def fanstone_field():
 n=1024
 rng=np.random.default_rng(46039)
 def rand():return rng.random((n,n),dtype=np.float32)-.5
 def curve(u):
  a=np.clip(u,0,1)
  return a*a*(3-2*a)
 a=(np.arange(n,dtype=np.float32)+.5)/n
 x=a[None,:]*FAN_SIZE[0]
 y=a[:,None]*FAN_SIZE[1]
 lane=np.floor(x/.84+.5)
 x=x-.84*lane
 toe=np.maximum(0,abs(x)-.406)
 rise=np.sqrt(.545**2-(abs(x)-toe**2/.028)**2)
 row=(y+.545-rise)/.098
 t=row%1-.5
 ang=np.arctan2(x,rise+t*.098*(1-curve((abs(x)-.32)/.1)))
 stone=ang/.21996207+.5*(np.floor(row)%2)
 jitter=rng.random((34,32),dtype=np.float32)-.5
 stone+=.065*(1-curve((abs(x)-.32)/.1))*jitter[np.floor(row).astype(int)%34,(lane*8+np.floor(stone+.5)).astype(int)%32]
 ex=(.5-abs((stone+.5)%1-.5))*.11988
 ey=(.5-abs(t))*.098*rise/.545
 seam=np.minimum(ex,ey)-.27*np.maximum(.013-ex-ey,0)+.0023*rand()
 height=curve((seam-.0019)/.0044)
 cell=np.floor(row).astype(int)%34,(lane*8+np.floor(stone)).astype(int)%32
 tone,red=(rng.random((2,34,32),dtype=np.float32)-.5)[:,cell[0],cell[1]]
 field=.71+.155*rand()
 grain=1.041+.098*tone+.227*rand()+.091*rand()
 field+=(grain-field)*height
 return field[...,None]+(red*height)[...,None]*np.array([.035,-.013,-.041],'f'),height

def fanstone_texture(doc,buffer):
 from io import BytesIO
 from PIL import Image
 tint=np.array(color('fanstone:#cec6bf')[:3],'f')
 field,_=fanstone_field()
 rgb=np.rint(np.clip(field*tint,0,255)).astype('u1')
 stream=BytesIO()
 # In glTF the first PNG row is v=0. Local north is increasing v.
 Image.fromarray(rgb).save(stream,format='PNG')
 data=stream.getvalue()
 doc['images']=[dict(bufferView=len(doc['bufferViews']),mimeType='image/png')]
 doc['bufferViews'].append(dict(buffer=0,byteOffset=len(buffer),byteLength=len(data)))
 buffer.extend(data);buffer.extend(bytes(-len(data)%4))
 doc['samplers']=[dict(magFilter=9729,minFilter=9987,wrapS=10497,wrapT=10497)]
 doc['textures']=[dict(source=0,sampler=0)]
 return dict(index=0)

folder=Path('glb');folder.mkdir(exist_ok=True)
def tile(x,y):return (math.floor(x/500),math.floor(y/500))
def encode(path,objects,inst):
 doc=dict(asset=dict(version='2.0',generator='Minhang • © OpenStreetMap contributors ODbL'),scene=0,scenes=[dict(nodes=[])],nodes=[],meshes=[],materials=[],accessors=[],bufferViews=[],buffers=[])
 buffer=bytearray();mats={}
 def block(arr,t,c,normal=False):
  i=len(doc['accessors']);doc['bufferViews'].append(dict(buffer=0,byteOffset=len(buffer),byteLength=arr.nbytes,target=34962))
  buffer.extend(arr.tobytes());a=dict(bufferView=len(doc['bufferViews'])-1,type=t,componentType=c,count=len(arr))
  if normal:a['normalized']=True
  else:a.update(min=arr.min(0).tolist(),max=arr.max(0).tolist())
  doc['accessors'].append(a);return i
 def node(mi,name,**args):
  doc['scenes'][0]['nodes'].append(len(doc['nodes']));doc['nodes'].append(dict(mesh=mi,name=name,**args))
 def add(k,obj):
  v,fs=obj;groups=defaultdict(list)
  for m,f in fs.items():
   *rgb,t=color(m);groups[t].append((np.array(rgb)/255,f))
  ps=[]
  for t,parts in groups.items():
   if t not in mats:
    mats[t]=len(mats);doc['materials'].append(dict(name=types[t] or 'Stone',doubleSided=True,pbrMetallicRoughness=dict(metallicFactor={1:.37,9:.76,10:.16,11:.27,12:.25}.get(t,.02),
         roughnessFactor={1:.16,3:.16,9:.33,10:.36,11:.14,12:.29,13:.51,14:.77}.get(t,.8))))
    if t==14:
     doc['materials'][-1]['pbrMetallicRoughness']['baseColorTexture']=fanstone_texture(doc,buffer)
   p=v[np.concatenate([f for rgb,f in parts])][:,:,[0,2,1]].copy();p[:,:,2]*=-1
   n=np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]);length=np.linalg.norm(n,axis=1);valid=length>1e-8
   if not valid.any():continue
   p=p[valid];n=n[valid]/length[valid,None]
   cv=np.concatenate([np.tile([*np.rint(rgb**2.2*255),255],(3*len(f),1)) for rgb,f in parts]).astype('u1')[valid.repeat(3)]
   at=dict(POSITION=block(p.reshape(-1,3),'VEC3',5126),NORMAL=block(n.repeat(3,0),'VEC3',5126))
   if t==14:
    c,s=math.cos(FAN_ANGLE),math.sin(FAN_ANGLE)
    xy=p.reshape(-1,3)[:,[0,2]]*[1,-1]-FAN_ORIGIN
    uv=xy@np.array([[c,-s],[s,c]])/FAN_SIZE
    at['TEXCOORD_0']=block(uv.astype('<f4'),'VEC2',5126)
   else:at['COLOR_0']=block(cv,'VEC4',5121,True)
   ps.append(dict(attributes=at,material=mats[t]))
  doc['meshes'].append(dict(name=k,primitives=ps));return len(doc['meshes'])-1
 for k,obj in objects:node(add(k,obj),k)
 for k,obj,poses in inst:
  m=add(k,obj)
  for x,y,z,r,s in poses:node(m,k,translation=[x,z,-y],rotation=[0,math.sin(r/2),0,math.cos(r/2)],scale=[s]*3)
 doc['buffers'].append(dict(byteLength=len(buffer)))
 js=dump(doc).encode();js+=b' '*(-len(js)%4)
 path.write_bytes(pack('<4sIII4s',b'glTF',2,28+len(js)+len(buffer),len(js),b'JSON')+js+pack('<I4s',len(buffer),b'BIN\0')+buffer)
def build(baseonly=False):
 o,items=load('base') if baseonly else scene()
 if baseonly:return encode(Path('gis/massing.glb'),list(o.items()),[])
 zones=defaultdict(list);assets=defaultdict(list);library=[]
 for k,poses,lod in items:
  obj=o.pop(k)
  if lod:o.pop(k+'_lod')
  library.append((k,obj,[[len(library)%6*15,len(library)//6*15,0,0,1]]))
  pos=defaultdict(list)
  for p in poses.tolist():pos[tile(*p[:2])].append(p)
  for key,arr in pos.items():assets[key].append((k,obj,arr))
 for k,obj in o.items():
  p=obj[0].mean(0);zones[tile(*p[:2])].append((k,obj))
 for f in folder.glob('*.glb'):f.unlink()
 for a,b in sorted(zones.keys()|assets.keys()):
  x=a*500;y=b*500
  floor=('terrain',(np.array([[x,y,-.05],[x+500,y,-.05],[x+500,y+500,-.05],[x,y+500,-.05]],'f'),{'grass:#779653':np.array([[0,1,2],[0,2,3]])}))
  encode(folder/f'E{a}_N{b}.glb',zones[a,b]+[floor],assets[a,b])
 if library:encode(Path('Assets.glb'),[],library)
if __name__=='__main__':build('base' in sys.argv)
