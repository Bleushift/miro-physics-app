// Copy lesson links: the board link and the Orbit Live link, two lines ready to paste into Zoom chat.
// The Orbit link is read from the board itself (the first text, shape, card or sticky that carries one).
const ORBIT = /https:\/\/orbit\.physicspathway\.com\/live\/[\w-]+/;

/** First Orbit Live link in the items' text, or null. Visible text first, then raw HTML (a link kept only in an href). */
export function orbitLink(items) {
  for (const i of items || []) {
    const raw = [i.content, i.title, i.description].filter(Boolean).join(' ');
    const hit = raw.replace(/<[^>]+>/g, ' ').match(ORBIT) || raw.match(ORBIT);
    if (hit) return hit[0];
  }
  return null;
}

export const boardLink = (id) => `https://miro.com/app/board/${id}/`;

/** The text for the clipboard: the Miro line, then the Orbit line when the board has one. */
export const linksText = (boardId, orbit) =>
  [`Miro board: ${boardLink(boardId)}`, orbit && `Orbit Live: ${orbit}`].filter(Boolean).join('\n');

export async function lessonLinks(board) {
  const [info, items] = await Promise.all([board.getInfo(), board.get({ type: ['text', 'shape', 'card', 'sticky_note'] })]);
  const orbit = orbitLink(items);
  return { text: linksText(info.id, orbit), orbit };
}

/** True when the text reached the clipboard. Miro's iframe can refuse the clipboard API, so a textarea copy is the second try. */
export async function copyText(text, area) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* refused: try the old way */ }
  area.value = text; area.hidden = false; area.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { /* not allowed either */ }
  area.hidden = ok;   // left on show, selected, when both tries failed: Cmd+C still works
  return ok;
}
