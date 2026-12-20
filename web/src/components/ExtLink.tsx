import { ExternalLink } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { internalUrl } from '@/lib/router';

export function ExtLink({ url, children, variant = 'outline' }: { url: string; children: ReactNode; variant?: 'default' | 'outline' | 'link' }) {
  const internal = internalUrl(url);
  if (internal)
    return (
      <Button asChild variant={variant}>
        <a href={internal}>{children}</a>
      </Button>
    );
  return (
    <Button asChild variant={variant}>
      <a href={url} target="_blank" rel="noreferrer">
        {children}
        <ExternalLink aria-hidden />
        <span className="sr-only">(se abre en otra pestaña)</span>
      </a>
    </Button>
  );
}
