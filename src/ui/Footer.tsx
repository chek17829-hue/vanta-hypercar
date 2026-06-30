export function Footer() {
  return (
    <footer className="pointer-events-auto border-t border-platinum/10 px-6 py-16 md:px-12">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <div className="u-display text-[clamp(48px,9vw,130px)] leading-[0.82] tracking-[0.04em]">VANTA</div>
        <div className="u-mono max-w-xs text-right text-[11px] leading-relaxed text-ash">
          ÆON — a fictional hypercar, built as a design study in Vite · React · Three.js · R3F · GSAP · Framer Motion · Lenis.
        </div>
      </div>
      <div className="u-mono mt-12 flex flex-wrap justify-between gap-3 text-[10px] text-steel">
        <span className="text-ash/60">© VANTA — a design study</span>
        <span className="text-ash/60">1,341 HP · 412 KM/H · 2.3 S</span>
      </div>
    </footer>
  );
}
