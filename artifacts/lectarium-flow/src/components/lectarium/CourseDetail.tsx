import { photoSources } from './imageSources';
import { ArrowUpRight, Clock3, BookOpen } from 'lucide-react';
import { courseImages } from './courseImages';
import { teacherPanelImageSize } from './landingTeacherImages';
import { CourseLearningTabs } from './CourseLearningTabs';
import { CourseOutcomes } from './CourseOutcomes';
import { CourseButton } from './CourseButton';
import { CourseAccordion } from './CourseAccordion';
import { CourseConsultation } from './CourseConsultation';
import { getTeacherShortName } from './teacherNames';
import { CourseTariffs } from './CourseTariffs';
import type { CourseFaq, CourseTopic } from './subjectCourseContent';

export type CourseDetailData = {
  subject: string;
  subjectPhrase: string;
  sourceUrl: string;
  teacherImage?: string;
  teacherImageCutout?: boolean;
  heroImage?: string;
  heroImageMirrored?: boolean;
  heroImageIncludesGraphic?: boolean;
  heroImageWithCaption?: boolean;
  heroFireImage?: string;
  hero?: { title: string; subtitle: string; hours: number; durationMonths: number };
  statistics?: { value: string; label: string }[];
  statisticsNote?: string;
  included?: { key: string; title: string; description: string }[];
  tariffNote?: string;
  outcomes?: string[];
  teacher: { name: string; description: string; approach: string; score: string; experience: string; credential: string };
  teacherFacts?: { value: string; label: string }[];
  teacherQuote?: { firstLine: string; secondLinePrefix: string; highlight: string };
  topics: CourseTopic[];
  faqs: CourseFaq[];
  tariffs: { id: 'base' | 'pro' | 'premium'; name: string; intro: string; features: readonly string[] }[];
  reviews: { name: string; anchor: string; text: string }[];
};

const img = (n: string) => `${import.meta.env.BASE_URL}images/${n}`;
const showCourseSocialProof = false;

const universities = [
  { name: 'РНИМУ им. Пирогова', image: 'course-pdf-uni-rnimu.webp' },
  { name: 'РАНХиГС', image: 'course-pdf-uni-ranepa.webp' },
  { name: 'СПбГУ', image: 'course-pdf-uni-spbu.webp' },
  { name: 'МПГУ', image: 'course-pdf-uni-mpgu.webp' },
  { name: 'МГМУ им. Сеченова', image: 'course-pdf-uni-sechenov.webp' },
];

function PortraitCard({ image, sourceUrl, id }: { image: string; sourceUrl: string; id: string }) {
  return (
    <a className={`cd-review cd-portrait cd-portrait-${id}`} href={`${sourceUrl}#otz`} target="_blank" rel="noreferrer" data-testid={`link-review-portrait-${id}`}>
      <img src={img(image)} alt="" loading="lazy" decoding="async" />
      <span className="cd-portrait-label">
        <strong>Отзывы выпускников</strong>
        <span>Смотреть на странице курса <ArrowUpRight size={14} aria-hidden="true" /></span>
      </span>
    </a>
  );
}

