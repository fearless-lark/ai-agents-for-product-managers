import { useEffect, useState } from 'react';
import type Reveal from 'reveal.js';
import type { SlideDef } from './ui';

type Section = { name: string; from: number; ids: string[] };

/** Slide navigation on the right edge, one block of segments per talk section. */
export function Rail({ deck, slides }: { deck: Reveal.Api; slides: SlideDef[] }) {
  const [current, setCurrent] = useState(() => deck.getIndices().h);
  const [hint, setHint] = useState<{ number: number; section: string; title: string; top: number } | null>(null);

  useEffect(() => {
    const update = () => setCurrent(deck.getIndices().h);
    update();
    deck.on('slidechanged', update);
    return () => deck.off('slidechanged', update);
  }, [deck]);

  const sections: Section[] = [];
  slides.forEach(({ id, section, step }, i) => {
    if (section) sections.push({ name: step ? `Крок ${step}. ${section}` : section, from: i, ids: [] });
    sections[sections.length - 1].ids.push(id);
  });

  return (
    <nav className="rail" aria-label="Слайди за розділами" onMouseLeave={() => setHint(null)}>
      {sections.map(({ name, from, ids }) => (
        <div
          key={name}
          className={current >= from && current < from + ids.length ? 'here' : undefined}
          style={{ flexGrow: ids.length }}
        >
          {ids.map((id, i) => (
            <button
              key={id}
              type="button"
              tabIndex={-1}
              aria-label={`${name}, слайд ${from + i + 1}`}
              aria-current={current === from + i || undefined}
              onMouseEnter={({ currentTarget: { offsetTop, offsetHeight } }) =>
                setHint({
                  number: from + i + 1,
                  section: name,
                  title: document.getElementById(id)?.querySelector('h1, h2')?.textContent ?? '',
                  top: offsetTop + offsetHeight / 2,
                })
              }
              // Keep focus off the rail so that Space still flips slides.
              onMouseDown={(e) => e.preventDefault()}
              // Not deck.slide(): with scroll snapping it lands one slide early in the second half of the deck.
              onClick={() => document.getElementById(id)?.closest('.scroll-page')?.scrollIntoView()}
            />
          ))}
        </div>
      ))}
      {hint && (
        <p className="rail-hint" style={{ top: `clamp(50px, ${hint.top}px, 100% - 50px)` }}>
          <span>{hint.section}</span>
          <b>{hint.number}. {hint.title}</b>
        </p>
      )}
    </nav>
  );
}
