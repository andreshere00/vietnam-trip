import type { Photo } from '@/lib/photos';
import { cn } from '@/lib/utils';

export function Figure({ photo, alt, className, eager }: { photo: Photo; alt: string; className?: string; eager?: boolean }) {
  return (
    <figure className={cn('min-w-0', className)}>
      <img
        src={photo.src}
        alt={alt}
        width={960}
        height={640}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="aspect-3/2 w-full bg-muted object-cover"
      />
      {photo.by && (
        <figcaption className="mt-1 truncate text-sm text-muted-foreground">
          {photo.by}
          {photo.lic && ` · ${photo.lic}`}
        </figcaption>
      )}
    </figure>
  );
}
