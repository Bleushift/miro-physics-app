import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.window = { dispatchEvent() {} };   // no Miro here: the module only registers its listener inside a board
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { idsFromSelection, labelAbove } = await import('./follow-click.js');

test('sends each selected item and its group once', () => {
  assert.deepEqual(idsFromSelection([{ id: '1', groupId: '9' }, { id: '2', groupId: '9' }, { id: '3' }]), ['1', '9', '2', '3']);
});
test('an empty selection sends nothing', () => assert.deepEqual(idsFromSelection([]), []));

test('a page image takes the label just above it, in its own column', () => {
  const labels = [
    { x: 1000, y: 100, width: 2000, height: 100, text: 'AQA · PAGE 57 · STARTER Q1–Q4' },
    { x: 5000, y: 100, width: 2000, height: 100, text: 'AQA · PAGE 58 · Q1 (a) to (c)' },
    { x: 1000, y: 6000, width: 2000, height: 100, text: 'Page 99 · Q9' },
  ];
  assert.equal(labelAbove({ x: 1700, y: 2600, width: 3400, height: 4800 }, labels), 'AQA · PAGE 57 · STARTER Q1–Q4');
  assert.equal(labelAbove({ x: 5400, y: 2600, width: 3400, height: 4800 }, labels), 'AQA · PAGE 58 · Q1 (a) to (c)');
  assert.equal(labelAbove({ x: 20000, y: 2600, width: 3400, height: 4800 }, labels), null);
});
