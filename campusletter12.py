"""Wall lettering reconstructed from facade measurements. See INSCRIPTIONS.md.
Coordinates in inscriptions/*.json run to the right and down, units 1/10000
of the full inscription width and height. Image pixels are never needed to build.
"""
from pathlib import Path
from functools import lru_cache
import json
import shapely as sh
from shapely.geometry.polygon import orient
from buildings import tess

ROOT=Path(__file__).with_name('inscriptions')
@lru_cache(None)
def plate(key):
    return json.loads((ROOT/(key+'.json')).read_text())

@lru_cache(None)
def outline(key):
    # Repair rounding at acute joins without filling counters in the script.
    def loop(r):
        return [(a*.0001-.5,1-b*.0001) for a,b in zip(r[::2],r[1::2])]
    poly=sh.union_all([sh.Polygon(loop(g[0]),[loop(r) for r in g[1:]]).buffer(0)
                       for g in plate(key)['shapes']])
    return sh.orient_polygons(poly)

def relief(f,poly,face,edge,x,y,z,depth,back=False):
    """Orient the cap toward local -Y. y is the existing supporting wall plane.
    The wall closes the rear of solid mounted lettering. Depth zero is print.
    """
    vs=[];ix={};cap=[];rims=[]
    def point(p,front=True):
        k=(*p,front)
        if k not in ix:
            ix[k]=len(vs)
            vs.append(f.p(x+p[0],y-(depth if front else 0.),z+p[1]))
        return ix[k]
    for p in sh.get_parts(poly):
        if p.geom_type!='Polygon' or p.area<1e-9:continue
        p=orient(p,1)
        for tri in tess(p):
            cap.append(tuple(point(v) for v in tri))
        if depth>0:
            for loop in [p.exterior,*p.interiors]:
                v=loop.coords[:]
                for a,b in zip(v,v[1:]):
                    rims.append((point(b),point(a),point(a,False),point(b,False)))
    if not cap:return
    if back and depth>0:
        # Free-standing signs can also be seen from inside the traffic circle.
        cap.extend([tuple(point(k,False) for k in reversed(tri))
                    for p in sh.get_parts(poly) if p.geom_type=='Polygon' and p.area>=1e-9 for tri in tess(p)])
    if edge and edge!=face and rims:
        # Each Batch material has its own vertex list.
        f.b.put(face,vs[:max(max(t) for t in cap)+1],cap)
        f.b.put(edge,vs,rims)
    else:f.b.put(face,vs,cap+rims)

def place(f,key,x,y,z,w,h,face,edge=None,depth=.04,back=False):
    """Use the entire measured line, keeping baselines, voids and spacing."""
    relief(f,sh.affinity.scale(outline(key),w,h,origin=(0,0)),face,edge,x,y,z,depth,back)

def stack(f,key,x,y,z,extents,face,edge=None,depth=.04):
    # Reuse an institution's original signature on a vertical facade.
    # Each character has its own bounding box. Offsets are in wall metres.
    bounds=plate(key)['cuts']
    assert len(bounds)==len(extents)+1
    for a,b,(dx,dz,w,h) in zip(bounds,bounds[1:],extents):
        p=outline(key).intersection(sh.box(a-.5,-.02,b-.5,1.02))
        x0,bottom,x1,top=p.bounds
        q=sh.affinity.translate(p,-(x0+x1)*.5,-bottom)
        relief(f,sh.affinity.scale(q,w/(x1-x0),h/(top-bottom),origin=(0,0)),
               face,edge,x+dx,y,z+dz,depth)
