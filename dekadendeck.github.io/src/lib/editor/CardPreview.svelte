<script lang="ts">
  import QRCode from 'qrcode';
  import { cardLink } from './link';
  import type { Card } from './types';
  let { card }: { card: Card } = $props();
  let qr = $state('');
  const link = $derived(cardLink(card.qrId));
  $effect(() => {
    let stale = false;
    QRCode.toDataURL(link, { width: 600, margin: 4, errorCorrectionLevel: 'M' }).then(u => { if (!stale) qr = u; });
    return () => { stale = true; };
  });
</script>

<div class="sides">
  <figure><div class="face"><img src={qr} alt="QR-Code der Karte" /></div><figcaption>Vorderseite</figcaption></figure>
  <figure>
    <div class="face back">
      <span>{card.artist || 'Interpret'}</span>
      <strong>{card.year}</strong>
      <em>{card.title || 'Titel'}</em>
    </div>
    <figcaption>Rückseite (Antwort)</figcaption>
  </figure>
</div>

<style>
  .sides { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  figure { margin: 0; text-align: center; }
  .face { aspect-ratio: 1; border: 1px solid #8a94a6; background: #fff; color: #1b2a41;
    display: grid; place-content: center; overflow: hidden; overflow-wrap: anywhere; }
  img { width: 100%; }
  .back { background: #ffd84d; padding: 8px; }
  strong { font-size: clamp(2rem, 6vw, 4rem); }
</style>
