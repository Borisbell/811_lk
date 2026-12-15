import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { CatalogHeroTitle } from './CatalogHeroTitle';
import './catalog-media-hero.css';
import { useLocation, useSearch } from 'wouter';
import { CatalogCalendarDemo } from './CatalogCalendarDemo';

const tabs = ['Видео с теорией', 'Практические вебинары', 'Пробники'];
const steps = [
  { label: 'Мини-занятия', title: 'Разберись в теме за одно мини-занятие', description: 'Смотри объяснение эксперта, затем закрепляй тему тестом', note: 'После занятия — тест по теме', timing: '10–15 минут' },
  { label: 'Вебинары', title: 'Практикуйся на вебинаре', description: 'Разбирай задания вместе с экспертом и закрепляй тему домашней практикой', note: 'Можно пересмотреть в записи', timing: 'Онлайн и в записи' },
  { label: 'Пробники', title: 'Проверяй себя на пробниках', description: 'Тренируйся в формате экзамена и понимай, какие темы стоит подтянуть', note: 'Результаты и разбор ошибок', timing: 'Каждый месяц' },
];
const base = import.meta.env.BASE_URL;
const videos = ['mini-lesson.mp4', 'webinar-big-head.mp4', 'exam-window-demo.mp4'];

export function CatalogMediaHero() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const mainVideo = useRef<HTMLVideoElement>(null);
  const [videoRatio, setVideoRatio] = useState(16 / 9);
  const search = useSearch();
  const [, setLocation] = useLocation();
  const variantParam = new URLSearchParams(search).get('variant');
  const variant = variantParam === '4' ? 4 : variantParam === '3' ? 3 : variantParam === '2' ? 2 : 1;
  const [hidden, setHidden] = useState(document.hidden);
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  useEffect(() => {
    const sync = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, []);
  useEffect(() => {
    if (paused || hidden || variant === 4 || (variant === 1 && collapsed)) return;
    const timer = window.setTimeout(() => setActive(value => (value + 1) % tabs.length), 4000);
    return () => window.clearTimeout(timer);
  }, [active, paused, hidden, variant, collapsed]);
  useEffect(() => {
    if (variant === 1 && collapsed) mainVideo.current?.pause();
    else if (!hidden) mainVideo.current?.play().catch(() => {});
  }, [collapsed, variant, hidden]);
  function select(index: number) { setActive(index); setPaused(true); }
  function keyboard(event: KeyboardEvent, index: number) {
    const next = event.key === (variant === 2 ? 'ArrowRight' : 'ArrowDown') ? (index + 1) % 3 : event.key === (variant === 2 ? 'ArrowLeft' : 'ArrowUp') ? (index + 2) % 3 : event.key === 'Home' ? 0 : event.key === 'End' ? 2 : -1;
    if (next < 0) return;
    event.preventDefault(); select(next); refs.current[next]?.focus();
  }
  return <section className="catalog-media-hero" data-catalog-version={variant} aria-labelledby="catalog-title">
    <div className="catalog-media-heading">
      <div className="catalog-media-stickers is-left" aria-hidden="true">
        <img className="person" src={`${base}images/catalog-intro/girl.png`} alt="" />
        <img className="accent" src={`${base}images/catalog-intro/fire.png`} alt="" />
      </div>
      {variant === 3 || variant === 4 ? <h1 id="catalog-title" className="catalog-static-title"><span>Онлайн-курсы,<br />которые помогут</span><span className="catalog-static-highlight">сдать ОГЭ на 5</span></h1> : <CatalogHeroTitle split={variant !== 1} />}
      <div className="catalog-media-stickers is-right" aria-hidden="true">
        <img className="person" src={`${base}images/catalog-intro/boy.png`} alt="" />
        <img className="accent" src={`${base}images/catalog-intro/heart.png`} alt="" />
      </div>
    </div>
    {variant === 4 ? <CatalogCalendarDemo /> : <div className="catalog-demo-band" data-collapsed={variant === 1 && collapsed}>
    <div className="catalog-demo-collapse" id="catalog-demo-content" inert={variant === 1 && collapsed}>
    <div className="catalog-media-demo" data-active-tab={active}>
      {(variant === 1 || variant === 2) && <div className="catalog-media-tabs" role="tablist" aria-label="Как проходит обучение" aria-orientation={variant === 2 ? 'horizontal' : 'vertical'}>
        {steps.map((step, index) => <button key={step.label} ref={node => { refs.current[index] = node; }} type="button" role="tab" id={`catalog-media-tab-${index}`} aria-selected={active === index} aria-controls="catalog-media-panel" tabIndex={active === index ? 0 : -1} onClick={() => select(index)} onKeyDown={event => keyboard(event, index)}>
          {active === index && <span key={`${active}-${paused}`} className="catalog-media-progress" style={{ animationPlayState: paused || hidden ? 'paused' : 'running' }} aria-hidden="true" />}
          <span className="catalog-step-number">{String(index + 1).padStart(2, '0')}</span>
          <span className="catalog-step-copy">
            <span className="catalog-step-title">{tabs[index]}</span>
          </span>
        </button>)}
      </div>}
      <div className="catalog-media-view" style={{ aspectRatio: videoRatio, '--catalog-video-ratio': videoRatio } as React.CSSProperties}>
      <div className="catalog-media-panel" id="catalog-media-panel" role={variant !== 3 ? 'tabpanel' : 'region'} aria-labelledby={variant !== 3 ? `catalog-media-tab-${active}` : 'catalog-video-caption'} onPointerDownCapture={() => setPaused(true)} onFocusCapture={() => setPaused(true)}>
        <video ref={mainVideo} key={active} autoPlay muted loop playsInline preload="metadata" onLoadedMetadata={event => {
          const video = event.currentTarget;
          if (video.videoWidth && video.videoHeight) setVideoRatio(video.videoWidth / video.videoHeight);
        }} src={`${base}media/catalog/${variant === 3 && active === 2 ? 'exam-window-demo-2.mp4' : videos[active]}`} aria-label={tabs[active]} />
      </div>
      {variant === 3 && <span className="catalog-video-caption" data-video={active} id="catalog-video-caption" key={`caption-${active}`}><span className="catalog-video-caption-text">{active === 1 ? <>Практические<br />вебинары</> : tabs[active]}</span></span>}
      {variant === 2 && <>
        <img className="catalog-player-fire" src={`${base}images/catalog-intro/fire.png`} alt="" aria-hidden="true" />
        <img className="catalog-player-heart" src={`${base}images/catalog-intro/heart.png`} alt="" aria-hidden="true" />
      </>}
      </div>
    </div>
    </div>
    {variant === 1 && <button className="catalog-demo-toggle" type="button" aria-expanded={!collapsed} aria-controls="catalog-demo-content" onClick={() => setCollapsed(value => !value)}>{collapsed ? 'Показать' : 'Скрыть'}</button>}
    </div>
    }
    <div className="catalog-version-switch" role="group" aria-label="Версия страницы курсов">
      {[1, 2, 3, 4].map(value => <button key={value} type="button" aria-pressed={variant === value} onClick={() => {
        const params = new URLSearchParams(search);
        params.set('variant', String(value));
        setLocation(`/catalog?${params}`, { replace: true });
      }}>{value}</button>)}
    </div>
  </section>;
}
