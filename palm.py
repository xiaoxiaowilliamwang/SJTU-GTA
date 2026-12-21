"""Bake original right-hand geometry for inspecting a product.

Run from the project root with numpy, scipy, scikit-image 0.26 and
fast-simplification 0.2. This is optional and is not part of a Pages build.
Units here are mm. Z=0 is the supporting plane of the product.
"""
from base64 import b64encode
from pathlib import Path

import fast_simplification
import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter
from skimage.measure import marching_cubes

ORIGIN = np.array([-84, -200, -135])
STEP = 1.1
xx, yy, zz = grid = tuple(
    x.astype(np.float32) for x in np.ogrid[
        ORIGIN[0]:142:STEP, ORIGIN[1]:70:STEP, ORIGIN[2]:75:STEP
    ]
)


def union(a, b, k):
    return np.minimum(a, b) - (np.maximum(0., k - np.abs(a-b)) ** 2) * (.25/k)


def ellipsoid(p, r, yaw=0):
    x, y, z = (a-b for a, b in zip(grid, p))
    u = (x*np.cos(yaw).item() + y*np.sin(yaw).item()) / r[0]
    v = (y*np.cos(yaw).item() - x*np.sin(yaw).item()) / r[1]
    return (np.sqrt(u*u + v*v + (z/r[2])**2) - 1)*min(r)


def sweep(path, blend):
    shape = 1e4
    for a, b in zip(path, path[1:]):
        axis = np.subtract(b[:3], a[:3]).tolist()
        pos = tuple(v-offset for v, offset in zip(grid, a))
        t = np.clip(sum(v*d for v, d in zip(pos, axis))/sum(d*d for d in axis), 0, 1)
        r = a[3] + t*(b[3]-a[3])
        tube = np.sqrt(sum((v-t*d)**2 for v, d in zip(pos, axis))) - r
        shape = union(shape, tube, blend)
    return shape


def model():
    # Right hand, palm up. Wrist extends into the cuff. Thenar mound
    # passes behind the index metacarpal towards the far side of the pack.
    skin = sweep([(93,-155,-85,31), (87,-114,-68,29), (74,-77,-47,28),
                  (59,-49,-34,29)], 6)
    for center, axes, rot, k in [
        ((47,-30,-30), (39,46,22), -.27, 18),
        ((30,-9,-23), (38,42,18), -.32, 15),
        ((16,1,-18), (24,39,14), -.24, 10),
        ((15,-27,-23), (29,14,14), .13, 9),
        ((51,2,-21), (29,27,19), .4, 14),
        ((71,-21,-19), (20,39,23), -.44, 13),
    ]:
        skin = union(skin, ellipsoid(center, axes, rot), k)
    # Slight splay, offsets and asymmetric flexion. Shape the proximal and
    # distal pads separately. Merge only at the four metacarpal heads.
    fingers = 1e4
    for i, (y, x, lift, r) in enumerate([(27,-55,7,10.1), (8,-64,3,10.5),
                                         (-11,-58,-1,9.8), (-28,-41,-3,8.5)]):
        top = -r + .93
        path = [(14, y-1, -16, r+1.6), (1, y+1, -12.4, r+.6),
                (.4*x, y+2, top-.5, r-.7), (.47*x, y+2, top, r-.18),
                (.7*x, y+lift*.6, top, r-.96), (.765*x, y+lift*.74, top, r-.68),
                (.89*x, y+lift*.91, top-.32, r-1.51),
                (x, y+lift, top+.47, r-1.12)]
        finger = sweep(path, 1.1)
        fingers = union(fingers, finger, 1.32)
    skin = union(skin, fingers, 7)
    thumb = sweep([(74,-25,-20,21), (81,-15,-3,17),
                   (82,-9,12,14.7), (78,-4,23,13.1),
                   (76,-3,27,13.6), (70,1,35,12.2), (64,5,40,12.7)], 3.2)
    skin = union(skin, thumb, 12)
    # A lightly flattened pad at the support plane keeps the grip in
    # contact. Round the web space near the inside of the thumb.
    edge = 50.4 + 15*np.clip(1-zz/26,0,1)
    mask = union(zz+.33, edge-xx, 4.4)
    skin = -union(-skin, -mask, 1.5)
    return gaussian_filter(skin, .86)


