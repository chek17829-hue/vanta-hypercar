// ============================================================
// VANTA — procedural hypercar.
// Body is an EXTRUDED side-profile (reads like a car, not a box).
// Aero parts (splitter / wing / diffuser / pods) are separate groups so
// they can (a) switch to carbon and (b) fly apart in the exploded view.
// All staging (reveal / explode / turntable) is derived from the global
// scroll value inside useFrame — no React re-renders per frame.
//
// Axes: car length = X (front +X), width = Z (±Z left/right), height = Y.
// ============================================================
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useStore } from '../lib/store';
import { PaintMaterial } from './PaintMaterial';
import { Wheel } from './Wheel';

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// build the closed side-profile of the lower body and extrude it across the width
function useBodyGeometry() {
  return useMemo(() => {
    const s = new THREE.Shape();
    const pts: [number, number][] = [
      [-2.1, 0.34],
      [-2.1, 0.82],
      [-1.6, 0.88],
      [1.25, 0.84],
      [1.95, 0.66],
      [2.16, 0.52],
      [2.12, 0.36],
      [1.7, 0.3],
      [-2.0, 0.3],
    ];
    s.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
    s.closePath();
    const depth = 1.86;
    const g = new THREE.ExtrudeGeometry(s, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.06,
      bevelSegments: 4,
      curveSegments: 6,
    });
    g.translate(0, 0, -depth / 2); // centre across width
    g.computeVertexNormals();
    return g;
  }, []);
}

// the tinted glass canopy (separate, narrower, sits on the beltline)
function useCanopyGeometry() {
  return useMemo(() => {
    const s = new THREE.Shape();
    const pts: [number, number][] = [
      [-0.95, 0.84],
      [-0.62, 1.14],
      [0.15, 1.17],
      [0.62, 0.94],
      [0.7, 0.84],
    ];
    s.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
    s.closePath();
    const depth = 1.4;
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3, curveSegments: 5 });
    g.translate(0, 0, -depth / 2);
    g.computeVertexNormals();
    return g;
  }, []);
}

type PartProps = { dir: [number, number, number]; children: React.ReactNode };

