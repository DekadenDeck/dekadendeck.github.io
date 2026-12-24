import type { Card } from '../editor/types';

export type GameCard = Omit<Card, 'drawing'>;
export interface Player { name: string; score: number; timeline: GameCard[] }
export interface Game {
  v: 1; deckId: string; players: Player[]; turn: number; used: string[];
  card: GameCard | null; slot: number | null; revealed: boolean;
}

export const slim = ({ drawing, ...c }: Card): GameCard => c;
export function pick(cards: Card[], used: string[]): GameCard | null {
  const open = cards.filter(c => !used.includes(c.qrId));
  return open.length ? slim(open[Math.floor(Math.random() * open.length)]) : null;
}
export function createGame(deckId: string, names: string[], cards: Card[], startCard: boolean): Game {
  const used: string[] = [];
  const players = names.map(name => {
    const first = startCard ? pick(cards, used) : null;
    if (first) used.push(first.qrId);
    return { name, score: 0, timeline: first ? [first] : [] };
  });
  return { v: 1, deckId, players, turn: 0, used, card: null, slot: null, revealed: false };
}
/** Gleiche Jahre: links und rechts davon ist beides richtig. */
export const fits = (t: GameCard[], slot: number, year: number) =>
  (slot === 0 || t[slot - 1].year <= year) && (slot === t.length || year <= t[slot].year);

export function setCard(g: Game, card: GameCard) {
  g.card = card; g.slot = null; g.revealed = false;
}
export function nextTurn(g: Game) {
  if (!g.card || g.slot === null || !g.revealed) return;
  const p = g.players[g.turn];
  if (fits(p.timeline, g.slot, g.card.year)) { p.timeline.splice(g.slot, 0, g.card); p.score++; }
  g.used.push(g.card.qrId);
  g.turn = (g.turn + 1) % g.players.length;
  g.card = null; g.slot = null; g.revealed = false;
}

const KEY = 'dekadendeck-game';
export function loadGame(): Game | null {
  try { const g = JSON.parse(localStorage.getItem(KEY) ?? 'null'); return g?.v === 1 ? g : null; }
  catch { return null; }
}
export function saveGame(g: Game | null): boolean {
  try { g ? localStorage.setItem(KEY, JSON.stringify(g)) : localStorage.removeItem(KEY); return true; }
  catch { return false; }
}
