import type { Photo } from './photos';
import { prefersDark } from './theme';

/* The two themes of index.css, without the "#" as Office formats want it. */
const LIGHT = { text: '151716', muted: '55605C', primary: 'C8392B', highlight: 'FFFF00', border: 'DDE1DF', background: 'FFFFFF' };
const DARK = { text: 'F2F2EF', muted: 'A7B3AF', primary: 'F07A6C', highlight: 'FFFF00', border: '2A3432', background: '0B0F0E' };

/** The colours of the theme on screen. Read on each download: the toggle may have changed it. */
export const palette = () => (prefersDark() ? DARK : LIGHT);

/* EB Garamond and Raleway do not travel inside the file: the closest faces every Office has. */
export const FONT = { serif: 'Garamond', sans: 'Trebuchet MS' };

/** The photo cropped to 3:2 as a JPEG data URL; null if it does not load, which must not stop the download. */
export async function jpeg({ src }: Photo, width = 900): Promise<string | null> {
  const img = new Image();
  img.src = src;
  try {
    await img.decode();
  } catch {
    return null;
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = (width * 2) / 3;
  const scale = Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
  const w = img.naturalWidth * scale;
  const h = img.naturalHeight * scale;
  canvas.getContext('2d')!.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
  return canvas.toDataURL('image/jpeg', 0.82);
}

export function save(blob: Blob, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}
