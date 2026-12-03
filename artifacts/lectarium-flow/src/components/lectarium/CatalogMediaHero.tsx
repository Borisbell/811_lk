import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { CatalogHeroTitle } from './CatalogHeroTitle';
import './catalog-media-hero.css';
import { Plus, Minus, ZoomIn, ZoomOut, RotateCcw, ExternalLink } from 'lucide-react';

const tabs = ['Видео с теорией', 'Практические вебинары', 'Пробники'];
const steps = [
  { label: 'Мини-занятия', title: 'Разберись в теме за одно мини-занятие', description: 'Смотри объяснение эксперта, затем закрепляй тему тестом', note: 'После занятия — тест по теме', timing: '10–15 минут' },
  { label: 'Вебинары', title: 'Практикуйся на вебинаре', description: 'Разбирай задания вместе с экспертом и закрепляй тему домашней практикой', note: 'Можно пересмотреть в записи', timing: 'Онлайн и в записи' },
  { label: 'Пробники', title: 'Проверяй себя на пробниках', description: 'Тренируйся в формате экзамена и понимай, какие темы стоит подтянуть', note: 'Результаты и разбор ошибок', timing: 'Каждый месяц' },
];
const base = import.meta.env.BASE_URL;

export function CatalogMediaHero() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [pdfZoom, setPdfZoom] = useState(1);
  const [hidden, setHidden] = useState(document.hidden);
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  useEffect(() => {
    const sync = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, []);
  useEffect(() => {
    if (paused || hidden) return;
    const timer = window.setTimeout(() => setActive(value => (value + 1) % tabs.length), 4000);
    return () => window.clearTimeout(timer);
  }, [active, paused, hidden]);
  function select(index: number) { setActive(index); setPaused(true); }
  function keyboard(event: KeyboardEvent, index: number) {
    const next = event.key === 'ArrowDown' ? (index + 1) % 3 : event.key === 'ArrowUp' ? (index + 2) % 3 : event.key === 'Home' ? 0 : event.key === 'End' ? 2 : -1;
    if (next < 0) return;
    event.preventDefault(); select(next); refs.current[next]?.focus();
  }
  return <section className="catalog-media-hero" aria-labelledby="catalog-title">
    <div className="catalog-media-heading">
      <div className="catalog-media-stickers is-left" aria-hidden="true">
        <img className="person" src={`${base}images/catalog-intro/girl.png`} alt="" />
        <img className="accent" src={`${base}images/catalog-intro/fire.png`} alt="" />
      </div>
      <CatalogHeroTitle />
      <div className="catalog-media-stickers is-right" aria-hidden="true">
        <img className="person" src={`${base}images/catalog-intro/boy.png`} alt="" />
        <img className="accent" src={`${base}images/catalog-intro/heart.png`} alt="" />
      </div>
    </div>
    <div className="catalog-media-demo" data-active-tab={active}>
      <div className="catalog-media-tabs" role="tablist" aria-label="Как проходит обучение" aria-orientation="vertical">
        {steps.map((step, index) => <button key={step.label} ref={node => { refs.current[index] = node; }} type="button" role="tab" id={`catalog-media-tab-${index}`} aria-selected={active === index} aria-controls="catalog-media-panel" tabIndex={active === index ? 0 : -1} onClick={() => select(index)} onKeyDown={event => keyboard(event, index)}>
          {active === index && <span key={`${active}-${paused}`} className="catalog-media-progress" style={{ animationPlayState: paused || hidden ? 'paused' : 'running' }} aria-hidden="true" />}
          <span className="catalog-step-number">{String(index + 1).padStart(2, '0')}</span>
          <span className="catalog-step-copy">
            <span className="catalog-step-title">{tabs[index]}</span>
            <span className="catalog-step-details" aria-hidden={active !== index}><span className="catalog-step-note">{step.note}</span></span>
          </span>
          {active === index ? <Minus className="catalog-step-icon" size={20} aria-hidden="true" /> : <Plus className="catalog-step-icon" size={20} aria-hidden="true" />}
        </button>)}
      </div>
      <div className="catalog-media-view">
      <div className="catalog-media-panel" id="catalog-media-panel" role="tabpanel" aria-labelledby={`catalog-media-tab-${active}`} onPointerDownCapture={() => setPaused(true)} onFocusCapture={() => setPaused(true)}>
        {active < 2 ? <video key={active} controls autoPlay muted playsInline preload="metadata" src={`${base}media/catalog/${active === 0 ? 'theory' : 'webinar'}.mp4`} aria-label={tabs[active]} /> : <div className="catalog-pdf-preview">
          <div className="catalog-pdf-tools" role="toolbar" aria-label="Масштаб пробника">
            <button type="button" aria-label="Уменьшить" disabled={pdfZoom <= 1} onClick={() => setPdfZoom(value => Math.max(1, value - .25))}><ZoomOut size={20} /></button>
            <output aria-live="polite">{Math.round(pdfZoom * 100)}%</output>
            <button type="button" aria-label="Увеличить" disabled={pdfZoom >= 4} onClick={() => setPdfZoom(value => Math.min(4, value + .25))}><ZoomIn size={20} /></button>
            <button type="button" aria-label="Сбросить масштаб" onClick={() => setPdfZoom(1)}><RotateCcw size={18} /></button>
            <a href={`${base}media/catalog/mock-exam.pdf`} target="_blank" rel="noreferrer" aria-label="Открыть полный PDF в новой вкладке"><ExternalLink size={18} /><span>Полный PDF</span></a>
          </div>
          <div className="catalog-pdf-scroll" tabIndex={0} role="region" aria-label="Первая страница пробника. Прокручивайте для просмотра увеличенной страницы">
            <img className="catalog-media-pdf-page" style={{ width: `${pdfZoom * 100}%` }} src={`${base}media/catalog/mock-exam-page-1.png`} alt="Первая страница пробника ЕГЭ по русскому языку" />
          </div>
        </div>}
      </div>
      </div>
    </div>
  </section>;
}
