// Reservation — a luxury, selection-based commission flow (no PII collected;
// it's a presentation, not a checkout). Each step writes to local state and the
// final step echoes the chosen build back to the client.
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore, selPaint, selWheel } from '../lib/store';

const STEPS = [
  {
    key: 'market',
    q: 'Where shall we deliver?',
    s: 'Delivery market',
    opts: [
      ['Monaco', 'Concierge handover, Port Hercule'],
      ['Dubai', 'Private viewing, DIFC'],
      ['Los Angeles', 'Mulholland delivery drive'],
      ['Tokyo', 'Omotesandō atelier'],
    ],
  },
  {
    key: 'body',
    q: 'Which body?',
    s: 'Allocation',
    opts: [
      ['Coupé', 'Fixed roof, lightest'],
      ['Targa', 'Removable carbon panel'],
      ['Spider', 'Folding hard-top'],
      ['Track', 'Stripped, caged, +120 kg downforce'],
    ],
  },
  {
    key: 'tier',
    q: 'Your place in line.',
    s: 'Priority',
    opts: [
      ['Founders', 'First 12 cars · 50% deposit'],
      ['Series', 'Standard allocation · 25% deposit'],
      ['Waitlist', 'Notify on next series'],
    ],
  },
] as const;

export function Reservation() {
  const [step, setStep] = useState(0);
  const [ans, setAns] = useState<string[]>([]);
  const config = useStore((s) => s.config);
  const done = step >= STEPS.length;

  const choose = (v: string) => {
    const next = [...ans];
    next[step] = v;
    setAns(next);
    setTimeout(() => setStep((s) => s + 1), 220);
  };

  return (
    <section id="reserve" className="pointer-events-auto relative min-h-[120vh] px-6 py-32 md:px-12">
      <div className="mx-auto max-w-3xl">
        <div className="u-mono mb-5 flex items-center gap-3 text-[11px] text-ignite">
          <span className="h-px w-8 bg-ignite" /> 06 — Commission
        </div>
        <h2 className="u-display text-[clamp(40px,6vw,96px)] font-medium leading-[0.9]">
          Reserve your ÆON.
        </h2>

        <div className="mt-12 border border-platinum/10 bg-carbon/60 p-6 backdrop-blur-md md:p-10">
          {/* progress */}
          <div className="mb-9 flex items-center gap-2">
            <span className="u-mono text-[10px] text-ash">{Math.min(step + 1, STEPS.length)} / {STEPS.length}</span>
            {STEPS.map((_, i) => (
              <span key={i} className="h-0.5 flex-1 overflow-hidden bg-platinum/10">
                <span className={`block h-full bg-ignite transition-all duration-500 ${i < step ? 'w-full' : i === step ? 'w-1/2' : 'w-0'}`} />
              </span>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {!done ? (
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="u-mono mb-3 text-[10px] text-ignite">{STEPS[step].s}</div>
                <h3 className="u-display mb-7 text-3xl md:text-4xl">{STEPS[step].q}</h3>
                <div className="grid gap-3 md:grid-cols-2">
                  {STEPS[step].opts.map(([t, d]) => (
                    <button
                      key={t}
                      onClick={() => choose(t)}
                      data-cursor
                      className="group border border-platinum/15 p-5 text-left transition hover:border-ignite hover:bg-ignite/5"
                    >
                      <div className="u-display text-xl">{t}</div>
                      <div className="mt-1 text-sm font-light text-ash">{d}</div>
                    </button>
                  ))}
                </div>
                {step > 0 && (
                  <button onClick={() => setStep((s) => s - 1)} className="u-mono mt-6 text-[10px] text-ash hover:text-platinum">
                    ← back
                  </button>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="done"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center"
              >
                <div className="u-display text-5xl text-ignite">✦</div>
                <h3 className="u-display mt-4 text-3xl">Your allocation is held.</h3>
                <p className="mx-auto mt-3 max-w-md text-sm font-light text-ash">
                  A commissioning specialist will reach you within 24 hours to finalise the build below.
                </p>
                <div className="u-mono mt-7 inline-flex flex-wrap justify-center gap-x-4 gap-y-1 text-[11px] text-ignite">
                  <span>{selPaint(config.paint).name}</span>·
                  <span>{selWheel(config.wheel).name}</span>·
                  <span>{ans.join(' · ')}</span>
                </div>
                <div>
                  <button onClick={() => { setStep(0); setAns([]); }} className="u-mono mt-8 border border-platinum/30 px-5 py-3 text-[10px] hover:bg-platinum hover:text-void">
                    Start again
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
