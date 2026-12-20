import * as D from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from './button';

export function Sheet({ trigger, title, children }: { trigger: ReactNode; title: string; children: ReactNode }) {
  return (
    <D.Root>
      <D.Trigger asChild>{trigger}</D.Trigger>
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-40 bg-black/40" />
        <D.Content
          aria-describedby={undefined}
          className="enter fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] overflow-y-auto overscroll-contain border-t bg-popover px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-popover-foreground shadow-[var(--overlay-shadow)] md:inset-y-0 md:right-0 md:left-auto md:max-h-none md:w-[28rem] md:border-t-0 md:border-l"
        >
          <div className="mb-3 flex items-start justify-between gap-3">
            <D.Title className="font-serif text-[1.75rem] leading-tight font-medium">{title}</D.Title>
            <D.Close asChild>
              <Button variant="ghost" size="icon" aria-label="Cerrar">
                <X aria-hidden />
              </Button>
            </D.Close>
          </div>
          {children}
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
