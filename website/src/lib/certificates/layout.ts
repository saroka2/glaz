import type { CertificateDesign, CertificateTextBox } from "@/lib/types";

export type CertificateFont = "sans" | "script";

export const CERTIFICATE_FONT_WEIGHT: Record<CertificateFont, number> = {
  sans: 500,
  script: 400,
};

/** Width of `text` in design pixels when set in `font` at `fontSize`. */
export type MeasureText = (text: string, font: CertificateFont, fontSize: number) => number;

export interface CertificateTextRun {
  key: string;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  font: CertificateFont;
  color: string;
  anchor: "start" | "middle";
}

export interface CertificateTextInput {
  amount: number | null;
  message: string;
  recipientName: string;
  code: string | null;
}

const FONT_STEP = 0.5;

export function formatNominal(amount: number): string {
  return new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 }).format(amount);
}

function anchorX(box: CertificateTextBox) {
  return box.align === "center" ? box.x + box.width / 2 : box.x;
}

function fitSingleLine(text: string, box: CertificateTextBox, font: CertificateFont, measure: MeasureText) {
  let size = box.fontSize;
  while (size > box.minFontSize && measure(text, font, size) > box.width) size -= FONT_STEP;
  return Math.max(size, box.minFontSize);
}

function breakLongWord(word: string, width: number, fontSize: number, measure: MeasureText) {
  const parts: string[] = [];
  let current = "";
  for (const ch of Array.from(word)) {
    if (current && measure(current + ch, "script", fontSize) > width) {
      parts.push(current);
      current = ch;
    } else {
      current += ch;
    }
  }
  if (current) parts.push(current);
  return parts;
}

function wrapParagraph(paragraph: string, width: number, fontSize: number, measure: MeasureText) {
  const words = paragraph.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (measure(candidate, "script", fontSize) <= width) {
      line = candidate;
      continue;
    }
    if (line) lines.push(line);
    if (measure(word, "script", fontSize) <= width) {
      line = word;
    } else {
      const chunks = breakLongWord(word, width, fontSize, measure);
      line = chunks.pop() ?? "";
      lines.push(...chunks);
    }
  }
  if (line) lines.push(line);
  return lines;
}

function messageParagraphs(recipientName: string, message: string) {
  const paragraphs = message
    .split(/\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const name = recipientName.trim();
  return name ? [`${name},`, ...paragraphs] : paragraphs;
}

function layoutMessage(
  paragraphs: string[],
  box: CertificateTextBox,
  measure: MeasureText,
): { fontSize: number; lines: string[]; overflow: boolean } {
  const maxLines = box.maxLines ?? 1;
  if (paragraphs.length === 0) return { fontSize: box.fontSize, lines: [], overflow: false };

  let size = box.fontSize;
  let lines: string[] = [];
  for (; size >= box.minFontSize; size -= FONT_STEP) {
    lines = paragraphs.flatMap((p) => wrapParagraph(p, box.width, size, measure));
    if (lines.length <= maxLines) return { fontSize: size, lines, overflow: false };
  }
  size = box.minFontSize;
  lines = paragraphs.flatMap((p) => wrapParagraph(p, box.width, size, measure));
  const kept = lines.slice(0, maxLines);
  kept[maxLines - 1] = `${kept[maxLines - 1].replace(/\s*\S{0,3}$/, "")}…`;
  return { fontSize: size, lines: kept, overflow: true };
}

export function buildCertificateRuns(
  design: CertificateDesign,
  input: CertificateTextInput,
  measure: MeasureText,
): { runs: CertificateTextRun[]; messageOverflow: boolean } {
  const runs: CertificateTextRun[] = [];

  if (input.amount != null) {
    const text = formatNominal(input.amount);
    runs.push({
      key: "nominal",
      text,
      x: anchorX(design.nominal),
      y: design.nominal.y,
      fontSize: fitSingleLine(text, design.nominal, "sans", measure),
      font: "sans",
      color: design.nominal.color,
      anchor: design.nominal.align === "center" ? "middle" : "start",
    });
  }

  const box = design.message;
  const message = layoutMessage(messageParagraphs(input.recipientName, input.message), box, measure);
  message.lines.forEach((line, i) => {
    runs.push({
      key: `message-${i}`,
      text: line,
      x: anchorX(box),
      y: box.y + i * (box.lineGap ?? 0),
      fontSize: message.fontSize,
      font: "script",
      color: box.color,
      anchor: box.align === "center" ? "middle" : "start",
    });
  });

  if (input.code) {
    runs.push({
      key: "code",
      text: input.code,
      x: anchorX(design.code),
      y: design.code.y,
      fontSize: fitSingleLine(input.code, design.code, "sans", measure),
      font: "sans",
      color: design.code.color,
      anchor: "start",
    });
  }

  return { runs, messageOverflow: message.overflow };
}
