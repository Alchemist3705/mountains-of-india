import type * as GeoJSON from 'geojson';
import { BASE } from './data';
/** Every named hill in India, kept in small files that load only when they are needed. */
export type Hill = { id: string; name: string; x: number; y: number; h: number; type: 'peak' | 'hills' | 'ridge' | 'pass'; z: number; sub: string | null; peak: string | null };
export type Detail = { near: [name: string, km: number, dir: string, local: string, h: number][]; town: [string, number, string]; dis: string; st: string; rise: number; m: number; hs: 0 | 1; nat?: string; alt?: string; w?: string; up?: [id: string, name: string, km: number, dir: string, h: number] };
export type Village = [name: string, x: number, y: number, size: 0 | 1 | 2 | 3, local: string];
export type Place = { name: string; note: string; x: number; y: number };
const kept = new Map<string, Promise<unknown>>();
function get<T>(path: string): Promise<T> {
  if (!kept.has(path)) kept.set(path, fetch(`${BASE}/local/${path}`).then(r => { if (!r.ok) throw new Error(path); return r.json(); }).catch(e => { kept.delete(path); throw e; }));
  return kept.get(path) as Promise<T>;
}
const TYPE = ['peak', 'hills', 'ridge', 'pass'] as const;
let list: Promise<Hill[]> | null = null;
export const hills = () => (list ??= get<{ subs: string[]; hills: [string, string, number, number, number, number, number, number, string | 0][] }>('hills.json').then(d => d.hills.map(([id, name, x, y, h, t, z, s, p]) => ({ id, name, x, y, h, type: TYPE[t], z, sub: s < 0 ? null : d.subs[s], peak: p || null }))).catch(e => { list = null; throw e; }));
const cell = (x: number, y: number) => `${Math.floor(y)}_${Math.floor(x)}`;
export const detail = (h: Hill) => get<Record<string, Detail>>(`h/${cell(h.x, h.y)}.json`).then(d => d[h.id]);
export const villages = (x: number, y: number) => get<Village[]>(`v/${cell(x, y)}.json`).catch(() => [] as Village[]);
export const areas = () => get<GeoJSON.FeatureCollection>('areas.json');
export const borders = () => get<GeoJSON.FeatureCollection>('borders.json');
export const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[^a-z ]/g, '');
/** Towns and villages whose name starts with, or contains, what was typed. */
export async function places(q: string): Promise<Place[]> {
  const k = plain(q).replace(/ /g, ''); if (k.length < 3) return [];
  const [found, names] = await Promise.all([get<[string, number, number, number, number | null][]>(`s/${k.slice(0, 3)}.json`).catch(() => []), get<string[]>('districts.json')]);
  return found.filter(f => plain(f[0]).replace(/ /g, '').startsWith(k)).slice(0, 8).map(([name, x, y, , d]) => ({ name, x, y, note: d === null ? '' : names[d] }));
}
const R = Math.PI / 180, DIR = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
export const km = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot((b.x - a.x) * 111.32 * Math.cos(((a.y + b.y) / 2) * R), (b.y - a.y) * 110.57);
export const toward = (a: { x: number; y: number }, b: { x: number; y: number }) => DIR[Math.round((((Math.atan2((b.x - a.x) * Math.cos(a.y * R), b.y - a.y) / R) + 360) % 360) / 45) % 8];
export const far = (n: number) => (n < 10 ? `${n.toFixed(1)} km` : `${Math.round(n)} km`);
export const hillHref = (h: { id: string; peak?: string | null | 0 }) => (h.peak ? `/peak/${h.peak}/` : `/hill/?id=${h.id}`);
export const nearHref = (p: { name: string; x: number; y: number }) => `/near/?${new URLSearchParams({ n: p.name, x: p.x.toFixed(4), y: p.y.toFixed(4) })}`;
