"""Generate a procedural, editable GLB without third-party Python packages.
Scene units: 1 unit = 100 mm. X is product depth, +Z is drawer travel.
This is a product visualization, not production CAD.
"""
import base64, json, math, struct, sys
from pathlib import Path

data = bytearray()
views, accessors, meshes, nodes, materials = [], [], [], [], []

def material(name, color, metallic=0, roughness=.35, alpha=1):
    m = {"name":name,"pbrMetallicRoughness":{"baseColorFactor":[*color,alpha],"metallicFactor":metallic,"roughnessFactor":roughness}}
    if alpha < 1: m.update(alphaMode="BLEND",doubleSided=True)
    materials.append(m); return len(materials)-1

shell=material('HolderFinish',[.92,.58,.02],.22,.25)
silver=material('BrushedSilver',[.63,.66,.69],.78,.32)
dark=material('Graphite',[.035,.04,.045],.15,.42)
rubber=material('Silicone',[.025,.028,.03],0,.7)
glass=material('Glass',[.82,.91,.98],0,.12,.26)
foil=material('CapsuleFoil',[.78,.80,.83],.85,.22)
caps=[material('Coffee_'+str(i),c,.65,.25) for i,c in enumerate([[.04,.19,.65],[.05,.48,.23],[.88,.45,.035],[.63,.025,.04],[.21,.13,.06],[.35,.10,.46]])]

def array(values, typ, components, target):
    while len(data)%4: data.append(0)
    off=len(data); flat=[v for row in values for v in row] if components>1 else values
    fmt='f' if typ==5126 else 'H'; data.extend(struct.pack('<'+fmt*len(flat),*flat))
    views.append({'buffer':0,'byteOffset':off,'byteLength':len(data)-off,'target':target})
    a={'bufferView':len(views)-1,'componentType':typ,'count':len(values),'type':{1:'SCALAR',3:'VEC3'}[components]}
    if components==3: a.update(min=[min(v[i] for v in values) for i in range(3)],max=[max(v[i] for v in values) for i in range(3)])
    accessors.append(a); return len(accessors)-1

def node(name, mesh=None, translation=None, children=None):
    n={'name':name}
    if mesh is not None:n['mesh']=mesh
    if translation is not None:n['translation']=translation
    if children is not None:n['children']=children
    nodes.append(n);return len(nodes)-1

from math import sin, cos, pi, sqrt
root=[]
materials[shell]['pbrMetallicRoughness'].update(baseColorFactor=[.012,.075,.41,1],metallicFactor=.48,roughnessFactor=.205)
materials[silver]['pbrMetallicRoughness'].update(metallicFactor=.81,roughnessFactor=.245)
materials[glass]['pbrMetallicRoughness'].update(baseColorFactor=[.67,.79,.9,.29],roughnessFactor=.065)

# Each strip follows the perimeter counterclockwise in XZ, bottom to top.
def loft(name,mat,rows,loop=True):
    w=len(rows[0]); points=sum(rows,[]); indices=[]
    normals=[[0.,0.,0.] for p in points]
    for j in range(len(rows)-1):
        for i in range(w if loop else w-1):
            a=j*w+i;b=j*w+(i+1)%w
            for ids in [(a,a+w,b+w),(a,b+w,b)]:
                p,q,r=[points[k] for k in ids]
                x,y,z=[u-v for u,v in zip(q,p)]
                X,Y,Z=[u-v for u,v in zip(r,p)]
                n=(y*Z-z*Y,z*X-x*Z,x*Y-y*X)
                length=math.hypot(*n)
                if length<1e-12:continue
                indices.extend(ids)
                for k in ids:
                    for m in range(3):normals[k][m]+=n[m]/length
    normals=[tuple(v/math.hypot(*n) for v in n) if any(n) else (0,1,0) for n in normals]
    prim={'attributes':{'POSITION':array(points,5126,3,34962),'NORMAL':array(normals,5126,3,34962)},'indices':array(indices,5123,1,34963),'material':mat}
    meshes.append({'name':name,'primitives':[prim]})
    return len(meshes)-1

def turn(name,mat,profile,n=48):
    return loft(name,mat,[[(r*cos(i*2*pi/n),y,r*sin(i*2*pi/n)) for i in range(n)] for r,y in profile])

def place(name,mesh,x=0,y=0,z=0):
    root.append(node(name,mesh,[x,y,z]))

# The front is a shallow arc blending into two tall oval end caps.
def arc(x):return .525-.095*x*x
def top(x):return 1.886-.124*x+.006*x*x
front=[(1.04-i*2.08/36,arc(1.04-i*2.08/36)) for i in range(37)]
def end(t):
    return (1.04+.21*cos(t),-.024+(.024+arc(1.04))*sin(t))
edge=[(-x,z) for x,z in [end(pi/2-i*pi/32) for i in range(33)]]
edge+=[(x,-.048-z) for x,z in reversed(front[1:-1])]
edge+=[end(-pi/2+i*pi/32) for i in range(33)]
outline=front[:-1]+edge[:-1]
def ring(h,s=1,curve=outline):
    return [(x*s,h(x*s) if callable(h) else h,z*s) for x,z in curve]
def lid(name,mat,profile):
    place(name,loft(name,mat,[ring(h,s) for h,s in profile]))
lid('Inset foot',rubber,[(0,0),(0,.95),(.009,.98),(.035,.98),(.035,0)])
lid('Rolled plinth',shell,[(.023,0),(.023,.965),(.026,.987),(.036,1),(.061,1),(.072,.99),(.072,0)])
place('Continuous wrap',loft('Wrap',shell,[ring(.052,1,edge),ring(1.58,1,edge)],False))
place('Inner liner',loft('Liner',dark,[ring(1.58,.994,edge),ring(.06,.994,edge)],False))
for s in (-1,1):
    path=[(s*1.04,arc(1.04)),(s*1.034,.414),(s*1.034,-.41)]
    if s<0:path.reverse()
    place('Return',loft('Return',shell,[ring(.062,1,path),ring(1.58,1,path)],False))
