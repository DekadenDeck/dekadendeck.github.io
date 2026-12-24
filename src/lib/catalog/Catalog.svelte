<script lang="ts">
  import { onMount } from 'svelte';
  import { loadCatalog, importUrl, importText, type Entry } from './catalog';
  let entries = $state.raw<Entry[]>([]);
  let url = $state('');
  let message = $state('');
  let busy = $state(false);
  async function run(job: () => Promise<string>) {
    busy = true; message = 'Lädt …';
    try { message = await job(); } catch (e) { message = (e as Error).message; }
    busy = false;
  }
  onMount(() => { loadCatalog().then(e => (entries = e)).catch(e => (message = e.message)); });
  function file(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    const f = input.files?.[0];
    input.value = '';
    if (f) run(async () => importText(await f.text()));
  }
</script>

<div class="catalog">
  <p role="status">{message}</p>
  <h2>Fertige Decks</h2>
  {#each entries as e}
    <button disabled={busy} onclick={() => run(() => importUrl(e.url))}><strong>{e.name}</strong> {e.description ?? ''} speichern</button>
  {:else}<p>Noch keine Decks im Katalog.</p>{/each}
  <h2>Eigenes importieren</h2>
  <label>JSON-Datei <input type="file" accept=".json,application/json" onchange={file} disabled={busy} /></label>
  <label>Adresse der JSON-Datei <input type="url" bind:value={url} placeholder="https://raw.githubusercontent.com/…" /></label>
  <button disabled={busy || !url.startsWith('https://')} onclick={() => run(() => importUrl(url))}>Von Adresse laden</button>
</div>

<style>
  .catalog { display: flex; flex-direction: column; gap: 12px; max-width: 600px; margin: auto; padding: 16px; }
  label { display: flex; flex-direction: column; gap: 4px; }
  button, input { min-height: 56px; font: inherit; }
</style>
