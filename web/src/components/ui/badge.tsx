import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

const badge = cva('inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-sm font-semibold [&_svg]:size-3.5', {
  variants: {
    variant: {
      neutral: 'text-muted-foreground',
      pending: 'border-primary text-primary',
      done: 'border-pine text-pine',
      /* Yellow is only ever a small fill behind black text. */
      tet: 'border-transparent bg-highlight text-black',
    },
  },
  defaultVariants: { variant: 'neutral' },
});

export const Badge = ({ className, variant, ...props }: ComponentProps<'span'> & VariantProps<typeof badge>) => (
  <span className={cn(badge({ variant }), className)} {...props} />
);
