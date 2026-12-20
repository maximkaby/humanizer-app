import type { DetectionLabel } from '@/lib/ai';

import { removeUnprintable } from './removeUnprintable';

/** US Letter in points, the size expo-print uses by default. */
const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
/** WebKit shrinks every printed page 1.25 times, so each page is drawn that much larger. */
const PRINT_SCALE = 1.25;

type PdfColors = { main: string; text: string; soft: string };

// A PDF is always light. `text` is darker than the app's zone colors: small print has to stay readable.
export const PDF_COLORS: Record<DetectionLabel, PdfColors> = {
  ai: { main: '#D33244', text: '#B3263A', soft: '#FBEBED' },
  mixed: { main: '#C97A06', text: '#8A5300', soft: '#FAF0E2' },
  human: { main: '#16935A', text: '#0E6B41', soft: '#E6F4ED' },
};

const HTML_ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Every text goes through this: the user's text must never become markup. */
export function escapeHtml(value: string): string {
  return removeUnprintable(value).replace(/[&<>"']/g, (character) => HTML_ENTITIES[character]);
}

export function pdfBar(percent: number, color: string, height: number): string {
  return `<div class="bar" style="height:${height}px"><div style="width:${percent}%;height:${height}px;background:${color}"></div></div>`;
}

type HeroOptions = { percent: number; verdict: string; caption: string; note: string; colors: PdfColors };

/** White block with the big percentage, the verdict and what was checked. */
export function pdfHero({ percent, verdict, caption, note, colors }: HeroOptions): string {
  return `<div class="block hero">
    <div><div class="score" style="color:${colors.main}">${percent}%</div><div class="verdict" style="color:${colors.text}">${escapeHtml(verdict)}</div></div>
    <div class="note"><b>${escapeHtml(caption)}</b><br>${escapeHtml(note)}</div>
  </div>`;
}

export function pdfHeading(title: string): string {
  return `<h2>${escapeHtml(title)}</h2>`;
}

/** Words with the spaces around them, in short pieces: even one very long word can be cut between pages. */
const WORDS = /\s*\S{1,60}\s*|\s+/gu;

/** One blank line at most: a long run of them would not fit in one piece, and the text after it would be cut off. */
function collapseBlankLines(text: string): string {
  return text.replace(/\r\n?/g, '\n').replace(/\n\s*\n/g, '\n\n');
}

/** A long text in a white block, matched parts on `highlight`. Each word is a span: the page script cuts between them. */
export function pdfText(parts: { text: string; matched: boolean }[], highlight: string): string {
  const spans = parts.flatMap(({ text, matched }) => {
    const style = matched ? ` style="background:${highlight}"` : '';
    return (collapseBlankLines(text).match(WORDS) ?? []).map((word) => `<span${style}>${escapeHtml(word)}</span>`);
  });
  return `<div class="block text split">${spans.join('')}</div>`;
}

const STYLES = `
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; }
  html, body { margin: 0; background: #F7F8FB; }
  body { width: ${PAGE_WIDTH * PRINT_SCALE}px; color: #0F1B2D; font: 12px/17px -apple-system, system-ui, sans-serif; -webkit-text-size-adjust: none; }
  .page { width: ${PAGE_WIDTH * PRINT_SCALE}px; height: ${PAGE_HEIGHT * PRINT_SCALE}px; overflow: hidden; break-after: page; }
  .page:last-child { break-after: auto; }
  .sheet { position: relative; width: ${PAGE_WIDTH}px; height: ${PAGE_HEIGHT}px; transform: scale(${PRINT_SCALE}); transform-origin: 0 0; }
  .band { display: flex; align-items: center; justify-content: space-between; height: 76px; padding: 0 48px; background: #2B6CB0; color: #FFF; font-size: 13px; }
  .band b { font-size: 24px; font-weight: 800; letter-spacing: -0.3px; }
  .content { padding: 48px 48px 0; }
  .band + .content { padding-top: 22px; }
  .content > * { margin: 0 0 18px; }
  .content > h2 { margin-bottom: 8px; font-size: 13px; line-height: 18px; font-weight: 700; text-transform: uppercase; }
  .content > .sentence { margin-bottom: 6px; }
  .content > .sentence + h2 { margin-top: 18px; }
  .footer { position: absolute; left: 48px; right: 48px; bottom: 26px; display: flex; justify-content: space-between; font-size: 10px; line-height: 13px; color: #5A6577; }
  .meta, .overall { display: flex; justify-content: space-between; font-weight: 600; color: #5A6577; }
  .meta b { font-weight: 600; color: #2B6CB0; }
  .overall { margin-bottom: 6px; font-weight: 700; text-transform: uppercase; }
  .block { border-radius: 14px; background: #FFF; }
  .hero { display: flex; align-items: center; justify-content: space-between; padding: 14px 20px; }
  .score { font-size: 46px; line-height: 50px; font-weight: 800; letter-spacing: -1px; }
  .verdict { font-size: 15px; line-height: 20px; font-weight: 700; }
  .note { text-align: right; color: #5A6577; }
  .note b { font-weight: 600; }
  .bar { border-radius: 99px; background: #E9ECF1; overflow: hidden; }
  .bar div { border-radius: 99px; }
  .rows { padding: 0 16px; }
  .rows > div { padding: 9px 0; border-bottom: 1px solid #E5E5EA; }
  .rows > div:last-child { border-bottom: 0; }
  .row { display: flex; justify-content: space-between; margin-bottom: 5px; font-weight: 600; }
  .photo { display: block; width: 100%; object-fit: contain; border-radius: 14px; background: #E9ECF1; }
  .rows > .signal { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 6px 0; font-size: 11px; line-height: 15px; color: #5A6577; }
  .signal b { font-size: 12px; line-height: 17px; font-weight: 600; color: #0F1B2D; }
  .signal span { flex: none; font-size: 13px; font-weight: 700; }
  .stats { display: flex; padding: 10px 0; text-align: center; font-size: 11px; color: #5A6577; }
  .stats div { flex: 1; }
  .stats b { display: block; font-size: 20px; line-height: 26px; font-weight: 800; color: #0F1B2D; }
  .signal div { min-width: 0; overflow-wrap: anywhere; }
  a { color: #2B6CB0; text-decoration: none; }
  .text { padding: 14px 16px; line-height: 19px; white-space: pre-line; overflow-wrap: anywhere; }
  .sentence { display: flex; justify-content: space-between; gap: 20px; padding: 9px 14px; border-radius: 10px; }
  .sentence span { min-width: 0; overflow-wrap: anywhere; }
  .sentence b { flex: none; font-size: 10px; }
`;

// Runs in the print web view: WebKit cannot repeat a footer, so the script lays the blocks out on pages itself.
const PAGINATE = `
  const flow = [...document.getElementById('flow').children];
  const bottom = ${PAGE_HEIGHT} - 52;
  const addPage = () => {
    const page = document.createElement('div');
    page.className = 'page';
    page.innerHTML = '<div class="sheet"><div class="content"></div>' + document.getElementById('footer').innerHTML + '</div>';
    document.body.append(page);
    return page.firstChild;
  };
  let sheet = addPage();
  sheet.prepend(document.getElementById('band').content);
  const place = (block) => {
    const content = sheet.querySelector('.content');
    content.append(block);
    // Offsets ignore the scale
    const isOver = block.offsetTop + block.offsetHeight > bottom;
    if (!isOver) return;
    const pieces = block.classList.contains('split') ? [...block.children] : [];
    const padding = parseFloat(getComputedStyle(block).paddingBottom);
    const fitting = pieces.findIndex((piece) => piece.offsetTop + piece.offsetHeight > bottom - padding);
    const heading = block.previousElementSibling;
    const isPageTop = !heading || (heading.tagName === 'H2' && content.children.length === 2);
    // A first piece taller than a page stays here alone, or the script would never stop
    const cut = isPageTop && fitting === 0 && pieces.length > 1 ? 1 : fitting;
    if (cut > 0) {
      const rest = block.cloneNode(false);
      rest.append(...pieces.slice(cut));
      sheet = addPage();
      place(rest);
      return;
    }
    if (isPageTop) return;
    sheet = addPage();
    const next = sheet.querySelector('.content');
    if (heading.tagName === 'H2') next.append(heading);
    place(block);
  };
  flow.forEach(place);
  document.getElementById('flow').remove();
  const pages = [...document.querySelectorAll('.page')];
  pages.forEach((item, index) => { item.querySelector('.number').textContent = (index + 1) + ' / ' + pages.length; });
`;

type ReportOptions = {
  locale: string;
  appName: string;
  title: string;
  date: string;
  kind: string;
  footer: string;
  /** HTML blocks in order; only a block with the `split` class is cut between pages, between its children */
  blocks: string[];
};

/** The whole report as one HTML document: band on top, blocks laid out on pages, footer with page numbers. */
export function buildReportHtml({ locale, appName, title, date, kind, footer, blocks }: ReportOptions): string {
  return `<!DOCTYPE html>
<html lang="${locale}">
<head><meta charset="utf-8"><meta name="viewport" content="width=${PAGE_WIDTH * PRINT_SCALE}"><title>${escapeHtml(title)}</title><style>${STYLES}</style></head>
<body>
<template id="band"><div class="band"><b>${escapeHtml(appName)}</b><span>${escapeHtml(title)}</span></div></template>
<template id="footer"><div class="footer"><span>${escapeHtml(footer)}</span><span class="number"></span></div></template>
<div id="flow"><div class="meta"><span>${escapeHtml(date)}</span><b>${escapeHtml(kind)}</b></div>${blocks.join('')}</div>
<script>${PAGINATE}</script>
</body>
</html>`;
}
