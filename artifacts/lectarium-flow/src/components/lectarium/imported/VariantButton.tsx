import { useLayoutEffect, useRef } from 'react';
import { ButtonSmall } from '@uchi/ui-kit';
import { ChevronRight } from 'lucide-react';

/** Real kit control with scoped square icon-only geometry, theme colors and native attributes. */
export function VariantButton({ index, subject, onClick }: {
  index: number;
  subject: string;
  onClick: () => void;
}) {
  const wrapper = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const button = wrapper.current?.querySelector('button');
    if (!button) return;
    button.type = 'button';
    button.setAttribute('aria-label', `Открыть вариант ${index + 1}, ${subject}`);
  }, [index, subject]);
  return (
    <div ref={wrapper} className="lr-imp-variant-open">
      <ButtonSmall text="" type="Secondary" icRight={<ChevronRight size={16} aria-hidden="true" />}
        data-testid={`button-variant-${index}`} onClick={onClick} />
    </div>
  );
}
