// Physically-based car paint. Reads the selected paint from the store and
// exposes a `carbon` flag so aero parts can switch to a carbon-fibre look
// while the main body stays painted. Clearcoat gives the wet, lacquered
// hypercar finish; env reflections come from the Lightformer rig in Experience.
import { useStore, selPaint } from '../lib/store';

export function PaintMaterial({ carbon = false }: { carbon?: boolean }) {
  const paintId = useStore((s) => s.config.paint);
  const carbonId = useStore((s) => s.config.carbon);
  const p = selPaint(paintId);

  if (carbon && carbonId !== 'none') {
    const forged = carbonId === 'forged';
    return (
      <meshPhysicalMaterial
        color={forged ? '#1a1b1f' : '#0a0a0c'}
        metalness={0.5}
        roughness={forged ? 0.55 : 0.32}
        clearcoat={1}
        clearcoatRoughness={0.18}
        envMapIntensity={1.1}
      />
    );
  }

  return (
    <meshPhysicalMaterial
      color={p.hex}
      metalness={p.metalness}
      roughness={p.roughness}
      clearcoat={p.clearcoat}
      clearcoatRoughness={0.06}
      envMapIntensity={1.35}
      // a touch of sheen reads as metallic flake on the flake paints
      sheen={p.flake ? 0.6 : 0}
      sheenColor={p.flake ? '#ffffff' : '#000000'}
    />
  );
}
