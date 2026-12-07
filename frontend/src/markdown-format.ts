// #336: formatting buttons for the essay editor. Each function takes the text and the textarea selection and returns the
// new text and the new selection, so the toolbar only has to apply the result. Nothing here touches the DOM.

export type Edit = { text: string; start: number; end: number };
export type Format = 'heading' | 'bold' | 'list' | 'link';

const BOLD = '**';
const HEADING = '## ';
const BULLET = '- ';
const LINK_URL = 'https://';

/** The start and end of the lines the selection touches (end is before the last line break). */
function lineRange(text: string, start: number, end: number): [number, number] {
  const from = text.lastIndexOf('\n', start - 1) + 1;
  const lineEnd = text.indexOf('\n', end);
  return [from, lineEnd === -1 ? text.length : lineEnd];
}

/** Adds `prefix` to every line of the selection, or removes it when every line already has it. */
function togglePrefix(text: string, start: number, end: number, prefix: string): Edit {
  const [from, to] = lineRange(text, start, end);
  const lines = text.slice(from, to).split('\n');
  const all = lines.every((line) => line.startsWith(prefix));
  const next = lines
    .map((line) => (all ? line.slice(prefix.length) : `${prefix}${line}`))
    .join('\n');
  return {
    text: text.slice(0, from) + next + text.slice(to),
    start: from,
    end: from + next.length,
  };
}

function toggleBold(text: string, start: number, end: number): Edit {
  const selected = text.slice(start, end);
  // Already wrapped, with the markers inside the selection or just around it: take them off.
  if (selected.length >= BOLD.length * 2 && selected.startsWith(BOLD) && selected.endsWith(BOLD)) {
    const inner = selected.slice(BOLD.length, selected.length - BOLD.length);
    return {
      text: text.slice(0, start) + inner + text.slice(end),
      start,
      end: start + inner.length,
    };
  }
  if (
    text.slice(start - BOLD.length, start) === BOLD &&
    text.slice(end, end + BOLD.length) === BOLD
  ) {
    return {
      text: text.slice(0, start - BOLD.length) + selected + text.slice(end + BOLD.length),
      start: start - BOLD.length,
      end: end - BOLD.length,
    };
  }
  const word = selected || 'bold';
  const next = text.slice(0, start) + BOLD + word + BOLD + text.slice(end);
  return { text: next, start: start + BOLD.length, end: start + BOLD.length + word.length };
}

function makeLink(text: string, start: number, end: number): Edit {
  const label = text.slice(start, end) || 'link text';
  const next = `${text.slice(0, start)}[${label}](${LINK_URL})${text.slice(end)}`;
  // The address is selected, so typing replaces the placeholder.
  const urlStart = start + label.length + 3;
  return { text: next, start: urlStart, end: urlStart + LINK_URL.length };
}

export function applyFormat(format: Format, text: string, start: number, end: number): Edit {
  const [from, to] = start <= end ? [start, end] : [end, start];
  switch (format) {
    case 'heading':
      return togglePrefix(text, from, to, HEADING);
    case 'list':
      return togglePrefix(text, from, to, BULLET);
    case 'bold':
      return toggleBold(text, from, to);
    case 'link':
      return makeLink(text, from, to);
  }
}
