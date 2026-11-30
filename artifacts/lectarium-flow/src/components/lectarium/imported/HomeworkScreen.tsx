import { useEffect, useRef, useState } from 'react';
import { useSearch } from 'wouter';
import { CheckCircle2 } from 'lucide-react';
import { ProgressBar, Surface } from '@uchi/ui-kit';
import { AppShell } from '../AppShell';
import { parseCatalogStage } from '../catalogStageState';
import { PageNavigation } from '../PageNavigation';
import { ImportedModal, ImpButton } from './ImportedModal';
import { QuizBody, type QuizOptions } from './QuizDialog';
import { HomeworkCard } from './HomeworkCard';
import { finishPreviewHomework, homeworkPresentation, homeworkPreviewAssignments, savePreviewProgress } from './homeworkPresentation';
import { useDocumentTitle, useImportedState } from './importedState';
import './imported.css';
import './homework.css';

type Assignment = (typeof homeworkPreviewAssignments)[number];
type View = { kind: 'solve' | 'replay'; assignment: Assignment; run: number };

export function HomeworkScreen({ grade, onNavigate }: { grade: number; onNavigate: (path: string) => void }) {
  const search = useSearch();
  const stage = parseCatalogStage(search);
  const [state, update] = useImportedState(grade);
  const homework = homeworkPresentation(stage, state.homeworkPreview);
  const [view, setView] = useState<View | null>(null);
  const runCounter = useRef(0);
  const finishedRun = useRef<number | null>(null);
  const completedRef = useRef<HTMLElement>(null);
  useDocumentTitle('Задания от учителя — Учи.ру');

  useEffect(() => { setView(null); }, [stage]);
  useEffect(() => {
    let frame = 0;
    const go = () => {
      if (window.location.hash !== '#completed') return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        completedRef.current?.scrollIntoView({ block: 'start' });
        completedRef.current?.focus({ preventScroll: true });
      });
    };
    go();
    window.addEventListener('hashchange', go);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('hashchange', go);
    };
  }, [stage]);

  const start = (assignment: Assignment, kind: View['kind']) => setView({ kind, assignment, run: ++runCounter.current });
  const quizOptions: QuizOptions | null = view ? {
    title: view.assignment.title,
    subtitle: `${view.assignment.subtitle}${view.kind === 'replay' ? ' · повторение' : ''}`,
    questions: view.assignment.questions,
  } : null;

  const completeHomework = (score: number, total: number) => {
    if (!view || view.kind !== 'solve' || stage !== 'purchased' || finishedRun.current === view.run) return;
    finishedRun.current = view.run;
    update(s => ({ homeworkPreview: finishPreviewHomework(s.homeworkPreview, view.assignment.id, score, total) }));
  };

  return (
    <AppShell active="practice" onNavigate={onNavigate} imported="night" practiceBadge={homework.pending.length ? 'ДЗ' : undefined}>
      <div className="lr-imported lr-imp-training lr-imp-hw is-new" data-testid="page-homework">
        <div className="lr-imp-page lr-imp-training-page lr-imp-hw-page">
          <div className="lr-imp-hw-intro">
            <PageNavigation parents={[{ label: 'Тренажёры', path: '/practice', testId: 'button-homework-back' }]} onNavigate={onNavigate} />
            <h1 className="lr-imp-h1" data-testid="text-homework-title">Задания от учителя</h1>
          </div>

          <section className="lr-imp-hw-section" id="new" aria-labelledby="h-hw-new">
            <h2 className="lr-imp-h2" id="h-hw-new">Новые задания</h2>
            {homework.pending.length ? homework.pending.map(assignment => {
              const p = assignment.progress;
              const answered = p ? p.index + Number(p.checked) : 0;
              return (
                <HomeworkCard key={assignment.id} title={assignment.title} subtitle={assignment.subtitle}
                  questions={assignment.questions} answered={answered}
                  testId={`card-homework-${assignment.id}`}
                  onSolve={() => start(assignment, 'solve')} />
              );
            }) : (
              <Surface className="lr-imp-hw-card lr-imp-hw-empty" data-testid="text-homework-pending-empty">
                <p className="lr-imp-body lr-empty-copy">Новых заданий пока нет. Когда учитель отправит задание, оно появится здесь.</p>
              </Surface>
            )}
          </section>

          <section ref={completedRef} tabIndex={-1} className="lr-imp-hw-section lr-imp-hw-anchor" id="completed" aria-labelledby="h-hw-done">
            <h2 className="lr-imp-h2" id="h-hw-done">Завершённые задания</h2>
            {homework.completed.length === 0 ? (
              <Surface className="lr-imp-hw-card lr-imp-hw-empty" data-testid="text-homework-history-empty">
                <p className="lr-imp-body lr-empty-copy">Пока нет завершённых заданий. Выполненные задания и их результат сохранятся здесь.</p>
              </Surface>
            ) : (
              <ul className="lr-imp-hw-list">
                {homework.completed.map(assignment => (
                  <li key={assignment.id}>
                    <Surface className="lr-imp-hw-card lr-imp-hw-done" data-testid={`card-homework-done-${assignment.id}`}>
                      <div className="lr-imp-hw-head">
                        <div className="lr-imp-hw-headcopy">
                          <h3 className="lr-imp-card-heading">{assignment.title}</h3>
                          <p className="lr-imp-quiet">{assignment.subtitle}</p>
                          <p className="lr-imp-hw-result" data-testid={`text-homework-result-${assignment.id}`}>
                            <CheckCircle2 size={16} aria-hidden="true" />
                            Выполнено · {assignment.result!.score} из {assignment.result!.total} верно
                          </p>
                        </div>
                        <ImpButton variant="secondary" size="large" text="Повторить" className="lr-imp-hw-cta"
                          aria-haspopup="dialog" aria-label={`Повторить: ${assignment.title}`}
                          data-testid={`button-homework-replay-${assignment.id}`} onClick={() => start(assignment, 'replay')} />
                      </div>
                      <span className="lr-imp-progress" role="progressbar" aria-valuemin={0} aria-valuemax={assignment.questions.length}
                        aria-valuenow={assignment.questions.length} aria-label="Прогресс завершённой работы" aria-valuetext="Выполнено полностью">
                        <ProgressBar size="S" value={100} />
                      </span>
                    </Surface>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <ImportedModal night open={Boolean(view) && stage === 'purchased'} onClose={() => setView(null)}>
        {view && quizOptions && (view.kind === 'solve'
          ? <QuizBody key={view.run} options={quizOptions} onClose={() => setView(null)}
              initialProgress={state.homeworkPreview[view.assignment.id].progress}
              onComplete={completeHomework}
              onProgress={progress => update(s => ({
                homeworkPreview: savePreviewProgress(s.homeworkPreview, view.assignment.id, progress),
              }))} />
          : <QuizBody key={view.run} options={quizOptions} onClose={() => setView(null)} />)}
      </ImportedModal>
    </AppShell>
  );
}
