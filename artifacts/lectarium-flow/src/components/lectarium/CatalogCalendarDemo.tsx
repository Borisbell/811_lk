import { useEffect, useRef, useState } from 'react';
import './catalog-calendar-demo.css';

const base = import.meta.env.BASE_URL;
const lessons = [
  { title: 'Видео с теорией', file: 'mini-lesson.mp4', row: 3 },
  { title: 'Практический вебинар', file: 'webinar-big-head.mp4', row: 7 },
  { title: 'Пробник', file: 'exam-window-demo.mp4', row: 11 },
];

export function CatalogCalendarDemo() {
  const [index, setIndex] = useState(0);
  const [goal, setGoal] = useState({ index: 0, manual: false });
  const [phase, setPhase] = useState('search');
  const [hidden, setHidden] = useState(document.hidden);
  const scroll = useRef<HTMLDivElement>(null);
  const targets = useRef<Array<HTMLButtonElement | null>>([]);
  const video = useRef<HTMLVideoElement>(null);
  const preparing = useRef(true);
  const lesson = lessons[index];
  const selectionVisible = phase === 'click' || phase === 'play';
  useEffect(() => {
    const sync = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, []);
  useEffect(() => {
    if (hidden) { video.current?.pause(); return; }
    preparing.current = true;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const target = targets.current[goal.index];
    const destination = target ? target.offsetTop - 102 : 0;
    if (goal.manual) {
      preparing.current = false;
      scroll.current?.scrollTo({ top: destination, behavior: reduced ? 'instant' : 'smooth' });
      setIndex(goal.index);
      setPhase('play');
      return;
    }
    setPhase('search');
    let frame = 0;
    const search = window.setTimeout(() => {
      const start = scroll.current?.scrollTop ?? 0;
      const started = performance.now();
      const tick = (now: number) => {
        const progress = reduced ? 1 : Math.min(1, (now - started) / 1000);
        const eased = 1 - Math.pow(1 - progress, 3);
        if (scroll.current) scroll.current.scrollTop = start + (destination - start) * eased + (reduced ? 0 : Math.sin(progress * Math.PI) * 55);
        if (progress < 1) frame = requestAnimationFrame(tick);
        else setPhase('move');
      };
      frame = requestAnimationFrame(tick);
    }, 100);
    const click = window.setTimeout(() => { setPhase('click'); setIndex(goal.index); }, reduced ? 150 : 1400);
    const play = window.setTimeout(() => {
      setPhase('play');
    }, reduced ? 250 : 1650);
    return () => { window.clearTimeout(search); window.clearTimeout(click); window.clearTimeout(play); cancelAnimationFrame(frame); };
  }, [goal, hidden]);
  useEffect(() => {
    if (hidden) return;
    if (phase === 'play') {
      preparing.current = false;
      if (video.current) video.current.playbackRate = index === 2 ? 1.25 : 1;
      video.current?.play().catch(() => {});
    }
  }, [phase, index, hidden]);
  const prepareNext = () => {
    if (preparing.current || hidden) return;
    preparing.current = true;
    setGoal({ index: (index + 1) % lessons.length, manual: false });
  };
  return <div className="catalog-calendar-demo" data-phase={phase} data-lesson={index} aria-label="Демонстрация расписания занятий">
    <div className="catalog-calendar-scroll" ref={scroll} aria-label="Календарь занятий">
      <div className="catalog-calendar-track">
        {Array.from({ length: 15 }, (_, row) => {
          const entry = lessons.findIndex(item => item.row === row);
          return <div className="catalog-calendar-row" key={row}>
            <span className="catalog-calendar-time">{String(14 + row % 7).padStart(2, '0')}:00</span>
            {entry >= 0 ? <button ref={node => { targets.current[entry] = node; }} type="button" className={`catalog-calendar-slot is-lesson${index === entry && selectionVisible ? ' is-selected' : ''}`} onClick={() => setGoal({ index: entry, manual: true })} aria-pressed={index === entry && selectionVisible}>{lessons[entry].title}</button> : <div className="catalog-calendar-slot" aria-hidden="true" />}
          </div>;
        })}
      </div>
    </div>
    <img className="catalog-calendar-cursor" src={`${base}images/catalog-intro/demo-cursor.svg`} alt="" aria-hidden="true" />
    <div className="catalog-calendar-video">
      <video ref={video} key={index} src={`${base}media/catalog/${lesson.file}`} muted playsInline preload="auto" onLoadedMetadata={event => { event.currentTarget.playbackRate = index === 2 ? 1.25 : 1; }} onTimeUpdate={event => {
        const player = event.currentTarget;
        // The click occurs 1.4 seconds into preparation; show 70% of each clip.
        const displaySeconds = player.duration / player.playbackRate * .7;
        if (player.currentTime / player.playbackRate >= Math.max(.25, displaySeconds - 1.4)) prepareNext();
      }} onEnded={prepareNext} aria-label={lesson.title} />
    </div>
    <img className="catalog-calendar-fire" src={`${base}images/catalog-intro/fire.png`} alt="" aria-hidden="true" />
    <img className="catalog-calendar-heart" src={`${base}images/catalog-intro/heart.png`} alt="" aria-hidden="true" />
  </div>;
}
