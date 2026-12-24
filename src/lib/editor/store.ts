import type { DeckFile } from './types';
import { saveFile } from './files';

function tx<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((res, rej) => {
    const open = indexedDB.open('deck-editor', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('kv');
    open.onerror = () => rej(open.error);
    open.onsuccess = () => {
      const t = open.result.transaction('kv', mode);
      const r = run(t.objectStore('kv'));
      t.oncomplete = () => { open.result.close(); res(r.result); };
      t.onabort = () => { open.result.close(); rej(t.error); };
    };
  });
}
export const loadDecks = () => tx<DeckFile[] | undefined>('readonly', s => s.get('decks'));
export const saveDecks = (d: DeckFile[]) => tx('readwrite', s => s.put(d, 'decks'));

export async function exportDeck(file: DeckFile) {
  const out: DeckFile = { ...file, cards: file.cards.map(c => ({ ...c, deck: file.deck.name })) };
  const blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' });
  await saveFile(`deck-${file.deck.deckId}.json`, blob);
}

/** Liest Version 1 und 2 und prüft alles, was die App später voraussetzt. */
export function parseDeck(text: string, fresh: DeckFile): DeckFile {
  const d = JSON.parse(text);
  if (![1, 2].includes(d?.schemaVersion) || !Array.isArray(d.cards)) throw new Error('Keine gültige Deck-Datei.');
  const str = (v: unknown, f = '') => (typeof v === 'string' ? v : f);
  const meta = d.deck ?? {};
  const deck = {
    deckId: str(meta.deckId) || fresh.deck.deckId,
    name: str(meta.name) || str(d.cards[0]?.deck, 'Import'),
    description: str(meta.description), author: str(meta.author),
  };
  if (!/^[A-Za-z0-9]{10}$/.test(deck.deckId)) throw new Error('Ungültige deckId.');
  const seen = new Set<string>();
  const cards = d.cards.map((c: any, i: number) => {
    if (!/^[A-Za-z0-9]{10}$/.test(c?.qrId) || seen.has(c.qrId) || !Number.isInteger(c.year))
      throw new Error(`Karte ${i + 1}: qrId ungültig/doppelt oder Jahr fehlt.`);
    seen.add(c.qrId);
    const drawing = Array.isArray(c.drawing)
      ? c.drawing.filter((s: any) => Array.isArray(s) && s.every((p: any) => [p?.x, p?.y, p?.w].every(Number.isFinite)))
      : undefined;
    return { qrId: c.qrId, title: str(c.title), artist: str(c.artist), year: c.year, deck: deck.name,
      sources: c.sources ?? {}, drawing };
  });
  return { schemaVersion: 2, deck, cards };
}
