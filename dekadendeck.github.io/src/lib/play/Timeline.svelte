<script lang="ts">
  import { fits, type GameCard } from './game';
  let { timeline, card, slot, revealed, onplace }:
    { timeline: GameCard[]; card: GameCard | null; slot: number | null; revealed: boolean; onplace: (i: number) => void } = $props();
  let scroller: HTMLDivElement;
  let drag = $state<{ x: number; y: number } | null>(null);
  const correct = $derived(!!card && slot !== null && fits(timeline, slot, card.year));

  function down(e: PointerEvent) {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY };
  }
  function move(e: PointerEvent) {
    if (!drag) return;
    drag = { x: e.clientX, y: e.clientY };
    const r = scroller.getBoundingClientRect();
    if (e.clientX < r.left + 80) scroller.scrollLeft -= 16;
    if (e.clientX > r.right - 80) scroller.scrollLeft += 16;
  }
  function up(e: PointerEvent) {
    if (!drag) return;
    drag = null;
    const target = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-slot]');
    if (target && scroller.contains(target)) onplace(Number(target.dataset.slot));
  }
</script>

{#if card && !revealed}
  <button class="card chip" onpointerdown={down} onpointermove={move} onpointerup={up} onpointercancel={() => (drag = null)}>
    <strong>?</strong> Ziehen oder unten auf ein Plus tippen
  </button>
{/if}
{#if drag}<div class="card ghost" style="left:{drag.x}px; top:{drag.y}px"><strong>?</strong></div>{/if}

<div class="line" bind:this={scroller}>
  {#each { length: timeline.length + 1 } as _, i}
    {#if card && slot === i}
      <div class="card new" class:good={revealed && correct} class:bad={revealed && !correct} data-slot={i}>
        {#if revealed}<strong>{card.year}</strong><span>{card.title}</span><small>{card.artist}</small>
        {:else}<strong>?</strong>{/if}
      </div>
    {:else if card && !revealed}
      <button class="slot" data-slot={i} aria-label="Position {i + 1}" onclick={() => onplace(i)}>+</button>
    {/if}
    {#if timeline[i]}
      <div class="card"><strong>{timeline[i].year}</strong><span>{timeline[i].title}</span><small>{timeline[i].artist}</small></div>
    {/if}
  {/each}
</div>

<style>
  .line { display: flex; gap: 8px; overflow-x: auto; padding: 16px 4px; align-items: stretch; }
  .card { flex: 0 0 150px; min-height: 170px; display: flex; flex-direction: column; justify-content: center; align-items: center;
    text-align: center; gap: 4px; padding: 8px; border-radius: 12px; background: #ffd84d; color: #1b2a41; overflow-wrap: anywhere; }
  strong { font-size: 2.2rem; }
  .slot { flex: 0 0 64px; font-size: 2rem; border: 3px dashed #1565ff; border-radius: 12px; background: transparent; color: inherit; }
  .chip { width: 100%; min-height: 72px; border: 0; font: inherit; touch-action: none; }
  .new { background: #cfe0ff; }
  .good { background: #9be29b; }
  .bad { background: #ffb3ab; animation: shake .4s 2; }
  .ghost { position: fixed; width: 120px; min-height: 120px; transform: translate(-50%, -50%); pointer-events: none; opacity: .85; z-index: 10; }
  @keyframes shake { 25% { translate: -8px; } 75% { translate: 8px; } }
  @media (prefers-reduced-motion: reduce) { .bad { animation: none; } }
</style>
