<script lang="ts">
  import type { DeckFile } from '../editor/types';
  import { createGame, type Game } from './game';
  let { decks, onstart }: { decks: DeckFile[]; onstart: (g: Game) => void } = $props();
  let deckId = $state('');
  let names = $state(['', '']);
  let startCard = $state(true);
  const deck = $derived(decks.find(d => d.deck.deckId === deckId) ?? decks.find(d => d.cards.length));
  function start() {
    const list = names.map((n, i) => n.trim() || `Team ${i + 1}`);
    onstart(createGame(deck!.deck.deckId, list, deck!.cards, startCard));
  }
</script>

<h2>Neues Spiel</h2>
<label>Deck
  <select value={deck?.deck.deckId} onchange={(e) => (deckId = e.currentTarget.value)}>
    {#each decks as d}<option value={d.deck.deckId}>{d.deck.name} ({d.cards.length})</option>{/each}
  </select>
</label>
{#each names as _, i}
  <div class="row">
    <input bind:value={names[i]} placeholder="Team {i + 1}" aria-label="Name von Team {i + 1}" />
    {#if names.length > 1}<button onclick={() => names.splice(i, 1)}>Entfernen</button>{/if}
  </div>
{/each}
<button onclick={() => names.push('')}>Spieler hinzufügen</button>
<label class="row"><input type="checkbox" bind:checked={startCard} /> Jedes Team bekommt eine Startkarte</label>
<button onclick={start} disabled={!deck?.cards.length}>Spiel starten</button>
{#if !deck}<p>Lege zuerst im Editor Karten an oder importiere ein Deck.</p>{/if}

<style>
  .row { display: flex; gap: 8px; align-items: center; }
  .row input:not([type='checkbox']) { flex: 1; }
  input, select, button { min-height: 56px; font: inherit; }
  input[type='checkbox'] { width: 28px; }
</style>
