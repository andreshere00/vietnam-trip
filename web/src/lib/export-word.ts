import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  HeadingLevel,
  ImageRun,
  Packer,
  PageNumber,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import { FONT, jpeg, palette, save } from './export-theme';
import { credit, itinerary, SUBTITLE, TITLE } from './itinerary';

/* A4 with 14 mm margins, in twentieths of a point. */
const PAGE = { width: 11906, height: 16838, margin: 794 };
const TIME = 900;
const BODY = PAGE.width - 2 * PAGE.margin - TIME;

const line = (color: string, size: number) => ({ style: BorderStyle.SINGLE, color, size, space: 6 });
const none = { style: BorderStyle.NONE, color: 'auto', size: 0 };

/* Red rule with a yellow tip, as under the headings on screen. */
const rule = (primary: string) =>
  new Paragraph({
    keepNext: true,
    spacing: { after: 120, line: 240 },
    children: [
      new TextRun({ text: '▬▬▬', color: primary, size: 16 }),
      new TextRun({ text: '▬', color: 'E6D800', size: 16 }),
    ],
  });

export async function downloadWord() {
  const days = itinerary();
  const color = palette();
  const content: (Paragraph | Table)[] = [
    new Paragraph({ heading: HeadingLevel.TITLE, text: TITLE }),
    rule(color.primary),
    new Paragraph({ style: 'muted', text: SUBTITLE, spacing: { after: 360 } }),
  ];

  for (const day of days) {
    content.push(
      new Paragraph({ style: 'muted', keepNext: true, border: { top: line(color.text, 6) }, spacing: { before: 360 }, text: day.date }),
      new Paragraph({ heading: HeadingLevel.HEADING_1, text: day.place }),
      rule(color.primary),
      new Paragraph({
        keepNext: true,
        children: [new TextRun('Coste del día: '), new TextRun({ text: day.cost, bold: true }), new TextRun(' por persona')],
      }),
    );
    const data = day.photo && (await jpeg(day.photo));
    if (day.photo && data) {
      content.push(
        new Paragraph({
          keepNext: true,
          spacing: { before: 120, line: 240 },
          children: [
            new ImageRun({
              type: 'jpg',
              data,
              transformation: { width: 330, height: 220 },
              altText: { name: day.id, title: day.alt, description: day.alt },
            }),
          ],
        }),
      );
      if (day.photo.by) content.push(new Paragraph({ style: 'credit', keepNext: true, text: credit(day.photo) }));
    }
    content.push(
      new Table({
        width: { size: TIME + BODY, type: WidthType.DXA },
        columnWidths: [TIME, BODY],
        borders: { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none },
        rows: day.events.map(
          (event) =>
            new TableRow({
              cantSplit: true,
              children: [
                [new Paragraph({ children: [new TextRun({ text: event.time, bold: true })] })],
                [
                  new Paragraph({ style: 'kind', text: event.kind.label }),
                  new Paragraph({ heading: HeadingLevel.HEADING_2, text: event.title }),
                  ...(event.text ? [new Paragraph(event.text)] : []),
                  ...(event.costs.length ? [new Paragraph({ style: 'muted', text: event.costs.join('  |  ') })] : []),
                ],
              ].map(
                (children, column) =>
                  new TableCell({
                    width: { size: column ? BODY : TIME, type: WidthType.DXA },
                    borders: { bottom: { style: BorderStyle.SINGLE, color: color.border, size: 6 } },
                    margins: { top: 100, bottom: 100, right: 120 },
                    children,
                  }),
              ),
            }),
        ),
      }),
    );
  }

  const heading = (size: number, after = 40) => ({
    run: { font: FONT.serif, size, color: color.text },
    paragraph: { keepNext: true, spacing: { after } },
  });
  const doc = new Document({
    title: `${TITLE} — Itinerario`,
    background: { color: color.background },
    styles: {
      default: {
        document: { run: { font: FONT.sans, size: 20, color: color.text }, paragraph: { spacing: { after: 40, line: 276 } } },
        title: heading(72),
        heading1: heading(48),
        heading2: heading(28),
      },
      paragraphStyles: [
        { id: 'muted', name: 'Muted', basedOn: 'Normal', run: { color: color.muted, size: 18 } },
        { id: 'kind', name: 'Kind', basedOn: 'Normal', run: { color: color.primary, bold: true, size: 18 } },
        { id: 'credit', name: 'Credit', basedOn: 'Normal', run: { color: color.muted, size: 14 } },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: PAGE.width, height: PAGE.height },
            margin: { top: PAGE.margin, bottom: PAGE.margin, left: PAGE.margin, right: PAGE.margin },
          },
        },
        footers: {
          default: new Footer({
            children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ children: [PageNumber.CURRENT], color: color.muted })] })],
          }),
        },
        children: content,
      },
    ],
  });
  save(await Packer.toBlob(doc), 'vietnam-2027-itinerario.docx');
}
