import { useEffect, useRef, useState } from 'react';
import { GraduationCap, NotebookPen, Shapes } from 'lucide-react';
import './training-navigation.css';

const sections = [
  { id: 'training-teacher', label: 'Задания от учителя', Icon: NotebookPen },
  { id: 'training-practice', label: 'Подготовка к экзаменам', Icon: GraduationCap },
  { id: 'training-games', label: 'Школьные предметы', Icon: Shapes },
];

/** Adapted from 8-11_prot: reserved space, fixed blurred bar and scroll tracking. */
export function TrainingNavigation() {
  const shellRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(sections[0].id);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const shell = shellRef.current;
    const nav = navRef.current;
    const header = shell?.closest('.lr')?.querySelector<HTMLElement>('.lr-topbar');
    if (!shell || !nav || !header) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const headerHeight = header.getBoundingClientRect().height;
      const rect = shell.getBoundingClientRect();
      nav.style.setProperty('--training-nav-top', `${headerHeight}px`);
      nav.style.setProperty('--training-nav-left', `${rect.left}px`);
      nav.style.setProperty('--training-nav-right', `${Math.max(0, document.documentElement.clientWidth - rect.right)}px`);
      const navHeight = nav.getBoundingClientRect().height;
      shell.style.height = `${navHeight}px`;
      const line = headerHeight + navHeight + 24;
      const available = sections.filter(({ id }) => document.getElementById(id));
      let current: string | undefined = available[0]?.id;
      for (const { id } of available) {
        const section = document.getElementById(id)!;
        section.style.scrollMarginTop = `${line}px`;
        if (section.getBoundingClientRect().top <= line + 1) current = id;
      }
      if (window.scrollY > 0 && window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2) current = available.at(-1)?.id;
      if (current) setActive(current);
      setStuck(rect.top <= headerHeight);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const observer = new ResizeObserver(schedule);
    [shell, nav, header, ...sections.flatMap(({ id }) => document.getElementById(id) ?? [])].forEach(node => observer.observe(node));
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    update();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); };
  }, []);
  useEffect(() => {
    const nav = navRef.current;
    const link = nav?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!nav || !link || nav.scrollWidth <= nav.clientWidth) return;
    const a = link.getBoundingClientRect(), b = nav.getBoundingClientRect();
    nav.scrollTo({ left: nav.scrollLeft + a.left - b.left - (b.width - a.width) / 2,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }, [active]);
  return <div ref={shellRef} className="lr-training-anchor-shell">
    <nav ref={navRef} className={`lr-training-section-nav${stuck ? ' is-stuck' : ''}`} aria-label="Разделы тренажёров">
      {sections.map(({ id, label, Icon }) => <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined}
        onClick={event => {
          if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          const section = document.getElementById(id);
          if (!section) return;
          history.replaceState(history.state, '', `${location.pathname}${location.search}#${id}`);
          section.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
          section.focus({ preventScroll: true });
        }}><Icon size={20} aria-hidden="true" />{label}</a>)}
    </nav>
  </div>;
}
