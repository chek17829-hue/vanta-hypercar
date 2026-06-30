// Scroll storytelling — the three narrative chapters (reveal / silhouette /
// engineering). Each is a tall section with sticky text so the copy holds
// while the 3D camera moves and, in the last chapter, the car explodes.
import { STORY } from '../lib/constants';
import { Reveal } from './Reveal';

export function Story() {
  return (
    <>
      {STORY.map((c, i) => (
        <section
          key={c.id}
          id={c.id === 'silhouette' ? 'story' : c.id}
          className="pointer-events-none relative h-[130vh]"
        >
          <div className={`sticky top-0 flex h-screen flex-col justify-center px-6 md:px-12 ${i % 2 === 1 ? 'items-end text-right' : 'items-start'}`}>
            <div className="max-w-md">
              <Reveal>
                <div className="u-mono mb-5 flex items-center gap-3 text-[11px] text-ignite">
                  {i % 2 === 1 && <span className="order-2 h-px w-8 bg-ignite" />}
                  {c.kicker}
                  {i % 2 === 0 && <span className="h-px w-8 bg-ignite" />}
                </div>
              </Reveal>
              <Reveal delay={0.08}>
                <h2 className="u-display whitespace-pre-line text-[clamp(40px,7vw,96px)] font-medium leading-[0.92]">
                  {c.title}
                </h2>
              </Reveal>
              <Reveal delay={0.16}>
                <p className="mt-6 text-base font-light text-ash md:text-lg">{c.body}</p>
              </Reveal>
            </div>
          </div>
        </section>
      ))}
    </>
  );
}
