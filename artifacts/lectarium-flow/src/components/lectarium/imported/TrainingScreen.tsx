import { useRef, useState } from 'react';
import { ChevronDown, ShoppingCart } from 'lucide-react';
import { VariantButton } from './VariantButton';
import { EgePrepBlock } from './EgePrepBlock';
import { trainingVariantCount, trainingVariantKey } from './egePrepModel';
import { Chip, ProgressBar, Surface } from '@uchi/ui-kit';
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '../../ui/dropdown-menu';
import { AppShell } from '../AppShell';
import { ImportedModal, ImpButton } from './ImportedModal';
import { QuizBody, type QuizOptions } from './QuizDialog';
import { practiceAsset, trainingGrades, trainingSubjects, useDocumentTitle, useImportedState, type ImportedExam } from './importedState';
import { newGames } from './trainingData';
import { TextbookBody, TextbookCard } from './TextbookCard';
import { useSearch } from 'wouter';
import { parseCatalogStage } from '../catalogStageState';
import { homeworkPreviewSummary } from './homeworkPresentation';
import './imported.css';
import { TrainingNavigation } from './TrainingNavigation';

type View = { kind: 'quiz'; options: QuizOptions; progressKey?: string; run: number } | { kind: 'textbook' };

const practiceGames = newGames.filter((game) => game.subject !== 'Учебник');
const textbook = newGames.find((game) => game.subject === 'Учебник');

