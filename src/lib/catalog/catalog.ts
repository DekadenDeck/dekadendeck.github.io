import { loadDecks, saveDecks, parseDeck } from '../editor/store';
import { newDeck } from '../editor/types';
import { baseUrl } from '../editor/link';

export interface Entry { name: string; description?: string; url: string }

async function get(url: string): Promise<string> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Laden fehlgeschlagen (${r.status}).`);
  return r.text();
}
/** Erst der Online-Katalog, offline die in der App gebündelte Kopie. */
export async function loadCatalog(): Promise<Entry[]> {
  for (const dir of [`${baseUrl}/decks/`, '/decks/']) {
    try {
      const list = JSON.parse(await get(dir + 'index.json')) as { file: string; name: string; description?: string }[];
      return list.map(e => ({ name: e.name, description: e.description, url: dir + encodeURIComponent(e.file) }));
    } catch { /* nächste Quelle */ }
  }
  throw new Error('Katalog nicht erreichbar.');
}
export const importUrl = async (url: string) => importText(await get(url));

export async function importText(text: string): Promise<string> {
  const deck = parseDeck(text, newDeck());
  const decks = (await loadDecks()) ?? [];
  const at = decks.findIndex(d => d.deck.deckId === deck.deck.deckId);
  const others = new Set(decks.filter((_, i) => i !== at).flatMap(d => d.cards.map(c => c.qrId)));
  if (deck.cards.some(c => others.has(c.qrId))) throw new Error('Eine qrId existiert schon in einem anderen Deck.');
  if (at >= 0 && !confirm(`„${decks[at].deck.name}“ ersetzen?`)) return 'Nichts geändert.';
  if (at >= 0) decks[at] = deck; else decks.push(deck);
  await saveDecks(decks);
  return `„${deck.deck.name}“ gespeichert (${deck.cards.length} Karten).`;
}
