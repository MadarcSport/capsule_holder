"use client";

import { Canvas } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Html,
  MeshReflectorMaterial,
  OrbitControls,
} from "@react-three/drei";
import { Suspense, useEffect, useRef } from "react";
import { NeutralToneMapping, ACESFilmicToneMapping } from "three";
import CapsuleHolder6 from "./CapsuleHolder6";
import type { Finish } from "./finishes";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

type Props = {
  finish: Finish;
  open: boolean;
  onToggle: () => void;
  reset: number;
  spin: boolean;
  dimensions: boolean;
};

function Product({
  finish,
  open,
  onToggle,
  dimensions,
}: Pick<Props, "finish" | "open" | "onToggle" | "dimensions">) {
  return (
    <group>
      {/* Center the GLB on the floor and rotate its -X drawer axis toward +Z. */}
      <group scale={0.025} rotation-y={Math.PI / 2}>
        <CapsuleHolder6
          finish={finish}
          position={[0, 32.06, 17.675]}
          open={open}
          onToggle={onToggle}
        />
      </group>
      {dimensions && (
        <>
          <Html position={[0, 0.12, 1.08]} center>
            <span className="dimension-tag">250 mm · depth</span>
          </Html>
          <Html position={[-1.42, 1.17, 0]} center>
            <span className="dimension-tag">205 mm · height</span>
          </Html>
          <Html position={[1.48, 0.15, 0]} center>
            <span className="dimension-tag">105 mm · width</span>
          </Html>
        </>
      )}
    </group>
  );
}

const CAMERA_POSITION = [4.1, 3.79, 5.95] as const;
const CAMERA_TARGET = [0, 1.15, 0.15] as const;
const POLAR_ANGLE = Math.atan2(
  Math.hypot(CAMERA_POSITION[0] - CAMERA_TARGET[0], CAMERA_POSITION[2] - CAMERA_TARGET[2]),
  CAMERA_POSITION[1] - CAMERA_TARGET[1],
);

function CameraControls({ reset, spin }: Pick<Props, "reset" | "spin">) {
  const controls = useRef<OrbitControlsImpl>(null);
  useEffect(() => {
    controls.current?.saveState();
  }, []);
  useEffect(() => {
    controls.current?.reset();
  }, [reset]);
  return (
    <OrbitControls
      ref={controls}
      makeDefault
      target={CAMERA_TARGET}
      enablePan={false}
      minDistance={3.5}
      maxDistance={12}
      minPolarAngle={POLAR_ANGLE}
      maxPolarAngle={POLAR_ANGLE}
      autoRotate={spin}
      autoRotateSpeed={1.3}
      enableDamping
    />
  );
}

const SHOW_FLOOR = false;
// const SHOW_FLOOR = true;

export default function Viewer(props: Props) {
  return (
    <div className="canvas-wrap" data-floor={SHOW_FLOOR}>
      <Canvas
        camera={{ position: CAMERA_POSITION, fov: 30 }}
        dpr={[1, 1.8]}
        shadows
        gl={{
          antialias: true,
          alpha: true,
          toneMapping: NeutralToneMapping,
        }}
        fallback={
          <div className="loading">
            WebGL is needed to view the 3D model. Try a hardware-accelerated
            browser.
          </div>
        }
      >
        {SHOW_FLOOR && <color attach="background" args={["#1c1c1c"]} />}
        <directionalLight position={[-5, -5, 11]} intensity={5} />
        {/* <directionalLight position={[3, 6, 4]} intensity={3} /> */}
        <directionalLight position={[-4, 3, -2]} intensity={1.4} />
        {/* <hemisphereLight intensity={6.5} /> */}
        <Suspense fallback={null}>
          <Environment
            // files="/lights/brown_photo.hdr"
            files="/lights/studio2.hdr"
            background={false}
            environmentIntensity={1.2}
          />
          <Product {...props} />
          {SHOW_FLOOR && (
            <mesh rotation-x={-Math.PI / 2} position-y={-0.002}>
              <planeGeometry args={[200, 200]} />
              <MeshReflectorMaterial
                color="#000000"
                metalness={0.25}
                roughness={0.62}
                mirror={0.9}
                resolution={1024}
                blur={[300, 100]}
                mixBlur={6}
                mixStrength={40}
                envMapIntensity={0.15}
              />
            </mesh>
          )}
          <ContactShadows
            position={[0, -0.001, 0]}
            opacity={0.35}
            scale={7}
            blur={2.5}
            far={3}
          />
        </Suspense>
        <CameraControls reset={props.reset} spin={props.spin} />
      </Canvas>
    </div>
  );
}
