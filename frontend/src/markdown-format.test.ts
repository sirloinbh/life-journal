import { expect, test } from 'vitest';

import { applyFormat } from './markdown-format';

test('bold wraps the selection and selects the words, and a second press takes the markers off', () => {
  const wrapped = applyFormat('bold', 'one two three', 4, 7);
  expect(wrapped).toEqual({ text: 'one **two** three', start: 6, end: 9 });
  const unwrapped = applyFormat('bold', wrapped.text, wrapped.start, wrapped.end);
  expect(unwrapped).toEqual({ text: 'one two three', start: 4, end: 7 });
});

test('bold with nothing selected inserts a word to type over', () => {
  expect(applyFormat('bold', 'a b', 2, 2)).toEqual({ text: 'a **bold**b', start: 4, end: 8 });
});

test('bold also removes markers that are inside the selection', () => {
  expect(applyFormat('bold', 'x **two** y', 2, 9)).toEqual({ text: 'x two y', start: 2, end: 5 });
});

test('heading and list prefix every selected line, and a second press removes the prefix', () => {
  const text = 'first\nsecond\nthird';
  const heading = applyFormat('heading', text, 2, 8);
  expect(heading.text).toBe('## first\n## second\nthird');
  expect(applyFormat('heading', heading.text, heading.start, heading.end).text).toBe(text);
  const list = applyFormat('list', text, 0, text.length);
  expect(list.text).toBe('- first\n- second\n- third');
  expect(applyFormat('list', list.text, list.start, list.end).text).toBe(text);
});

test('a caret inside one line formats only that line', () => {
  expect(applyFormat('list', 'a\nb\nc', 3, 3).text).toBe('a\n- b\nc');
});

test('link wraps the selection and selects the address; with no selection it adds placeholder text', () => {
  const link = applyFormat('link', 'see docs now', 4, 8);
  expect(link.text).toBe('see [docs](https://) now');
  expect(link.text.slice(link.start, link.end)).toBe('https://');
  const empty = applyFormat('link', '', 0, 0);
  expect(empty.text).toBe('[link text](https://)');
  expect(empty.text.slice(empty.start, empty.end)).toBe('https://');
});

test('a backwards selection works like a forwards one', () => {
  expect(applyFormat('bold', 'one two', 7, 4).text).toBe('one **two**');
});
