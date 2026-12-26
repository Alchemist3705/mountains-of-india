import type * as GeoJSON from 'geojson';
import type * as MapLibre from 'maplibre-gl';
import maplibregl from '@/lib/map';
import json from '@/data/subrange-blocks.json';
import { areas } from './local';
/** Cuts one small range out of the live ground, so it can stand by itself in 3D. */
export type Lone = { base: number; top: number; vex: number; lift: number; turn: number };
export const lones = json as unknown as Record<string, Lone>;
type Ring = [number, number][];
const rad = Math.PI / 180, X = (lon: number) => (lon + 180) / 360, Y = (lat: number) => (1 - Math.asinh(Math.tan(lat * rad)) / Math.PI) / 2, shapes = new Map<string, Ring[]>();
/** Rounds the corners of the stored outline, so the cut edge looks like a cliff and not like stairs. */
const smooth = (r: Ring): Ring => { let p = r.slice(0, -1); for (let k = 0; k < 2; k++) p = p.flatMap((a, i) => { const b = p[(i + 1) % p.length]; return [[a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]] as Ring; }); return [...p, p[0]]; };
export async function outline(slug: string): Promise<Ring[]> {
  if (!shapes.has(slug)) { const f = (await areas()).features.find(x => x.properties!.slug === slug)!; shapes.set(slug, (f.geometry as GeoJSON.MultiPolygon).coordinates.map(p => smooth(p[0] as Ring))); }
  return shapes.get(slug)!;
}

const made = new Map<string, Promise<ImageData>>(), N = 256;
async function cut(slug: string, z: number, x: number, y: number): Promise<ImageData> {
  const rings = await outline(slug), b = lones[slug], n = 2 ** z, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true })!;
  g.beginPath(); for (const r of rings) { r.forEach(([lon, lat], i) => { const u = (X(lon) * n - x) * N, v = (Y(lat) * n - y) * N; if (i) g.lineTo(u, v); else g.moveTo(u, v); }); g.closePath(); } g.fill();
  const mask = g.getImageData(0, 0, N, N).data, out = new ImageData(N, N), o = out.data; let any = false;
  for (let i = 0; i < o.length; i += 4) { o[i] = 128; o[i + 3] = 255; any ||= mask[i + 3] > 0; }
  if (!any) return out;
  const r = await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`); if (!r.ok) throw new Error(`Ground ${r.status}`);
  const pic = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); g.globalCompositeOperation = 'copy'; g.drawImage(pic, 0, 0); pic.close();
  const d = g.getImageData(0, 0, N, N).data;
  for (let i = 0; i < o.length; i += 4) { const k = mask[i + 3] / 255; if (!k) continue; const h = 32768 + k * (Math.max(0, d[i] * 256 + d[i + 1] + d[i + 2] / 256 - 32768 - b.base) + b.lift); o[i] = h >> 8; o[i + 1] = h & 255; o[i + 2] = (h % 1) * 256; }
  return out;
}
let on = false;
/** Lets the map ask for `alone://<range>/<z>/<x>/<y>`. The ground and its colours share each tile. */
export function serveAlone() {
  if (on) return; on = true;
  maplibregl.addProtocol('alone', async p => {
    const [slug, z, x, y] = p.url.slice(8).split('/'), k = p.url; let t = made.get(k);
    if (!t) { t = cut(slug, +z, +x, +y); made.set(k, t); t.catch(() => made.delete(k)); if (made.size > 160) made.delete(made.keys().next().value!); }
    return { data: await createImageBitmap(await t, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }) };
  });
}

const HIGH: [number, number[]][] = [[0, [169, 191, 127]], [2000, [127, 157, 92]], [3200, [163, 154, 108]], [4200, [160, 143, 126]], [5000, [207, 208, 216]], [5700, [255, 255, 255]]], LOW: [number, number[]][] = [[0, [180, 204, 136]], [0.16, [134, 167, 95]], [0.38, [201, 179, 104]], [0.65, [185, 134, 80]], [1, [140, 86, 56]]];
/** Snow and rock colours for the high ranges, green to brown for low ones, with an earth-coloured cut edge. */
export function loneColours(b: Lone) {
  const high = b.top > 4300, rise = b.top - b.base, stops: [number, string][] = [];
  for (let i = 0; i <= 12; i++) { const h = (rise * i) / 12, v = high ? b.base + h : i / 12, s = high ? HIGH : LOW, j = Math.max(1, s.findIndex(q => q[0] >= v) < 0 ? s.length - 1 : s.findIndex(q => q[0] >= v)), [a, p] = s[j - 1], [c, q] = s[j], t = Math.min(1, Math.max(0, (v - a) / (c - a))); stops.push([h + b.lift, `rgb(${p.map((w, m) => Math.round(w + (q[m] - w) * t)).join(',')})`]); }
  return ['interpolate', ['linear'], ['elevation'], 0, 'rgba(150,105,75,0)', b.lift * 0.12, 'rgba(150,105,75,0)', b.lift * 0.16, '#8a5f43', b.lift * 0.95, '#b98a66', ...stops.flat()] as unknown as MapLibre.ExpressionSpecification;
}
/** A view that fits the range itself, seen square to its long side. */
export function loneView(rings: Ring[], turn: number, w: number, h: number) {
  const a = turn * rad, c = Math.cos(a), s = Math.sin(a), p = rings.flat().map(([lon, lat]) => { const x = X(lon) * 512, y = Y(lat) * 512; return [x * c + y * s, y * c - x * s]; });
  const u = p.map(q => q[0]), v = p.map(q => q[1]), u0 = Math.min(...u), u1 = Math.max(...u), v0 = Math.min(...v), v1 = Math.max(...v), mu = (u0 + u1) / 2, mv = (v0 + v1) / 2, x = (mu * c - mv * s) / 512, y = (mu * s + mv * c) / 512;
  return { center: [x * 360 - 180, Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) / rad] as [number, number], zoom: Math.log2(Math.min((w * 0.8) / (u1 - u0), (h * 0.72) / ((v1 - v0) * 0.72))) };
}
