<script lang="ts">
  import PlayScreen from './lib/play/PlayScreen.svelte';
  import Editor from './lib/editor/Editor.svelte';
  import InstallButton from './lib/InstallButton.svelte';
  import Catalog from './lib/catalog/Catalog.svelte';
  let tab = $state<'play' | 'decks' | 'edit'>('play');
</script>
<nav>
  <button aria-pressed={tab === 'play'} onclick={() => (tab = 'play')}>Spielen</button>
  <button aria-pressed={tab === 'decks'} onclick={() => (tab = 'decks')}>Katalog</button>
  <button aria-pressed={tab === 'edit'} onclick={() => (tab = 'edit')}>Editor</button>
  <InstallButton />
</nav>
{#if tab === 'play'}<PlayScreen />{:else if tab === 'decks'}<Catalog />{:else}<Editor />{/if}
<style>nav { display: flex; gap: 8px; padding: 8px; } button { min-height: 48px; flex: 1; } [aria-pressed='true'] { font-weight: bold; }</style>
