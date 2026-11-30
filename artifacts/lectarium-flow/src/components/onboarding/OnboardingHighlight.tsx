import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { useInertRoot } from './useInertRoot';
import { ImpButton } from '../lectarium/imported/ImportedModal';

export const TRAINERS_TARGET_SELECTOR = '[data-onboarding-target="trainers"]';

type Rect = { top: number; left: number; width: number; height: number };

function readTarget(): Rect | null {
  const el = document.querySelector<HTMLElement>(TRAINERS_TARGET_SELECTOR);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.width === 0 && r.height === 0) return null;
  return { top: r.top, left: r.left, width: r.width, height: r.height };
}

/** Follows the Trainers nav item through resize, scroll and layout changes. */
function useTargetRect() {
  const [rect, setRect] = useState<Rect | null>(() => readTarget());
  useLayoutEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setRect((prev) => {
        const next = readTarget();
        if (prev && next && prev.top === next.top && prev.left === next.left && prev.width === next.width && prev.height === next.height) return prev;
        return next;
      }));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(document.documentElement);
    const target = document.querySelector(TRAINERS_TARGET_SELECTOR);
    if (target) ro.observe(target);
    const mo = new MutationObserver(update);
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, []);
  return rect;
}

const CARD_W = 360;
const PAD = 8;

export function OnboardingHighlight({ onAcknowledge }: { onAcknowledge: () => void }) {
  const rect = useTargetRect();
  const returnFocus = useRef<HTMLElement | null>(null);
  const [vw, setVw] = useState(() => window.innerWidth);
  useEffect(() => {
    const onResize = () => setVw(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  useInertRoot(Boolean(rect));
  // Navigation not rendered on this route yet: wait (overlay stays deferred).
  if (!rect) return null;

  const cardW = Math.min(CARD_W, vw - 32);
  const anchorX = rect.left + rect.width / 2;
  const left = Math.max(16, Math.min(anchorX - cardW / 2, vw - 16 - cardW));
  const top = rect.top + rect.height + PAD + 14;
  const arrowX = Math.max(20, Math.min(anchorX - left, cardW - 20));
  const hole = { top: rect.top - PAD, left: rect.left - PAD, width: rect.width + PAD * 2, height: rect.height + PAD * 2 };

  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) onAcknowledge(); }}>
      <Dialog.Portal>
        <div className="lr-imported lr-imp-light lr-ob-portal">
          <Dialog.Overlay className="lr-ob-spot-overlay" data-testid="overlay-onboarding-highlight">
            <div className="lr-ob-spot" style={hole} data-testid="spot-onboarding-trainers" />
          </Dialog.Overlay>
          <Dialog.Content className="lr-ob-tip" style={{ top, left, width: cardW, ['--lr-ob-arrow-x' as string]: `${arrowX}px` }}
            data-testid="dialog-onboarding-highlight" aria-describedby={undefined}
            onPointerDownOutside={(event) => event.preventDefault()}
            onOpenAutoFocus={() => { returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null; }}
            onCloseAutoFocus={(event) => {
              const trigger = returnFocus.current;
              if (trigger?.isConnected && trigger !== document.body) { event.preventDefault(); trigger.focus({ preventScroll: true }); }
            }}>
            <span className="lr-ob-tip-kicker">Новое место</span>
            <Dialog.Title className="lr-ob-tip-title" data-testid="text-onboarding-highlight">
              Задания от учителя и привычные тренажёры теперь здесь
            </Dialog.Title>
            <div className="lr-ob-tip-actions">
              <ImpButton text="Понятно" variant="primary" size="medium" onClick={onAcknowledge} data-testid="button-onboarding-ack" />
            </div>
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
