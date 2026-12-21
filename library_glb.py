"""Optional standalone building group. No terrain or loose assets."""
from pathlib import Path
import numpy as np
from gltf import encode,scene
from main_library import ORIGIN
objects,_=scene()
anchor=np.array([*ORIGIN,0],dtype='<f4')
parts=[]
for key in ['w279301643','w1467754477','main-library-plaza']:
 v,fs=objects[key]
 parts.append((key,(v-anchor,fs)))
encode(Path('SJTU-Main-Library.glb'),parts,[])
