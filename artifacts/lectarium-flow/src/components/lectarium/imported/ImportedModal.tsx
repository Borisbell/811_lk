import { type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { ButtonLarge, ButtonMedium } from '@uchi/ui-kit';
import { importedAsset } from './importedState';

export function ImportedModal({ open, onClose, wide, night, children, testId = 'dialog-imported', contentClassName = '' }: {
  open: boolean;
  onClose: () => void;
  wide?: boolean;
  /** Opt-in: keep the app's night semantic tokens inside the dialog (profile). */
  night?: boolean;
  children: ReactNode;
  testId?: string;
  contentClassName?: string;
}) {
  const returnFocus = useRef<HTMLElement | null>(null);
  return (
    <Dialog.Root open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <Dialog.Portal>
        {/* Light dialogs rebind tokens locally; night dialogs inherit the app theme. */}
        <div className={`lr-imported lr-imp-portal ${night ? 'lr-imp-portal-night' : 'lr-imp-light'}`}>
          <Dialog.Overlay className="lr-imp-overlay" />
          <Dialog.Content className={`lr-imp-dialog ${wide ? 'is-wide' : ''} ${contentClassName}`} aria-describedby={undefined} data-testid={testId}
            onOpenAutoFocus={() => {
              returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
            }}
            onCloseAutoFocus={(event) => {
              const trigger = returnFocus.current;
              if (trigger?.isConnected) {
                event.preventDefault();
                trigger.focus({ preventScroll: true });
              }
            }}>
            <Dialog.Close className="lr-imp-icon-button lr-imp-modal-close" aria-label="Закрыть окно" data-testid="button-modal-close">
              {night ? <X size={20} aria-hidden="true" /> : <img src={importedAsset('modal-close.svg')} alt="" />}
            </Dialog.Close>
            {children}
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function ModalTitle({ children }: { children: ReactNode }) {
  return <Dialog.Title className="lr-imp-modal-title" data-testid="text-modal-title">{children}</Dialog.Title>;
}

export function ModalActions({ children }: { children: ReactNode }) {
  return <div className="lr-imp-modal-actions">{children}</div>;
}

export type ImpButtonVariant = 'primary' | 'secondary' | 'brand' | 'white' | 'tertiary';

const KIT_TYPE = { primary: 'Primary', secondary: 'Secondary', brand: 'Brand', white: 'White', tertiary: 'Tertiary' } as const;

type ImpButtonProps = {
  text: string;
  variant?: ImpButtonVariant;
  size?: 'large' | 'medium';
  /** Stretch to the wrapper width (kit "Fullscreen" form factor without its 328px cap). */
  fullWidth?: boolean;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  /** Layout class for the wrapper. Never forwarded to the kit button: its className replaces built-in classes. */
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  type?: 'button' | 'submit';
  'data-testid'?: string;
  'aria-expanded'?: boolean;
  'aria-controls'?: string;
  'aria-label'?: string;
  'aria-haspopup'?: 'dialog';
};

/**
 * Adapter over the real kit ButtonLarge / ButtonMedium (same composition as CourseButton).
 * The shipped kit buttons drop type and aria-* props and render without a type attribute
 * (implicit submit inside forms). We sync those native attributes onto the single kit
 * <button> after render instead of patching the dependency or nesting interactive elements.
 */
export function ImpButton({ text, variant = 'primary', size = 'large', fullWidth, iconLeft, iconRight, className = '', onClick, disabled, type = 'button',
  'data-testid': testId, 'aria-expanded': expanded, 'aria-controls': controls, 'aria-label': label, 'aria-haspopup': hasPopup }: ImpButtonProps) {
  const wrap = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const button = wrap.current?.querySelector('button');
    if (!button) return;
    button.type = type;
    const attrs: Record<string, string | undefined> = {
      'aria-expanded': expanded === undefined ? undefined : String(expanded),
      'aria-controls': controls,
      'aria-label': label,
      'aria-haspopup': hasPopup,
    };
    for (const [name, value] of Object.entries(attrs)) {
      if (value === undefined) button.removeAttribute(name); else button.setAttribute(name, value);
    }
  });
  const Kit = size === 'medium' ? ButtonMedium : ButtonLarge;
  return (
    <span ref={wrap} className={`lr-imp-action lr-imp-action-${variant} lr-imp-action-${size} ${fullWidth ? 'is-full' : ''} ${className}`}>
      <Kit text={text} type={KIT_TYPE[variant]} formFactor={fullWidth ? 'Fullscreen' : 'Hug'} icLeft={iconLeft} icRight={iconRight}
        onClick={onClick} disabled={disabled} data-testid={testId} />
    </span>
  );
}

export function useImportedToast() {
  const [message, setMessage] = useState('');
  const timer = useRef<number | undefined>(undefined);
  const show = useCallback((text: string) => {
    window.clearTimeout(timer.current);
    setMessage(text);
    timer.current = window.setTimeout(() => setMessage(''), 3000);
  }, []);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return { message, show };
}

/** Kit Snackbar is not used: it portals to the top edge and cannot carry role/test id. Styled with --snackbar-success instead. */
export function ImportedToast({ message }: { message: string }) {
  return <div className="lr-imp-toast" role="status" aria-live="polite" hidden={!message} data-testid="status-toast">{message}</div>;
}
