import * as T from '@radix-ui/react-tabs';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export const Tabs = T.Root;
export const TabsContent = T.Content;

export const TabsList = ({ className, ...props }: ComponentProps<typeof T.List>) => (
  <T.List className={cn('flex gap-1 overflow-x-auto border-b', className)} {...props} />
);

export const TabsTrigger = ({ className, ...props }: ComponentProps<typeof T.Trigger>) => (
  <T.Trigger
    className={cn(
      '-mb-px min-h-11 shrink-0 border-b-2 border-transparent px-3 font-semibold text-muted-foreground hover:text-foreground focus-visible:-outline-offset-2 data-[state=active]:border-pine data-[state=active]:text-foreground',
      className,
    )}
    {...props}
  />
);
