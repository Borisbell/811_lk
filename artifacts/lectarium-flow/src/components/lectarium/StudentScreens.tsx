import { useEffect, useRef, useState } from 'react';
import { useLocation, useSearch } from 'wouter';
import { OwnedCourses } from './CatalogPurchaseStates';
import { parseCatalogStage, parseCatalogPreviewCount, catalogOwnedCourseIds } from './catalogStageState';
import { coursePath } from './courseLinks';
import { ChevronDown, LayoutGrid, X } from 'lucide-react';
import { Chip, ChipGroup, Checkbox } from '@uchi/ui-kit';
import { CheckboxItem as DropdownCheckboxItem } from '@radix-ui/react-dropdown-menu';
import type { MouseEvent, ReactNode } from 'react';
import './catalog-grid.css';
import { CatalogHeroTitle } from './CatalogHeroTitle';
import { CatalogExplainer } from './CatalogExplainer';
import { SubjectIcon } from './SubjectIcon';
import { AppShell } from './AppShell';
import { CourseCard } from './CourseCard';
import { getCatalogCardContent } from './catalogCardContent';
import { getTeacherShortName } from './teacherNames';
import type { CourseOffer, Purchase } from './prototypeState';
import { courseSubjects, type CourseSubject } from './subjects';
import { catalogCourses, catalogGrades, catalogExamForGrade, catalogGradeForExam, hasNonDefaultCatalogFilters, filterCatalogCourses, getCatalogCourseTitle, type CatalogCourse, type CatalogExamFilter } from './catalogCourses';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem } from '../ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';

const IMG = `${import.meta.env.BASE_URL}images/`;

const filterSubjects = [
  'Биология', 'Химия', 'Английский язык', 'География',
  'История', 'Обществознание', 'Литература', 'Математика',
  'Физика', 'Русский язык', 'Информатика',
];

function VersionLink({ to, onNavigate, children }: { to: string; onNavigate: (path: string) => void; children: ReactNode }) {
  const href = `${import.meta.env.BASE_URL.replace(/\/$/, '')}${to}`;
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(to);
  };
  return <a className="lr-catalog-version-switch" href={href} onClick={onClick} data-testid={`link-catalog-${to.slice(1)}`}>{children}</a>;
}

