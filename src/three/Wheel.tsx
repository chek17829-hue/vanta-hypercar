// One wheel: tyre + rim (style-dependent spokes) + a brake disc with a
// coloured caliper. Reads wheel style + caliper colour from the store so the
// configurator updates all four wheels at once.
import { useMemo } from 'react';
import * as THREE from 'three';
import { useStore, selWheel, selCaliper } from '../lib/store';

export function Wheel({ position }: { position: [number, number, number] }) {
  const wheelId = useStore((s) => s.config.wheel);
  const caliperId = useStore((s) => s.config.caliper);
  const w = selWheel(wheelId);
  const cal = selCaliper(caliperId);

  const R = 0.46; // tyre outer radius
  const rimR = 0.3;
  const width = 0.34;

  // spokes laid out radially; "aero" wheels (0 spokes) get a solid disc instead
  const spokes = useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i < w.spokes; i++) arr.push((i / w.spokes) * Math.PI * 2);
    return arr;
  }, [w.spokes]);

  return (
    <group position={position} rotation={[0, 0, Math.PI / 2]}>
      {/* tyre */}
      <mesh castShadow>
        <cylinderGeometry args={[R, R, width, 40, 1, true]} />
        <meshStandardMaterial color="#0a0a0b" roughness={0.85} metalness={0.1} />
      </mesh>
      {/* sidewalls */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, (s * width) / 2, 0]}>
          <torusGeometry args={[R - 0.04, 0.05, 12, 40]} />
          <meshStandardMaterial color="#070708" roughness={0.9} />
        </mesh>
      ))}
      {/* rim barrel */}
      <mesh>
        <cylinderGeometry args={[rimR, rimR, width + 0.01, 32]} />
        <meshStandardMaterial color={w.rim} metalness={1} roughness={0.28} />
      </mesh>
      {/* rim face */}
      <mesh position={[0, width / 2 - 0.02, 0]}>
        <cylinderGeometry args={[rimR + 0.02, rimR + 0.02, 0.04, 32]} />
        <meshStandardMaterial color={w.rim} metalness={1} roughness={0.22} />
      </mesh>
      {/* spokes */}
      {w.spokes > 0
        ? spokes.map((a, i) => (
            <mesh key={i} position={[0, width / 2 - 0.02, 0]} rotation={[0, a, 0]}>
              <boxGeometry args={[0.05, 0.05, rimR * 1.7]} />
              <meshStandardMaterial color={w.rim} metalness={1} roughness={0.3} />
            </mesh>
          ))
        : (
          <mesh position={[0, width / 2 - 0.015, 0]}>
            <cylinderGeometry args={[rimR + 0.01, rimR + 0.01, 0.02, 32]} />
            <meshStandardMaterial color={w.rim} metalness={1} roughness={0.4} />
          </mesh>
        )}
      {/* centre cap (ignite-accented) */}
      <mesh position={[0, width / 2, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.06, 16]} />
        <meshStandardMaterial color="#ff5e2b" emissive="#ff5e2b" emissiveIntensity={0.4} metalness={0.6} roughness={0.4} />
      </mesh>
      {/* brake disc */}
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[rimR - 0.02, rimR - 0.02, 0.04, 28]} />
        <meshStandardMaterial color="#3a3a3d" metalness={0.9} roughness={0.45} />
      </mesh>
      {/* caliper — a coloured arc clamped over the disc */}
      <mesh position={[0.12, 0.18, 0]} rotation={[0, 0, 0]}>
        <boxGeometry args={[0.12, 0.18, 0.12]} />
        <meshStandardMaterial color={cal.color} metalness={0.5} roughness={0.4} emissive={cal.color} emissiveIntensity={0.12} />
      </mesh>
    </group>
  );
}
