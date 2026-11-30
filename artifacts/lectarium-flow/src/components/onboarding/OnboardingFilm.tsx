import { useCallback, useEffect, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Volume2, VolumeX } from 'lucide-react';
import { ImpButton } from '../lectarium/imported/ImportedModal';
import { useInertRoot } from './useInertRoot';

function useDocumentHidden() {
  const [hidden, setHidden] = useState(() => typeof document !== 'undefined' && document.hidden);
  useEffect(() => {
    const update = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);
  return hidden;
}

export function OnboardingFilm({ mobile, onDone }: {
  mobile: boolean;
  onDone: (reason: 'completed' | 'skipped') => void;
}) {
  const hidden = useDocumentHidden();
  useInertRoot(true);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const video = useRef<HTMLVideoElement>(null);
  const doneRef = useRef(false);
  const returnFocus = useRef<HTMLElement | null>(null);
  const end = useCallback((reason: 'completed' | 'skipped') => {
    if (doneRef.current) return;
    doneRef.current = true;
    onDone(reason);
  }, [onDone]);
  const soundLabel = muted ? 'Включить звук' : 'Выключить звук';
  const SoundIcon = muted ? VolumeX : Volume2;

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    element.muted = muted;
    if (hidden) element.pause();
    else element.play().catch(() => {
      // Playback can be blocked by the browser; the viewer can still skip or enable sound.
    });
  }, [hidden, muted]);

  const toggleSound = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (video.current) {
      video.current.muted = nextMuted;
      if (!nextMuted) video.current.play().catch(() => {});
    }
  };

  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) end('skipped'); }}>
      <Dialog.Portal>
        <div className={`lr-imported lr-imp-light lr-ob-portal ${mobile ? 'is-mobile' : 'is-desktop'}`}>
          <Dialog.Overlay className="lr-ob-backdrop" />
          <Dialog.Content className="lr-ob-film" aria-describedby="lr-ob-film-desc" data-testid="dialog-onboarding-film"
            onPointerDownOutside={(event) => event.preventDefault()}
            onOpenAutoFocus={(event) => {
              returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
              event.preventDefault();
              (event.currentTarget as HTMLElement | null)?.querySelector<HTMLElement>('[data-testid="button-onboarding-skip"]')?.focus();
            }}
            onCloseAutoFocus={(event) => {
              const trigger = returnFocus.current;
              if (trigger?.isConnected) { event.preventDefault(); trigger.focus({ preventScroll: true }); }
            }}>
            <Dialog.Title className="lr-ob-sr">Знакомство с личным кабинетом Учи.ру</Dialog.Title>
            <p id="lr-ob-film-desc" className="lr-ob-sr">Видео можно пропустить кнопкой «Пропустить» или клавишей Escape.</p>

            {mobile && (
              <div className="lr-ob-strips" aria-hidden="true">
                <span className="lr-ob-strip"><span style={{ transform: `scaleX(${progress})` }} /></span>
              </div>
            )}

            <div className="lr-ob-frame" data-testid="frame-onboarding-film">
              <video
                ref={video}
                className="lr-ob-video"
                src={`${import.meta.env.BASE_URL}onboarding/video/uchi-purple-clean.mp4`}
                autoPlay
                muted={muted}
                playsInline
                preload="auto"
                aria-label="Видеообзор подготовки к экзаменам на Учи.ру"
                onTimeUpdate={(event) => {
                  const { currentTime, duration } = event.currentTarget;
                  if (Number.isFinite(duration) && duration > 0) setProgress(currentTime / duration);
                }}
                onEnded={() => end('completed')}
              />
            </div>

            <div className="lr-ob-controls">
              <ImpButton text={muted ? 'Звук' : 'Без звука'} variant="white" size="medium" aria-label={soundLabel}
                iconLeft={<SoundIcon size={18} aria-hidden="true" />} onClick={toggleSound} data-testid="button-onboarding-sound" />
              {!mobile && (
                <div className="lr-ob-progress" aria-hidden="true">
                  <span style={{ transform: `scaleX(${progress})` }} />
                </div>
              )}
              <ImpButton text="Пропустить" variant="white" size="medium" onClick={() => end('skipped')} data-testid="button-onboarding-skip" />
            </div>
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
