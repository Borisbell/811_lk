import { useMemo, useRef, useState } from 'react';
import { ImpButton, ModalActions, ModalTitle } from './ImportedModal';
import { quizQuestions, type QuizQuestion } from './quizData';
import { readHomeworkProgress, type HomeworkProgress } from './importedState';

export type QuizOptions = { title: string; subtitle: string; subject?: string; art?: string; questions?: QuizQuestion[] };

/** Local demo quiz: choose → check (correct/incorrect feedback) → next → result. onComplete fires once for the first run only. */
export function QuizBody({ options, onComplete, onClose, initialProgress, onProgress }: {
  options: QuizOptions;
  onComplete?: (score: number, total: number) => void;
  onClose: () => void;
  initialProgress?: HomeworkProgress | null;
  onProgress?: (progress: HomeworkProgress) => void;
}) {
  const list = useMemo(() => options.questions?.length ? options.questions : quizQuestions(options.subject), [options.subject, options.questions]);
  const saved = readHomeworkProgress(initialProgress, list.length);
  const initial = saved && (saved.selected === null || saved.selected < list[saved.index].a.length) ? saved : null;
  const [index, setIndex] = useState(initial?.index ?? 0);
  const [score, setScore] = useState(initial?.score ?? 0);
  const [selected, setSelected] = useState<number | null>(initial?.selected ?? null);
  const [checked, setChecked] = useState(initial?.checked ?? false);
  const [finished, setFinished] = useState(false);
  const counted = useRef(false);
  const q = list[index];
  const report = (patch: Partial<HomeworkProgress>) => {
    if (!counted.current) onProgress?.({ index, score, selected, checked, ...patch });
  };

  const check = () => {
    if (selected === null) return;
    if (!checked) {
      setChecked(true);
      const nextScore = score + Number(selected === q.correct);
      setScore(nextScore);
      report({ checked: true, score: nextScore });
      return;
    }
    if (index < list.length - 1) {
      setIndex(index + 1); setSelected(null); setChecked(false);
      report({ index: index + 1, selected: null, checked: false });
    } else {
      setFinished(true);
      if (!counted.current) { counted.current = true; onComplete?.(score, list.length); }
    }
  };
  const again = () => { setIndex(0); setScore(0); setSelected(null); setChecked(false); setFinished(false); };

  if (finished) return (
    <div data-testid="quiz-result">
      <ModalTitle>{score === list.length ? 'Отличная работа!' : 'Тренировка завершена'}</ModalTitle>
      <p className="lr-imp-quiz-question" data-testid="text-quiz-score">{score} из {list.length} верно</p>
      <p>Продолжай заниматься — с каждым заданием становится легче.</p>
      <ModalActions>
        <ImpButton text="Готово" onClick={onClose} data-testid="button-quiz-finish" />
        <ImpButton text="Ещё раз" variant="secondary" onClick={again} data-testid="button-quiz-again" />
      </ModalActions>
    </div>
  );

  const isCorrect = checked && selected === q.correct;
  return (
    <div data-testid="quiz-body">
      <ModalTitle>{options.title}</ModalTitle>
      <p className="lr-imp-quiz-meta" data-testid="text-quiz-meta">{options.subtitle} · Задание {index + 1} из {list.length}</p>
      <p className="lr-imp-quiz-question">{q.q}</p>
      <div className="lr-imp-quiz-answers" role="group" aria-label="Варианты ответа">
        {q.a.map((answer, i) => {
          const state = checked ? (i === q.correct ? 'correct' : i === selected ? 'wrong' : '') : (i === selected ? 'chosen' : '');
          return (
            // Exception: selectable answers stay native — kit buttons drop aria-pressed/data-state.
            <button key={`${index}-${i}`} type="button" className={`lr-imp-quiz-answer ${state}`} disabled={checked}
              aria-pressed={i === selected} data-testid={`button-quiz-answer-${i}`} data-state={state || undefined}
              onClick={() => { setSelected(i); report({ selected: i }); }}>
              {answer}
            </button>
          );
        })}
      </div>
      <p className={`lr-imp-quiz-feedback ${checked ? (isCorrect ? 'is-correct' : 'is-wrong') : ''}`} aria-live="polite" data-testid="text-quiz-feedback">
        {checked ? `${isCorrect ? 'Верно!' : 'Попробуем разобраться.'} ${q.explain}` : ''}
      </p>
      <ModalActions>
        <ImpButton disabled={selected === null} onClick={check} data-testid="button-quiz-check"
          text={!checked ? 'Проверить' : index === list.length - 1 ? 'Посмотреть результат' : 'Следующее задание'} />
      </ModalActions>
    </div>
  );
}
