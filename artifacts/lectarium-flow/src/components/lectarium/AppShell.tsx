import { type ReactNode, useLayoutEffect, useRef } from 'react';
import { useLocation, useSearch } from 'wouter';
import { catalogStageHref, newUserPreviewHref, parseCatalogStage, withCatalogPreview } from './catalogStageState';
import { CatalogStageSwitcher } from './CatalogPurchaseStates';
import { BookOpen, Target, Trophy, UserRound } from 'lucide-react';
import { useHasPendingHomework } from './imported/importedState';

type ActiveSection = 'catalog' | 'practice' | 'olympiad' | 'profile' | null;
type ShellVariant = 'app' | 'course' | 'olympiad';

export function AppShell({
  children,
  active = 'catalog',
  variant = 'app',
  onNavigate,
  imported,
  practiceLabel = 'Тренажёры',
  practiceBadge,
}: {
  children: ReactNode;
  /** Opt-in for sections imported from 8-11_prot: sticky header + page background. */
  imported?: 'night' | 'lavender';
  practiceLabel?: string;
  practiceBadge?: string;
  active?: ActiveSection;
  variant?: ShellVariant;
  onNavigate: (path: string) => void;
}) {
  const search = useSearch();
  const [location, setLocation] = useLocation();
  const stage = parseCatalogStage(search);
  const hasPendingHomework = useHasPendingHomework(stage);
  const homeworkBadge = stage === 'purchased' ? practiceBadge ?? (hasPendingHomework ? 'ДЗ' : undefined) : undefined;
  const bare = variant !== 'app';
  const catalogLayout = variant === 'app' && active === 'catalog';
  const headerRef = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const header = headerRef.current;
    const shell = header?.parentElement;
    if (!header || !shell) return;
    const update = () => shell.style.setProperty('--layout-header-height', `${header.getBoundingClientRect().height}px`);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const items = [
    { id: 'catalog' as const, label: 'Курсы', path: '/catalog', icon: BookOpen },
    { id: 'practice' as const, label: practiceLabel, path: '/practice', icon: Target },
    { id: 'olympiad' as const, label: 'Олимпиады', path: '/olympiad', icon: Trophy },
  ];

  return (
    <div className={`lr lr-sidebar-hidden lr-shell-${variant} ${catalogLayout ? 'lr-catalog-shell' : ''}${imported ? ` lr-shell-imported lr-imp-bg-${imported}` : ''}`}>
      <header ref={headerRef} className="lr-topbar">
        <button className="lr-brand" onClick={() => onNavigate('/catalog')} aria-label="Учи.ру — в каталог">
          <img className="lr-brand-logo" src={`${import.meta.env.BASE_URL}images/uchi-logo.svg`} alt="Учи.ру" />
        </button>
        <nav className="lr-top-nav" aria-label="Основная навигация">
          {items.map(({ id, label, path, icon: Icon }) => (
            <button key={id} type="button" data-testid={`nav-${id}`} data-onboarding-target={id === 'practice' ? 'trainers' : undefined} className={`lr-top-nav-item ${active === id ? 'active' : ''} ${id === 'practice' && homeworkBadge ? 'has-badge' : ''}`} aria-current={active === id ? 'page' : undefined} onClick={() => onNavigate(path)}>
              <Icon size={17} /><span>{label}</span>
              {id === 'practice' && homeworkBadge && <span className="lr-imp-nav-badge" aria-label="есть домашнее задание" data-testid="badge-practice-homework">{homeworkBadge}</span>}
            </button>
          ))}
        </nav>
        <div className="lr-top-right">
          <a data-testid="nav-profile" className={`lr-top-nav-item ${active === 'profile' ? 'active' : ''}`}
            aria-current={active === 'profile' ? 'page' : undefined}
            href={`${base}${withCatalogPreview('/profile', search)}`} onClick={event => {
              if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              onNavigate('/profile');
            }}>
            <UserRound size={17} /><span>Профиль</span>
          </a>
        </div>
      </header>
      <div className={`lr-layout ${bare ? 'lr-layout-bare' : ''}`}>
        <main className={`lr-main ${bare ? 'lr-main-bare' : ''}`}>
          {children}
          <div className="lr-cps-spacer" aria-hidden="true" />
        </main>
      </div>
      <CatalogStageSwitcher stage={stage}
        newUser={new URLSearchParams(search).get('catalogStage') === 'new'}
        onNewUser={() => {
          setLocation(newUserPreviewHref(search, `${location}${window.location.hash}`), { replace: true });
        }}
        onChange={(next) => {
        setLocation(catalogStageHref(search, next, `${location}${window.location.hash}`), { replace: true });
      }} />
    </div>
  );
}
