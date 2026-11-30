import { ButtonLarge } from '@uchi/ui-kit';
import type { ComponentProps } from 'react';

type Props = Omit<ComponentProps<typeof ButtonLarge>, 'className' | 'type'> & {
  tone?: 'brand' | 'primary' | 'promo';
};

// Keep the kit's geometry, disabled/loading states and button markup.
// The wrapper supplies page layout and semantic token colors; passing className
// directly to ButtonLarge would replace all of its built-in classes.
export function CourseButton({ tone = 'brand', ...props }: Props) {
  return (
    <div className={`cd-action cd-action-${tone}`}>
      <ButtonLarge {...props} type={tone === 'brand' ? 'Brand' : 'Primary'} />
    </div>
  );
}
