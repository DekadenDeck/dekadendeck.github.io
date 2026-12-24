<script lang="ts">
  import { onMount } from 'svelte';
  import { Capacitor } from '@capacitor/core';
  import { loadDecks } from '../editor/store';
  import { qrIdFromLink } from '../editor/link';
  import type { DeckFile } from '../editor/types';
  import { loadGame, saveGame, pick, setCard, nextTurn, fits, slim, type Game } from './game';
  import { readPreferred, writePreferred } from './providers';
  import { scanQr } from './scanner';
  import Player from './Player.svelte';
  import Setup from './Setup.svelte';
  import Timeline from './Timeline.svelte';
  import ReleasePopup from './ReleasePopup.svelte';

  const native = Capacitor.isNativePlatform();
  let game = $state<Game | null>(loadGame());
  let decks = $state.raw<DeckFile[]>([]);
  let preferred = $state(readPreferred());
  let message = $state('');
  let empty = $state(false);
  let popup = $state(false);
  const player = $derived(game?.players[game.turn]);

  $effect(() => {
    if (!saveGame($state.snapshot(game) as Game | null)) message = 'Spielstand kann nicht gespeichert werden.';
  });

  function draw() {
    if (!game) return;
    const pool = decks.find(d => d.deck.deckId === game!.deckId)?.cards.filter(c => Object.keys(c.sources).length) ?? [];
    const card = pick(pool, game.used);
    if (!card && !empty) popup = true; // Spiel vorbei
    empty = !card;
    if (card) setCard(game, card);
  }
  /** Karte aus Scan oder Link übernehmen. */
  function use(id: string | null) {
    if (!game || game.revealed) return;
    const card = decks.flatMap(d => d.cards).find(c => c.qrId === id);
    if (!card) message = 'Karte nicht gefunden. Ist das Deck importiert?';
    else if (game.used.includes(card.qrId)) message = 'Diese Karte war schon im Spiel.';
    else { message = ''; setCard(game, slim(card)); }
  }
  async function scan() {
    try {
      const text = await scanQr();
      if (!text) return;
      const id = qrIdFromLink(text);
      if (id) use(id); else message = 'Das ist keine DekadenDeck-Karte.';
    } catch (e) { message = (e as Error).message; }
  }
  function fromHash() {
    const id = location.hash.match(/^#c=([A-Za-z0-9]{10})$/)?.[1];
    if (!id || !game) return;
    use(id);
    history.replaceState(null, '', location.pathname);
  }
  function start(g: Game) {
    game = g; message = ''; empty = false; popup = true;
    fromHash();
    if (!native && !game!.card) draw();
  }
  function next() {
    nextTurn(game!);
    if (!native) draw();
  }
  onMount(() => {
    loadDecks().then(d => {
      decks = d ?? [];
      fromHash();
      if (game && !game.card && !native) draw();
    }).catch(() => (message = 'Decks konnten nicht geladen werden.'));
    addEventListener('hashchange', fromHash);
    return () => removeEventListener('hashchange', fromHash);
  });
</script>

{#if popup}<ReleasePopup onclose={() => (popup = false)} />{/if}
<div class="play">
  <p role="status">{message}</p>
  {#if !game}
    <Setup {decks} onstart={start} />
  {:else if player}
    <ul>{#each game.players as p, i}<li class:turn={i === game.turn}>{p.name}: {p.score}</li>{/each}</ul>
    <h2>{player.name} ist dran</h2>
    {#if empty}<p>Alle Karten sind gespielt. Der höchste Punktestand gewinnt.</p>{/if}
    {#if native && !game.revealed}
      <button onclick={scan}>Karte scannen</button>
      <button onclick={draw}>Ohne Karte: zufällig ziehen</button>
    {/if}
    {#key `${game.card?.qrId}-${preferred}`}
      {#if game.card}<Player card={game.card} {preferred} autoplay={native && !game.revealed} />{/if}
    {/key}
    <Timeline timeline={player.timeline} card={game.card} slot={game.slot} revealed={game.revealed}
      onplace={(i) => (game!.slot = i)} />
    {#if game.card && !game.revealed}
      <button onclick={() => (game!.revealed = true)} disabled={game.slot === null}>Auflösen</button>
    {:else if game.card && game.slot !== null}
      <p role="status"><strong>{fits(player.timeline, game.slot, game.card.year) ? 'Richtig, die Karte bleibt liegen.' : 'Falsch, die Karte wird verworfen.'}</strong></p>
      <button onclick={next}>Nächster Zug</button>
    {/if}
    <label>Anbieter
      <select bind:value={preferred} onchange={() => writePreferred(preferred)}>
        <option value="deezer">Deezer (30 s)</option><option value="youtube">YouTube</option><option value="spotify">Spotify (Link)</option>
      </select>
    </label>
    <button onclick={() => confirm('Spielstand löschen?') && ((game = null), (popup = true))}>Spiel beenden</button>
  {/if}
</div>

<style>
  .play { display: flex; flex-direction: column; gap: 12px; max-width: 1200px; margin: auto; padding: 16px; }
  ul { display: flex; flex-wrap: wrap; gap: 8px; list-style: none; padding: 0; }
  li { padding: 8px 16px; border: 2px solid #8a94a6; border-radius: 999px; }
  .turn { border-color: #1565ff; font-weight: bold; }
  button, select { min-height: 56px; font: inherit; }
</style>
