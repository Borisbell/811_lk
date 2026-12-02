import { useEffect, useState } from 'react';

const PHRASES = ['сдашь ЕГЭ на 100', 'сдашь ОГЭ на 5', 'поступишь'];

/** Prototype typewriter, paused off-screen and cleaned up on navigation. */
export function CatalogHeroTitle({ split = false }: { split?: boolean }) {
  const [text, setText] = useState(PHRASES[0]);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let phraseIndex = 0;
    let letters = PHRASES[0].length;
    let deleting = true;
    let timer: number | undefined;

    const paused = () => document.hidden || reducedMotion.matches;
    function tick() {
      if (paused()) return;
      const phrase = PHRASES[phraseIndex];
      letters += deleting ? -1 : 1;
      setText(phrase.slice(0, letters));
      let delay = deleting ? 60 : 110;
      if (deleting && letters === 0) {
        phraseIndex = (phraseIndex + 1) % PHRASES.length;
        deleting = false;
        delay = 280;
      } else if (!deleting && letters === phrase.length) {
        deleting = true;
        delay = 2000;
      }
      timer = window.setTimeout(tick, delay);
    }
    function sync() {
      window.clearTimeout(timer);
      if (reducedMotion.matches) {
        letters = PHRASES[phraseIndex].length;
        setText(PHRASES[phraseIndex]);
        deleting = true;
      }
      if (!paused()) {
        timer = window.setTimeout(tick, letters === PHRASES[phraseIndex].length ? 1800 : 110);
      }
    }
    document.addEventListener('visibilitychange', sync);
    reducedMotion.addEventListener('change', sync);
    sync();
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', sync);
      reducedMotion.removeEventListener('change', sync);
    };
  }, []);

  return (
    <h1 id="catalog-title" aria-label="Онлайн-курсы, с которыми точно сдашь ЕГЭ на 100, сдашь ОГЭ на 5, поступишь">
      <span className="lr-catalog-title-lead">Онлайн-курсы,{split ? <><br />{' '}</> : ' '}с&nbsp;которыми точно</span>
      <span className="lr-catalog-typewriter" aria-hidden="true">
        {PHRASES.map(phrase => <span className="lr-catalog-typewriter-size" key={phrase}>{phrase}</span>)}
        <span className="lr-catalog-typewriter-text">{text}</span>
      </span>
    </h1>
  );
}
