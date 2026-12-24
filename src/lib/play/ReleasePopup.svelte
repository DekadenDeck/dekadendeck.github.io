<script lang="ts">
  import { RELEASES_URL } from '../releases';
  let { onclose }: { onclose: () => void } = $props();
  const phone = matchMedia('(max-width: 599px), (max-height: 499px)').matches;
  function show(node: HTMLDialogElement) {
    if (phone) node.showModal(); else onclose();
  }
</script>

<dialog use:show {onclose}>
  <button class="x" aria-label="Schließen" onclick={onclose}>×</button>
  <p>DekadenDeck als Android-App</p>
  <a href={RELEASES_URL} target="_blank" rel="noopener" onclick={onclose}>Zur neuesten Version</a>
</dialog>

<style>
  dialog { width: min(300px, 90vw); border: 2px solid #1565ff; border-radius: 16px; padding: 8px 16px 16px; text-align: center; }
  dialog::backdrop { background: rgb(0 0 0 / .5); }
  .x { display: block; width: 48px; height: 48px; margin-left: -8px; font-size: 2rem; border: 0; background: none; color: inherit; }
  a { display: block; padding: 14px; border-radius: 12px; background: #1565ff; color: #fff; font-weight: bold; text-decoration: none; }
</style>
