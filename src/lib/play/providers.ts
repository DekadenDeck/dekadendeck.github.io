export type Provider = 'deezer' | 'youtube' | 'spotify';
const ALL: Provider[] = ['deezer', 'youtube', 'spotify'];
export function readPreferred(): Provider {
  try { const v = localStorage.getItem('provider') as Provider; return ALL.includes(v) ? v : 'deezer'; }
  catch { return 'deezer'; }
}
export const writePreferred = (p: Provider) => { try { localStorage.setItem('provider', p); } catch { /* egal */ } };
export const order = (first: Provider) => [first, ...ALL.filter(p => p !== first)];

/** JSONP, weil der Browser die Deezer-API nicht per fetch lesen darf. Preview-Links laufen ab, also immer frisch. */
export function deezerPreview(id: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const name = `dz_${Math.random().toString(36).slice(2)}`;
    const s = document.createElement('script');
    const done = (url?: string) => {
      clearTimeout(timer); s.remove(); delete (window as any)[name];
      url ? resolve(url) : reject(new Error('Keine Deezer-Preview'));
    };
    const timer = setTimeout(done, 8000);
    (window as any)[name] = (d: any) => done(d?.preview);
    s.onerror = () => done();
    s.src = `https://api.deezer.com/track/${encodeURIComponent(id)}?output=jsonp&callback=${name}`;
    document.head.append(s);
  });
}

let yt: Promise<any> | undefined;
export const youtubeApi = () => (yt ??= new Promise(resolve => {
  (window as any).onYouTubeIframeAPIReady = () => resolve((window as any).YT);
  const s = document.createElement('script');
  s.src = 'https://www.youtube.com/iframe_api';
  document.head.append(s);
}));