lid('Swept crown',shell,[(1.576,0),(1.576,.991),(1.581,1),(lambda x:top(x)-.025,1),(lambda x:top(x)-.008,.996),(top,.985),(top,.959),(lambda x:top(x)-.008,.952),(lambda x:top(x)-.04,.952)])
lid('Inset deck',dark,[(lambda x:top(x)-.033,.956),(lambda x:top(x)-.025,.953),(lambda x:top(x)-.025,0)])
# Curved fascia with a narrow polished roll along both edges.
def bow(y,offset,width=1.026):
    return [(x,y,arc(x)+offset) for x in [width*(1-i/20) for i in range(41)]]
profile=[(.012,-.035),(.012,-.007),(.015,.002),(.022,.007),(.034,.009),(.333,.009),(.345,.007),(.352,.002),(.355,-.007),(.355,-.035),(.012,-.035)]
face=loft('Convex satin front',silver,[bow(y,z) for y,z in profile],False)
ends=[]
for sign in [-1,1]:
    x=sign*1.026
    perimeter=[(x,y,arc(x)+z) for y,z in profile[:-1]]
    if sign<0:perimeter.reverse()
    ends.append(loft('Edge closure',silver,[perimeter,[(x,.18,arc(x)-.01)]*len(perimeter)]))
def trayrow(y,w,back,lip):
    pts=[(x,y,arc(x)+lip) for x in [w*(1-i/20) for i in range(41)]]
    return pts+[(-w,y,back),(w,y,back)]
tray=loft('Tray',dark,[trayrow(0,0,0,-.525),trayrow(0,1.022,-.409,-.026),trayrow(.035,1.022,-.409,-.026),trayrow(.036,0,0,-.525)])
walls=loft('Side rails',silver,[trayrow(y,w,b,-.035) for y,w,b in [(.01,1.024,-.417),(.187,1.024,-.417),(.191,1.022,-.414),(.191,1.008,-.40),(.035,1.008,-.40)]])
pod=turn('Capsule body',dark,[(0,0),(.107,0),(.123,.018),(.167,.25),(.175,.26)],24)
rim=turn('Rolled foil',foil,[(.165,.25),(.182,.254),(.185,.26),(.183,.269),(.17,.271)],32)
seal=turn('Embossed seal',caps[0],[(.175,.265),(.174,.272),(.16,.276),(.135,.276),(.127,.273),(.12,.276),(.052,.276),(.045,.274),(0,.274)],32)
seals=[seal]
for m in caps[1:]:
    meshes.append({'name':'Colored foil','primitives':[dict(meshes[seal]['primitives'][0],material=m)]})
    seals.append(len(meshes)-1)
for i in range(4):
    items=[node('Fascia',face),node('Floor',tray),node('Sides',walls)]
    items.extend(node('End trim',m) for m in ends)
    for j in range(5):
        for k in range(2):
            pos=[(j-2)*.399,.038,.194-k*.394]
            items.extend([node('Coffee capsule',pod,pos),node('Lip',rim,pos),node('Seal',seals[(j+i+1)%6],pos)])
    root.append(node('Drawer_'+str(i+1),translation=[0,1.207-i*.375,0],children=items))

seat=turn('Recessed well',rubber,[(0,-.079),(.29,-.079),(.314,-.065),(.317,.002),(.309,.006),(.282,.006),(.268,0),(.26,-.026),(0,-.026)])
cup=turn('Tapered tumbler',glass,[(0,0),(.148,0),(.173,.006),(.183,.017),(.188,.047),(.197,.065),(.222,.089),(.251,.131),(.276,.189),(.292,.26),(.302,.37),(.307,.55),(.306,.574),(.302,.578),(.295,.578),(.292,.572),(.29,.375),(.278,.265),(.258,.19),(.231,.138),(.199,.105),(.167,.09),(.126,.083),(0,.083)],64)
for i,x in enumerate([-.79,0,.79]):
    y=top(x)+.009
    place('Cup rest '+str(i+1),seat,x,y)
    place('Espresso glass '+str(i+1),cup,x,y-.025)

gltf={'asset':{'version':'2.0','generator':'Forma procedural model generator'},'scene':0,'scenes':[{'nodes':root}],'nodes':nodes,'meshes':meshes,'materials':materials,'accessors':accessors,'bufferViews':views,'buffers':[{'byteLength':len(data)}]}
js=json.dumps(gltf,separators=(',',':')).encode();js+=b' '*((-len(js))%4);data.extend(b'\0'*((-len(data))%4))
glb=struct.pack('<4sII',b'glTF',2,12+8+len(js)+8+len(data))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(data),b'BIN\0')+data
if len(sys.argv)>1 and sys.argv[1]=='--base64':
    encoded=base64.b64encode(glb).decode();start=int(sys.argv[2]);size=int(sys.argv[3]);print(encoded[start:start+size])
elif len(sys.argv)>1 and sys.argv[1]=='--info':
    print(json.dumps({'bytes':len(glb),'base64Length':len(base64.b64encode(glb)),'nodes':len(nodes),'meshes':len(meshes),'drawerNames':[n['name'] for n in nodes if n['name'].startswith('Drawer_')]}))
else:
    path=Path(__file__).resolve().parents[1]/'public/models/capsule-holder.glb';path.parent.mkdir(parents=True,exist_ok=True);path.write_bytes(glb)
    print(f'Wrote {path.name}: {len(glb):,} bytes, {len(nodes)} nodes, {len(meshes)} meshes')

