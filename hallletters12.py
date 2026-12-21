"""Measured building names for the student centre, Yang and Long Bin buildings.
See HALLLETTERS12.md. No raster images are needed at build time.
"""
from functools import lru_cache
import json
from pathlib import Path

import shapely as sh
from gateletters12 import relief

@lru_cache(None)
def _traces():
    return json.loads(Path(__file__).with_suffix('.json').read_text(encoding='utf-8'))

def _cast(f, name, x, y, z, w, h, face, side, depth):
    def loop(r):
        return [(x+(a*.0001-.5)*w,z+b*.0001*h) for a,b in zip(r[::2],r[1::2])]
    p=sh.MultiPolygon([sh.Polygon(loop(area[0]),[loop(r) for r in area[1:]])
                       for area in _traces()[name]])
    if not p.is_valid:
        raise ValueError('Invalid lettering for '+name)
    relief(f,sh.set_precision(sh.set_precision(p,.00025),0.),y,face,side,depth)

def student(f):
    # Register both lines separately to the white support beside the gable.
    # Small offsets between their centres and baselines follow marker 1601.
    face='metal:#383838'
    _cast(f,'活动中心',-8.761,-6.089,6.494,4.193,.608,face,'#201f1d',.036)
    _cast(f,'铁生馆',-8.697,-6.089,5.007,2.767,.709,face,'#211f1c',.044)

def longbin(f):
    # The visible wall is 9.29 m wide, at -33.167-2.23/2.
    # Millimetres relative to this pier. These are identifiable pale
    # headers on the four visible fields, not repeated over the building.
    for dx,z in _traces()['龙宾楼浅砖']:
        f.panel('#bf806f',-33.617+dx*.001,-34.287,z*.001-.029,.217,.058)
    # Retain all sweeps and their unequal heights as one vertical composition.
    _cast(f,'龙宾楼',-33.715,-34.281,15.477,1.779,5.866,
          'metal:#dce1de','metal:#657379',.092)

def yang(f):
    # The red sign field ends at the white frame of the stair glazing.
    # The slender drain and its collector line the left margin of the name.
    x=-6.207
    f.post('metal:#bdbfbc',x,-2.46,12.611,5.253,.051,10)
    f.box('metal:#dbdcd5',x,-2.411,17.803,.195,.196,.136)
    for z in (13.118,15.261,17.316):
        f.box('metal:#84858a',x,-2.411,z,.116,.214,.045)
    # Exposed service line in the top-right of the school's close-up.
    f.post('metal:#8e918c',4.98,-2.519,17.844,2.995,.037,8)
    for z in (18.246,18.839,19.432,20.025):
        f.box('metal:#878985',4.98,-2.573,z,1.043,.067,.051)
        for dx in (-.488,.488):
            f.box('metal:#878985',4.98+dx,-2.382,z,.055,.38,.051)
    f.box('metal:#777a77',4.98,-2.312,20.806,.066,.476,.055)
    _cast(f,'杨咏曼楼',-3.813,-2.319,16.166,4.158,1.14,
          'metal:#efeee4','metal:#817878',.078)
