// Performance — animated spec metrics that count up when scrolled into view,
// plus a couple of bar visualisations. Numbers come from SPECS so the section
// and the rest of the site never disagree.
import { useEffect, useRef, useState } from 'react';
import { SPECS } from '../lib/constants';
import { Reveal } from './Reveal';

function useCountUp(target: number, decimals = 0) {
  const ref = useRef<HTMLSpanElement>(null);
  const [val, setVal] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const step = (now: number) => {
          const k = Math.min(1, (now - t0) / 1500);
          setVal(target * (1 - Math.pow(1 - k, 3)));
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }),
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [target]);
  return { ref, text: decimals ? val.toFixed(decimals) : Math.round(val).toLocaleString() };
}

function Metric({ value, unit, label, decimals = 0 }: { value: number; unit: string; label: string; decimals?: number }) {
  const { ref, text } = useCountUp(value, decimals);
  return (
    <div className="border-t border-platinum/12 pt-5">
      <div className="u-display text-[clamp(44px,6vw,84px)] leading-none">
        <span ref={ref}>{text}</span>
        <span className="u-mono ml-1.5 align-baseline text-[0.26em] text-ignite">{unit}</span>
      </div>
      <div className="u-mono mt-3 text-[10px] text-ash">{label}</div>
    </div>
  );
}

export function Performance() {
  return (
    <section id="performance" className="pointer-events-none relative min-h-[120vh] px-6 py-32 md:px-12">
      <div className="pointer-events-auto mx-auto max-w-6xl">
        <Reveal>
          <div className="u-mono mb-5 flex items-center gap-3 text-[11px] text-ignite">
            <span className="h-px w-8 bg-ignite" /> 05 — The numbers
          </div>
        </Reveal>
        <Reveal delay={0.08}>
          <h2 className="u-display max-w-2xl text-[clamp(40px,6vw,100px)] font-medium leading-[0.9]">
            Physics, <span className="italic text-ash">negotiated.</span>
          </h2>
        </Reveal>

        <div className="mt-16 grid grid-cols-2 gap-x-8 gap-y-12 md:grid-cols-3">
          <Metric value={SPECS.power} unit="HP" label="Peak power" />
          <Metric value={SPECS.torque} unit="NM" label="Torque" />
          <Metric value={SPECS.zeroHundred} unit="S" label="0–100 km/h" decimals={1} />
          <Metric value={SPECS.topSpeed} unit="KM/H" label="Top speed" />
          <Metric value={SPECS.weight} unit="KG" label="Dry weight" />
          <Metric value={SPECS.downforce} unit="KG" label="Downforce at V-max" />
        </div>
      </div>
    </section>
  );
}
