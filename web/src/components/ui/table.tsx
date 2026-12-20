import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export const Table = ({ className, ...props }: ComponentProps<'table'>) => (
  <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Tabla desplazable">
    <table className={cn('w-full border-collapse text-right [&_td]:py-2.5 [&_td]:pl-3 [&_th]:py-2.5 [&_th:first-child]:text-left [&_tbody_tr]:border-b', className)} {...props} />
  </div>
);
