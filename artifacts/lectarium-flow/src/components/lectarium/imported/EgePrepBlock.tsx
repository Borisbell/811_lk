import { Info } from 'lucide-react';
import { Surface } from '@uchi/ui-kit';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import { ImpButton } from './ImportedModal';
import { practiceAsset, type ImportedState } from './importedState';
import { quizQuestions } from './quizData';
import { trainingForecast } from './egePrepModel';
import type { CatalogStage } from '../catalogStageState';
import './ege-prep.css';

const plural = (n: number) => (n % 10 === 1 && n % 100 !== 11 ? 'варианту' : 'вариантам');

export function EgePrepBlock({ state, stage, onStart }: { state: ImportedState; stage: CatalogStage; onStart: (index: number) => void }) {
  if (stage === 'before') {
    return (
      <div className="lr-ege" role="group" aria-label="Первый шаг подготовки к экзамену">
        <Surface className="lr-ege-next lr-ege-before" data-testid="card-ege-first-step">
          <div className="lr-ege-next-info">
            <p className="lr-ege-eyebrow">Первый шаг</p>
            <h3 className="lr-ege-title">База в порядке? Проверь готовность к экзамену</h3>
          </div>
          <ImpButton variant="brand" text="Узнать свою оценку" className="lr-ege-cta" data-testid="button-ege-first-step"
            onClick={() => onStart(0)} />
          <img className="lr-ege-zero-art" src={practiceAsset('exam-zero-state.png?v=2')} width={1222} height={412} alt="" aria-hidden="true" />
        </Surface>
      </div>
    );
  }
  const total = quizQuestions(state.subject).length;
  const f = trainingForecast(state, total);
  const variant = f.next + 1;
  const forecastAttempts = Math.max(1, f.started);
  return (
    <div className="lr-ege" role="group" aria-label="Рекомендация и прогноз результата">
      <Surface className="lr-ege-next" data-testid="card-ege-next">
        <div className="lr-ege-next-info">
          <p className="lr-ege-eyebrow">Продолжи решение</p>
          <h3 className="lr-ege-title">{state.subject}: Вариант №{variant}</h3>
          <p className="lr-ege-meta" data-testid="text-ege-next-meta">В процессе <span aria-hidden="true">·</span> 8 заданий</p>
        </div>
        <div className="lr-ege-forecast" data-testid="card-ege-forecast" data-status={f.status}>
          <div className="lr-ege-forecast-info">
            <strong data-testid="text-ege-forecast">{state.exam === 'ЕГЭ' ? f.score : f.grade}</strong>
            <p className="lr-ege-forecast-label">{state.exam === 'ЕГЭ' ? 'Прогноз балла' : 'Прогноз оценки'}{' '}
              <span className="lr-ege-label-tail">{state.exam}{' '}
              <TooltipPrimitive.Provider delayDuration={150}>
                <TooltipPrimitive.Root>
                  <TooltipPrimitive.Trigger className="lr-ege-info" aria-label="Как считается прогноз" data-testid="button-ege-forecast-info">
                    <Info size={16} aria-hidden="true" />
                  </TooltipPrimitive.Trigger>
                  <TooltipPrimitive.Portal>
                    <TooltipPrimitive.Content className="lr-ege-tooltip" side="top" sideOffset={6}>
                      Демонстрация: результат считается по сохранённым результатам пробных вариантов выбранного предмета, класса и экзамена в этом браузере. Балл ЕГЭ — условный пересчёт доли верных ответов в шкалу от 0 до 100, а не реальный прогноз или официальная шкала перевода.
                    </TooltipPrimitive.Content>
                  </TooltipPrimitive.Portal>
                </TooltipPrimitive.Root>
              </TooltipPrimitive.Provider>
              </span>
            </p>
            <span>По {forecastAttempts} {plural(forecastAttempts)}</span>
          </div>
          <img className="lr-ege-status" src={practiceAsset('forecast-status-medium.png')} width={200} height={416} alt="" />
        </div>
        <ImpButton variant="brand" text="Продолжить" className="lr-ege-cta" data-testid="button-ege-next"
          onClick={() => onStart(f.next)} />
      </Surface>
    </div>
  );
}
