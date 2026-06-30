// Configurator — live, real-time. Every selection writes to the zustand store,
// which the 3D Car reads on its next frame, so paint / wheels / calipers /
// interior / carbon update instantly on the model behind this panel.
import { useStore } from '../lib/store';
import { PAINTS, WHEELS, CALIPERS, INTERIORS, CARBON } from '../lib/constants';

function Swatch({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`u-mono flex items-center gap-2 border px-3 py-2 text-[10px] transition ${
        active ? 'border-ignite bg-ignite/10 text-platinum' : 'border-platinum/15 text-ash hover:border-platinum/40 hover:text-platinum'
      }`}
    >
      {children}
    </button>
  );
}

export function Configurator() {
  const config = useStore((s) => s.config);
  const set = useStore((s) => s.set);

  return (
    <section id="configurator" className="pointer-events-none relative h-[140vh]">
      <div className="sticky top-0 flex h-screen items-center px-6 md:px-12">
        {/* heading on the left */}
        <div className="pointer-events-none hidden max-w-xs md:block">
          <div className="u-mono mb-5 flex items-center gap-3 text-[11px] text-ignite">
            <span className="h-px w-8 bg-ignite" /> 04 — Make it yours
          </div>
          <h2 className="u-display text-[clamp(40px,5vw,72px)] font-medium leading-[0.92]">
            One of one.
          </h2>
          <p className="mt-5 text-sm font-light text-ash">
            Drag the car to turn it. Every change renders live — no menus, no loading.
          </p>
        </div>

        {/* the panel */}
        <div className="pointer-events-auto ml-auto w-full max-w-sm border border-platinum/10 bg-carbon/70 p-6 backdrop-blur-md md:p-7" data-cursor>
          <Group label="Paint">
            <div className="flex flex-wrap gap-2">
              {PAINTS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => set('paint', p.id)}
                  title={p.name}
                  className={`h-9 w-9 rounded-full border-2 transition ${config.paint === p.id ? 'border-ignite scale-110' : 'border-platinum/20 hover:border-platinum/50'}`}
                  style={{ background: p.hex }}
                />
              ))}
            </div>
            <p className="u-mono mt-3 text-[10px] text-ash">{PAINTS.find((p) => p.id === config.paint)?.name}</p>
          </Group>

          <Group label="Wheels">
            <div className="flex flex-wrap gap-2">
              {WHEELS.map((w) => (
                <Swatch key={w.id} active={config.wheel === w.id} onClick={() => set('wheel', w.id)}>{w.name}</Swatch>
              ))}
            </div>
          </Group>

          <Group label="Calipers">
            <div className="flex flex-wrap gap-2">
              {CALIPERS.map((c) => (
                <Swatch key={c.id} active={config.caliper === c.id} onClick={() => set('caliper', c.id)}>
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} /> {c.name}
                </Swatch>
              ))}
            </div>
          </Group>

          <Group label="Aero finish">
            <div className="flex flex-wrap gap-2">
              {CARBON.map((c) => (
                <Swatch key={c.id} active={config.carbon === c.id} onClick={() => set('carbon', c.id)}>{c.name}</Swatch>
              ))}
            </div>
          </Group>

          <Group label="Interior">
            <div className="flex flex-wrap gap-2">
              {INTERIORS.map((it) => (
                <Swatch key={it.id} active={config.interior === it.id} onClick={() => set('interior', it.id)}>
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: it.color }} /> {it.name}
                </Swatch>
              ))}
            </div>
          </Group>

          <div className="mt-6 flex items-center justify-between border-t border-platinum/10 pt-4">
            <span className="u-mono text-[10px] text-ash">Est. from</span>
            <span className="u-display text-2xl">€ 2.4M</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-5">
      <div className="u-mono mb-2.5 text-[10px] text-platinum/50">{label}</div>
      {children}
    </div>
  );
}
