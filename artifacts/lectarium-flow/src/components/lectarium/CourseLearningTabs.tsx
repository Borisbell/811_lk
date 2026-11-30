import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { CircleCheck, ClipboardList, MessageSquare, MonitorPlay, Pencil, Play, Video } from 'lucide-react';

const learningSteps = [
  {
    id: 'theory',
    tab: 'Мини-занятия',
    tabIcon: MonitorPlay,
    eyebrow: '10–15 минут',
    title: 'Разберись в теме за одно мини-занятие',
    description: 'Смотри объяснение эксперта, затем закрепляй тему тестом',
    secondaryAction: 'После занятия — тест по теме',
  },
  {
    id: 'webinars',
    tab: 'Вебинары',
    tabIcon: Video,
    eyebrow: 'Онлайн и в записи',
    title: 'Практикуйся на вебинаре',
    description: 'Разбирай задания вместе с экспертом и закрепляй тему домашней практикой',
    secondaryAction: 'Можно пересмотреть в записи',
    image: 'course-learning-webinars-1795523693289.png',
    width: 1414,
    height: 757,
  },
  {
    id: 'practice',
    tab: 'Практика',
    tabIcon: Pencil,
    eyebrow: '10–15 минут',
    title: 'Закрепляй тему на практике',
    description: 'Смотри объяснение эксперта, затем закрепляй тему тестом',
    primaryAction: 'Попробовать задания',
    secondaryAction: 'Пошаговые задания и подсказки',
    actionIcon: Play,
    image: 'course-learning-practice-1795523693288.png',
    width: 1252,
    height: 778,
  },
  {
    id: 'mocks',
    tab: 'Пробники',
    tabIcon: ClipboardList,
    eyebrow: 'Каждый месяц',
    title: 'Проверяй себя на пробниках',
    description: 'Тренируйся в формате экзамена и понимай, какие темы стоит подтянуть',
    primaryAction: 'Посмотреть пример',
    secondaryAction: 'Результаты и разбор ошибок',
    actionIcon: Play,
    image: 'course-learning-mocks-1795523423425.png',
    width: 1202,
    height: 750,
  },
  {
    id: 'support',
    tab: 'Поддержка',
    tabIcon: MessageSquare,
    eyebrow: 'Помощь куратора',
    title: 'Получай помощь, когда застрял',
    description: 'Задавай вопросы по теме и получай поддержку куратора в удобном формате',
    primaryAction: 'Открыть чат',
    secondaryAction: 'Ответим по теме курса',
    actionIcon: MessageSquare,
    image: 'course-learning-support-curator.png',
    width: 1280,
    height: 720,
  },
] as const;

const imageUrl = (filename: string) => `${import.meta.env.BASE_URL}images/${filename}`;
const learningVideos = {
  theory: {
    src: 'https://rutube.ru/play/embed/f43420646226a9f4db6d4961c8d840f2/?p=xNTaQpugB1gUNVcF7EfvwQ',
    title: 'Пример мини-занятия',
  },
  webinars: {
    src: 'https://rutube.ru/play/embed/bde86032dca7898562e387dbe9f39648/?p=nES-KprxIwU0jFcP-w0Xzg',
    title: 'Пример вебинара',
  },
} as const;

export function CourseLearningTabs() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeStep = learningSteps[activeIndex];
  const panelId = 'course-learning-panel';

  useEffect(() => {
    if (!autoAdvance) return;

    const timeoutId = window.setTimeout(() => {
      setActiveIndex((currentIndex) => (currentIndex + 1) % learningSteps.length);
    }, 4000);

    return () => window.clearTimeout(timeoutId);
  }, [activeIndex, autoAdvance]);

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    let nextIndex: number;
    switch (event.key) {
      case 'ArrowRight':
        nextIndex = (activeIndex + 1) % learningSteps.length;
        break;
      case 'ArrowLeft':
        nextIndex = (activeIndex - 1 + learningSteps.length) % learningSteps.length;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = learningSteps.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    setAutoAdvance(false);
    setActiveIndex(nextIndex);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <div className="cd-learning">
      <div className="cd-learning-tabs" role="tablist" aria-label="Этапы обучения" aria-orientation="horizontal">
        {learningSteps.map((step, index) => (
          <button
            key={step.id}
            ref={(element) => { tabRefs.current[index] = element; }}
            className="cd-learning-tab"
            data-testid={`tab-learning-${step.id}`}
            id={`course-learning-tab-${step.id}`}
            type="button"
            role="tab"
            aria-selected={activeIndex === index}
            aria-controls={panelId}
            tabIndex={activeIndex === index ? 0 : -1}
            data-progress={autoAdvance && activeIndex === index ? 'running' : 'idle'}
            onClick={() => {
              setAutoAdvance(false);
              setActiveIndex(index);
            }}
            onFocus={() => setAutoAdvance(false)}
            onKeyDown={handleTabKeyDown}
          >
            <span className="cd-learning-tab-content">
              <step.tabIcon size={22} strokeWidth={2.2} aria-hidden="true" />
              {step.tab}
            </span>
          </button>
        ))}
      </div>

      <div
        key={activeStep.id}
        className="cd-learning-panel"
        id={panelId}
        role="tabpanel"
        data-testid={`panel-course-learning-${activeStep.id}`}
        aria-labelledby={`course-learning-tab-${activeStep.id}`}
        tabIndex={0}
        onPointerDownCapture={() => setAutoAdvance(false)}
        onFocusCapture={() => setAutoAdvance(false)}
      >
        <div className="cd-learning-copy">
          <span className="cd-learning-eyebrow">{activeStep.eyebrow}</span>
          <h3>{activeStep.title}</h3>
          <p>{activeStep.description}</p>
          <div className="cd-learning-actions" data-testid={`learning-actions-${activeStep.id}`}>
            {activeStep.id !== 'theory' && activeStep.id !== 'webinars' && (
              <div className="cd-learning-primary-action">
                <activeStep.actionIcon size={22} fill={activeStep.actionIcon === Play ? 'currentColor' : 'none'} aria-hidden="true" />
                <span>{activeStep.primaryAction}</span>
              </div>
            )}
            <div className="cd-learning-secondary-action">
              <CircleCheck size={20} aria-hidden="true" />
              <span>{activeStep.secondaryAction}</span>
            </div>
          </div>
        </div>
        {activeStep.id === 'theory' || activeStep.id === 'webinars' ? (
          <iframe
            className="cd-learning-video"
            src={learningVideos[activeStep.id].src}
            title={learningVideos[activeStep.id].title}
            allow="clipboard-write; autoplay"
            allowFullScreen
          />
        ) : (
          <img
            className="cd-learning-art"
            src={imageUrl(activeStep.image)}
            width={activeStep.width}
            height={activeStep.height}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
          />
        )}
      </div>
    </div>
  );
}