export function CourseDetail({ data, onChoosePlan }: { data: CourseDetailData; onChoosePlan: (plan: 'base' | 'pro' | 'premium') => void }) {
  const { subject, subjectPhrase, sourceUrl, teacher, topics, faqs, tariffs, reviews } = data;
  const quoteParts = teacher.approach.match(/^(.*?)\s*(—\s*их)\s+(выводят)$/u);
  const quote = data.teacherQuote ?? (quoteParts ? {
    firstLine: quoteParts[1].trimEnd(), secondLinePrefix: quoteParts[2], highlight: quoteParts[3],
  } : undefined);
  const half = Math.ceil(topics.length / 2);
  const columns = [topics.slice(0, half), topics.slice(half)];
  const facts = data.teacherFacts ?? [
    { value: teacher.score, label: 'Средний результат пользователя' },
    { value: teacher.credential ? 'Диплом' : 'Методика', label: teacher.credential || teacher.description },
  ];
  const r = reviews.slice(0, 4);
  return (
    <>
      <section className="cd-band cd-lav cd-band-intro" aria-labelledby="course-learning-title">
        <div className="cd-inner">
          <h2 className="cd-h2 cd-learning-title" id="course-learning-title">Как проходит обучение</h2>
          <CourseLearningTabs />
          <CourseOutcomes texts={data.outcomes} />
          <h2 className="cd-h2 cd-teacher-title">Об эксперте</h2>
          <div className="cd-teacher">
            <div className={`cd-teacher-photo${data.teacherImageCutout ? ' is-cutout' : ''}`}>
              <img {...photoSources(data.teacherImage ?? courseImages[subject], '(max-width: 640px) calc(100vw - 48px), (max-width: 1000px) 50vw, 500px')} width={data.teacherImageCutout ? teacherPanelImageSize.width : undefined} height={data.teacherImageCutout ? teacherPanelImageSize.height : undefined} alt={teacher.name} loading="lazy" decoding="async" />
              <div className="cd-teacher-name"><span>Курс ведёт</span><h3 data-testid="text-teacher-name">{getTeacherShortName(teacher.name)}</h3></div>
            </div>
            <div className="cd-teacher-body">
              {teacher.approach && (
                <div className="cd-quote-row">
                  <img className="cd-quote-mark" src={img('course-teacher-quote.png')} width={181} height={152} alt="" aria-hidden="true" />
                  <blockquote>
                    {quote ? (
                      <>
                        {quote.firstLine}{' '}
                        <br />
                        {quote.secondLinePrefix}{' '}
                        <span className="lr-name-highlight cd-quote-highlight">{quote.highlight}</span>
                      </>
                    ) : teacher.approach}
                  </blockquote>
                </div>
              )}
              <p className="cd-teacher-desc">{teacher.description}.</p>
              <div className="cd-facts">
                {facts.filter((f) => f.value).map((f) => <div key={f.label}><strong>{f.value}</strong><span>{f.label}</span></div>)}
                <div className="cd-fact-wide"><strong>{teacher.experience}</strong><span>Опыт преподавания</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="cd-band cd-white cd-band-pricing">
        <div className="cd-inner" id="lr-plans" tabIndex={-1} aria-label="Варианты подготовки">
          <h2 className="cd-h2">Варианты онлайн-подготовки</h2>
          <CourseTariffs tariffs={tariffs} onChoosePlan={onChoosePlan} />
          <CourseConsultation />
        </div>
      </section>

      <section className="cd-band cd-lav cd-band-program">
        <div className="cd-inner">
          <h2 className="cd-h2">Что вам доступно</h2>
          <div className="cd-program-meta">
            <p>Разберём все темы, которые нужны для сдачи ЕГЭ {subjectPhrase}.</p>
            <div className="cd-meta-chips"><span><BookOpen size={15} /> {topics.length} блоков</span><span><Clock3 size={15} /> {data.hero?.hours ?? 120} часов</span></div>
          </div>
          <div className="cd-program">
            {columns.map((col, ci) => (
              <div className="cd-program-col" key={ci}>
                {col.map((t) => (
                  <CourseAccordion title={t.title} key={t.title}>
                    {t.description && <p>{t.description}</p>}
                    <ul className="cd-program-topics">{t.items.map((it) => <li key={it}>{it}</li>)}</ul>
                  </CourseAccordion>
                ))}
              </div>
            ))}
          </div>

        </div>
      </section>

      {showCourseSocialProof && <section className="cd-band cd-lav cd-band-social">
        <div className="cd-inner">
          <h2 className="cd-h2">Отзывы родителей и пользователей</h2>
          <div className="cd-reviews">
            {r.map((rv, i) => (
              <article className={`cd-review cd-review-text cd-review-${i}`} key={rv.anchor}>
                <div className="cd-review-head"><span className="cd-avatar" aria-hidden="true">{rv.name[0]}</span><div><h3>{rv.name}</h3><span className="cd-review-tag">отзыв о школе</span></div></div>
                <blockquote>{rv.text}</blockquote>
                <a className="cd-read" href={`${sourceUrl}#otz:${rv.anchor}`} target="_blank" rel="noreferrer">Читать полностью</a>
              </article>
            ))}
            <PortraitCard id="a" image="course-pdf-review-a.webp" sourceUrl={sourceUrl} />
            <PortraitCard id="b" image="course-pdf-review-b.webp" sourceUrl={sourceUrl} />
          </div>
          <p className="cd-note cd-left cd-review-note">Тексты — отзывы о школе Lectarium с официальной страницы курса; фото-карточки ведут к разделу отзывов источника.</p>
        </div>
        <div className="cd-inner">
          <h2 className="cd-h2">Вузы для будущего поступления</h2>
          <p className="cd-note">Примеры учебных целей из макета, а не статистика зачисления выпускников.</p>
        </div>
        <ul className="cd-unis">
          {universities.map((u) => <li key={u.name}><img className="cd-uni-logo" src={img(u.image)} alt="" loading="lazy" decoding="async" /><span>{u.name}</span></li>)}
        </ul>
      </section>}

      <section className="cd-band cd-white cd-band-faq">
        <div className="cd-inner cd-inner-wide">
          <h2 className="cd-h2">FAQ</h2>
          <div className="cd-faq">
            {faqs.map(({ question, answer }) => (
              <CourseAccordion title={question} key={question}>
                <p>{answer}</p>
              </CourseAccordion>
            ))}
          </div>
          <p className="cd-service-disclaimer">
            Сервисы «Репетиторы Учи.ру», «Подготовка к ОГЭ и ЕГЭ», «ИТ-школа», «Мини-группы», «ИТ-марафон» предоставляются ООО «ПРЕПРЕП.РУ»
          </p>
        </div>
      </section>
    </>
  );
}
