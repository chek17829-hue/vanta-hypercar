// Fixed top navigation. Mix-blend so it stays legible over the dark scene and
// the lighter configurator backdrop alike. The reserve CTA scrolls via Lenis.
import Lenis from 'lenis';

function scrollTo(id: string) {
  const lenis = (window as unknown as { lenis?: Lenis }).lenis;
  const el = document.getElementById(id);
  if (el && lenis) lenis.scrollTo(el, { offset: 0 });
  else el?.scrollIntoView({ behavior: 'smooth' });
}

export function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 mix-blend-difference">
      <div className="flex items-center justify-between px-6 py-5 md:px-12">
        <button onClick={() => scrollTo('top')} className="u-display text-xl tracking-[0.34em] text-platinum">
          VANTA
        </button>
        <nav className="hidden items-center gap-8 md:flex">
          {[
            ['Silhouette', 'story'],
            ['Engineering', 'engineering'],
            ['Configure', 'configurator'],
            ['Performance', 'performance'],
          ].map(([label, id]) => (
            <button key={id} onClick={() => scrollTo(id)} className="u-mono text-[10px] text-platinum/80 transition hover:text-platinum">
              {label}
            </button>
          ))}
        </nav>
        <button
          onClick={() => scrollTo('reserve')}
          className="u-mono border border-platinum/50 px-4 py-2 text-[10px] text-platinum transition hover:bg-platinum hover:text-void"
        >
          Reserve
        </button>
      </div>
    </header>
  );
}
