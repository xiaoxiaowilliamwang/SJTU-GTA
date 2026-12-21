"""Shop and dining-hall lettering. Local facade coordinates in metres.

shopletters12.json stores only cleaned outlines, never photo pixels or fonts.
Each sign is a list of polygons with outer loop then counters. Packed integer
coordinates go from left to right and bottom to top, in 1/1000 of ink height.
Origin arguments are centre horizontally and bottom vertically, on the face.
"""
from functools import lru_cache
import json
from pathlib import Path

import shapely as sh
from shapely.geometry.polygon import orient


@lru_cache(None)
def _outlines():
    return json.loads(Path(__file__).with_suffix(".json").read_text(encoding="utf-8"))


@lru_cache(None)
def _mesh(name):
    points, triangles, rim = [], [], []
    for loops in _outlines()[name]:
        loops = [list(zip(row[::2], row[1::2])) for row in loops]
        polygon = orient(sh.Polygon(loops[0], loops[1:]), 1)
        if not polygon.is_valid:
            raise ValueError(f"Invalid outline in {name}")
        indices = {}
        for loop in (polygon.exterior, *polygon.interiors):
            first = len(points)
            for uv in list(loop.coords)[:-1]:
                indices[uv] = len(points)
                points.append(uv)
            rim.extend((k, k + 1) for k in range(first, len(points) - 1))
            rim.append((len(points) - 1, first))
        for tri in sh.constrained_delaunay_triangles(polygon).geoms:
            triangles.append(tuple(indices[p] for p in list(orient(tri, 1).exterior.coords)[:-1]))
    span = max(u for u, _ in points)
    n = len(points)
    shell = [(a, n + a, n + b, b) for a, b in rim]
    shell.extend((n + a, n + c, n + b) for a, b, c in triangles)
    return [(u / span - .5, v / 1000) for u, v in points], triangles, shell


def sign(f, name, face, side, x, y, z, width, height, depth=.044, slope=0):
    """Extrude perpendicular to a facade or an inclined canopy (slope=dy/dz).

    Depth zero is reserved for the thin printed graphics on glazing and
    two-sided light boxes. The back of each built letter sits in its support.
    """
    uv, front, shell = _mesh(name)
    face_points = [f.p(x + u * width, y + slope * v * height, z + v * height)
                   for u, v in uv]
    f.b.put(face, face_points, front)
    if depth:
        d = depth / (1 + slope * slope) ** .5
        back = [f.p(x + u * width, y + slope * v * height + d, z + v * height - slope * d)
                for u, v in uv]
        f.b.put(side, face_points + back, shell)

# Ink bounds in units of the full 第, after correcting the projection of each
# reference sign. The thin “一” and the shorter “四” sit mid-line. The right
# sweep of 饮 and the shorter bottom of 大 are intentionally off baseline.
_BRUSH = {
    '第': (.66, 1., 0.), '一': (.95, .223, .364), '二': (.93, .54, .221),
    '三': (.88, .625, .174), '四': (.778, .51, .243), '五': (.91, .684, .147),
    '餐': (.966, .991, .011), '饮': (.952, .853, .079),
    '大': (.806, .803, .138), '楼': (1.035, .93, .057),
}


def dining(f, title, face, x, y, z, height, pitch, depth, slope=0, vertical=False):
    """Place the measured calligraphy. y,z give the bottom of the first box."""
    for i, ch in enumerate(title):
        w, h, lift = _BRUSH[ch]
        u = 0 if vertical else (i - (len(title)-1)*.5) * pitch
        dz = lift*height - (i*pitch if vertical else 0)
        sign(f, '行'+ch, 'enamel:'+face, 'metal:#57262b', x+u, y+slope*dz, z+dz, w*height,
             h*height, depth, slope)