export function CatalogScreen({ offers, purchases, grade, onNavigate, onOpenCourse, layout = 'list' }: {
  layout?: 'list' | 'grid';
  offers: Record<CourseSubject, CourseOffer>;
  purchases: Purchase[];
  grade: number;
  onNavigate: (path: string) => void;
  onOpenCourse: (subject: CourseSubject) => void;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const [exam, setExam] = useState<CatalogExamFilter>(layout === 'grid' ? 'ЕГЭ' : null);
  const [selectedGrade, setSelectedGrade] = useState<number | null>(() => layout === 'grid' ? catalogGradeForExam('ЕГЭ', grade) : null);
  const [preview, setPreview] = useState<CatalogCourse | null>(null);
  const previewTrigger = useRef<HTMLElement | null>(null);
  const search = useSearch();
  const variantParam = new URLSearchParams(search).get('variant');
  const variant = variantParam === '2' ? 2 : variantParam === '3' ? 3 : 1;
  const [, setLocation] = useLocation();
  // Presentation-only preview stage; never touches purchases or stored state.
  const stage = parseCatalogStage(search);
  const previewCount = parseCatalogPreviewCount(search);
  const ownedCourseIds = catalogOwnedCourseIds(stage, previewCount, purchases);
  const catalogBase = () => {
    const params = new URLSearchParams(search);
    params.delete('course');
    const query = params.toString();
    return `${layout === 'grid' ? '/catalog' : '/catalog-list'}${query ? `?${query}` : ''}`;
  };
  useEffect(() => {
    const id = new URLSearchParams(search).get('course');
    setPreview(catalogCourses.find((course) => course.id === id) ?? null);
  }, [search]);
  const matching = filterCatalogCourses(exam, selected, ownedCourseIds);
  const onlyOwnedMatches = ownedCourseIds.length > 0 && !matching.length && filterCatalogCourses(exam, selected).length > 0;
  const openCourse = (course: CatalogCourse) => {
    const available = course.exam === 'ЕГЭ' ? courseSubjects.find((subject) => subject === course.subject) : undefined;
    if (available) onOpenCourse(available);
    else {
      previewTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setPreview(course);
    }
  };
  const cards = matching.map((course, index) => {
                const available = course.exam === 'ЕГЭ' ? courseSubjects.find((s) => s === course.subject) : undefined;
                const bought = available && purchases.some((p) => p.subject === available);
                const offer = {
                  title: getCatalogCourseTitle(course),
                  description: available ? offers[available].description : `Годовая подготовка к ${course.exam}: теория и практика по предмету «${course.subject}».`,
                };
                return <CourseCard key={course.id} subject={course.subject} offer={offer} headingLevel={layout === 'list' || stage !== 'before' ? 3 : 2} catalog imagePriority={index < 3} active={Boolean(bought && available !== courseSubjects[0])}
                  catalogContent={getCatalogCardContent(course.id)}
                  teacherName={getTeacherShortName(course.teacherInstrumental)}
                  href={`${import.meta.env.BASE_URL.replace(/\/$/, '')}${available ? coursePath(available) : `${catalogBase()}${catalogBase().includes('?') ? '&' : '?'}course=${encodeURIComponent(course.id)}`}`}
                  imageSrc={`${import.meta.env.BASE_URL}images/catalog-teachers/${course.image}`} imageAlt={`Преподаватель — ${course.teacher}`}
                  buttonLabel="Подробнее о курсе" onOpen={() => openCourse(course)} />;
  });
  const empty = !matching.length ? <div className="lr-card lr-notice lr-empty-copy" role="status">
              {onlyOwnedMatches
                ? 'Курсы по выбранным фильтрам уже есть в «Моих курсах». Выберите другой предмет или экзамен.'
                : 'Пока нет курсов по выбранным предметам. Снимите часть фильтров или выберите другой экзамен.'}
            </div> : null;
  const toggle = (s: string) => setSelected((c) => c.includes(s) ? c.filter((x) => x !== s) : [...c, s]);
  const chooseExam = (next: CatalogExamFilter) => {
    setExam(next);
    setSelectedGrade((current) => catalogGradeForExam(next, current));
  };
  const chooseGrade = (value: string) => {
    const nextGrade = Number(value);
    const nextExam = catalogExamForGrade(nextGrade);
    if (nextExam === null) return;
    setSelectedGrade(nextGrade);
    setExam(nextExam);
  };
  const toolbar = (layout === 'grid' && <div className="lr-catalog-toolbar" role="region" aria-label="Фильтры курсов">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Chip className="lr-catalog-tool" data-testid="button-grade"
                      label={selectedGrade === null ? 'Класс' : `${selectedGrade} класс`}
                      iconRight={<ChevronDown size={16} aria-hidden="true" />}
                      aria-pressed={undefined}
                      aria-label={selectedGrade === null ? 'Выбрать класс' : `Выбрать класс, сейчас ${selectedGrade}`} />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="lr-catalog-grid-menu" aria-label="Класс">
                    <DropdownMenuRadioGroup value={selectedGrade === null ? '' : String(selectedGrade)} onValueChange={chooseGrade}>
                      {catalogGrades.map((item) => (
                        <DropdownMenuRadioItem key={item} value={String(item)} className="lr-catalog-grid-menu-item" data-testid={`option-grade-${item}`}>
                            {item} класс
                        </DropdownMenuRadioItem>
                      ))}
                    </DropdownMenuRadioGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
                <div className="lr-catalog-exam-control" role="group" aria-label="Выбрать экзамен">
                  <ChipGroup chips={['ЕГЭ', 'ОГЭ']} selected={exam} className="lr-catalog-toolbar-group"
                    onSelect={(item) => {
                      if (item === 'ЕГЭ' || item === 'ОГЭ') chooseExam(exam === item ? null : item);
                    }} />
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Chip className={`lr-catalog-tool lr-catalog-subject-trigger ${selected.length ? 'selected' : ''}`}
                      data-testid="button-subjects" active={selected.length > 0} aria-pressed={undefined}
                      label={selected.length === 0 ? 'Предмет' : selected.length === 1 ? selected[0] : `Предметы: ${selected.length}`}
                      iconRight={<ChevronDown size={16} aria-hidden="true" />} />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="lr-catalog-grid-menu">
                    {filterSubjects.map((s) => (
                      <DropdownCheckboxItem key={s} asChild checked={selected.includes(s)}
                        onSelect={(e) => e.preventDefault()} onCheckedChange={() => toggle(s)}>
                        <Checkbox checked={selected.includes(s)} className="lr-catalog-grid-menu-item lr-catalog-kit-checkbox"
                            data-testid={`checkbox-subject-${s}`} label={<><SubjectIcon subject={s} size={24} />{s}</>} />
                      </DropdownCheckboxItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
                {hasNonDefaultCatalogFilters(exam, selected, selectedGrade, grade) && (
                  <button type="button" className="lr-catalog-clear" onClick={() => { chooseExam(null); setSelected([]); }} data-testid="button-clear-filters">
                    <X size={16} aria-hidden="true" />Очистить
                  </button>
                )}
              </div>);
  return (
    <AppShell active="catalog" onNavigate={onNavigate}>
      {layout === 'grid' && <div className="lr-catalog-variant-switch" role="group" aria-label="Вариант дизайна курсов">
        {[1, 2, 3].map(value => <button key={value} type="button" aria-pressed={variant === value} onClick={() => {
          const params = new URLSearchParams(search);
          params.set('variant', String(value));
          setLocation(`/catalog?${params}`, { replace: true });
        }}>{value}</button>)}
      </div>}
      <div className={`lr-content lr-catalog${stage !== 'before' ? ' lr-catalog--owned' : ''}`}>
        {stage !== 'before' && <>
          <OwnedCourses count={previewCount} courseIds={ownedCourseIds} onOpenCourse={onOpenCourse} />
          <section className="lr-cps-all" aria-labelledby="catalog-all-title">
            <h2 id="catalog-all-title" className="lr-cps-all-heading">Другие курсы</h2>
            {toolbar}
          </section>
        </>}
        {stage === 'before' && <section data-variant={variant} className={`lr-catalog-hero${layout === 'grid' ? ' lr-catalog-hero--stage' : ''}`} aria-labelledby="catalog-title">
          {layout === 'grid' && variant === 3 && <>
            <div className="lr-variant-glows" aria-hidden="true">
              {['glow-purple', 'glow-green'].map(name => <img key={name} className={`lr-variant-${name}`} src={`${IMG}catalog-intro/${name}.svg`} alt="" />)}
            </div>
            <div className="lr-variant-art" aria-hidden="true">
              {['girl', 'boy', 'fire', 'heart', 'rocket'].map(name => <img key={name} className={`lr-variant-${name}`} src={`${IMG}catalog-intro/${name}.png`} alt="" />)}
            </div>
          </>}
          {layout === 'grid' && <div className="lr-hero-side lr-hero-side--left" aria-hidden="true">
            <div className="lr-hero-illustration">
            <img className="lr-hero-person" src={IMG+'catalog-hero-girl.webp'} srcSet={IMG+'catalog-hero-girl-320.webp 320w, '+IMG+'catalog-hero-girl.webp 593w'}
              sizes="(max-width: 900px) 120px, 300px" width={593} height={612} alt="" loading="eager" decoding="async" />
            <img className="lr-hero-sticker lr-hero-sticker--fire" src={IMG+'catalog-hero-fire.webp'} width={226} height={226} alt="" loading="eager" decoding="async" />
            </div>
          </div>}
          <div className="lr-catalog-header">
            <div className="lr-page-title">
              {layout === 'grid' ? <CatalogHeroTitle split={variant === 3} /> : <h1 id="catalog-title">Готовимся к ЕГЭ и ОГЭ — <span className="lr-name-highlight">вместе.</span></h1>}
            </div>
            {layout === 'list' && <VersionLink to="/catalog" onNavigate={onNavigate}><LayoutGrid size={16} aria-hidden="true" />Каталог плиткой</VersionLink>}
              {layout === 'list' && toolbar}
          </div>
          {layout === 'grid' && <CatalogExplainer variant={variant} />}
          {layout === 'grid' && <div className="lr-hero-side lr-hero-side--right" aria-hidden="true">
            <div className="lr-hero-illustration">
            <img className="lr-hero-person" src={IMG+'catalog-hero-boy.webp'} srcSet={IMG+'catalog-hero-boy-320.webp 320w, '+IMG+'catalog-hero-boy.webp 608w'}
              sizes="(max-width: 900px) 120px, 300px" width={608} height={581} alt="" loading="eager" decoding="async" />
            <img className="lr-hero-sticker lr-hero-sticker--heart" src={IMG+'catalog-hero-heart.webp'} width={226} height={226} alt="" loading="eager" decoding="async" />
            </div>
          </div>}
        </section>}
        {stage === 'before' && layout === 'grid' && toolbar}
        {layout === 'grid' ? (
          <div className="lr-catalog-grid-body">
            <div className="lr-catalog--grid">{cards}</div>
            {empty}
          </div>
        ) : (
        <div className="lr-catalog-layout">
          <aside className="lr-catalog-filters" aria-label="Фильтр по предметам">
            <div className="lr-catalog-filter-section">
              <h2>Экзамен</h2>
              <div className="lr-exam-options" role="group" aria-label="Выбрать экзамен">
                {(['ЕГЭ', 'ОГЭ'] as const).map((item) => (
                  <button key={item} type="button" className={`lr-exam-option ${exam === item ? 'selected' : ''}`}
                    aria-pressed={exam === item} onClick={() => setExam((current) => current === item ? null : item)}>{item}</button>
                ))}
              </div>
            </div>
            <div className="lr-catalog-filter-section">
              <h2>Класс</h2>
              <button type="button" className="lr-grade-link" onClick={() => onNavigate('/profile')}
                aria-label={`Изменить класс профиля, сейчас ${grade}`}>
                <span>{grade} класс</span><ChevronDown size={16} aria-hidden="true" />
              </button>
            </div>
            <div className="lr-catalog-filter-section">
              <h2>Предметы</h2>
              <div className="lr-subject-row">
              {filterSubjects.map((s) => (
                <button key={s} type="button" aria-pressed={selected.includes(s)} className={`lr-subject-pill ${selected.includes(s) ? 'selected' : ''}`} onClick={() => toggle(s)}>
                  <SubjectIcon subject={s} size={36} />{s}
                </button>
              ))}
              </div>
            </div>
          </aside>
          <div className="lr-catalog-results">
            <h2 className="lr-catalog-results-heading">Курсы</h2>
            <div className="lr-course-stack">
              {cards}
            </div>
            {empty}
          </div>
        </div>
        )}
      </div>
      <Dialog open={preview !== null} onOpenChange={(open) => {
        if (!open) {
          setPreview(null);
          if (new URLSearchParams(search).has('course')) setLocation(catalogBase());
        }
      }}>
        <DialogContent className="lr lr-catalog-preview" onCloseAutoFocus={(event) => {
          if (previewTrigger.current?.isConnected) {
            event.preventDefault();
            previewTrigger.current.focus({ preventScroll: true });
          }
        }}>
          <DialogHeader>
            <DialogTitle>{preview ? getCatalogCourseTitle(preview) : ''}</DialogTitle>
            <DialogDescription>Преподаватель — {preview?.teacher}</DialogDescription>
          </DialogHeader>
          <p>Подробная программа этого курса пока не добавлена в прототип.</p>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
