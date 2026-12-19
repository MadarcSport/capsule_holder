'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, Html, OrbitControls, useGLTF } from '@react-three/drei';
import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Color, MeshPhysicalMaterial, MathUtils, Mesh, MeshStandardMaterial, Object3D } from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';

type Props = {color:string;open:boolean[];onToggle:(index:number)=>void;reset:number;spin:boolean;dimensions:boolean};
const MODEL = '/models/capsule-holder.glb?v=2';

function Product({color,open,onToggle,dimensions}: Pick<Props,'color'|'open'|'onToggle'|'dimensions'>) {
  const {scene} = useGLTF(MODEL);
  const model = useMemo(()=>{
    const copy=scene.clone(true);
    const materialMap=new Map<MeshStandardMaterial,MeshStandardMaterial>();
    copy.traverse(object=>{if(object instanceof Mesh && object.material instanceof MeshStandardMaterial){const original=object.material;let cloned=materialMap.get(original);if(!cloned){cloned=original.name==='Glass'?new MeshPhysicalMaterial({color:'#eff7ff',roughness:0.065,metalness:0,transmission:0.94,thickness:0.045,ior:1.48,envMapIntensity:1.6,side:2}):original.clone();materialMap.set(original,cloned);}object.material=cloned;object.castShadow=true;object.receiveShadow=true;}});
    return copy;
  },[scene]);
  const drawers=useMemo(()=>Array.from({length:4},(_,i)=>model.getObjectByName(`Drawer_${i+1}`)),[model]);
  const body=useMemo(()=>{let material:MeshStandardMaterial|undefined;model.traverse(object=>{if(object instanceof Mesh && object.material instanceof MeshStandardMaterial && object.material.name==='HolderFinish') material=object.material;});return material;},[model]);
  const goal=useMemo(()=>new Color(),[]);
  useFrame((_,dt)=>{if(body)body.color.lerp(goal.set(color),1-Math.exp(-dt*9));drawers.forEach((drawer,i)=>{if(drawer)drawer.position.z=MathUtils.damp(drawer.position.z,open[i]?0.81:0,11,dt);});});
  const drawerIndex=(node:Object3D)=>{let current:Object3D|null=node;while(current){const match=current.name.match(/^Drawer_([1-4])$/);if(match)return Number(match[1])-1;current=current.parent;}return -1;};
  return <group><primitive object={model} onClick={(event: {object:Object3D;stopPropagation:()=>void;delta:number})=>{const i=drawerIndex(event.object);if(i>=0 && event.delta<6){event.stopPropagation();onToggle(i);}}} onPointerMove={(e:{object:Object3D})=>{document.body.style.cursor=drawerIndex(e.object)>=0?'pointer':'grab';}} onPointerOut={()=>{document.body.style.cursor='';}}/>
    {dimensions && <><Html position={[0,0.12,1.08]} center><span className="dimension-tag">250 mm · depth</span></Html><Html position={[-1.42,1.17,0]} center><span className="dimension-tag">205 mm · height</span></Html><Html position={[1.48,0.15,0]} center><span className="dimension-tag">105 mm · width</span></Html></>}
  </group>;
}

function CameraControls({reset,spin}:Pick<Props,'reset'|'spin'>){const controls=useRef<OrbitControlsImpl>(null);useEffect(()=>{controls.current?.reset();},[reset]);return <OrbitControls ref={controls} makeDefault target={[0,1.25,0.12]} enablePan={false} minDistance={3.5} maxDistance={12} minPolarAngle={0.25} maxPolarAngle={Math.PI/2-0.03} autoRotate={spin} autoRotateSpeed={1.3} enableDamping/>;}

export default function Viewer(props:Props){return <div className="canvas-wrap"><Canvas camera={{position:[4.1,3.79,5.95],fov:30}} dpr={[1,1.8]} shadows gl={{antialias:true,alpha:true}} fallback={<div className="loading">WebGL is needed to view the 3D model. Try a hardware-accelerated browser.</div>}>
  <ambientLight intensity={0.7}/><directionalLight position={[3,6,4]} intensity={3}/><directionalLight position={[-4,3,-2]} intensity={1.4}/>
  <Suspense fallback={<Html center><span className="loading">Loading model·</span></Html>}><Environment resolution={256}>
    <mesh><sphereGeometry args={[20,32,16]}/><meshBasicMaterial color="#656977" side={1}/></mesh>
    <Lightformer position={[-4,3,4]} rotation={[0,Math.PI*0.75,0]} scale={[2,9,1]} intensity={5}/>
    <Lightformer position={[4,1,3]} rotation={[0,-2.2,0]} scale={[1,8,1]} intensity={4}/>
    <Lightformer position={[0,5,0]} rotation={[Math.PI/2,0,0]} scale={[8,5,1]} intensity={3}/>
    <Lightformer position={[0,-1,6]} rotation={[0,Math.PI,0]} scale={[9,2,1]} intensity={1.7}/>
    <Lightformer position={[1,3,-4]} scale={[6,1,1]} intensity={4}/>
  </Environment><Product {...props}/><ContactShadows position={[0,-0.01,0]} opacity={0.35} scale={7} blur={2.5} far={3}/></Suspense><CameraControls reset={props.reset} spin={props.spin}/>
  </Canvas></div>;}

useGLTF.preload(MODEL);

