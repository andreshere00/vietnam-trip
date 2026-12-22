import * as Menu from '@radix-ui/react-dropdown-menu';
import { ChevronDown, Download, FileText, Presentation, Printer } from 'lucide-react';
import { useCallback, useState } from 'react';
import { PrintItinerary } from '@/components/PrintItinerary';
import { Button } from '@/components/ui/button';

const FORMATS = [
  { id: 'pdf', label: 'PDF', Icon: Printer },
  { id: 'word', label: 'Word (.docx)', Icon: FileText },
  { id: 'slides', label: 'PowerPoint (.pptx)', Icon: Presentation },
] as const;
type Format = (typeof FORMATS)[number]['id'];

/** Downloads the itinerary. The Office libraries are only fetched when asked for. */
export function DownloadMenu({ className }: { className?: string }) {
  const [busy, setBusy] = useState<Format | null>(null);
  const [failed, setFailed] = useState(false);
  const done = useCallback(() => setBusy(null), []);

  async function download(format: Format) {
    setFailed(false);
    setBusy(format);
    /* PrintItinerary takes it from here and calls done. */
    if (format === 'pdf') return;
    try {
      if (format === 'word') await (await import('@/lib/export-word')).downloadWord();
      else await (await import('@/lib/export-slides')).downloadSlides();
    } catch (error) {
      console.error(error);
      setFailed(true);
    }
    done();
  }

  return (
    <div className={className}>
      <Menu.Root>
        <Menu.Trigger asChild>
          <Button disabled={busy !== null} aria-busy={busy !== null}>
            <Download aria-hidden />
            {busy && busy !== 'pdf' ? 'Preparando…' : 'Descargar'}
            <ChevronDown aria-hidden />
          </Button>
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Content
            align="end"
            sideOffset={6}
            className="z-50 min-w-56 rounded-md border bg-popover p-1 text-popover-foreground shadow-(--overlay-shadow)"
          >
            {FORMATS.map(({ id, label, Icon }) => (
              <Menu.Item
                key={id}
                onSelect={() => void download(id)}
                className="flex min-h-11 cursor-pointer items-center gap-3 rounded-sm px-3 text-[0.9375rem] font-semibold outline-none data-highlighted:bg-secondary"
              >
                <Icon aria-hidden className="size-[1.125rem] text-primary" />
                {label}
              </Menu.Item>
            ))}
          </Menu.Content>
        </Menu.Portal>
      </Menu.Root>
      {failed && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          No se ha podido generar el archivo. Inténtalo de nuevo.
        </p>
      )}
      {busy === 'pdf' && <PrintItinerary onDone={done} />}
    </div>
  );
}
