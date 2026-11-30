import { ArrowRight, BookOpen, CalendarDays, GraduationCap, Laptop, MonitorPlay } from 'lucide-react';
import { ButtonLarge, Surface } from '@uchi/ui-kit';
import { SubjectIcon } from './SubjectIcon';
import { catalogTeacherImage, courseImages } from './courseImages';
import { annualMathContent } from './annualMathContent';
import { useId } from 'react';
import { catalogCardClickAction } from './catalogCardInteraction';
import type { CatalogCardContent } from './catalogCardContent';
import { photoSources } from './imageSources';

const keepRussianShortWords = (text: string) =>
  text.replace(/(^|[\s(])((?:в|во|к|ко|с|со|о|об|на|по|за|из|у|от|до|под|над|при|для|без|и|а|но|что|как))\s+(?=\S)/giu, '$1$2\u00a0');

export function CourseCard({
  subject, offer, onOpen, headingLevel = 3, active = false, buttonLabel, catalog = false, imageSrc, imageAlt = '', useKit = false, href, catalogContent, teacherName, imagePriority = false,
}: {
  subject: string;
  offer: { title: string; description: string };
  onOpen: () => void;
  headingLevel?: 2 | 3;
  active?: boolean;
  buttonLabel?: string;
  catalog?: boolean;
  imageSrc?: string;
  imageAlt?: string;
  useKit?: boolean;
  href?: string;
  catalogContent?: CatalogCardContent;
  teacherName?: string;
  imagePriority?: boolean;
}) {
  const headingId = useId();
  if (catalog && !catalogContent) throw new Error('Catalog cards require verified highlights');
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  const Container = useKit ? Surface : 'article';
  const title = keepRussianShortWords(offer.title);
  const teacherStart = catalog && teacherName && title.endsWith(teacherName) ? title.length - teacherName.length : -1;
  const description = keepRussianShortWords(offer.description);
  const image = imageSrc ?? (catalog ? catalogTeacherImage : courseImages[subject]);
  const className = `lr-recommend-card ${active ? 'is-active' : ''}`;
  const content = (
    <>
      <div className={`lr-course-art course-cover ${catalog ? 'lr-catalog-course-art' : ''}`}><img {...photoSources(image, '(max-width: 640px) calc(100vw - 48px), (max-width: 1000px) 50vw, 400px')} alt={imageAlt} width={catalog ? 653 : undefined} height={catalog ? 651 : undefined} loading={imagePriority ? 'eager' : 'lazy'} fetchPriority={imagePriority ? 'high' : undefined} decoding="async" /></div>
      <div className="lr-recommend-body">
        <Heading className="lr-course-title" id={headingId}>
          {teacherStart >= 0 ? <>{title.slice(0, teacherStart)}<span className="lr-course-teacher-name">{teacherName}</span></> : title}
        </Heading>
        {catalogContent && catalog ? (
          <ul className="lr-catalog-facts" aria-label="О курсе">
            <li><CalendarDays size={20} aria-hidden="true" /><strong>{keepRussianShortWords(catalogContent.volume)}</strong></li>
            <li><MonitorPlay size={20} aria-hidden="true" /><span>{keepRussianShortWords(catalogContent.format)}</span></li>
            <li><BookOpen size={20} aria-hidden="true" /><span>{keepRussianShortWords(catalogContent.highlight)}</span></li>
          </ul>
        ) : <>
        <div className="lr-meta">
          <span><span aria-hidden="true"><SubjectIcon subject={subject} size={catalog ? 24 : 18} /></span>{subject}</span>
          {!catalog && <span><GraduationCap size={14} />Подготовка к ЕГЭ</span>}
          <span><CalendarDays size={catalog ? 24 : 14} />{subject === 'Математика' ? annualMathContent.durationMonths : 10} месяцев</span>
          {!catalog && <span><Laptop size={14} />{subject === 'Математика' ? annualMathContent.hours : 120} часов</span>}
        </div>
        <p className="lr-description">{description}</p>
        </>}
        {catalog && href ? (
          <span className="lr-button lr-catalog-button" aria-hidden="true">{buttonLabel ?? 'Подробнее'} <ArrowRight size={16} /></span>
        ) : useKit ? (
          <div className="lr-profile-course-action">
            <ButtonLarge text={buttonLabel ?? (active ? 'Открыть курс' : 'Подробнее')} type="Brand" onClick={onOpen} />
          </div>
        ) : (
          <button type="button" className={`lr-button ${catalog ? 'lr-catalog-button' : ''}`} onClick={onOpen}>{buttonLabel ?? (active ? 'Открыть курс' : catalog && subject === 'Математика' ? annualMathContent.cta : 'Подробнее')} <ArrowRight size={16} /></button>
        )}
      </div>
    </>
  );
  if (catalog && href) {
    return (
      <a className={`${className} lr-catalog-card-link`} href={href} aria-labelledby={headingId} onClick={(event) => {
        const selection = event.currentTarget.ownerDocument.getSelection();
        const selectingText = Boolean(selection?.toString() &&
          (event.currentTarget.contains(selection.anchorNode) || event.currentTarget.contains(selection.focusNode)));
        const action = catalogCardClickAction(event, selectingText);
        if (action === 'native') return;
        event.preventDefault();
        if (action === 'open') onOpen();
      }}>{content}</a>
    );
  }
  return <Container role={useKit ? 'article' : undefined} className={className}>{content}</Container>;
}
