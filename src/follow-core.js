// Follow Miro: which island is the viewport on? Pure functions, no DOM, no Miro SDK,
// so `node --test src/follow-core.test.js` can check them.

/** Natural sort, so "2 Foo" < "10 Bar" and "02 x" < "03 y". */
const byTitle = (a, b) => stripHtml(a.title).localeCompare(stripHtml(b.title), 'en', { numeric: true });

/** Frames that are not places in the lesson: the board's title card and its poll. */
const NOT_ISLANDS = /^(title|poll)\b/i;

/** Miro frames → islands, numbered 1.. in title order. Miro SDK x/y are the frame centre. */
export function islandsFromFrames(frames) {
  return [...frames].filter((f) => !NOT_ISLANDS.test(stripHtml(f.title))).sort(byTitle).map((f, i) => ({
    index: i + 1,
    title: stripHtml(f.title),
    left: f.x - f.width / 2, right: f.x + f.width / 2,
    top: f.y - f.height / 2, bottom: f.y + f.height / 2,
  }));
}

export function stripHtml(s) {
  return String(s ?? '').replace(/<[^>]*>/g, '').trim();
}

/**
 * The island under the viewport centre.
 * Frames win: the smallest frame containing the centre (so a nested frame beats its parent).
 * With no frames, fall back to the marks David saved in the panel: the nearest mark.
 */
export function pickIsland(centre, islands, marks) {
  const inside = islands
    .filter((f) => centre.x >= f.left && centre.x <= f.right && centre.y >= f.top && centre.y <= f.bottom)
    .sort((a, b) => (a.right - a.left) * (a.bottom - a.top) - (b.right - b.left) * (b.bottom - b.top));
  if (inside.length) return { index: inside[0].index, title: inside[0].title, source: 'frame' };
  if (islands.length || !marks?.length) return null;
  let best = null;
  for (const m of marks) {
    const d = Math.hypot(m.x - centre.x, m.y - centre.y);
    if (!best || d < best.d) best = { d, m };
  }
  return { index: best.m.index, title: best.m.title || '', source: 'mark' };
}

/** Report a value only once it has stayed the same for `ms` (a pan across the board sends nothing). */
export function settler(ms) {
  let candidate = null, since = 0, sent = null;
  return function next(value, now) {
    const key = value ? String(value.index) : '';
    if (key !== candidate) { candidate = key; since = now; return null; }
    if (now - since < ms || key === sent || !value) return null;
    sent = key;
    return value;
  };
}
