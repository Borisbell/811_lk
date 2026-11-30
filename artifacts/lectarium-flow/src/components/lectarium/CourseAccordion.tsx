import type { ReactNode } from 'react';
import { CircleMinus, CirclePlus } from 'lucide-react';

type Props = {
  title: string;
  children: ReactNode;
  variant?: 'card' | 'compact';
};

export function CourseAccordion({ title, children, variant = 'card' }: Props) {
  const compact = variant === 'compact';
  const Title = compact ? 'span' : 'h3';
  const iconSize = compact ? 20 : 24;

  return (
    <details className={`cd-acc${compact ? ' cd-acc-compact' : ''}`}>
      <summary>
        <Title className="cd-accordion-heading">
          <span>{title}</span>
          <span className="cd-accordion-toggle" aria-hidden="true">
            <CirclePlus className="cd-accordion-plus" size={iconSize} />
            <CircleMinus className="cd-accordion-minus" size={iconSize} />
          </span>
        </Title>
      </summary>
      <div className="cd-acc-body">{children}</div>
    </details>
  );
}
