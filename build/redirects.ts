import type { Plugin } from 'vite';
export function redirects(target = 'https://github.com/DekadenDeck/app/releases'): Plugin {
  const page = `<!doctype html><html lang="de"><meta charset="utf-8"><title>DekadenDeck</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<p><a href="${target}">DekadenDeck-App herunterladen</a> · <a href="/">Zur Web-App</a></p>
<script>if (/^\\/id(\\/|$)/.test(location.pathname)) location.replace(${JSON.stringify(target)});</script></html>`;
  return {
    name: 'dekadendeck-redirects', apply: 'build',
    generateBundle() {
      for (const fileName of ['404.html', 'id/index.html']) this.emitFile({ type: 'asset', fileName, source: page });
    },
  };
}
