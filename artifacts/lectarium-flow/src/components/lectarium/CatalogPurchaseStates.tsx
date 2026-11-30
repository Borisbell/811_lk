import { ExternalLink } from 'lucide-react';
import { ImpButton } from './imported/ImportedModal';
import './imported/imported.css';
import './catalog-purchase-states.css';
import { catalogCourses, type CatalogCourse } from './catalogCourses';
import { getTeacherShortName } from './teacherNames';
import type { CourseSubject } from './subjects';
import { PARTNER_URL, previewOwnedIds, type CatalogStage, type CatalogPreviewCount } from './catalogStageState';

const stages: { id: CatalogStage; label: string }[] = [
  { id: 'before', label: 'До покупки' },
  { id: 'purchased', label: 'После покупки' },
];

/** Demonstration fixture for preview mode only. Never written to purchases. */
const previewOwned = previewOwnedIds.map((id) => catalogCourses.find((course) => course.id === id)!);
const courseSubject = (course: CatalogCourse) => course.subject as CourseSubject;

export function CatalogStageSwitcher({ stage, onChange, newUser, onNewUser }: {
  stage: CatalogStage;
  onChange: (stage: CatalogStage) => void;
  newUser: boolean;
  onNewUser: () => void;
}) {
  return (
    <fieldset className="lr-cps-switcher" data-testid="switcher-catalog-stage">
      <legend className="lr-cps-switcher-legend">Состояние приложения</legend>
      <label className="lr-cps-switcher-option" data-active={newUser}>
        <input type="radio" name="catalog-stage" value="new" checked={newUser}
          onChange={onNewUser} data-testid="radio-stage-new" />
        <span>Новый пользователь</span>
      </label>
      {stages.map((item) => (
        <label key={item.id} className="lr-cps-switcher-option" data-active={!newUser && stage === item.id}>
          <input type="radio" name="catalog-stage" value={item.id} checked={!newUser && stage === item.id}
            onChange={() => onChange(item.id)} data-testid={`radio-stage-${item.id}`} />
          <span>{item.label}</span>
        </label>
      ))}
    </fieldset>
  );
}

export function OwnedCourses({ count, courseIds, onOpenCourse }: {
  count: CatalogPreviewCount;
  courseIds?: readonly string[];
  onOpenCourse: (subject: CourseSubject) => void;
}) {
  return (
    <section className="lr-imported lr-cps-owned" aria-labelledby="catalog-title">
      <div className="lr-cps-owned-head">
        <div className="lr-page-title"><h1 id="catalog-title">Мои курсы</h1></div>
        <p className="lr-cps-platform-note">Занятия проходят на платформе Лектариума — откроется в новой вкладке.</p>
      </div>
      <OwnedCourseGrid count={count} courseIds={courseIds} onOpenCourse={onOpenCourse} />
    </section>
  );
}

export function OwnedCourseGrid({ count, courseIds, onOpenCourse, excludeSubjects = [] }: {
  count: CatalogPreviewCount;
  courseIds?: readonly string[];
  onOpenCourse: (subject: CourseSubject) => void;
  excludeSubjects?: CourseSubject[];
}) {
  const courses = courseIds ? catalogCourses.filter((course) => courseIds.includes(course.id)) : previewOwned.slice(0, count);
  return (
      <div className="lr-cps-owned-grid">
        {courses.filter(course => !excludeSubjects.includes(courseSubject(course))).map((course) => (
          <article key={course.id} id={`owned-${course.id}`} tabIndex={-1} className="lr-cps-card" data-testid={`card-owned-${course.id}`}>
            <div className="lr-cps-card-head">
              <img className="lr-cps-portrait" src={`${import.meta.env.BASE_URL}images/catalog-teachers/${course.image}`} alt="" width={72} height={72} loading="lazy" decoding="async" />
              <div>
                <h2 className="lr-cps-title">{course.exam} {course.subjectPhrase}</h2>
                <p className="lr-cps-teacher">с {getTeacherShortName(course.teacherInstrumental)}</p>
              </div>
            </div>
            <div className="lr-cps-card-body">
              <div className="lr-cps-actions">
                <a className="lr-cps-external" href={PARTNER_URL} target="_blank" rel="noopener noreferrer" data-testid={`link-partner-${course.id}`}
                  aria-label={`Перейти к занятиям на Лектариуме, ${course.subject} (новая вкладка)`}>
                  Перейти к занятиям<ExternalLink size={16} aria-hidden="true" />
                </a>
                <ImpButton text="О курсе" variant="secondary" size="medium" onClick={() => onOpenCourse(courseSubject(course))} data-testid={`button-about-${course.id}`} />
              </div>
            </div>
          </article>
        ))}
      </div>
  );
}
