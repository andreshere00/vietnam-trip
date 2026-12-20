import * as T from '@radix-ui/react-tooltip';
import type { ReactNode } from 'react';

export const TooltipProvider = T.Provider;

export function Tooltip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <T.Root>
      <T.Trigger asChild>{children}</T.Trigger>
      <T.Portal>
        <T.Content
          sideOffset={6}
          className="z-50 rounded-md border bg-popover px-2 py-1 text-sm text-popover-foreground shadow-[var(--overlay-shadow)]"
        >
          {label}
        </T.Content>
      </T.Portal>
    </T.Root>
  );
}
