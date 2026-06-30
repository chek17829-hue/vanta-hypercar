// ============================================================
// The R3F scene. Responsibilities:
//  - Studio reflection rig built from <Lightformer>s (no external HDR to load).
//  - Reflective floor + contact shadow to ground the car.
//  - Scroll-driven cinematic camera (keyframes lerped by page progress).
//  - Reveal: lights + fog ramp from darkness as you begin to scroll.
//  - Pointer-drag turntable (writes dragYaw to the store).
//  - Post: modest bloom (headlights/accents) + vignette.
// ============================================================
import { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, MeshReflectorMaterial, ContactShadows } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, SMAA } from '@react-three/postprocessing';
import { Car } from './Car';
import { useStore } from '../lib/store';

// camera keyframes — {progress, position, lookAt}
const CAM: { p: number; pos: [number, number, number]; look: [number, number, number] }[] = [
  { p: 0.0, pos: [4.4, 0.5, 4.8], look: [0, 0.05, 0] },   // hero, low front 3/4 in the dark
  { p: 0.16, pos: [0.1, 0.7, 6.6], look: [0, 0.25, 0] },  // side silhouette
  { p: 0.34, pos: [5.2, 2.6, 5.4], look: [0, 0.5, 0] },   // high 3/4 for the explode
  { p: 0.52, pos: [4.6, 1.0, 4.9], look: [0, 0.15, 0] },  // configurator hero
  { p: 0.7, pos: [-4.8, 0.8, 4.4], look: [0, 0.2, 0] },   // performance, rear 3/4
  { p: 0.86, pos: [4.9, 0.9, 4.7], look: [0, 0.2, 0] },   // reservation beauty shot
];

function sampleCam(p: number) {
  let a = CAM[0], b = CAM[0];
  for (let i = 0; i < CAM.length - 1; i++) {
    if (p >= CAM[i].p && p <= CAM[i + 1].p) { a = CAM[i]; b = CAM[i + 1]; break; }
    if (p > CAM[CAM.length - 1].p) { a = b = CAM[CAM.length - 1]; }
  }
  const span = b.p - a.p || 1;
  let t = (p - a.p) / span;
  t = Math.min(1, Math.max(0, t));
  t = t * t * (3 - 2 * t); // smoothstep
  const lerp3 = (u: number[], v: number[]) => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t, u[2] + (v[2] - u[2]) * t] as [number, number, number];
  return { pos: lerp3(a.pos, b.pos), look: lerp3(a.look, b.look) };
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function Rig() {
  const { camera } = useThree();
  const scroll = useStore((s) => s.scroll);
  const reduced = useStore((s) => s.reduced);
  const keyRef = useRef<THREE.DirectionalLight>(null);
  const spotL = useRef<THREE.SpotLight>(null);
  const spotR = useRef<THREE.SpotLight>(null);
  const fogRef = useRef<THREE.FogExp2>(null);
  const sp = useRef(0); // smoothed progress
  const lookAt = useRef(new THREE.Vector3());

  useFrame((_, dt) => {
    const target = scroll.value;
    sp.current += (target - sp.current) * Math.min(1, dt * (reduced ? 10 : 2.2));
    const p = sp.current;

    const { pos, look } = sampleCam(p);
    camera.position.lerp(new THREE.Vector3(...pos), Math.min(1, dt * 2.4));
    lookAt.current.lerp(new THREE.Vector3(...look), Math.min(1, dt * 2.4));
    camera.lookAt(lookAt.current);

    // reveal from darkness: key light + ambient fog clear as you scroll in
    const reveal = smooth(0.0, 0.16, p);
    if (keyRef.current) keyRef.current.intensity = 0.15 + reveal * 2.2;
    if (fogRef.current) fogRef.current.density = 0.16 - reveal * 0.105; // 0.16 -> 0.055
    // headlight spots blaze first, then settle
    const blaze = 6 + (1 - reveal) * 10;
    if (spotL.current) spotL.current.intensity = blaze;
    if (spotR.current) spotR.current.intensity = blaze;
  });

  return (
    <>
      <fogExp2 ref={fogRef} attach="fog" args={['#050506', 0.16]} />
      <ambientLight intensity={0.12} />
      <directionalLight ref={keyRef} position={[6, 8, 4]} intensity={0.3} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0002} />
      <directionalLight position={[-6, 4, -3]} intensity={0.5} color="#9fc4ff" />
      {/* headlight spots that wash the fog/ground during the reveal */}
      <spotLight ref={spotL} position={[5.5, 0.6, 0.7]} target-position={[12, 0, 0]} angle={0.5} penumbra={0.8} distance={20} color="#dff1ff" intensity={12} />
      <spotLight ref={spotR} position={[5.5, 0.6, -0.7]} target-position={[12, 0, 0]} angle={0.5} penumbra={0.8} distance={20} color="#dff1ff" intensity={12} />
    </>
  );
}

// horizontal pointer-drag => turntable yaw (desktop + touch), bounded
function useDragYaw() {
  const { gl } = useThree();
  const setDragYaw = useStore((s) => s.setDragYaw);
  useEffect(() => {
    const el = gl.domElement;
    let dragging = false;
    let lastX = 0;
    let yaw = 0;
    const down = (e: PointerEvent) => { dragging = true; lastX = e.clientX; };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      yaw += (e.clientX - lastX) * 0.006;
      yaw = Math.max(-Math.PI, Math.min(Math.PI, yaw));
      lastX = e.clientX;
      setDragYaw(yaw);
    };
    const up = () => { dragging = false; };
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => {
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
  }, [gl, setDragYaw]);
}

export function Experience() {
  useDragYaw();
  const reduced = useStore((s) => s.reduced);

  // studio reflection rig — emissive panels the clearcoat picks up
  const env = useMemo(
    () => (
      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#050506']} />
        <Lightformer intensity={1.4} position={[0, 5, -2]} scale={[8, 3, 1]} color="#ffffff" />
        <Lightformer intensity={0.9} position={[-4, 2, 2]} scale={[2, 6, 1]} color="#9fc4ff" />
        <Lightformer intensity={0.7} position={[4, 1.5, 2]} scale={[2, 6, 1]} color="#ffd7c2" />
        <Lightformer intensity={0.5} position={[0, 1, 5]} scale={[10, 2, 1]} color="#ff6a3d" />
      </Environment>
    ),
    [],
  );

  return (
    <>
      <Rig />
      {env}

      <Car />

      {/* reflective floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.36, 0]}>
        <planeGeometry args={[60, 60]} />
        <MeshReflectorMaterial
          resolution={reduced ? 256 : 512}
          mixBlur={1}
          mixStrength={6}
          blur={[400, 100]}
          roughness={0.85}
          depthScale={1.1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.3}
          color="#050506"
          metalness={0.6}
          mirror={0}
        />
      </mesh>
      <ContactShadows position={[0, -0.35, 0]} opacity={0.6} scale={14} blur={2.6} far={4} color="#000000" />

      {!reduced && (
        <EffectComposer multisampling={0} enableNormalPass={false}>
          <Bloom mipmapBlur intensity={0.55} luminanceThreshold={0.62} luminanceSmoothing={0.2} radius={0.6} />
          <Vignette eskil={false} offset={0.32} darkness={0.7} />
          <SMAA />
        </EffectComposer>
      )}
    </>
  );
}