export function Car() {
  const group = useRef<THREE.Group>(null);
  const bodyGeo = useBodyGeometry();
  const canopyGeo = useCanopyGeometry();

  // refs to the parts that explode + their direction vectors
  const partRefs = useRef<{ ref: THREE.Group; dir: THREE.Vector3 }[]>([]);
  partRefs.current = [];
  const register =
    (dir: [number, number, number]) =>
    (g: THREE.Group | null) => {
      if (g && !partRefs.current.find((p) => p.ref === g))
        partRefs.current.push({ ref: g, dir: new THREE.Vector3(...dir) });
    };

  const headRef = useRef<THREE.MeshStandardMaterial>(null);
  const tailRef = useRef<THREE.MeshStandardMaterial>(null);

  const scroll = useStore((s) => s.scroll);
  const reduced = useStore((s) => s.reduced);
  const explodeRef = useRef(0);
  const yawRef = useRef(0);

  useFrame((_, dt) => {
    const p = scroll.value;
    // explode: rise through the engineering chapter, re-assemble for the configurator
    const target = smooth(0.34, 0.46, p) * (1 - smooth(0.5, 0.6, p));
    explodeRef.current += (target - explodeRef.current) * Math.min(1, dt * 4);
    const ex = explodeRef.current;
    for (const { ref, dir } of partRefs.current) {
      ref.position.lerp(dir.clone().multiplyScalar(ex), Math.min(1, dt * 6));
    }

    // reveal: headlights ignite early, taillight a touch later
    if (headRef.current) headRef.current.emissiveIntensity = THREE.MathUtils.lerp(headRef.current.emissiveIntensity, 0.4 + smooth(0.015, 0.12, p) * 5.5, dt * 3);
    if (tailRef.current) tailRef.current.emissiveIntensity = THREE.MathUtils.lerp(tailRef.current.emissiveIntensity, 0.2 + smooth(0.05, 0.16, p) * 3.5, dt * 3);

    // turntable: gentle auto-rotate during the configurator chapter + user drag
    const drag = useStore.getState().dragYaw;
    const auto = reduced ? 0 : smooth(0.5, 0.62, p) * (1 - smooth(0.86, 1, p)) * 0.25;
    yawRef.current += auto * dt;
    if (group.current) group.current.rotation.y = yawRef.current + drag;
  });

  return (
    <group ref={group} position={[0, -0.35, 0]}>
      {/* ---- main body (painted) ---- */}
      <group ref={register([0, 0.06, 0])}>
        <mesh geometry={bodyGeo} castShadow receiveShadow>
          <PaintMaterial />
        </mesh>
        {/* a darker lower sill to ground the body */}
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[3.9, 0.06, 1.9]} />
          <meshStandardMaterial color="#070708" roughness={0.8} metalness={0.2} />
        </mesh>
        {/* headlight blades (emissive, ignite on reveal) */}
        {[-0.62, 0.62].map((z) => (
          <mesh key={z} position={[2.02, 0.6, z]} rotation={[0, 0, -0.3]}>
            <boxGeometry args={[0.18, 0.05, 0.42]} />
            <meshStandardMaterial ref={z > 0 ? headRef : undefined} color="#dff3ff" emissive="#bfe6ff" emissiveIntensity={0.4} toneMapped={false} />
          </mesh>
        ))}
        {/* taillight bar */}
        <mesh position={[-2.12, 0.74, 0]}>
          <boxGeometry args={[0.05, 0.05, 1.5]} />
          <meshStandardMaterial ref={tailRef} color="#ff3b1f" emissive="#ff3b1f" emissiveIntensity={0.2} toneMapped={false} />
        </mesh>
        {/* VANTA light signature down the nose */}
        <mesh position={[1.4, 0.86, 0]}>
          <boxGeometry args={[1.4, 0.012, 0.02]} />
          <meshStandardMaterial color="#ff5e2b" emissive="#ff5e2b" emissiveIntensity={1.2} toneMapped={false} />
        </mesh>
      </group>

      {/* ---- glass canopy ---- */}
      <group ref={register([0, 1.4, 0])}>
        <mesh geometry={canopyGeo}>
          <meshPhysicalMaterial color="#05080a" metalness={0} roughness={0.05} transmission={0.6} thickness={0.4} transparent opacity={0.75} envMapIntensity={1.5} />
        </mesh>
      </group>

      {/* ---- front splitter (carbon-able) ---- */}
      <group ref={register([0, -0.6, 1.5])}>
        <mesh position={[2.0, 0.32, 0]}>
          <boxGeometry args={[0.5, 0.05, 1.95]} />
          <PaintMaterial carbon />
        </mesh>
      </group>

      {/* ---- rear wing (carbon-able) ---- */}
      <group ref={register([0, 1.3, -1.3])}>
        {[-0.7, 0.7].map((z) => (
          <mesh key={z} position={[-2.0, 0.95, z]}>
            <boxGeometry args={[0.25, 0.36, 0.05]} />
            <PaintMaterial carbon />
          </mesh>
        ))}
        <mesh position={[-2.05, 1.18, 0]} rotation={[0.12, 0, 0]}>
          <boxGeometry args={[0.5, 0.04, 1.7]} />
          <PaintMaterial carbon />
        </mesh>
      </group>

      {/* ---- rear diffuser (carbon-able) ---- */}
      <group ref={register([0, -0.5, -1.5])}>
        <mesh position={[-2.0, 0.34, 0]}>
          <boxGeometry args={[0.5, 0.26, 1.7]} />
          <PaintMaterial carbon />
        </mesh>
      </group>

      {/* ---- side intakes (carbon-able) ---- */}
      {[-1, 1].map((s) => (
        <group key={s} ref={register([0, 0, s * 1.5])}>
          <mesh position={[-0.5, 0.56, s * 0.96]} rotation={[0, 0, 0.1]}>
            <boxGeometry args={[1.5, 0.34, 0.12]} />
            <PaintMaterial carbon />
          </mesh>
        </group>
      ))}

      {/* ---- engine (revealed in the exploded view) ---- */}
      <group ref={register([0, 0.9, -1.0])}>
        <mesh position={[-1.4, 0.62, 0]}>
          <boxGeometry args={[1.0, 0.5, 1.0]} />
          <meshStandardMaterial color="#1a1c20" metalness={0.95} roughness={0.35} />
        </mesh>
        <mesh position={[-1.4, 0.92, 0]}>
          <boxGeometry args={[0.8, 0.12, 0.8]} />
          <meshStandardMaterial color="#ff5e2b" emissive="#ff5e2b" emissiveIntensity={0.5} metalness={0.6} roughness={0.4} toneMapped={false} />
        </mesh>
      </group>

      {/* ---- monocoque floor (drops in the exploded view) ---- */}
      <group ref={register([0, -1.3, 0])}>
        <mesh position={[0, 0.26, 0]}>
          <boxGeometry args={[3.6, 0.1, 1.5]} />
          <meshStandardMaterial color="#0c0d10" metalness={0.6} roughness={0.5} />
        </mesh>
      </group>

      {/* ---- wheels (fly outward) ---- */}
      {(
        [
          [1.3, 0.92],
          [1.3, -0.92],
          [-1.35, 0.92],
          [-1.35, -0.92],
        ] as [number, number][]
      ).map(([x, z], i) => (
        <group key={i} ref={register([Math.sign(x) * 1.1, -0.2, Math.sign(z) * 1.2])}>
          <Wheel position={[x, 0.46, z]} />
        </group>
      ))}
    </group>
  );
}