export function TrainingScreen({ grade, onNavigate }: { grade: number; onNavigate: (path: string) => void }) {
  const [state, update] = useImportedState(grade);
  const catalogStage = parseCatalogStage(useSearch());
  const homework = homeworkPreviewSummary(catalogStage, state.homeworkPreview);
  const [view, setView] = useState<View | null>(null);
  const runCounter = useRef(0);
  useDocumentTitle('Тренажёры — Учи.ру');

  const subjectName = state.subject;
  const progressKey = (i: number) => trainingVariantKey(state, i);
  const startQuiz = (options: QuizOptions, extra: { progressKey?: string } = {}) => {
    setView({ kind: 'quiz', options, ...extra, run: ++runCounter.current });
  };
  const startTrainingVariant = (index: number) => startQuiz({
    title: `Вариант ${index + 1}`,
    subtitle: `${state.exam} · ${state.grade} класс · ${subjectName}`,
    subject: state.subject,
  }, { progressKey: progressKey(index) });
  const completeQuiz = (score: number, total: number) => {
    if (view?.kind !== 'quiz') return;
    const key = view.progressKey;
    if (key) update((s) => ({ progress: { ...s.progress, [key]: Math.min(300, (s.progress[key] || 0) + score) } }));
  };
  const close = () => setView(null);

  const variantCount = trainingVariantCount(state.exam);

  return (
    <AppShell active="practice" onNavigate={onNavigate} imported="night" practiceBadge={homework.pending ? 'ДЗ' : undefined}>
      <div className="lr-imported lr-imp-training is-new" data-testid="page-training">
        <div className="lr-imp-page lr-imp-training-page">
          <div className="lr-imp-training-intro">
            <h1 className="lr-imp-h1" data-testid="text-training-title">Тренажёры</h1>
            <TrainingNavigation />
          </div>

          <section className="lr-imp-panel lr-imp-training-panel" id="training-teacher" tabIndex={-1} aria-labelledby="h-training-teacher">
            <Surface className="lr-imp-homework-card" data-testid="card-homework" data-done={!homework.pending}>
              <div className="lr-imp-homework-image"><img src={practiceAsset('homework-notification.png?v=3')} alt="" /></div>
              <div className="lr-imp-homework-info">
                  <div className="lr-imp-homework-copy">
                    <h2 className="lr-imp-h2" id="h-training-teacher">Задания от учителя</h2>
                    {!homework.pending && <p className="lr-imp-quiet" data-testid="text-homework-empty">{homework.empty}</p>}
                  </div>
                  {homework.action && <div className="lr-imp-homework-actions">
                    <ImpButton variant={homework.pending ? 'brand' : 'secondary'} size="medium" fullWidth text={homework.action}
                      data-testid="button-homework-solve"
                      aria-label={`Задания от учителя: ${homework.action}`}
                      onClick={() => onNavigate('/practice/homework')} />
                  </div>}
              </div>
            </Surface>
          </section>

          <section className="lr-imp-panel lr-imp-training-panel" id="training-practice" tabIndex={-1} aria-labelledby="h-training-practice">
            <div className="lr-imp-exam-heading">
              <h2 className="lr-imp-h2" id="h-training-practice">Подготовка к экзаменам</h2>
              <span className="lr-imp-exam-label">
                <img src={practiceAsset('exam-free-2027.png')}
                  width={416} height={190} alt="Бесплатно — варианты 2027" />
              </span>
            </div>
            <div className="lr-imp-filters" role="group" aria-label="Фильтры тренажёров">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Chip data-imp-tool="" data-testid="select-training-grade" aria-pressed={undefined}
                    aria-label={`Выбрать класс, сейчас ${state.grade}`} label={`${state.grade} класс`}
                    iconRight={<ChevronDown size={16} aria-hidden="true" />} />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="lr-imp-menu" aria-label="Класс">
                  <DropdownMenuRadioGroup value={String(state.grade)} onValueChange={(grade) => update({ grade })}>
                    {trainingGrades.map((g) => (
                      <DropdownMenuRadioItem key={g} value={String(g)} className="lr-imp-menu-item" data-testid={`option-training-grade-${g}`}>{g} класс</DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
              <div className="lr-imp-chip-group" role="group" aria-label="Экзамен">
                {(['ЕГЭ', 'ОГЭ'] as ImportedExam[]).map((exam) => (
                  <Chip key={exam} label={exam} active={state.exam === exam}
                    data-testid={`button-exam-${exam === 'ЕГЭ' ? 'ege' : 'oge'}`} onClick={() => update({ exam })} />
                ))}
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Chip data-imp-tool="" data-testid="select-training-subject" aria-pressed={undefined}
                    aria-label={`Выбрать предмет, сейчас ${state.subject}`} label={state.subject}
                    iconRight={<ChevronDown size={16} aria-hidden="true" />} />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="lr-imp-menu" aria-label="Предмет">
                  <DropdownMenuRadioGroup value={state.subject} onValueChange={(subject) => update({ subject })}>
                    {trainingSubjects.map((sub) => (
                      <DropdownMenuRadioItem key={sub} value={sub} className="lr-imp-menu-item" data-testid={`option-training-subject-${sub}`}>{sub}</DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <EgePrepBlock state={state} stage={catalogStage} onStart={startTrainingVariant} />
            <div className="lr-imp-variants-grid" aria-live="polite" data-testid="grid-variants">
              {Array.from({ length: variantCount }, (_, i) => {
                const n = state.progress[progressKey(i)] || 0;
                // Kit ProgressBar takes 0–100; the accessible value keeps the source 0–300 scale.
                const bar = <span className="lr-imp-progress" role="progressbar" aria-valuemin={0} aria-valuemax={300} aria-valuenow={n} aria-valuetext={`${n} из 300`} aria-label="Прогресс варианта"><ProgressBar size="S" value={Math.min(100, n / 3)} /></span>;
                return (
                  <article key={i} className="lr-imp-variant" aria-label={`Вариант ${i + 1}, ${subjectName}, ${n} из 300 решено`}>
                    <h3 className="lr-imp-card-heading">Вариант {i + 1}</h3>
                    <div className="lr-imp-variant-summary">
                      <div className="lr-imp-variant-progress"><small data-testid={`text-variant-progress-${i}`}>{n} из 300 решено</small>{bar}</div>
                      <VariantButton index={i} subject={subjectName}
                        onClick={() => startTrainingVariant(i)} />
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="lr-imp-panel lr-imp-training-panel lr-imp-games-panel" id="training-games" tabIndex={-1} aria-labelledby="h-training-games">
            <div className="lr-imp-games-heading">
              <h2 className="lr-imp-h2" id="h-training-games">Школьные предметы</h2>
              <ImpButton variant="primary" size="medium" text="Тарифы по тренажерам"
                iconLeft={<ShoppingCart size={16} aria-hidden="true" />}
                data-testid="button-games-pricing" onClick={() => onNavigate('/games-pricing')} />
            </div>
            <div className="lr-imp-games-grid" id="imp-games-grid" data-testid="grid-games">
              {practiceGames.map((g, i) => (
                  <button key={`n${i}`} type="button" className="lr-imp-game-card is-compare" aria-label={g.name} data-testid={`button-game-new-${i}`}
                    onClick={() => startQuiz({ title: g.name, subtitle: 'Школьные предметы · пробное задание', subject: g.subject })}>
                    <h3>{g.title ?? g.name}</h3>
                    <img src={g.src} alt="" />
                  </button>
              ))}
              <button type="button" className="lr-imp-game-card is-compare"
                aria-label="Задачи олимпиад" data-testid="button-past-olympiads"
                onClick={() => startQuiz({ title: 'Задачи олимпиад', subtitle: 'Пробное задание', subject: 'Математика' })}>
                <h3>Задачи олимпиад</h3>
                <img src={practiceAsset('past-olympiads.png')} alt="" />
              </button>
            </div>
          </section>
          {textbook && <TextbookCard artwork={textbook.src} onOpen={() => setView({ kind: 'textbook' })} />}
        </div>

      </div>

      <ImportedModal open={Boolean(view)} onClose={close}>
        {view?.kind === 'textbook' && <TextbookBody />}
        {view?.kind === 'quiz' && <QuizBody key={view.run} options={view.options} onComplete={completeQuiz} onClose={close} />}
      </ImportedModal>
    </AppShell>
  );
}
