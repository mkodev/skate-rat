import json,struct,sys,io,os
import numpy as np
from PIL import Image
def load(f):
  d=open(f,'rb').read(); n=struct.unpack('<I',d[12:16])[0]; j=json.loads(d[20:20+n]); b=d[20+n+8:]; return j,b
T={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}; C={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(j,b,i):
  a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; t=np.dtype(T[a['componentType']]); c=C[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); s=v.get('byteStride',0)
  if s and s!=t.itemsize*c: r=np.stack([np.frombuffer(b,t,c,o+k*s) for k in range(a['count'])])
  else: r=np.frombuffer(b,t,a['count']*c,o).reshape(-1,c)
  if a.get('normalized'): r=r.astype('f4')/np.iinfo(t).max
  return r
def nodeM(n):
  if 'matrix' in n: return np.array(n['matrix'],'f8').reshape(4,4).T
  m=np.eye(4); x,y,z,w=n.get('rotation',[0,0,0,1]); s=n.get('scale',[1,1,1])
  R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]); m[:3,:3]=R*np.array(s); m[:3,3]=n.get('translation',[0,0,0]); return m
def worlds(j):
  W={}
  def go(i,p): W[i]=p@nodeM(j['nodes'][i]); [go(c,W[i]) for c in j['nodes'][i].get('children',[])]
  for r in j['scenes'][j.get('scene',0)]['nodes']: go(r,np.eye(4))
  return W
if __name__=='__main__':
  name,size,q=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); j,b=load(f'glb/{name}.glb'); W=worlds(j); out={}; 
  i=[k for k,n in enumerate(j['nodes']) if 'mesh' in n][0]; n=j['nodes'][i]; P=j['meshes'][n['mesh']]['primitives']; print(len(P),[list(p['attributes']) for p in P]); p=P[0]; A=p['attributes']
  pos=acc(j,b,A['POSITION']).astype('f8'); nor=acc(j,b,A['NORMAL']).astype('f8'); uv=acc(j,b,A['TEXCOORD_0']).astype('f4'); idx=acc(j,b,p['indices']).ravel().astype('<u2')
  extra={}
  if 'skin' in n:
    s=j['skins'][n['skin']]; ib=acc(j,b,s['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1); M=np.stack([W[k]@ib[q2] for q2,k in enumerate(s['joints'])]); J=acc(j,b,A['JOINTS_0']).astype(int); w=acc(j,b,A['WEIGHTS_0']).astype('f8'); w/=w.sum(1,keepdims=True)
    X=(M[J]*w[...,None,None]).sum(1); pos=np.einsum('nij,nj->ni',X,np.c_[pos,np.ones(len(pos))])[:,:3]; nor=np.einsum('nij,nj->ni',X[:,:3,:3],nor)
    names=[j['nodes'][k]['name'] for k in s['joints']]; extra={'bones':{names[q2]:[round(float(v),4) for v in W[k][:3,3]] for q2,k in enumerate(s['joints'])}}; out['skin']=(J.astype('u1'),w); extra['names']=names
  else: m=W[i]; pos=(np.c_[pos,np.ones(len(pos))]@m.T)[:,:3]; nor=nor@m[:3,:3].T
  nor/=np.linalg.norm(nor,axis=1,keepdims=True)+1e-9
  os.makedirs('out/art',exist_ok=True); h={'n':len(pos),'i':len(idx),**extra}; body=pos.astype('<f4').tobytes()+uv.astype('<f4').tobytes()+(nor*127).round().astype('i1').tobytes()+b'\0'*((-3*len(pos))%4)
  if 'skin' in out: body+=out['skin'][0].tobytes()+(out['skin'][1]*255).round().astype('u1').tobytes(); h['skin']=1
  body+=idx.tobytes(); hd=json.dumps(h).encode(); hd+=b' '*((-len(hd))%4); open(f'out/art/{name}.bin','wb').write(struct.pack('<I',len(hd))+hd+body)
  m=j['materials'][p['material']]; t=m['pbrMetallicRoughness']['baseColorTexture']['index']; im=j['images'][j['textures'][t]['source']]; v=j['bufferViews'][im['bufferView']]; o=v.get('byteOffset',0); I=Image.open(io.BytesIO(b[o:o+v['byteLength']])).convert('RGB'); I.save(f'raw/{name}_tex.png'); I.resize((size,size),3).save(f'out/art/{name}.jpg',quality=q); print(name,I.size,pos.min(0),pos.max(0),h)
