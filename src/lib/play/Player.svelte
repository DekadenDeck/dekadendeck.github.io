<script lang="ts">
  // Wird pro Karte neu erzeugt ({#key}). Zeigt nie Titel, Interpret oder Jahr.
  import type { Card } from '../editor/types';
  import { deezerPreview, youtubeApi, order, type Provider } from './providers';
  let { card, preferred, autoplay }: { card: Card; preferred: Provider; autoplay: boolean } = $props();

  const list = order(preferred).filter(p => card.sources[p]?.id);
  let index = $state(0);
  let url = $state('');
  let playing = $state(false);
  let showVideo = $state(false);
  let audio = $state<HTMLAudioElement>();
  const provider = $derived(list[index]);
  const next = () => { index += 1; url = ''; showVideo = false; playing = false; };

  $effect(() => {
    if (provider !== 'deezer') return;
    let stale = false;
    deezerPreview(card.sources.deezer!.id).then(u => { if (!stale) url = u; }).catch(() => { if (!stale) next(); });
    return () => { stale = true; };
  });
  // Autoplay kann blockiert werden, dann bleibt der große Knopf.
  $effect(() => { if (autoplay && url && audio) audio.play().catch(() => {}); });

  function video(node: HTMLIFrameElement) {
    youtubeApi().then(YT => { if (node.isConnected) new YT.Player(node, { events: { onError: next } }); });
  }
  const toggle = () => (audio!.paused ? audio!.play().catch(next) : audio!.pause());
</script>

{#if provider === 'deezer'}
  {#if url}
    <audio bind:this={audio} src={url} onplay={() => (playing = true)} onpause={() => (playing = false)} onerror={next}></audio>
  {/if}
  <button class="big" onclick={toggle} disabled={!url}>{!url ? 'Lädt …' : playing ? 'Pause' : 'Song abspielen'}</button>
{:else if provider === 'youtube'}
  {#if showVideo}
    <p>Gerät jetzt mit dem Display nach unten ablegen.</p>
    <iframe use:video title="Musikplayer" referrerpolicy="strict-origin" allow="autoplay; encrypted-media"
      src="https://www.youtube.com/embed/{card.sources.youtube!.id}?autoplay=1&playsinline=1&enablejsapi=1"></iframe>
  {:else}
    <p>YouTube zeigt den Titel. Nach dem Tippen sofort umdrehen, ohne hinzusehen.</p>
    <button class="big" onclick={() => (showVideo = true)}>Song abspielen</button>
  {/if}
{:else if provider === 'spotify'}
  <p>Spotify zeigt Titel und Interpret.</p>
  <a class="big" href="https://open.spotify.com/track/{card.sources.spotify!.id}" target="_blank" rel="noopener">In Spotify öffnen</a>
{:else}
  <p role="alert">Für diese Karte lässt sich kein Song abspielen. Prüfe im Editor die Links.</p>
{/if}
{#if index < list.length - 1}<button onclick={next}>Anderen Anbieter versuchen</button>{/if}

<style>
  .big { display: grid; place-items: center; min-height: 140px; font-size: 2rem; border-radius: 16px;
    background: #1565ff; color: #fff; border: 0; text-decoration: none; }
  .big:disabled { opacity: .5; }
  iframe { width: 100%; min-height: 240px; border: 0; }
  button { min-height: 48px; }
</style>
