import { useLayoutEffect, useRef, type InputHTMLAttributes } from 'react';
import { InputField } from '@uchi/ui-kit';

/** Kit InputField with a stable id, label and error/caption association on the native input. */
export function CheckoutField({ id, label, placeholder, value, onChange, errorMessage, caption, testId, inputProps, password }: {
  id: string; label: string; placeholder?: string; value: string; onChange: (value: string) => void;
  errorMessage?: string; caption?: string; testId: string; inputProps?: InputHTMLAttributes<HTMLInputElement>; password?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const input = root.current?.querySelector('input');
    if (!input) return;
    input.id = id;
    input.setAttribute('data-testid', testId);
    if (password) {
      const toggle = root.current?.querySelector<HTMLButtonElement>('[data-testid="input-icon-btn"]');
      if (toggle) {
        toggle.tabIndex = 0;
        toggle.setAttribute('aria-label', 'Показать или скрыть CVC-код');
      }
    }
    const note = root.current?.querySelector('[data-testid="input-caption"]');
    if (note) {
      note.id = `${id}-note`;
      input.setAttribute('aria-describedby', note.id);
    } else input.removeAttribute('aria-describedby');
  });
  return <div ref={root} className="lr-co-input" data-testid={errorMessage ? `error-${testId.replace(/^input-/, '')}` : undefined}>
    <InputField alwaysShowLabel inputType={password ? 'Password' : undefined} label={label} placeholder={placeholder} value={value} onChange={onChange}
      errorMessage={errorMessage} caption={caption}
      inputProps={{ ...inputProps, 'aria-label': label, 'aria-invalid': Boolean(errorMessage) }} />
  </div>;
}
