import { ArrowLeft, ChevronRight } from 'lucide-react';
import { useSearch } from 'wouter';
import { pageNavigationMode, parentPageHref } from './pageNavigationModel';
import './page-navigation.css';

type ParentPage = { label: string; path: string; testId?: string };

/** Root pages need no navigation; shallow pages get a back link; deeper pages show ancestors only. */
export function PageNavigation({ parents, onNavigate, className = '' }: {
  parents: ParentPage[];
  onNavigate: (path: string) => void;
  className?: string;
}) {
  const search = useSearch();
  const mode = pageNavigationMode(parents.length);
  if (mode === 'none') return null;
  const shallow = mode === 'back';
  const link = (parent: ParentPage) => (
    <a className="lr-page-navigation-link"
      href={parentPageHref(parent.path, search, import.meta.env.BASE_URL)}
      data-testid={parent.testId} onClick={event => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onNavigate(parent.path);
      }}>
      {shallow && <ArrowLeft size={16} aria-hidden="true" />}
      <span>{parent.label}</span>
    </a>
  );
  return (
    <nav className={`lr-page-navigation ${className}`} aria-label={shallow ? 'Возврат в раздел' : 'Хлебные крошки'}>
      {shallow ? link(parents[0]) : (
        <ol>
          {parents.map((parent, index) => (
            <li key={parent.path}>
              {index > 0 && <ChevronRight size={16} aria-hidden="true" />}
              {link(parent)}
            </li>
          ))}
        </ol>
      )}
    </nav>
  );
}
