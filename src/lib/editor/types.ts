export interface Point { x: number; y: number; w: number } // 0..1000, unabhängig von Zoom/Größe
export type Stroke = Point[];
export interface Source { id: string; url?: string }
export interface Card {
  qrId: string; title: string; artist: string; year: number; deck: string;
  sources: { deezer?: Source; youtube?: Source; spotify?: Source };
  drawing?: Stroke[];
}
export interface DeckMeta { deckId: string; name: string; description: string; author: string }
export interface DeckFile { schemaVersion: 2; deck: DeckMeta; cards: Card[] }

const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
export const newId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(10)), b => ABC[b % ABC.length]).join('');
export const newDeck = (): DeckFile => ({
  schemaVersion: 2, deck: { deckId: newId(), name: 'Neues Deck', description: '', author: '' }, cards: [],
});
export const newCard = (deck: string): Card =>
  ({ qrId: newId(), title: '', artist: '', year: 2000, deck, sources: {} });
