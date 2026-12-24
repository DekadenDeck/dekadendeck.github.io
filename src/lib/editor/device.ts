import { Capacitor } from '@capacitor/core';
import { Device } from '@capacitor/device';

export async function isSamsungApk(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;
  const { manufacturer } = await Device.getInfo();
  return manufacturer.toLowerCase() === 'samsung';
}
const KEY = 'sPenTest';
export const readTest = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };
export const writeTest = (v: boolean) => { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch { /* egal */ } };
