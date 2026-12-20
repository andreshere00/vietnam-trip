import { CalendarDays, Home, Lightbulb, ListChecks, Wallet } from 'lucide-react';
import type { ReactNode } from 'react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { href } from '@/lib/router';
import { cn } from '@/lib/utils';

export const NAV = [
  { path: '/', label: 'Inicio', short: 'Inicio', icon: Home },
  { path: '/itinerario', label: 'Itinerario', short: 'Itinerario', icon: CalendarDays },
  { path: '/reservas', label: 'Reservas', short: 'Reservas', icon: ListChecks },
  { path: '/presupuesto', label: 'Presupuesto', short: 'Gastos', icon: Wallet },
  { path: '/ideas', label: 'Ideas', short: 'Ideas', icon: Lightbulb },
];

export function Shell({ path, children }: { path: string; children: ReactNode }) {
  return (
    <>
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main')?.focus();
        }}
        className="sr-only z-50 bg-background px-4 py-3 font-semibold focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Saltar al contenido
      </a>
      <header className="border-b pt-[env(safe-area-inset-top)]">
        {/* Flag colours: a thin stripe, never behind text. */}
        <div aria-hidden className="flex h-1.5">
          <div className="flex-1 bg-primary" />
          <div className="w-16 bg-highlight" />
          <div className="flex-1 bg-primary" />
        </div>
        <div className="page flex h-14 items-center justify-between md:h-16">
          <a href={href('/')} translate="no" className="inline-flex min-h-11 items-center font-serif text-[1.375rem] hover:text-pine">
            Vietnam · 2027
          </a>
          <div className="flex items-center gap-6 self-stretch">
          <nav aria-label="Principal" className="hidden self-stretch md:block">
            <ul className="flex h-full gap-6">
              {NAV.map((n) => (
                <li key={n.path} className="flex">
                  <a
                    href={href(n.path)}
                    aria-current={path === n.path ? 'page' : undefined}
                    className={cn(
                      'flex items-center border-b-3 border-transparent hover:text-primary',
                      path === n.path && 'border-primary font-bold text-primary',
                    )}
                  >
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="pb-24 md:pb-16">
        {children}
      </main>
      <nav
        aria-label="Principal (móvil)"
        className="fixed inset-x-0 bottom-0 z-30 border-t bg-background px-[env(safe-area-inset-left)] pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <ul className="grid grid-cols-5">
          {NAV.map(({ path: p, short, icon: Icon }) => (
            <li key={p}>
              <a
                href={href(p)}
                aria-current={path === p ? 'page' : undefined}
                className={cn(
                  'flex min-h-16 flex-col items-center justify-center gap-1 border-t-2 border-transparent text-sm',
                  path === p ? 'border-primary font-bold text-primary' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                {short}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
