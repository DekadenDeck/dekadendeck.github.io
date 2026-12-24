export const baseUrl: string = (import.meta.env.VITE_PUBLIC_URL ?? 'https://dekadendeck.github.io').replace(/\/$/, '');
export const cardLink = (qrId: string) => `${baseUrl}/id/${qrId}`;
/** Akzeptiert /id/<qrId> und alte Karten mit /#c=<qrId>, nur von unserer Adresse. */
export function qrIdFromLink(text: string): string | null {
  const t = text.trim();
  if (!t.startsWith(baseUrl + '/')) return null;
  return t.slice(baseUrl.length).match(/^(?:\/id\/|\/#c=)([A-Za-z0-9]{10})\/?$/)?.[1] ?? null;
}
