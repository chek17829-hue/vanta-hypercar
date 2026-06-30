// ============================================================
// Lenis smooth-scroll, wired to the store.
// - Runs Lenis' RAF loop.
// - Writes normalized page progress (0..1) into store.scroll.value
//   imperatively, plus a coarse `stage` index for UI/section logic.
// GSAP ScrollTrigger (used by DOM reveals) is synced to Lenis so the
// two scroll systems agree.
// ============================================================
import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useStore } from './store';

gsap.registerPlugin(ScrollTrigger);

// progress thresholds that map to discrete sections (hero→story→explode→config→perf→reserve)
const STAGE_BOUNDS = [0.0, 0.16, 0.34, 0.52, 0.7, 0.86];

export function useLenis() {
  useEffect(() => {
    const reduced = useStore.getState().reduced;
    const lenis = new Lenis({
      duration: reduced ? 0 : 1.1,
      smoothWheel: !reduced,
      // a gentle ease-out so momentum feels weighty, like a heavy car
      easing: (t: number) => 1 - Math.pow(1 - t, 3),
    });

    let stageNow = -1;
    const onScroll = ({ scroll, limit }: { scroll: number; limit: number }) => {
      const p = limit > 0 ? scroll / limit : 0;
      useStore.getState().scroll.value = p;
      // resolve stage
      let s = 0;
      for (let i = 0; i < STAGE_BOUNDS.length; i++) if (p >= STAGE_BOUNDS[i]) s = i;
      if (s !== stageNow) {
        stageNow = s;
        useStore.getState().setStage(s);
      }
      ScrollTrigger.update();
    };
    lenis.on('scroll', onScroll);

    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    // expose for components that want to scrollTo (e.g. CTA buttons)
    (window as unknown as { lenis: Lenis }).lenis = lenis;

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);
}
