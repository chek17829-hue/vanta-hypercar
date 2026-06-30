// Custom cursor — a dot + a lagging ring that swells over interactive elements.
// Desktop only (pointer: fine). Uses difference blend so it reads on any value.
import { useEffect, useRef } from 'react';

export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    const onMove = (e: PointerEvent) => {
      mx = e.clientX; my = e.clientY;
      if (dot.current) dot.current.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
    };
    let raf = 0;
    const loop = () => {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      if (ring.current) ring.current.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const over = () => ring.current?.classList.add('cursor-big');
    const out = () => ring.current?.classList.remove('cursor-big');
    const bind = () => document.querySelectorAll('a,button,[data-cursor]').forEach((el) => {
      el.addEventListener('mouseenter', over); el.addEventListener('mouseleave', out);
    });
    bind();
    window.addEventListener('pointermove', onMove);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', onMove); };
  }, []);

  return (
    <>
      <div ref={dot} className="pointer-events-none fixed left-0 top-0 z-[100] h-1.5 w-1.5 rounded-full bg-platinum mix-blend-difference" />
      <div
        ref={ring}
        className="cursor-ring pointer-events-none fixed left-0 top-0 z-[100] h-9 w-9 rounded-full border border-platinum/60 mix-blend-difference transition-[width,height] duration-300"
      />
      <style>{`.cursor-ring.cursor-big{width:64px;height:64px}`}</style>
    </>
  );
}
