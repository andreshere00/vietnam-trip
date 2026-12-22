import PptxGenJS from 'pptxgenjs';
import { FONT, jpeg, palette } from './export-theme';
import { credit, itinerary, SUBTITLE, TITLE, type ExportDay, type ExportEvent } from './itinerary';

/* 16:9 wide layout, in inches. */
const W = 13.333;
const LEFT = 0.6;
const LIST_TOP = 1.95;
const LIST_HEIGHT = 5.15;
const TEXT_X = LEFT + 0.95;
const TEXT_W = 7.3;

/** Red rule with a yellow tip, as under the headings on screen. */
function rule(slide: PptxGenJS.Slide, x: number, y: number, color: ReturnType<typeof palette>) {
  slide.addShape('rect', { x, y, w: 0.6, h: 0.06, fill: { color: color.primary } });
  slide.addShape('rect', { x: x + 0.6, y, w: 0.2, h: 0.06, fill: { color: color.highlight } });
}

/* Height of an event at these sizes, estimated from its length: PowerPoint does not reflow. */
const height = (e: ExportEvent) =>
  0.56 + Math.ceil(e.title.length / 62) * 0.28 + (e.text ? Math.ceil(e.text.length / 92) * 0.21 : 0) + (e.costs.length ? 0.22 : 0);

/** A day's events split so that each group fits on one slide. */
function pages(day: ExportDay) {
  const out: ExportEvent[][] = [[]];
  let used = 0;
  for (const event of day.events) {
    if (used + height(event) > LIST_HEIGHT && out[out.length - 1].length) {
      out.push([]);
      used = 0;
    }
    out[out.length - 1].push(event);
    used += height(event);
  }
  return out;
}

export async function downloadSlides() {
  const color = palette();
  const deck = new PptxGenJS();
  deck.layout = 'LAYOUT_WIDE';
  deck.title = `${TITLE} — Itinerario`;
  deck.theme = { headFontFace: FONT.serif, bodyFontFace: FONT.sans };
  deck.defineSlideMaster({
    title: 'BASE',
    background: { color: color.background },
    slideNumber: { x: W - 1, y: 7.05, fontFace: FONT.sans, fontSize: 10, color: color.muted },
  });

  const text = (slide: PptxGenJS.Slide, value: string | PptxGenJS.TextProps[], options: PptxGenJS.TextPropsOptions) =>
    slide.addText(value, { fontFace: FONT.sans, color: color.text, margin: 0, valign: 'top', ...options });

  const cover = deck.addSlide({ masterName: 'BASE' });
  text(cover, TITLE, { x: 1, y: 2.2, w: 11, h: 1.3, fontFace: FONT.serif, fontSize: 72, valign: 'bottom' });
  rule(cover, 1, 3.7, color);
  text(cover, SUBTITLE, { x: 1, y: 4.05, w: 11, h: 0.6, fontSize: 20, color: color.muted });

  for (const day of itinerary()) {
    const data = day.photo && (await jpeg(day.photo));
    pages(day).forEach((events, page) => {
      const slide = deck.addSlide({ masterName: 'BASE' });
      text(slide, day.date, { x: LEFT, y: 0.35, w: 8.3, h: 0.3, fontSize: 13, bold: true, color: color.muted });
      text(slide, page ? `${day.place} (continuación)` : day.place, {
        x: LEFT,
        y: 0.7,
        w: W - 2 * LEFT,
        h: 0.7,
        fontFace: FONT.serif,
        fontSize: 34,
        fit: 'shrink',
      });
      rule(slide, LEFT, 1.55, color);

      let y = LIST_TOP;
      for (const event of events) {
        const h = height(event);
        text(slide, event.time, { x: LEFT, y, w: 0.85, h: 0.3, fontSize: 13, bold: true });
        const runs: PptxGenJS.TextProps[] = [
          { text: event.kind.label, options: { fontSize: 11, bold: true, color: color.primary, breakLine: true } },
          { text: event.title, options: { fontFace: FONT.serif, fontSize: 17, breakLine: true } },
        ];
        if (event.text) runs.push({ text: event.text, options: { fontSize: 11, breakLine: true } });
        if (event.costs.length) runs.push({ text: event.costs.join('  |  '), options: { fontSize: 10, color: color.muted } });
        text(slide, runs, { x: TEXT_X, y, w: TEXT_W, h: h - 0.12, fit: 'shrink' });
        slide.addShape('line', { x: LEFT, y: y + h - 0.07, w: TEXT_X + TEXT_W - LEFT, h: 0, line: { color: color.border, width: 1 } });
        y += h;
      }

      const x = 9.33;
      if (day.photo && data) {
        slide.addImage({ data, x, y: LIST_TOP, w: 3.4, h: 3.4 / 1.5, altText: day.alt });
        if (day.photo.by) text(slide, credit(day.photo), { x, y: 4.27, w: 3.4, h: 0.3, fontSize: 9, color: color.muted, fit: 'shrink' });
      }
      text(slide, 'Coste del día', { x, y: 4.85, w: 3.4, h: 0.35, fontFace: FONT.serif, fontSize: 18 });
      text(slide, day.cost, { x, y: 5.25, w: 3.4, h: 0.65, fontFace: FONT.serif, fontSize: 40 });
      text(slide, 'por persona', { x, y: 5.95, w: 3.4, h: 0.3, fontSize: 12, color: color.muted });
    });
  }

  await deck.writeFile({ fileName: 'vietnam-2027-itinerario.pptx', compression: true });
}
