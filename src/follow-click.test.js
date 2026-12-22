import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.window = { dispatchEvent() {} };   // no Miro here: the module only registers its listener inside a board
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { idsFromSelection } = await import('./follow-click.js');

test('sends each selected item and its group once', () => {
  assert.deepEqual(idsFromSelection([{ id: '1', groupId: '9' }, { id: '2', groupId: '9' }, { id: '3' }]), ['1', '9', '2', '3']);
});
test('an empty selection sends nothing', () => assert.deepEqual(idsFromSelection([]), []));
