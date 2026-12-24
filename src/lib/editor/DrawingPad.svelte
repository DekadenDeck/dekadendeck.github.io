<script lang="ts">
  import type { Stroke, Point } from './types';
  let { strokes, sMode, onchange }: { strokes: Stroke[]; sMode: boolean; onchange: (s: Stroke[]) => void } = $props();

  let viewport: HTMLDivElement;
  let canvas: HTMLCanvasElement;
  let view = $state({ x: 0, y: 0, z: 1 });
  let live: Stroke | null = null;
  let drawer: number | null = null;
  const touches = new Map<number, { x: number; y: number }>();

  function paint(list: Stroke[]) {
    const g = canvas.getContext('2d')!;
    g.clearRect(0, 0, 1000, 1000);
    g.lineCap = 'round'; g.strokeStyle = g.fillStyle = '#1b2a41';
    for (const s of list) {
      if (s.length === 1) { g.beginPath(); g.arc(s[0].x, s[0].y, s[0].w / 2, 0, 7); g.fill(); }
      for (let i = 1; i < s.length; i++) {
        g.lineWidth = s[i].w; g.beginPath(); g.moveTo(s[i - 1].x, s[i - 1].y); g.lineTo(s[i].x, s[i].y); g.stroke();
      }
    }
  }
  $effect(() => paint(strokes));

  function point(e: PointerEvent): Point {
    const r = canvas.getBoundingClientRect();
    let w = 6;
    if (e.pointerType === 'pen') {
      const tilt = Math.min(Math.hypot(e.tiltX, e.tiltY), 90) / 90; // 0 = senkrecht
      w = (2 + e.pressure * 12) * (1 + tilt);
    }
    return { x: ((e.clientX - r.left) / r.width) * 1000, y: ((e.clientY - r.top) / r.height) * 1000, w };
  }
  const local = (e: PointerEvent) => {
    const r = viewport.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  function down(e: PointerEvent) {
    viewport.setPointerCapture(e.pointerId);
    if (sMode && e.pointerType === 'touch') { touches.set(e.pointerId, local(e)); return; }
    if (drawer !== null || e.button > 0) return;
    drawer = e.pointerId;
    live = [point(e)];
    paint([...strokes, live]);
  }

  function move(e: PointerEvent) {
    if (e.pointerId === drawer && live) {
      for (const c of e.getCoalescedEvents?.() ?? [e]) live.push(point(c));
      if (!e.getCoalescedEvents?.().length) live.push(point(e));
      paint([...strokes, live]);
      return;
    }
    if (!touches.has(e.pointerId)) return;
    const before = [...touches.values()].slice(0, 2);
    touches.set(e.pointerId, local(e));
    const after = [...touches.values()].slice(0, 2);
    const mid = (p: typeof before) => ({ x: (p[0].x + p.at(-1)!.x) / 2, y: (p[0].y + p.at(-1)!.y) / 2 });
    const dist = (p: typeof before) => Math.hypot(p[0].x - p.at(-1)!.x, p[0].y - p.at(-1)!.y);
    const a = mid(before), b = mid(after);
    const factor = before.length === 2 && dist(before) > 0 ? dist(after) / dist(before) : 1;
    const z = Math.min(6, Math.max(0.5, view.z * factor));
    const k = z / view.z;
    view = { z, x: b.x - (a.x - view.x) * k, y: b.y - (a.y - view.y) * k };
  }

  function up(e: PointerEvent) {
    touches.delete(e.pointerId);
    if (e.pointerId !== drawer) return;
    if (live) onchange([...strokes, live]);
    live = null; drawer = null;
  }
</script>

<div class="bar">
  <button onclick={() => onchange(strokes.slice(0, -1))} disabled={!strokes.length}>Rückgängig</button>
  <button onclick={() => onchange([])} disabled={!strokes.length}>Leeren</button>
  <button onclick={() => (view = { x: 0, y: 0, z: 1 })}>Ansicht zurücksetzen</button>
</div>
<div class="viewport" bind:this={viewport} onpointerdown={down} onpointermove={move}
  onpointerup={up} onpointercancel={up}>
  <canvas bind:this={canvas} width="1000" height="1000"
    style="transform: translate({view.x}px, {view.y}px) scale({view.z})"></canvas>
</div>

<style>
  .bar { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
  .viewport { touch-action: none; overflow: hidden; aspect-ratio: 1; max-width: 420px; margin: auto;
    border: 2px dashed #8a94a6; user-select: none; }
  canvas { display: block; width: 100%; height: 100%; background: #fff; transform-origin: 0 0; }
</style>
