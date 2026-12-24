<script lang="ts">
  import { buildPdf, plan, hasUnsupported, PER_PAGE, type Paper } from './pdf';
  import { saveFile } from './files';
  import { baseUrl } from './link';
  import type { Card, DeckMeta } from './types';
  let { cards, marked, deck }: { cards: Card[]; marked: Set<string>; deck: DeckMeta } = $props();

  let paper = $state<Paper>('a4');
  let onlyMarked = $state(false);
  let deckCode = $state(true);
  let sketch = $state(false);
  let busy = $state(false);
  let message = $state('');

  const chosen = $derived(onlyMarked ? cards.filter(c => marked.has(c.qrId)) : cards);
  const info = $derived(plan(chosen.length));
  const incomplete = $derived(chosen.filter(c => !c.title.trim() || !c.artist.trim()).length);
  const odd = $derived(chosen.filter(hasUnsupported).length);
  const local = /\/\/(localhost|127\.)/.test(baseUrl);

  async function create() {
    busy = true; message = '';
    try {
      await new Promise(r => setTimeout(r, 30)); // Anzeige vor der Berechnung aktualisieren
      const blob = buildPdf($state.snapshot(chosen) as Card[], $state.snapshot(deck) as DeckMeta, { paper, deckCode, sketch });
      await saveFile(`karten-${deck.deckId}.pdf`, blob);
    } catch (e) {
      message = `PDF nicht gespeichert oder geteilt: ${(e as Error).message}`;
    } finally { busy = false; }
  }
</script>

<details>
  <summary>PDF-Druckbogen</summary>
  <label>Papier <select bind:value={paper}><option value="a4">A4</option><option value="letter">Letter</option></select></label>
  <label class="check"><input type="checkbox" bind:checked={onlyMarked} /> Nur markierte Karten</label>
  <label class="check"><input type="checkbox" bind:checked={deckCode} /> Deck-Kennung vorne</label>
  <label class="check"><input type="checkbox" bind:checked={sketch} /> Skizze vorne (kann die Lösung verraten)</label>
  <p><strong>{info.cards} Karten, {info.sheets} Blätter, {info.pages} Seiten</strong> ({PER_PAGE} Karten je Blatt, 65 × 65 mm)</p>
  <p>Beim Drucken „100 %“ und „beidseitig, lange Kante“ wählen. Erst ein Blatt testen.</p>
  {#if incomplete}<p>{incomplete} Karten ohne Titel oder Interpret.</p>{/if}
  {#if odd}<p>{odd} Karten enthalten Zeichen, die im PDF falsch erscheinen.</p>{/if}
  {#if local}<p>VITE_PUBLIC_URL fehlt: Die QR-Codes würden auf localhost zeigen.</p>{/if}
  <button onclick={create} disabled={busy || local || !info.cards}>{busy ? 'Erstelle PDF …' : 'PDF erstellen'}</button>
  <p role="status">{message}</p>
</details>

<style>
  .check { display: flex; gap: 8px; align-items: center; min-height: 48px; }
  input { width: 28px; height: 28px; }
  select, button, summary { min-height: 48px; font: inherit; }
</style>
