import { useRef, useState } from 'react';
import { Surface } from '@uchi/ui-kit';
import { BadgeCheck, CalendarDays } from 'lucide-react';
import { AppShell } from '../AppShell';
import { ImportedModal, ImpButton, ModalActions, ModalTitle } from './ImportedModal';
import { QuizBody } from './QuizDialog';
import { useDocumentTitle } from './importedState';
import { OLYMPIAD_DATES, olympiads } from './trainingData';
import './imported.css';

type View = { kind: 'intro'; index: number } | { kind: 'quiz'; index: number; run: number };

export function OlympiadScreen({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [view, setView] = useState<View | null>(null);
  const run = useRef(0);
  useDocumentTitle('Олимпиады — Учи.ру');
  const close = () => setView(null);
  const item = view ? olympiads[view.index] : null;

  return (
    <AppShell active="olympiad" onNavigate={onNavigate} imported="night">
      <div className="lr-imported lr-imp-olympiads" data-testid="page-olympiads">
        <div className="lr-imp-page lr-imp-olympiads-page">
          <h1 className="lr-imp-h1">Олимпиады</h1>
          <div className="lr-imp-olympiads-grid">
            {olympiads.map((o, i) => {
              const ongoing = i < 3;
              return (
              <article key={o.title} className="lr-imp-olympiad" data-testid={`card-olympiad-${i}`}>
                <Surface className="lr-imp-olympiad-card" style={{ backgroundColor: 'var(--olympiad-card-background, var(--background-surface))' }}>
                <span className={`lr-imp-olympiad-badge ${ongoing ? 'is-ongoing' : 'is-awarding'}`} data-testid={`badge-olympiad-${i}`}>{ongoing ? 'Идёт' : 'Награждение'}</span>
                <img className="lr-imp-olympiad-art" src={o.art} alt="" />
                <div className="lr-imp-olympiad-info">
                  <h2 className="lr-imp-card-title">{o.title}</h2>
                  <ul className="lr-imp-olympiad-meta" aria-label="Об олимпиаде">
                    <li><CalendarDays size={20} aria-hidden="true" /><span>{OLYMPIAD_DATES}</span></li>
                    <li><BadgeCheck size={20} aria-hidden="true" /><span>В перечне Минпросвещения</span></li>
                  </ul>
                  {ongoing ? (
                    <ImpButton text="Участвовать" variant="brand" fullWidth className="lr-imp-olympiad-cta" data-testid={`button-olympiad-${i}`} aria-label={`Участвовать в олимпиаде «${o.title}»`} aria-haspopup="dialog" onClick={() => setView({ kind: 'intro', index: i })} />
                  ) : (
                    <ImpButton text="Подробнее" variant="primary" fullWidth className="lr-imp-olympiad-cta" data-testid={`button-olympiad-${i}`} aria-label={`Подробнее об олимпиаде «${o.title}»`} aria-haspopup="dialog" onClick={() => setView({ kind: 'intro', index: i })} />
                  )}
                </div>
                </Surface>
              </article>
              );
            })}
          </div>
        </div>
      </div>

      <ImportedModal open={Boolean(view)} onClose={close}>
        {view?.kind === 'intro' && item && <>
          <img className="lr-imp-quiz-art" src={item.art} alt="" />
          <ModalTitle>{item.title}</ModalTitle>
          <p className="lr-imp-body">{OLYMPIAD_DATES}</p>
          <p className="lr-imp-quiet">Попробуй свои силы и реши три задания олимпиады.</p>
          <ModalActions>
            <ImpButton text="Начать олимпиаду" variant="brand" data-testid="button-start-olympiad" onClick={() => setView({ kind: 'quiz', index: view.index, run: ++run.current })} />
          </ModalActions>
        </>}
        {view?.kind === 'quiz' && item && (
          <QuizBody key={view.run} options={{ title: item.title, subtitle: 'Олимпиада · пробные задания', subject: item.subject }} onClose={close} />
        )}
      </ImportedModal>
    </AppShell>
  );
}
