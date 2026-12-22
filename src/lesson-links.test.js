import test from 'node:test';
import assert from 'node:assert/strict';
import { orbitLink, linksText, lessonLinks } from './lesson-links.js';

const URL = 'https://orbit.physicspathway.com/live/y13-aqa';

test('finds the Orbit Live link inside HTML text', () => {
  assert.equal(orbitLink([{ content: '<p>Title</p>' }, { content: `<p>Orbit&nbsp;Live: <strong>${URL}</strong>&nbsp;</p>` }]), URL);
});
test('finds a link kept only in an href, and in a card title or description', () => {
  assert.equal(orbitLink([{ content: `<p><a href="${URL}">Orbit Live</a></p>` }]), URL);
  assert.equal(orbitLink([{ title: `<p>${URL}/</p>` }]), URL);
  assert.equal(orbitLink([{ description: `Join: ${URL}.` }]), URL);
});
test('takes the first link and ignores other Orbit pages', () => {
  assert.equal(orbitLink([{ content: 'https://orbit.physicspathway.com/notes/1' }, { content: URL }, { content: `${URL}-2` }]), URL);
});
test('no link gives null', () => {
  assert.equal(orbitLink([{ content: '<p>https://orbit.physicspathway.com/live/</p>' }, {}]), null);
  assert.equal(orbitLink(undefined), null);
});
test('two lines with an Orbit link, the Miro line alone without', () => {
  assert.equal(linksText('uXjVEACW_5U=', URL), `Miro board: https://miro.com/app/board/uXjVEACW_5U=/\nOrbit Live: ${URL}`);
  assert.equal(linksText('uXjVEACW_5U=', null), 'Miro board: https://miro.com/app/board/uXjVEACW_5U=/');
});
test('reads the board id and the board items', async () => {
  const board = { getInfo: async () => ({ id: 'abc=' }), get: async () => [{ content: URL }] };
  assert.deepEqual(await lessonLinks(board), { text: `Miro board: https://miro.com/app/board/abc=/\nOrbit Live: ${URL}`, orbit: URL });
});
