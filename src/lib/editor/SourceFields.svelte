<script lang="ts">
  import type { Card } from './types';
  let { card }: { card: Card } = $props();
  const rules = {
    deezer: /(?:deezer\.com\/(?:\w+\/)?track\/|^)(\d+)/,
    youtube: /(?:youtu\.be\/|[?&]v=|^)([\w-]{11})(?:[?&#]|$)/,
    spotify: /(?:open\.spotify\.com\/(?:intl-\w+\/)?track\/|^)([A-Za-z0-9]{22})/,
  };
  function set(key: keyof typeof rules, input: HTMLInputElement) {
    const id = input.value.trim().match(rules[key])?.[1];
    input.setCustomValidity(id || !input.value.trim() ? '' : 'Link oder ID nicht erkannt');
    input.reportValidity();
    if (id) card.sources[key] = { id }; else if (!input.value.trim()) delete card.sources[key];
  }
</script>
{#each ['deezer', 'youtube', 'spotify'] as const as key (card.qrId + key)}
  <label>{key}: Track-Link oder ID <input value={card.sources[key]?.id ?? ''} onchange={(e) => set(key, e.currentTarget)} /></label>
{/each}
<style>label { display: flex; flex-direction: column; } input { min-height: 48px; font: inherit; }</style>
