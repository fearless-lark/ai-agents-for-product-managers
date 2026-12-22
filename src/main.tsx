import { Deck, Slide } from '@revealjs/react';
import { lazy, StrictMode, Suspense, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type Reveal from 'reveal.js';
import 'reveal.js/dist/reveal.css';
import '@fontsource-variable/montserrat';
import './styles.css';
import { Rail } from './components/Rail';
import { PositionContext } from './components/ui';
import { slides } from './slides';

// Review toolbar: loaded by the dev server only, never part of the build.
// It places markers by window.scrollY, but in scroll view reveal.js scrolls the body instead.
if (import.meta.env.DEV) {
  Object.defineProperty(window, 'scrollY', { configurable: true, get: () => document.body.scrollTop });
}
const Agentation = import.meta.env.DEV
  ? lazy(() => import('agentation').then((m) => ({ default: m.Agentation })))
  : null;

const config = {
  view: 'scroll',
  scrollActivationWidth: undefined,
  scrollSnap: 'mandatory',
  scrollProgress: false,
  // Reveal neither writes the address in scroll view nor opens it on the right slide; Talk does both.
  hash: false,
  respondToHashChanges: false,
  controls: false,
  center: false,
  margin: 0,
  width: 1280,
  height: 720,
} as const;

let start = slides[0];
const deckSlides = slides.map((slide, index) => {
  const { id, Component } = slide;
  if (slide.section) start = slide;
  return (
    <Slide key={id} id={id}>
      <PositionContext.Provider value={{ index, total: slides.length, section: start.section, step: start.step }}>
        <Component />
      </PositionContext.Provider>
    </Slide>
  );
});

function Talk() {
  const [deck, setDeck] = useState<Reveal.Api | null>(null);

  useEffect(() => {
    if (!deck) return;
    const openAddress = () => document.getElementById(location.hash.slice(2))?.closest('.scroll-page')?.scrollIntoView();
    const writeAddress = () => history.replaceState(null, '', `#/${deck.getCurrentSlide().id}`);
    openAddress();
    window.addEventListener('hashchange', openAddress);
    deck.on('slidechanged', writeAddress);
    return () => {
      window.removeEventListener('hashchange', openAddress);
      deck.off('slidechanged', writeAddress);
    };
  }, [deck]);

  return (
    <>
      <Deck config={config} onReady={setDeck}>
        {deckSlides}
      </Deck>
      {deck && <Rail deck={deck} slides={slides} />}
    </>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Talk />
    {Agentation && (
      <Suspense>
        <Agentation endpoint="http://127.0.0.1:4747" />
      </Suspense>
    )}
  </StrictMode>,
);
