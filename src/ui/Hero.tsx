// Hero — the cinematic open. Text sits over the dark scene; the car is
// revealed by the 3D Rig as you begin to scroll. Pointer-events-none so the
// drag-turntable underneath still receives the pointer.
import { motion } from 'framer-motion';

export function Hero() {
  return (
    <section id="top" className="pointer-events-none relative h-[120vh]">
      <div className="sticky top-0 flex h-screen flex-col justify-between px-6 py-28 md:px-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="u-mono mb-5 flex items-center gap-3 text-[11px] text-ignite">
            <span className="h-px w-8 bg-ignite" /> Hypercar · 1 of 12
          </div>
          <h1 className="u-display text-[15vw] font-medium leading-[0.86] tracking-tight md:text-[clamp(64px,11vw,200px)]">
            ÆON
          </h1>
          <p className="mt-6 max-w-md text-base font-light text-ash md:text-lg">
            A 1,341-horsepower hybrid built to disappear into the dark — and to be found, one light at a time.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.2 }}
          className="flex items-end justify-between"
        >
          <div className="u-mono text-[10px] text-ash">
            <span className="text-ignite">▾</span> scroll to ignite
          </div>
          <div className="u-mono hidden text-right text-[10px] text-ash md:block">
            0–100 KM/H · 2.3 S<br />412 KM/H · V-MAX
          </div>
        </motion.div>
      </div>
    </section>
  );
}
