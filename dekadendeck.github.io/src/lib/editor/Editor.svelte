<script lang="ts">
  import { onMount } from 'svelte';
  import { newDeck, newCard, type DeckFile } from './types';
  import { loadDecks, saveDecks, exportDeck, parseDeck } from './store';
  import { isSamsungApk, readTest, writeTest } from './device';
  import DrawingPad from './DrawingPad.svelte';
  import PdfExport from './PdfExport.svelte';
  import SourceFields from './SourceFields.svelte';
  import { SvelteSet } from 'svelte/reactivity';
  import CardPreview from './CardPreview.svelte';

  const marked = new SvelteSet<string>();

  let decks = $state<DeckFile[]>([newDeck()]);
  let di = $state(0);
  let selected = $state('');
  let filter = $state('');
  let message = $state('');
  let loaded = $state(false);
  let samsung = $state(false);
  let test = $state(readTest());
  let sMode = $state(false);

  const current = $derived(decks[di]);
  const card = $derived(current.cards.find(c => c.qrId === selected));
  const visible = $derived(current.cards.filter(c =>
    `${c.title} ${c.artist} ${c.year}`.toLowerCase().includes(filter.toLowerCase())));
  const showS = $derived(samsung || test);

  onMount(() => {
    isSamsungApk().then(v => (samsung = v));
    loadDecks().then(d => { if (d?.length) decks = d; loaded = true; })
      .catch(() => (message = 'Laden fehlgeschlagen. Es wird nichts gespeichert, damit nichts überschrieben wird.'));
  });
  $effect(() => {
    const copy = $state.snapshot(decks) as DeckFile[];
    if (!loaded) return;
    saveDecks(copy).catch(() => (message = 'Speichern fehlgeschlagen. Bitte Deck exportieren.'));
  });

  function addCard() {
    const c = newCard(current.deck.name);
    current.cards.push(c); selected = c.qrId; filter = '';
  }
  function removeCard() {
    if (!confirm('Karte löschen?')) return;
    current.cards = current.cards.filter(c => c.qrId !== selected);
  }
  async function importFile(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    try {
      const d = parseDeck(await file.text(), newDeck());
      const at = decks.findIndex(x => x.deck.deckId === d.deck.deckId);
      const others = new Set(decks.filter((_, i) => i !== at).flatMap(x => x.cards.map(c => c.qrId)));
      if (d.cards.some(c => others.has(c.qrId))) throw new Error('qrId existiert schon in einem anderen Deck.');
      if (at >= 0 && !confirm(`„${decks[at].deck.name}“ ersetzen?`)) return;
      if (at >= 0) decks[at] = d; else decks.push(d);
      di = at >= 0 ? at : decks.length - 1;
      message = `${d.cards.length} Karten importiert.`;
    } catch (err) { message = (err as Error).message; }
  }
  const reveal = (e: FocusEvent) =>
    setTimeout(() => (e.target as HTMLElement).scrollIntoView({ block: 'center' }), 250);
</script>

<div class="editor" onfocusin={(e) => (e.target as HTMLElement).matches('input:not([type=file]):not([type=checkbox])') && reveal(e)}>
  <aside>
    <select bind:value={di} aria-label="Deck">
      {#each decks as d, i}<option value={i}>{d.deck.name}</option>{/each}
    </select>
    <button onclick={() => { decks.push(newDeck()); di = decks.length - 1; }}>Neues Deck</button>
    <details>
      <summary>Deck-Daten</summary>
      <label>deckId <input value={current.deck.deckId} readonly /></label>
      <label>Name <input bind:value={current.deck.name} /></label>
      <label>Beschreibung <input bind:value={current.deck.description} /></label>
      <label>Autor <input bind:value={current.deck.author} /></label>
    </details>
    <button onclick={() => exportDeck($state.snapshot(current) as DeckFile).catch(() => (message = 'Export nicht abgeschlossen.'))}>Deck exportieren</button>
    <label>Deck importieren <input type="file" accept=".json,application/json" onchange={importFile} disabled={!loaded} /></label>
    <label class="check"><input type="checkbox" bind:checked={test}
      onchange={() => { writeTest(test); if (!test && !samsung) sMode = false; }} /> S-Pen-Knopf testen</label>
    <p role="status">{message}</p>
    <input type="search" placeholder="Karten filtern" bind:value={filter} />
    <button onclick={addCard}>Neue Karte</button>
    <PdfExport cards={current.cards} {marked} deck={current.deck} />
    {#each visible as c (c.qrId)}
      <div class="row">
      <input type="checkbox" aria-label="Für PDF markieren" checked={marked.has(c.qrId)}
        onchange={(e) => e.currentTarget.checked ? marked.add(c.qrId) : marked.delete(c.qrId)} />
      <button class:active={c.qrId === selected} onclick={() => (selected = c.qrId)}>
        {c.title || 'Ohne Titel'}, {c.year}</button>
      </div>
    {/each}
  </aside>

  <main>
    {#if card}
      <CardPreview {card} />
      <label>Titel <input bind:value={card.title} /></label>
      <label>Interpret <input bind:value={card.artist} /></label>
      <label>Jahr <input type="number" inputmode="numeric" value={card.year}
        onchange={(e) => { const y = Number(e.currentTarget.value); if (Number.isInteger(y) && y >= 1900 && y <= 2100) card.year = y; else e.currentTarget.value = String(card.year); }} /></label>
      <SourceFields {card} />
      {#if showS}
        <button class="s" aria-pressed={sMode} aria-label="S-Pen-Modus" onclick={() => (sMode = !sMode)}>
          <svg viewBox="0 0 48 48" width="32" height="32" aria-hidden="true">
            <path d="M32 14c-4-5-16-4-16 3 0 8 17 5 17 14 0 8-13 9-18 3" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" />
          </svg>
        </button>
      {/if}
      {#key card.qrId}
        <DrawingPad strokes={card.drawing ?? []} {sMode} onchange={(s) => (card.drawing = s)} />
      {/key}
      <button onclick={removeCard}>Karte löschen</button>
    {:else}
      <p>Wähle links eine Karte oder lege eine neue an.</p>
    {/if}
  </main>
</div>

<style>
  .editor { display: grid; gap: 16px; padding: 16px; }
  aside, main { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
  main { padding-bottom: 40dvh; }
  @media (min-width: 600px) {
    .editor { grid-template-columns: minmax(220px, 1fr) 2fr; height: 100dvh; box-sizing: border-box; }
    aside, main { overflow-y: auto; }
    aside > :global(*), main > :global(*) { flex-shrink: 0; }
  }
  .editor :global(button), input:not([type='checkbox']), select, summary { min-height: 48px; font: inherit; }
  label { display: flex; flex-direction: column; gap: 4px; }
  .check { flex-direction: row; align-items: center; min-height: 48px; }
  .check input { width: 28px; height: 28px; }
  .row { display: flex; gap: 8px; align-items: center; min-height: 48px; }
  .row input { width: 32px; height: 32px; }
  .row button { flex: 1; }
  .active { outline: 3px solid #1565ff; }
  .s { width: 56px; height: 56px; border-radius: 50%; border: 3px solid #1565ff; background: #fff; color: #1565ff;
    display: grid; place-items: center; }
  .s[aria-pressed='true'] { background: #1565ff; color: #fff; }
</style>
