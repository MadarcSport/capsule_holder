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

def triangle_mesh(name, triangles, mat):
    pos=[];norm=[];indices=[];unique={}
    for a,b,c in triangles:
        u=[b[i]-a[i] for i in range(3)];v=[c[i]-a[i] for i in range(3)]
        n=(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]);l=math.sqrt(sum(i*i for i in n))
        if l<1e-10:continue
        normal=tuple(round(i/l,5) for i in n)
        for vertex in (a,b,c):
            key=tuple(round(v,6) for v in vertex)+normal
            if key not in unique:
                unique[key]=len(pos);pos.append(vertex);norm.append(normal)
            indices.append(unique[key])
    p=array(pos,5126,3,34962);n=array(norm,5126,3,34962);ix=array(indices,5123,1,34963)
    meshes.append({'name':name,'primitives':[{'attributes':{'POSITION':p,'NORMAL':n},'indices':ix,'material':mat}]});return len(meshes)-1

def node(name, mesh=None, translation=None, children=None):
    n={'name':name}
    if mesh is not None:n['mesh']=mesh
    if translation is not None:n['translation']=translation
    if children is not None:n['children']=children
    nodes.append(n);return len(nodes)-1

def rounded(name,w,d,r,low,high,mat,slope=0):
    outline=[]
    r=min(r,w/2-.001,d/2-.001)
    for cx,cz,start in [(w/2-r,d/2-r,0),(-w/2+r,d/2-r,90),(-w/2+r,-d/2+r,180),(w/2-r,-d/2+r,270)]:
        for j in range(5):
            a=math.radians(start+j*22.5);outline.append((cx+r*math.cos(a),cz+r*math.sin(a)))
    b=[(x,low,z) for x,z in outline];t=[(x,high+slope*x,z) for x,z in outline];tris=[]
    for i in range(len(b)):
        j=(i+1)%len(b);tris.extend([((0,low,0),b[i],b[j]),((0,high,0),t[j],t[i]),(b[i],t[i],t[j]),(b[i],t[j],b[j])])
    return triangle_mesh(name,tris,mat)

def lathe(name, profile, mat, count=32):
    rings=[[(r*math.cos(i*2*math.pi/count),y,r*math.sin(i*2*math.pi/count)) for i in range(count)] for r,y in profile];tris=[]
    for k in range(len(rings)-1):
        a,b=rings[k],rings[k+1]
        for i in range(count):
            j=(i+1)%count;tris.extend([(a[i],b[i],b[j]),(a[i],b[j],a[j])])
    return triangle_mesh(name,tris,mat)

def box(name,w,d,r,y0,y1,mat,at=None,slope=0):
    return node(name,rounded(name,w,d,r,y0,y1,mat,slope),at)

root=[]
# Shell is a U-shaped cabinet, with actual open slots on the long side (+Z).
root += [box('Weighted base',2.50,1.05,.16,.025,.105,shell),
         box('Rear panel',2.45,.12,.055,.10,1.755,shell,[0,0,-.455],-.12),
         box('Left rounded end',.15,1.05,.074,.08,1.94,shell,[-1.175,0,0]),
         box('Right rounded end',.15,1.05,.074,.08,1.67,shell,[1.175,0,0]),
         box('Sloped upper shell',2.50,1.05,.16,1.61,1.90,shell,slope=-.12),
         box('Upper graphite surface',2.33,.89,.16,1.90,1.925,dark,slope=-.12)]
# Four individual tray nodes; click or animate the parent by name.
floor=rounded('Tray floor',2.16,.83,.05,0,.026,dark)
face=rounded('Silver face',2.18,.065,.028,.015,.345,silver)
back=rounded('Tray back',2.16,.045,.02,.025,.12,dark)
side=rounded('Tray side',.033,.80,.015,.025,.12,dark)
capsule_shapes=[lathe('Capsule',[(0,0),(.116,0),(.125,.025),(.175,.255),(.185,.27),(.185,.286),(0,.286)],m,24) for m in caps]
foil_shape=lathe('Foil lid',[(0,.287),(.172,.287),(.172,.291),(0,.291)],foil,24)
for i in range(4):
    children=[node('Tray',floor),node('Silver drawer front',face,[0,0,.43]),node('Back wall',back,[0,0,-.39]),node('Side wall',side,[-1.06,0,0]),node('Side wall',side,[1.06,0,0])]
    for col in range(5):
        for row in range(2):
            p=[(col-2)*.42,.03,(row-.5)*.42]
            children.extend([node('Coffee capsule',capsule_shapes[(i+col+row)%len(caps)],p),node('Foil seal',foil_shape,p)])
    root.append(node('Drawer_'+str(i+1),translation=[0,1.235-i*.37,0],children=children))

# Three level cup rests above the sloped cosmetic top. Recesses have a dark rim.
pad=lathe('Cup support',[(0,0),(.31,0),(.32,.02),(.32,.045),(.265,.045),(.265,.018),(0,.018)],rubber)
cup=lathe('Espresso glass',[(0,0),(.18,0),(.205,.035),(.224,.10),(.275,.35),(.302,.56),(.31,.60),(.302,.62),(.287,.61),(.28,.55),(.254,.35),(.201,.12),(.17,.065),(0,.065)],glass,40)
for i,x in enumerate([-.76,0,.76]):
    y=1.925-.12*x
    root.extend([node('Cup rest '+str(i+1),pad,[x,y,0]),node('Espresso glass '+str(i+1),cup,[x,y+.018,0])])
for x in [-.95,.95]:
    for z in [-.35,.35]: root.append(box('Rubber foot',.24,.24,.1,0,.032,rubber,[x,0,z]))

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

