<script lang="ts">
  import QRCode from 'qrcode';
  import { Capacitor } from '@capacitor/core';
  import { RELEASES_URL } from './releases';
  let dialog = $state<HTMLDialogElement>();
  let qr = $state('');
  async function open() {
    dialog!.showModal();
    qr ||= await QRCode.toDataURL(RELEASES_URL, { width: 480, margin: 4 });
  }
</script>

{#if !Capacitor.isNativePlatform()}
  <button class="install" onclick={open}>App installieren</button>
  <!-- Ein Klick auf den Hintergrund trifft das dialog-Element selbst. Escape schließt nativ. -->
  <dialog bind:this={dialog} aria-label="App installieren"
    onclick={(e) => e.target === e.currentTarget && dialog!.close()}>
    <div class="content">
      <button class="x" aria-label="Schließen" onclick={() => dialog!.close()}>×</button>
      <p>Mit dem Handy oder Tablet scannen</p>
      {#if qr}<img src={qr} alt="QR-Code zur Download-Seite" />{/if}
      <a href={RELEASES_URL} target="_blank" rel="noopener">{RELEASES_URL}</a>
    </div>
  </dialog>
{/if}

<style>
  .install { min-height: 48px; margin-left: auto; padding: 0 20px; border: 0; border-radius: 12px; background: #1565ff; color: #fff; font: inherit; }
  dialog { width: min(320px, 90vw); padding: 0; border: 0; border-radius: 16px; background: #fff; color: #1b2a41; }
  dialog::backdrop { background: rgb(0 0 0 / .5); }
  .content { padding: 12px 20px 20px; text-align: center; overflow-wrap: anywhere; }
  .x { display: block; margin-left: auto; width: 48px; height: 48px; font-size: 2rem; border: 0; background: none; color: inherit; }
  img { width: 100%; }
  a { color: #1565ff; }
  @media (max-width: 599px), (max-height: 499px) { .install { display: none; } }
</style>
