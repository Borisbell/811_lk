import { Clock3 } from 'lucide-react';
import { ProgressBar, Surface } from '@uchi/ui-kit';
import { ImpButton } from './ImportedModal';
import type { QuizQuestion } from './quizData';

export function HomeworkCard({ title, subtitle, questions, answered = 0, onSolve, testId }: {
  title: string;
  subtitle: string;
  questions: QuizQuestion[];
  answered?: number;
  onSolve: () => void;
  testId: string;
}) {
  const total = questions.length;
  const taskLabel = total === 2 ? 'задания' : total === 1 ? 'задание' : total < 5 ? 'задания' : 'заданий';
  return (
    <Surface className="lr-imp-hw-card" data-testid={testId}>
      <div className="lr-imp-hw-head">
        <div className="lr-imp-hw-headcopy">
          <p className="lr-imp-hw-status"><Clock3 size={16} aria-hidden="true" />Осталось 2 дня</p>
          <h3 className="lr-imp-card-heading">{title}</h3>
          <p className="lr-imp-quiet">{subtitle} · {total} {taskLabel}</p>
        </div>
        <ImpButton variant="brand" size="large" text="Решать" className="lr-imp-hw-cta"
          aria-haspopup="dialog" aria-label={`Решать: ${title}`}
          data-testid={`${testId}-solve`} onClick={onSolve} />
      </div>
      <div className="lr-imp-hw-progress">
        <small data-testid={`${testId}-progress`}>{answered} из {total} решено</small>
        <span className="lr-imp-progress" role="progressbar" aria-valuemin={0} aria-valuemax={total}
          aria-valuenow={answered} aria-valuetext={`${answered} из ${total}`} aria-label="Прогресс задания">
          <ProgressBar size="S" value={Math.round(answered / total * 100)} />
        </span>
      </div>
    </Surface>
  );
}