def unit(d):
    return d / np.maximum(1e-9, np.linalg.norm(d, axis=-1, keepdims=True))


def extract(field):
    v, f, *_ = marching_cubes(field, 0, gradient_direction='ascent')
    v, f = fast_simplification.simplify(v, f, target_count=5400, agg=5)
    gradients = np.gradient(field)
    evaluate = lambda data: map_coordinates(data, v.T, order=1)
    n = unit(np.stack([evaluate(a) for a in gradients], axis=1))
    # One projection removes almost all of the decimator's shrinkage.
    v = ORIGIN + (v - n * evaluate(field)[:, None]) * STEP
    v[(v[:,0] < 54) & (v[:,2] > -.63) & (v[:,2] < .04), 2] = 0.
    a, b, c = v[f].transpose(1, 0, 2)
    if (np.cross(b-a,c-a) * n[f[:,0]]).sum() < 0:
        f = f[:, [0,2,1]]
    return v, n, f


def finish(v, n, field):
    # Soft contact occlusion sampled along rays in the hemisphere
    # over each vertex. Recesses between fingers retain a warm bounce.
    shade = np.zeros(len(v))
    w = np.zeros_like(shade)
    for j in range(64):
        z = 2*(j+.5)/64-1
        a = j*2.39996
        d = np.array([np.cos(a)*np.sqrt(1-z*z), np.sin(a)*np.sqrt(1-z*z), z])
        weight = np.maximum(0.,n@d)
        w += weight
        occ = np.zeros_like(w)
        for step in (2,5,9,14,20,29,42):
            dst = map_coordinates(field, ((v + d*step + .26*n - ORIGIN)/STEP).T,
                                  order=1, mode='constant', cval=100)
            occ = np.maximum(occ, np.clip(.52-.42*dst,0,1)*(1-step/55))
        shade += occ*weight
    x,y,z = v.T
    color = np.tile([.863,.617,.462],(len(v),1))
    pads = np.clip((-x+21)/72,0,1) + np.clip((z+3)/57,0,1)
    color += np.outer(pads, [.024,-.018,.017])
    crease = np.zeros(len(x))
    for k, x0 in enumerate((-26,-31,-27,-19)):
        j = 28 - k*18
        for t in (x0, x0*1.62):
            crease += np.exp(-((x-t-.35*(z+9))/2.12)**2 - ((y-j)/8.4)**2)
    bend = (x-76)*-.38 + (z-27)*.9
    crease += np.exp(-(bend/2.31)**2 - ((x-76)/17)**2 - ((y+2)/15)**2)
    wrist = z+50 - .34*(y+86) + .34*(x-70)
    crease += np.exp(-(wrist/3.6)**2-((y+86)/14)**2)
    under = np.exp(-np.maximum(0,np.hypot(x,y)-47)/9 - np.abs(z)/12)
    color *= (1-.49*shade/w-.094*crease-.24*under-.06*np.maximum(0,-n[:,2]))[:,None]
    return color


def save(v, n, f, color):
    # 1/40 mm positions, signed normal bytes, RGB and triangle indices.
    assert len(v) < 65536 and np.max(abs(v)) < 819
    raw = np.array([len(v)], dtype='<u2').tobytes()
    for a, dtype in [(v*40,'<i2'),(n*127,'i1'),(color*255,'u1'),(f,'<u2')]:
        raw += np.round(a).astype(dtype).tobytes()
    print(len(v), 'vertices,', len(f), 'triangles,', len(raw), 'bytes')
    data = b64encode(raw).decode('ascii')
    path = Path(__file__).resolve().parent / 'web/interiors/palm.js'
    with path.open('w') as out:
        out.write("// Original palm mesh. Generated by palm.py.\n'use strict';\n")
        out.write("window.SJTUInteriors.palmData=\n")
        for i in range(0,len(data),112):
            out.write("  '"+data[i:i+112]+("'"+"+\n" if i+112<len(data) else "';\n"))


if __name__ == '__main__':
    field = model()
    vertices, normals, faces = extract(field)
    save(vertices, normals, faces, finish(vertices, normals, field))
