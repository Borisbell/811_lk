import { photoSources } from './imageSources';
import { AppShell } from './AppShell';
import { CircleHelp } from 'lucide-react';
import { PageNavigation } from './PageNavigation';
import { CourseButton } from './CourseButton';
import { CourseDetail, type CourseDetailData } from './CourseDetail';
import { mathCourseFaqs, mathCourseReviews, mathCourseSourceUrl, mathCourseTariffs, mathCourseTopics } from './mathCourseContent';
import { annualMathContent } from './annualMathContent';
import { subjectCourseReviews, subjectCourseTariffs } from './subjectCourseContent';
import { russianCourseContent } from './russianCourseContent';
import { informaticsCourseContent } from './informaticsCourseContent';
import { landingTeacherImages, landingTeacherImageSize, teacherPanelImages } from './landingTeacherImages';
import { HeroStickers } from './HeroStickers';
import { catalogCourses, getCatalogCourseTitle } from './catalogCourses';
import './course-detail.css';

const img = (n: string) => `${import.meta.env.BASE_URL}images/${n}`;

/* Reference portrait, paired with the teacher identity confirmed by the user. */
const mathData: CourseDetailData = {
  subject: 'Математика',
  subjectPhrase: 'по профильной математике',
  sourceUrl: mathCourseSourceUrl,
  teacherImage: img(teacherPanelImages['Математика']),
  teacherImageCutout: true,
  heroImage: img(landingTeacherImages['Математика']),
  heroImageIncludesGraphic: true,
  heroImageMirrored: false,
  hero: annualMathContent,
  statistics: annualMathContent.statistics,
  included: annualMathContent.included,
  tariffNote: annualMathContent.tariffNote,
  outcomes: annualMathContent.outcomes,
  teacher: {
    name: annualMathContent.teacher.name,
    description: `${annualMathContent.teacher.description}. ${annualMathContent.teacher.education}`,
    approach: annualMathContent.teacher.approach,
    score: annualMathContent.teacher.score,
    experience: annualMathContent.teacher.experience,
    credential: annualMathContent.teacher.education,
  },
  teacherFacts: [
    { value: annualMathContent.teacher.score, label: 'Средний результат пользователя' },
    { value: 'ЛЭТИ', label: 'Два красных диплома' },
  ],
  topics: mathCourseTopics,
  faqs: mathCourseFaqs,
  tariffs: mathCourseTariffs,
  reviews: mathCourseReviews,
};

function getData(subject: string): CourseDetailData | null {
  if (subject === 'Математика') return mathData;
  if (subject === 'Русский язык') return {
    ...russianCourseContent,
    heroImage: img(landingTeacherImages['Русский язык']),
    heroImageIncludesGraphic: true,
    heroImageMirrored: false,
    teacherImage: img(teacherPanelImages['Русский язык']),
    teacherImageCutout: true,
    tariffs: subjectCourseTariffs,
    reviews: subjectCourseReviews,
  };
  const c = subject === 'Информатика' ? informaticsCourseContent : null;
  return c ? {
    ...c,
    heroImage: img(landingTeacherImages['Информатика']),
    heroImageIncludesGraphic: true,
    heroImageMirrored: false,
    teacherImage: img(teacherPanelImages['Информатика']),
    teacherImageCutout: true,
    tariffs: subjectCourseTariffs,
    reviews: subjectCourseReviews,
  } : null;
}

export function CourseLandingPage({ subject, title, onNavigate, onChoosePlan, active = false }: {
  subject: string;
  title: string;
  onNavigate: (path: string) => void;
  onChoosePlan: (planId: 'base' | 'pro' | 'premium') => void;
  active?: boolean;
}) {
  const data = getData(subject);
  const catalogCourse = catalogCourses.find((course) => course.exam === 'ЕГЭ' && course.subject === subject);
  const courseTitle = catalogCourse ? getCatalogCourseTitle(catalogCourse) : title;
  const teacherStart = catalogCourse ? courseTitle.lastIndexOf(' с ') : -1;
  return (
    <AppShell variant="course" active="catalog" onNavigate={onNavigate}>
      <div className="cd-page">
        <div className="cd-band">
          <PageNavigation className="cd-inner cd-page-navigation" parents={[{ label: 'Курсы', path: '/catalog' }]} onNavigate={onNavigate} />
        </div>
        <section className="cd-hero-band">
          <div className={`cd-hero${data?.heroImageWithCaption ? ' is-captioned' : ''}`}>
            {!data?.heroImageIncludesGraphic && <span className="cd-hero-blob" aria-hidden="true" style={{ maskImage: `url("${img('course-new-hero-shape.svg')}")`, WebkitMaskImage: `url("${img('course-new-hero-shape.svg')}")` }} />}
            <img className={`cd-hero-photo${data?.heroImageIncludesGraphic ? ' is-composite' : ''}${data?.heroImageMirrored === false ? ' is-unmirrored' : ''}`} {...photoSources(data?.heroImage ?? img('course-new-hero.webp'), '(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 650px')} width={data?.heroImage ? landingTeacherImageSize.width : undefined} height={data?.heroImage ? landingTeacherImageSize.height : undefined} alt={data?.heroImage ? data.teacher.name : ''} loading="eager" fetchPriority="high" decoding="async" />
            <HeroStickers subject={subject} />
            <div className="cd-hero-copy">
              <div className="cd-hero-tags">
                <span className="cd-pill">{active ? 'Активен · доступен в покупках' : 'Идёт набор'}</span>
                <span className="cd-pill cd-pill-white">10 месяцев</span>
                <span className="cd-pill cd-pill-white">120 часов</span>
              </div>
              <h1>{teacherStart >= 0 ? <>{courseTitle.slice(0, teacherStart)}{' '}<span className="cd-hero-title-teacher">{courseTitle.slice(teacherStart + 1)}</span></> : courseTitle}</h1>
              <p>{data?.hero?.subtitle ?? 'От теории к практике: разберёте все типы задач и дойдёте до уверенного решения второй части — за год.'}</p>
              <CourseButton text="Выбрать вариант подготовки" data-testid="button-course-choose-variant" onClick={() => {
                  const plans = document.getElementById('lr-plans');
                  plans?.focus({ preventScroll: true });
                  plans?.scrollIntoView({
                    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
                    block: 'start',
                  });
                }} />
            </div>
          </div>
          {data?.statistics ? <div className="cd-stats cd-stats-reference" role="group" aria-label="Статистика Лектариума" data-testid="course-statistics">
            {data.statistics.map(({ value, label }) => (
              <div key={value}><strong>{value}</strong><span>{label}</span></div>
            ))}
            <details className="cd-stats-help">
              <summary aria-label="О показателях статистики"><CircleHelp size={18} aria-hidden="true" /></summary>
              <p>{data.statisticsNote ?? 'Общие показатели школы из предоставленного макета, а не результаты конкретного курса. Источник и дата рейтинга «№1» в макете не указаны.'}</p>
            </details>
          </div> : <div className="cd-stats">
            <div><strong>{data?.hero?.hours ?? 120}</strong><span>часов программы</span></div>
            <div><strong>{data?.hero?.durationMonths ?? 10}</strong><span>месяцев поэтапной подготовки</span></div>
            <div><strong>{data?.topics.length ?? '—'}</strong><span>тематических блоков</span></div>
          </div>}
        </section>
        {data ? <CourseDetail data={data} onChoosePlan={onChoosePlan} /> : <p className="cd-inner">Материалы курса пока не опубликованы.</p>}
      </div>
    </AppShell>
  );
}
