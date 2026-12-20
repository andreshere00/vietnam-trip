import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="pt-8 pb-6 md:pt-12">
      <h1 className="text-[2rem] leading-[1.15] md:text-[2.5rem]">{title}</h1>
      {children && <p className="mt-2 max-w-[65ch] text-muted-foreground">{children}</p>}
    </header>
  );
}

export function Section({ title, action, className, children }: { title: string; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section className={cn('mt-12 md:mt-16', className)}>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 className="text-[1.75rem] leading-tight">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
