// Phần dùng chung cho các Netlify Function: kho dữ liệu và kiểm tra PIN giáo viên
import { getStore } from '@netlify/blobs';

export const DEFAULT_PIN = '1234';
const SALT = 'kho-game-tieu-hoc-v1';

export const games = () => getStore({ name: 'games', consistency: 'strong' });
export const meta = () => getStore({ name: 'meta', consistency: 'strong' });
export const aiJobs = () => getStore({ name: 'ai-jobs', consistency: 'strong' });

export async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(SALT + text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function checkPin(pin: string | null | undefined): Promise<boolean> {
  if (!pin) return false;
  const cfg = (await meta().get('config', { type: 'json' })) as { pinHash?: string } | null;
  const expected = cfg?.pinHash ?? (await sha256(DEFAULT_PIN));
  return (await sha256(pin)) === expected;
}
