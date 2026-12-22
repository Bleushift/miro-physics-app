// Click to card: when you select something on the board, its ids go to the Orbit teacher notes,
// which jump to the matching card. Same channel as Follow Miro (miro-follow:<board id>); nothing is
// stored and nothing is written to the board. On by default, so it runs whenever the board is open;
// the Follow tab has the switch to turn it off on a device.
const KEY = 'pp-follow-clicks';
export const clicksOn = () => localStorage.getItem(KEY) !== 'off';
export const setClicks = (on) => localStorage.setItem(KEY, on ? 'on' : 'off');

/** Ids of the selected items and their groups: the notes look up whichever one they know. */
export const idsFromSelection = (items) =>
  [...new Set((items || []).flatMap((i) => [i.id, i.groupId]).filter(Boolean).map(String))].slice(0, 80);

let channel = null, boardId = null, last = null;
const tell = (text) => window.dispatchEvent(new CustomEvent('pp-follow-click', { detail: text }));

async function connect() {
  boardId = (await window.miro.board.getInfo()).id;
  if (!window.PP_FOLLOW) await new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = new URL('./follow-config.js', import.meta.url); s.onload = ok; s.onerror = () => no(Error('No Follow config'));
    document.head.append(s);
  });
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.98.0/+esm');
  const db = createClient(window.PP_FOLLOW.url, window.PP_FOLLOW.key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
  const ch = db.channel(`miro-follow:${boardId}`, { config: { broadcast: { self: false } } });
  ch.on('broadcast', { event: 'hello' }, () => send());   // a notes page just turned Follow on: say where we are
  await new Promise((ok) => ch.subscribe((status) => { tell(status === 'SUBSCRIBED' ? 'Live' : status); if (status === 'SUBSCRIBED') ok(); }));
  return ch;
}

function send() {
  if (!channel || !last || !clicksOn()) return;
  channel.send({ type: 'broadcast', event: 'card', payload: { board_id: boardId, item_ids: last, ts: Date.now() } });
  tell(`Card sent ${new Date().toLocaleTimeString()}`);
}

if (window.miro?.board) window.miro.board.ui.on('selection:update', async (event) => {
  const ids = idsFromSelection(Array.isArray(event) ? event : event.items);
  if (!ids.length || !clicksOn()) return;
  last = ids;
  try { channel = await (channel ??= connect()); send(); } catch (e) { channel = null; tell(String(e.message || e)); }
});
