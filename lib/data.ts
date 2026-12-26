import peaksJson from '@/data/peaks.json';
import rangesJson from '@/data/ranges.json';

export type Peak = {
  slug: string; name: string; lat: number; lon: number; range: string; state: string;
  height: number; heightSource: string; checkedOn: string | null;
  firstClimbed: number | null; lead: boolean; summary: string;
};
export type Range = {
  slug: string; name: string; where: string; label: [number, number];
  view: { center: [number, number]; span: number }; crest: [number, number][]; summary: string; facts: string[];
};

export const peaks = peaksJson as Peak[];
export const ranges = rangesJson as unknown as Range[];
/** Readers report mistakes here. */
export const FIX = 'https://github.com/Alchemist3705/mountains-of-india/issues/new';
export const metres = (n: number) => n.toLocaleString('en-IN') + ' m';
export const peaksIn = (range: string) => peaks.filter(p => p.range === range).sort((a, b) => b.height - a.height);
/** Folder the site is served from, such as /mountains-of-india on GitHub Pages. */
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
export const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export function distanceKm(a: Peak, b: Peak) {
  const r = Math.PI / 180, x = (b.lon - a.lon) * r * Math.cos(((a.lat + b.lat) / 2) * r), y = (b.lat - a.lat) * r;
  return Math.hypot(x, y) * 6371;
}
/** Accept common spellings: Kanchenjunga, Tempu. */
const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/kanchen/g, 'kangchen');
export const search = (q: string) => peaks.filter(p => plain(`${p.name} ${p.state} ${ranges.find(r => r.slug === p.range)?.name}`).includes(plain(q.trim())));
