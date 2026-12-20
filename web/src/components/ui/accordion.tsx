import * as A from '@radix-ui/react-accordion';
import { ChevronDown } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export const Accordion = A.Root;
export const AccordionItem = ({ className, ...props }: ComponentProps<typeof A.Item>) => (
  <A.Item className={cn('border-b', className)} {...props} />
);

export const AccordionTrigger = ({ className, children, ...props }: ComponentProps<typeof A.Trigger>) => (
  <A.Header className="m-0 text-base">
    <A.Trigger
      className={cn(
        'group flex min-h-11 w-full items-center justify-between gap-3 py-2 text-left font-sans font-semibold hover:text-pine',
        className,
      )}
      {...props}
    >
      <span className="min-w-0">{children}</span>
      <ChevronDown aria-hidden className="size-5 shrink-0 transition-transform duration-200 group-data-[state=open]:rotate-180" />
    </A.Trigger>
  </A.Header>
);

export const AccordionContent = ({ className, ...props }: ComponentProps<typeof A.Content>) => (
  <A.Content className="overflow-hidden data-[state=open]:enter">
    <div className={cn('pb-4', className)} {...props} />
  </A.Content>
);
