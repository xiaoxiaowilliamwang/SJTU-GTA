"""Port the multi-file build to one offline HTML, gzip per tile, worker decode."""
import json,gzip,re,base64,numpy as np,struct
def encode(payload):
 # Exact float bit patterns. Share normal, material and tint for each triangle.
 a=np.frombuffer(payload,'u1').reshape(-1,20)
 assert (a[:,12:]==a[::3,12:].repeat(3,0)).all()
 data=bytearray(struct.pack('<I',len(a)))
 for col in a[:,:12].copy().view('<u4').T:
  keys,idx=np.unique(col,return_inverse=True)
  data+=struct.pack('<I',len(keys))+keys.tobytes()+idx.astype('<u2' if len(keys)<65536 else '<u4').tobytes()
  data+=bytes(-len(data)%4)
 data+=a[::3,12:].tobytes()
 return gzip.compress(data,compresslevel=6,mtime=0)
