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
  const [studySeconds, setStudySeconds] = useState(4);
  const [cursorPosition, setCursorPosition] = useState({ left: '135px', top: '125px' });
  const [demoScale, setDemoScale] = useState(1);
  const wrapper = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(document.hidden);
  const scroll = useRef<HTMLDivElement>(null);
  const targets = useRef<Array<HTMLButtonElement | null>>([]);
  const video = useRef<HTMLVideoElement>(null);
  const preparing = useRef(true);
  const lesson = lessons[index];
  const selectionVisible = phase === 'click' || phase === 'play';
  useEffect(() => {
    const element = wrapper.current;
    if (!element) return;
    const sync = () => setDemoScale(window.innerWidth <= 800 ? element.clientWidth / 689 : 1);
    const observer = new ResizeObserver(sync);
    observer.observe(element);
    sync();
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const calendarLeft = '135px';
    if (phase !== 'play') {
      setCursorPosition({ left: calendarLeft, top: phase === 'return' || phase === 'search' ? '110px' : '125px' });
      return;
    }
    const points = [
      [{ left: '55%', top: '65px' }, { left: '80%', top: '165px' }],
      [{ left: '74%', top: '80px' }, { left: '52%', top: '185px' }],
      [{ left: '51%', top: '160px' }, { left: '83%', top: '60px' }],
    ][index];
    if (index === 2 && video.current) {
      const player = video.current;
      const bounds = player.getBoundingClientRect();
      const demoElement = player.closest('.catalog-calendar-demo') as HTMLElement;
      const demo = demoElement.getBoundingClientRect();
      const zoom = demo.width / demoElement.offsetWidth;
      const frame = { width: bounds.width / zoom, height: bounds.height / zoom, left: (bounds.left - demo.left) / zoom, top: (bounds.top - demo.top) / zoom };
      const scale = Math.max(frame.width / player.videoWidth, frame.height / player.videoHeight);
      if (Number.isFinite(scale)) {
        // Third answer circle in the source clip, accounting for object-fit: cover.
        points[1] = {
          left: `${frame.left + player.videoWidth * scale * .884 - (player.videoWidth * scale - frame.width) / 2 - 8}px`,
          top: `${frame.top + player.videoHeight * scale * .715 - (player.videoHeight * scale - frame.height) / 2 - 8}px`,
        };
      }
    }
    setCursorPosition(points[0]);
    const timer = window.setTimeout(() => setCursorPosition(points[1]), studySeconds * (index === 2 ? 250 : 500));
    return () => window.clearTimeout(timer);
  }, [phase, index, studySeconds, demoScale]);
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
    setPhase('return');
    let frame = 0;
    const search = window.setTimeout(() => {
      setPhase('search');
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
    }, reduced ? 100 : 750);
    const click = window.setTimeout(() => { setPhase('click'); setIndex(goal.index); }, reduced ? 150 : 2050);
    const play = window.setTimeout(() => {
      setPhase('play');
    }, reduced ? 250 : 2300);
    return () => { window.clearTimeout(search); window.clearTimeout(click); window.clearTimeout(play); cancelAnimationFrame(frame); };
  }, [goal, hidden]);
  useEffect(() => {
    if (hidden) return;
    if (phase === 'play') {
      preparing.current = false;
      if (video.current) video.current.playbackRate = 1;
      video.current?.play().catch(() => {});
    }
  }, [phase, index, hidden]);
  const prepareNext = () => {
    if (preparing.current || hidden) return;
    preparing.current = true;
    setGoal({ index: (index + 1) % lessons.length, manual: false });
  };
  return <div className="catalog-calendar-responsive" ref={wrapper}><div className="catalog-calendar-demo" style={{ zoom: demoScale }} data-phase={phase} data-lesson={index} aria-label="Демонстрация расписания занятий">
    <div className="catalog-calendar-scroll" ref={scroll} aria-label="Календарь занятий">
      <div className="catalog-calendar-track">
        {Array.from({ length: 15 }, (_, row) => {
          const entry = lessons.findIndex(item => item.row === row);
          return <div className="catalog-calendar-row" key={row}>
            <span className="catalog-calendar-time">{String(14 + row % 7).padStart(2, '0')}:00</span>
            {entry >= 0 ? <button ref={node => { targets.current[entry] = node; }} type="button" className={`catalog-calendar-slot is-lesson${index === entry && selectionVisible ? ' is-selected' : ''}`} onClick={() => setGoal({ index: entry, manual: true })} aria-pressed={index === entry && selectionVisible}>{entry === 1 ? <><span className="calendar-label-full">{lessons[entry].title}</span><span className="calendar-label-mobile">Вебинары</span></> : lessons[entry].title}</button> : <div className="catalog-calendar-slot" aria-hidden="true" />}
          </div>;
        })}
      </div>
    </div>
    <img className="catalog-calendar-cursor" style={cursorPosition} src={`${base}images/catalog-intro/demo-cursor.svg`} alt="" aria-hidden="true" />
    <div className="catalog-calendar-video">
      <video ref={video} key={index} src={`${base}media/catalog/${lesson.file}`} muted playsInline preload="auto" onLoadedMetadata={event => { const player = event.currentTarget; player.playbackRate = 1; setStudySeconds(Math.max(.7, player.duration / player.playbackRate * .7 - 2.05)); }} onTimeUpdate={event => {
        const player = event.currentTarget;
        // Return the cursor to the calendar before scrolling, then click the next slot.
        const displaySeconds = player.duration / player.playbackRate * .7;
        if (player.currentTime / player.playbackRate >= Math.max(.25, displaySeconds - 2.05)) prepareNext();
      }} onEnded={prepareNext} aria-label={lesson.title} />
    </div>
    <img className="catalog-calendar-fire" src={`${base}images/catalog-intro/fire.png`} alt="" aria-hidden="true" />
    <img className="catalog-calendar-heart" src={`${base}images/catalog-intro/heart.png`} alt="" aria-hidden="true" />
  </div></div>;
}
