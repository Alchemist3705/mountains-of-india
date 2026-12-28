'use client';
import type * as GeoJSON from 'geojson';
import type * as MapLibre from 'maplibre-gl';
import maplibregl, { canDraw } from '@/lib/map';
import 'maplibre-gl/dist/maplibre-gl.css';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import StaticMap from '@/components/StaticMap';
import blocksJson from '@/data/range-blocks.json';
import shapesJson from '@/data/range-shapes.json';
import { loneColours, lones, loneView, outline, serveAlone } from '@/lib/alone';
import { setAtlas, useAtlas } from '@/lib/atlas';
import { BASE, metres, peaks, ranges } from '@/lib/data';
import { areas, borders, hillHref, hills, nearHref, villages, type Hill } from '@/lib/local';
import { subranges } from '@/lib/subranges';

type Block = { bounds: [number, number, number, number]; base: number; lift: number; vex: number; mean: number };
const blocks = blocksJson as unknown as Record<string, Block>;
const shapes = shapesJson as unknown as { type: 'FeatureCollection'; features: { type: 'Feature'; properties: { slug: string }; geometry: { type: 'MultiPolygon'; coordinates: number[][][][] } }[] };
const EDGE: [[number, number], [number, number], [number, number], [number, number]] = [[66, 38], [99, 38], [99, 5], [66, 5]];
/** Where the viewer stands for each range, chosen so its high side faces them. */
const FROM: Record<string, number> = { karakoram: 20, 'western-himalaya': 25, 'eastern-himalaya': 0, patkai: 60, khasi: 0, aravalli: -40, vindhya: 0, satpura: 0, 'western-ghats': 62, 'eastern-ghats': -50 };
const shapeOf = (slug: string) => shapes.features.find(f => f.properties.slug === slug)!.geometry;

/** Colours by height. The block tiles hold height above the range's base, plus a lift that raises the whole block off the map. */
function colours(b: Block) {
  const at = (h: number) => Math.max(b.lift * 0.9, h - b.base + b.lift), high = b.mean > 2000, top = b.mean > 600 ? 2600 : 1500;
  const ramp: [number, string][] = high ? [[b.base, '#a9bf7f'], [2000, '#7f9d5c'], [3200, '#a39a6c'], [4200, '#a08f7e'], [5000, '#cfd0d8'], [5700, '#ffffff']]
    : [[b.base, '#b4cc88'], [b.base + top * 0.16, '#86a75f'], [b.base + top * 0.35, '#c9b368'], [b.base + top * 0.6, '#b98650'], [b.base + top, '#8c5638']];
  return ['interpolate', ['linear'], ['elevation'], 0, 'rgba(180,140,100,0)', b.lift * 0.35, 'rgba(150,105,75,0)', b.lift * 0.4, '#96694b', b.lift * 0.85, '#b98a66', ...ramp.filter(([h], i) => !i || h > b.base + 100).flatMap(([h, c]) => [at(h), c])] as unknown as MapLibre.ExpressionSpecification;
}

const DEM = { type: 'raster-dem' as const, tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'], encoding: 'terrarium' as const, tileSize: 256, minzoom: 0, maxzoom: 13, bounds: [60, 0, 105, 42] as [number, number, number, number], attribution: 'Terrain: <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Tilezen Joerd</a>. Places: © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>, <a href="https://www.geonames.org">GeoNames</a>' };
const LAND = ['interpolate', ['linear'], ['elevation'], -60, '#9cc9da', -2, '#a9d2df', 0, '#bdd59b', 150, '#cfdfa8', 450, '#e4dfa6', 900, '#e2c68a', 1600, '#c59a64', 2600, '#9d7e5e', 3800, '#a3938a', 4800, '#d3d4dc', 5600, '#ffffff'] as unknown as MapLibre.ExpressionSpecification;
/** Zoom levels: big ranges first, then their parts, then hills, then villages. */
const SUBS = 5.5, HILLS = 6, REAL = 7.3, PLACES = 9;
/** The big ranges fade away as their parts appear. */
const SHADE = ['interpolate', ['linear'], ['zoom'], SUBS, ['case', ['boolean', ['feature-state', 'over'], false], 0.38, 0.13], REAL, 0] as unknown as MapLibre.ExpressionSpecification, LINE = ['interpolate', ['linear'], ['zoom'], SUBS, 0.75, REAL + 1, 0.25] as unknown as MapLibre.ExpressionSpecification;
const DETAIL = ['land', 'land-shade', 'borders', 'hills', 'places'], PARTS = ['subs', 'subs-edge', 'names'];
const EDGES = ['interpolate', ['linear'], ['zoom'], SUBS, 0, SUBS + 0.4, 0.55, 11, 0.25] as unknown as MapLibre.ExpressionSpecification, NAMES = ['interpolate', ['linear'], ['zoom'], SUBS, 0, SUBS + 0.3, 1] as unknown as MapLibre.ExpressionSpecification, NAMED = ['interpolate', ['linear'], ['zoom'], SUBS, 17, 9, 27] as unknown as MapLibre.ExpressionSpecification;
const FONT = ['Figtree', 'Arial', 'sans-serif'];
const dots = (hs: Hill[]): GeoJSON.FeatureCollection => ({ type: 'FeatureCollection', features: hs.map((h, i) => ({ type: 'Feature', id: i, properties: { n: h.name, t: h.type === 'pass' ? `${h.name}\n${h.h.toLocaleString('en-IN')} m pass` : `${h.name}\n${h.h.toLocaleString('en-IN')} m`, z: h.z, k: h.type, i, s: h.sub, p: h.peak ? 1 : 0 }, geometry: { type: 'Point', coordinates: [h.x, h.y] } })) });

export default function IndiaMap({ range: fixed }: { range?: string }) {
  const box = useRef<HTMLDivElement>(null), mapRef = useRef<MapLibre.Map | null>(null), router = useRouter(), path = usePathname(), [flat, setFlat] = useState(false), [ready, setReady] = useState(false);
  const range = fixed ?? path.match(/^\/range\/([^/]+)/)?.[1], sub = path.match(/^\/subrange\/([^/]+)/)?.[1], now = useRef(range), refresh = useRef(() => {}), { focus } = useAtlas(), wants = path.startsWith('/hill') || path.startsWith('/near') || path.startsWith('/trek/') ? focus : null, block = useRef(false), lone = useRef<string | null>(null), [alone, setAlone] = useState(true), [big, setBig] = useState(false);

  useEffect(() => {
    if (!canDraw()) { setFlat(true); return; }
    const EMPTY: GeoJSON.FeatureCollection = { type: 'FeatureCollection', features: [] };
    const outside = { type: 'Feature' as const, properties: {}, geometry: { type: 'Polygon' as const, coordinates: [] as number[][][] } };
    serveAlone();
    const map = new maplibregl.Map({
      container: box.current!, attributionControl: { compact: true }, maxZoom: 14.5, maxPitch: 78, maxBounds: [[50, -8], [115, 46]],
      bounds: [[68, 6.5], [97.5, 37.2]], fitBoundsOptions: { padding: 4 },
      style: {
        version: 8,
        sources: {
          relief: { type: 'image', url: `${BASE}/map/india.jpg`, coordinates: EDGE },
          shapes: { type: 'geojson', data: shapes as never, promoteId: 'slug', attribution: 'Boundary: Survey of India. Relief: Copernicus' },
          outside: { type: 'geojson', data: outside },
          land: DEM, ground: DEM,
          borders: { type: 'geojson', data: EMPTY }, subs: { type: 'geojson', data: EMPTY, promoteId: 'slug' }, hills: { type: 'geojson', data: EMPTY }, places: { type: 'geojson', data: EMPTY },
          names: { type: 'geojson', data: { type: 'FeatureCollection', features: subranges.map(x => ({ type: 'Feature' as const, properties: { slug: x.slug, n: x.name, a: x.area, r: x.parent }, geometry: { type: 'Point' as const, coordinates: x.label } })) } },
        },
        layers: [
          { id: 'sea', type: 'background', paint: { 'background-color': '#d3e2e6' } },
          { id: 'relief', type: 'raster', source: 'relief' },
          { id: 'land', type: 'color-relief', source: 'land', minzoom: 6.4, paint: { 'color-relief-color': LAND, 'color-relief-opacity': ['interpolate', ['linear'], ['zoom'], 6.4, 0, 7.4, 1] } },
          { id: 'land-shade', type: 'hillshade', source: 'land', minzoom: 6.4, paint: { 'hillshade-exaggeration': ['interpolate', ['linear'], ['zoom'], 6.4, 0, 7.4, 0.5, 11, 0.62], 'hillshade-shadow-color': '#3f3a5e', 'hillshade-highlight-color': '#fffaf0', 'hillshade-accent-color': '#6b5f7d' } },
          { id: 'borders', type: 'line', source: 'borders', minzoom: 6.4, paint: { 'line-color': ['match', ['get', 'k'], 1, '#4a2a1a', '#8a6a55'], 'line-width': ['match', ['get', 'k'], 1, 2.4, 1.2], 'line-opacity': ['interpolate', ['linear'], ['zoom'], 6.4, 0, 7.4, 0.8] } },
          { id: 'shapes', type: 'fill', source: 'shapes', paint: { 'fill-color': '#c8502b', 'fill-opacity': SHADE } },
          { id: 'edges', type: 'line', source: 'shapes', paint: { 'line-color': '#c8502b', 'line-width': 1.4, 'line-opacity': LINE } },
          { id: 'outside', type: 'fill', source: 'outside', paint: { 'fill-color': '#f5f6fa', 'fill-opacity': 0, 'fill-opacity-transition': { duration: 700 } } },
          { id: 'subs', type: 'fill', source: 'subs', minzoom: SUBS, paint: { 'fill-color': '#1f3350', 'fill-opacity': ['case', ['boolean', ['feature-state', 'over'], false], 0.2, 0] } },
          { id: 'subs-edge', type: 'line', source: 'subs', minzoom: SUBS, paint: { 'line-color': '#1f3350', 'line-width': 1.4, 'line-dasharray': [3, 2], 'line-opacity': EDGES } },
          { id: 'places', type: 'symbol', source: 'places', minzoom: PLACES, filter: ['<=', ['get', 's'], ['step', ['zoom'], 1, 10.5, 2, 12, 3]], layout: { 'text-field': ['get', 'n'], 'text-font': FONT, 'text-size': ['match', ['get', 's'], 0, 16, 1, 14, 2, 12.5, 11.5], 'text-padding': 4, 'symbol-sort-key': ['get', 's'] }, paint: { 'text-color': '#4b4038', 'text-halo-color': '#ffffffd9', 'text-halo-width': 1.4 } },
          { id: 'hills', type: 'symbol', source: 'hills', minzoom: HILLS, filter: ['<=', ['get', 'z'], ['zoom']], layout: { 'text-field': ['get', 't'], 'text-font': FONT, 'text-size': ['interpolate', ['linear'], ['zoom'], 6, 12, 12, 14.5], 'text-variable-anchor': ['top', 'bottom', 'left', 'right'], 'text-radial-offset': 0.75, 'text-justify': 'auto', 'text-optional': true, 'icon-image': ['match', ['get', 'k'], 'pass', 'pass', 'ridge', 'ridge', ['case', ['==', ['get', 'p'], 1], 'star', 'peak']], 'icon-allow-overlap': false, 'symbol-sort-key': ['get', 'i'], 'text-max-width': 9 }, paint: { 'text-color': '#1f3350', 'text-halo-color': '#ffffffe6', 'text-halo-width': 1.6 } },
          { id: 'names', type: 'symbol', source: 'names', minzoom: SUBS, maxzoom: 10.5, layout: { 'text-field': ['get', 'n'], 'text-font': ['Cormorant', 'Georgia', 'serif'], 'text-size': NAMED, 'text-max-width': 8, 'symbol-sort-key': ['-', ['get', 'a']], 'text-padding': 6 }, paint: { 'text-color': '#8a2f12', 'text-halo-color': '#fffffff0', 'text-halo-width': 2, 'text-opacity': NAMES } },
        ],
      },
    });
    mapRef.current = map;
    for (const [k, fill, d] of [['peak', '#c8502b', 'M9 2 16 15H2z'], ['star', '#1f3350', 'M10 1 19 17H1z'], ['pass', '#2f6f86', 'M2 5C6 5 6 13 9 13s3-8 7-8'], ['ridge', '#8a5a3a', 'M1 13 6 6l3 4 3-5 5 8']] as const) {
      const n = 40, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d')!; g.scale(2, 2); const p = new Path2D(d), line = k === 'pass' || k === 'ridge';
      g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#fff'; g.lineWidth = line ? 5 : 3; g.stroke(p); if (line) { g.strokeStyle = fill; g.lineWidth = 2.4; g.stroke(p); } else { g.fillStyle = fill; g.fill(p); }
      map.on('styledata', () => { if (!map.hasImage(k)) map.addImage(k, g.getImageData(0, 0, n, n), { pixelRatio: 2 }); });
    }
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right');

    // Tap a hill, a village, a part of a range or a whole range, whichever is on top at this zoom
    let over: { source: string; id: string } | null = null, all: Hill[] = [];
    const hover = (o: typeof over) => { if (over?.id === o?.id) return; if (over) map.setFeatureState(over, { over: false }); over = o; if (o) map.setFeatureState(o, { over: true }); };
    const pickAt = (p: MapLibre.Point, near: number) => {
      const z = map.getZoom(), box: [MapLibre.PointLike, MapLibre.PointLike] = [[p.x - near, p.y - near], [p.x + near, p.y + near]], ask = (l: string, wide = true) => map.queryRenderedFeatures(wide ? box : p, { layers: [l] })[0]?.properties;
      if (block.current) { const q = map.queryRenderedFeatures(p, { layers: ['subs'] })[0]?.properties ?? map.queryRenderedFeatures(box, { layers: ['names'] })[0]?.properties; if (q) return { go: `/subrange/${q.slug}/`, f: { source: 'subs', id: q.slug as string } }; const s = (ask('shapes', false) ?? ask('shapes'))?.slug as string | undefined; return s && s !== now.current ? { go: `/range/${s}/`, f: { source: 'shapes', id: s } } : null; }
      const h = z >= HILLS ? ask('hills') : null; if (h) return { go: hillHref(all[h.i]), f: null };
      const v = z >= PLACES ? ask('places') : null; if (v) return { go: nearHref({ name: v.n, x: v.x, y: v.y }), f: null };
      if (z >= SUBS) { const s = (ask('names') ?? (z < (lone.current ? 13 : 9.5) ? ask('subs', false) : null))?.slug as string | undefined; if (s && s === lone.current) return null; if (s) return { go: `/subrange/${s}/`, f: { source: 'subs', id: s } }; if (z >= REAL) return null; }
      const s = (ask('shapes', false) ?? ask('shapes'))?.slug as string | undefined; return s ? { go: `/range/${s}/`, f: { source: 'shapes', id: s } } : null;
    };
    map.on('mousemove', e => { const t = pickAt(e.point, 3); hover(t?.f ?? null); map.getCanvas().style.cursor = t ? 'pointer' : ''; });
    map.on('mouseout', () => hover(null));
    map.on('click', e => { const t = pickAt(e.point, 13); if (t) { hover(null); router.push(t.go); } });

    // Load detail as the visitor comes closer
    let asked = 0; const shown = new Set<string>(), spots: GeoJSON.Feature[] = [];
    const put = (id: string, d: GeoJSON.FeatureCollection) => (map.getSource(id) as MapLibre.GeoJSONSource | undefined)?.setData(d);
    const closer = () => {
      if (!mapRef.current) return; const z = map.getZoom(), b = map.getBounds();
      if (z >= SUBS - 0.6 && !(asked & 1)) { asked |= 1; areas().then(d => put('subs', d)).catch(() => { asked &= ~1; }); }
      if (z >= HILLS - 0.6 && !(asked & 2)) { asked |= 2; Promise.all([hills(), borders()]).then(([h, l]) => { all = h; put('hills', dots(h)); put('borders', l); look(); }).catch(() => { asked &= ~2; }); }
      if (z >= PLACES - 0.4) { const c = map.getCenter(); for (let y = Math.floor(Math.max(b.getSouth(), c.lat - 1.2)); y <= Math.min(b.getNorth(), c.lat + 1.2); y++) for (let x = Math.floor(Math.max(b.getWest(), c.lng - 1.5)); x <= Math.min(b.getEast(), c.lng + 1.5); x++) { const k = `${y}_${x}`; if (shown.has(k)) continue; shown.add(k); villages(x + 0.5, y + 0.5).then(v => { for (const [n, vx, vy, s] of v) spots.push({ type: 'Feature', properties: { n, s, x: vx, y: vy }, geometry: { type: 'Point', coordinates: [vx, vy] } }); put('places', { type: 'FeatureCollection', features: spots }); }); } }
      look();
    };
    const look = () => { const z = map.getZoom(), b = map.getBounds(); setAtlas({ view: { zoom: z, hills: z >= HILLS ? all.filter(h => b.contains([h.x, h.y])).slice(0, 14) : [], subs: z >= SUBS ? subranges.filter(s => b.contains(s.label)).slice(0, 10).map(s => s.slug) : [] } }); };
    map.on('moveend', closer);
    // Real ground in 3D once close enough
    const ground = () => { if (block.current || lone.current) return; const z = map.getZoom(), up = z >= REAL - 0.3, has = map.getTerrain(); if (up) { const e = Math.max(1.25, 2.6 - (z - 7) * 0.32); if (!has || Math.abs((has.exaggeration ?? 1) - e) > 0.08) map.setTerrain({ source: 'ground', exaggeration: e }); } else if (has) map.setTerrain(null); };
    map.on('zoomend', ground);

    // HTML labels: crisp at any zoom, tappable, and hidden when they would collide.
    const items: { el: HTMLElement; at: [number, number]; rank: number; range: string; kind: 'peak' | 'range' }[] = [];
    const add = (text: string, kind: 'peak' | 'range', at: [number, number], href: string, rank: number, r: string) => {
      const el = document.createElement('a'), s = document.createElement('span'); s.textContent = text; el.append(s); el.className = `${kind}-label off`; el.href = BASE + href; el.tabIndex = -1; // same links are in the list beside the map
      el.onclick = e => { e.preventDefault(); router.push(href); };
      new maplibregl.Marker({ element: el, opacityWhenCovered: '1', anchor: kind === 'peak' ? 'left' : 'center', offset: kind === 'peak' ? [-9, 0] : [0, 0] }).setLngLat(at).addTo(map);
      items.push({ el, at, rank, range: r, kind });
    };
    ranges.forEach(x => add(x.name, 'range', x.label, `/range/${x.slug}/`, 1e6, x.slug));
    peaks.forEach(p => add(`${p.name} ${metres(p.height)}`, 'peak', [p.lon, p.lat], `/peak/${p.slug}/`, (p.lead ? 1e5 : 0) + p.height, p.range));
    items.sort((a, b) => b.rank - a.rank);
    const declutter = () => {
      const used: number[][] = [], z = map.getZoom(), r = now.current;
      for (const i of items) {
        const wanted = block.current ? i.kind === 'peak' && i.range === r && i.rank > 1e5 : !lone.current && z < SUBS + 0.2 && (i.kind === 'range' || i.rank > 1e5);
        const p = map.project(i.at), w = i.el.offsetWidth, left = i.kind === 'peak' ? p.x - 9 : p.x - w / 2, t = i.kind === 'range' ? i.el.offsetHeight / 2 - 5 : 13, b = [left, p.y - t, left + w, p.y + t];
        const show = wanted && !used.some(u => b[0] < u[2] + 4 && b[2] > u[0] - 4 && b[1] < u[3] && b[3] > u[1]);
        i.el.classList.toggle('off', !show); if (show) used.push(b);
      }
    };
    refresh.current = declutter;
    map.on('move', declutter); map.on('resize', declutter); map.on('idle', declutter);
    if (box.current!.clientWidth < 600) setTimeout(() => box.current?.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show'), 6000); // credits fold behind the (i) button on phones
    map.on('load', () => { setReady(true); declutter(); closer(); });
    return () => { mapRef.current = null; map.remove(); };
  }, [router]);

  // The map can fill the screen. Opening a page brings its text back.
  const fill = (on: boolean) => {
    const map = mapRef.current, el = box.current, split = el?.closest('.split'); setBig(on); if (!map || !el || !split || split.classList.contains('full') === on) return;
    const w = el.clientWidth, h = el.clientHeight; split.classList.toggle('full', on); map.resize(); map.setZoom(map.getZoom() + Math.log2((el.clientWidth * el.clientHeight) / (w * h)) / 2);
  };
  useEffect(() => { fill(false); }, [path, wants]);

  // Raise a chosen range out of the map. Coming closer swaps the raised block for real ground.
  useEffect(() => {
    now.current = range; const map = mapRef.current; if (!map || !ready || !range) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches; let frame = 0, gone = false, wait: ReturnType<typeof setTimeout>;
    const b = blocks[range], shape = shapeOf(range), src = { type: 'raster-dem' as const, tiles: [`${location.origin}${BASE}/ranges/${range}/{z}/{x}/{y}.webp`], encoding: 'terrarium' as const, tileSize: 256, minzoom: 3, maxzoom: 8, bounds: b.bounds };
const cam = loneView(shape.coordinates.map(p => p[0] as [number, number][]), FROM[range] ?? 0, box.current!.clientWidth, box.current!.clientHeight), limit = Math.max(SUBS + 0.9, cam.zoom + 0.9);
    // The smaller ranges inside a raised range can be tapped too
    const parts = (on: boolean) => {
      for (const l of PARTS) { map.setFilter(l, on ? ['==', ['get', l === 'names' ? 'r' : 'parent'], range] : null); map.setLayerZoomRange(l, on ? 0 : SUBS, l === 'names' && !on ? 10.5 : 24); }
      map.setPaintProperty('subs-edge', 'line-opacity', on ? 0.7 : EDGES); map.setPaintProperty('names', 'text-opacity', on ? 1 : NAMES); map.setLayoutProperty('names', 'text-size', on ? 16 : NAMED); map.setPaintProperty('subs-edge', 'line-color', '#1f3350'); map.setPaintProperty('subs-edge', 'line-width', 1.3);
      if (on) areas().then(d => (mapRef.current?.getSource('subs') as MapLibre.GeoJSONSource | undefined)?.setData(d)).catch(() => {});
    };
    const lower = () => {
      if (!block.current || !mapRef.current) return; block.current = false; clearTimeout(wait); cancelAnimationFrame(frame); map.setTerrain(null);
      for (const l of ['block-shade', 'block']) if (map.getLayer(l)) map.removeLayer(l); for (const x of ['block', 'block-dem']) if (map.getSource(x)) map.removeSource(x);
      map.setPaintProperty('outside', 'fill-opacity', 0); for (const l of DETAIL) map.setLayoutProperty(l, 'visibility', 'visible'); parts(false); map.setPaintProperty('shapes', 'fill-opacity', SHADE); map.setPaintProperty('edges', 'line-opacity', LINE); refresh.current();
    };
    const raise = () => {
      if (block.current || gone) return; block.current = true; map.setTerrain(null); for (const l of DETAIL) map.setLayoutProperty(l, 'visibility', 'none'); parts(true);
      (map.getSource('outside') as MapLibre.GeoJSONSource).setData({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[[40, -20], [125, -20], [125, 55], [40, 55], [40, -20]], ...shape.coordinates.map(p => p[0])] } });
      map.setPaintProperty('outside', 'fill-opacity', 0.62); map.setPaintProperty('edges', 'line-opacity', 0); map.setPaintProperty('shapes', 'fill-opacity', ['case', ['boolean', ['feature-state', 'over'], false], 0.5, 0]);
      map.addSource('block-dem', src); map.addSource('block', src);
      map.addLayer({ id: 'block', type: 'color-relief', source: 'block', paint: { 'color-relief-color': colours(b) } }, 'subs');
      map.addLayer({ id: 'block-shade', type: 'hillshade', source: 'block', paint: { 'hillshade-exaggeration': b.mean > 2000 ? 0.42 : 0.7, 'hillshade-shadow-color': '#3d3557', 'hillshade-highlight-color': '#fff6ea', 'hillshade-accent-color': '#6b5f7d', 'hillshade-illumination-anchor': 'viewport' } }, 'subs');
      map.setTerrain({ source: 'block-dem', exaggeration: still ? b.vex : 0.01 }); refresh.current(); if (still) return;
      wait = setTimeout(() => { const t0 = performance.now(), step = (t: number) => { if (gone || !block.current) return; const k = Math.min(1, Math.max(0, t - t0) / 1400); map.setTerrain({ source: 'block-dem', exaggeration: Math.max(0.01, b.vex * (1 - (1 - k) ** 3)) }); if (k < 1) frame = requestAnimationFrame(step); }; frame = requestAnimationFrame(step); }, 700);
    };
    raise(); map.easeTo({ ...cam, pitch: 52, bearing: FROM[range] ?? 0, duration: still ? 0 : 1500 });
    const watch = (e: { originalEvent?: unknown }) => { const z = map.getZoom(); if (block.current && z > limit) { lower(); map.fire('zoomend'); } else if (!block.current && z < limit - 0.4 && e.originalEvent) raise(); };
    let armed = false; const arm = setTimeout(() => { armed = true; }, still ? 50 : 1700), seen = (e: { originalEvent?: unknown }) => { if (armed) watch(e); }; map.on('zoomend', seen);
    return () => { gone = true; clearTimeout(arm); map.off('zoomend', seen); lower(); };
  }, [range, ready]);

  // Fly to a part of a range, a hill or a village
  useEffect(() => {
    const map = mapRef.current; if (!map || !ready || range) return; now.current = undefined;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, s = subranges.find(x => x.slug === sub), out = map.getSource('outside') as MapLibre.GeoJSONSource; let mark: MapLibre.Marker | null = null, marks: MapLibre.Marker[] = []; const settle = () => marks.forEach(m => m.setLngLat(m.getLngLat())); // back onto the ground once its tiles are in
    map.setPaintProperty('subs-edge', 'line-width', s ? ['case', ['==', ['get', 'slug'], s.slug], 3.2, 0.8] : 1.4); map.setPaintProperty('subs-edge', 'line-color', s ? ['case', ['==', ['get', 'slug'], s.slug], '#c8502b', '#1f3350'] : '#1f3350');
    if (s && alone) return; // raised by itself below
    if (s) { const w = s.bounds; map.fitBounds([[w[0], w[1]], [w[2], w[3]]], { padding: 46, pitch: 48, bearing: 0, maxZoom: 10.5, duration: still ? 0 : 2200 }); }
    else if (wants?.trail) { // the walking path, seen from its start
      const { line, start } = wants.trail, a = line[0], z = line[line.length - 1], xs = line.map(p => p[0]), ys = line.map(p => p[1]);
      map.addSource('trail', { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: line } } });
      const look = { 'line-join': 'round' as const, 'line-cap': 'round' as const };
      map.addLayer({ id: 'trail-edge', type: 'line', source: 'trail', layout: look, paint: { 'line-color': '#fff', 'line-width': 8 } }, 'places'); map.addLayer({ id: 'trail', type: 'line', source: 'trail', layout: look, paint: { 'line-color': '#d3341f', 'line-width': 4 } }, 'places');
      marks = ([[a, `Start: ${start}`], [z, wants.trail.end ?? wants.name]] as const).map(([at, text], i) => { const el = document.createElement('div'), t = document.createElement('span'); el.className = `camp stop${i ? ' end' : ''}`; t.textContent = text; el.append(t); return new maplibregl.Marker({ element: el, opacityWhenCovered: '1' }).setLngLat(at).addTo(map); });
      map.on('idle', settle); let turns = 0; const tick = setInterval(() => { settle(); if (++turns > 60 || !marks.length || !mapRef.current) clearInterval(tick); }, 400);
      const turn = (Math.atan2((z[0] - a[0]) * Math.cos((a[1] * Math.PI) / 180), z[1] - a[1]) * 180) / Math.PI, c = box.current!, cam = map.cameraForBounds([[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]], { bearing: turn, padding: { top: 60, bottom: 90, left: Math.min(80, c.clientWidth / 6), right: Math.min(80, c.clientWidth / 6) } });
      map.flyTo({ ...cam, zoom: Math.min(wants.trail.metres < 2500 ? 14.5 : 13.8, (cam?.zoom ?? 12.5) - 0.3), pitch: 42, bearing: turn, duration: still ? 0 : 2600, essential: true });
    } else if (wants) {
      const el = document.createElement('div'); el.className = 'here'; mark = new maplibregl.Marker({ element: el, anchor: 'bottom', opacityWhenCovered: '1' }).setLngLat([wants.x, wants.y]).addTo(map);
      map.flyTo({ center: [wants.x, wants.y], zoom: wants.kind === 'hill' ? 12.6 : 11.4, pitch: 60, bearing: map.getBearing(), duration: still ? 0 : 2600, essential: true });
    } else if (path === '/map/' && map.getZoom() > 8.5 === false) { map.fitBounds([[68, 6.5], [97.5, 37.2]], { padding: 4, pitch: 0, bearing: 0, duration: still ? 0 : 1200 }); }
    void out; return () => { mark?.remove(); marks.forEach(m => m.remove()); marks = []; map.off('idle', settle); if (!mapRef.current) return; for (const l of ['trail', 'trail-edge']) if (map.getLayer(l)) map.removeLayer(l); if (map.getSource('trail')) map.removeSource('trail'); };
  }, [sub, wants, range, ready, path, alone]);

  // Lift one small range off the map by itself. Its neighbours stay flat and pale around it.
  useEffect(() => {
    const map = mapRef.current; if (!map || !ready || range || !sub || !alone) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, b = lones[sub], s = subranges.find(x => x.slug === sub)!; let gone = false, frame = 0, wait: ReturnType<typeof setTimeout>, up = false, risen = still, fit = 8;
    // Heights are stretched from far away and settle towards their true shape as the visitor comes closer
    const tall = () => Math.max(1.3, b.vex * 2 ** (-0.5 * Math.max(0, map.getZoom() - fit))), settle = () => { if (risen && !gone && lone.current) map.setTerrain({ source: 'lone-dem', exaggeration: tall() }); }; const old: [string, MapLibre.FilterSpecification][] = [];
    outline(sub).then(rings => {
      if (gone) return; up = true; lone.current = sub; map.setTerrain(null);
      const src = { type: 'raster-dem' as const, tiles: [`alone://${sub}/{z}/{x}/{y}`], encoding: 'terrarium' as const, tileSize: 256, minzoom: 3, maxzoom: 13, bounds: s.bounds, attribution: DEM.attribution }, shape: GeoJSON.MultiPolygon = { type: 'MultiPolygon', coordinates: rings.map(r => [r]) };
      (map.getSource('outside') as MapLibre.GeoJSONSource).setData({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[[40, -20], [125, -20], [125, 55], [40, 55], [40, -20]], ...rings] } });
      map.setPaintProperty('outside', 'fill-opacity', 0.8); map.setPaintProperty('subs-edge', 'line-color', '#1f3350'); map.setPaintProperty('subs-edge', 'line-width', 1);
      const only = (l: string, f: unknown) => { old.push([l, map.getFilter(l) as MapLibre.FilterSpecification]); map.setFilter(l, f as MapLibre.FilterSpecification); };
      only('hills', ['all', ['==', ['get', 's'], sub], ['<=', ['get', 'z'], ['+', ['zoom'], 1.5]]]); only('places', ['all', ['within', shape], ['<=', ['get', 's'], ['step', ['zoom'], 1, 10.5, 2, 12, 3]]]); only('names', ['!=', ['get', 'slug'], sub]); only('subs-edge', ['!=', ['get', 'slug'], sub]);
      map.addSource('lone-dem', src); map.addSource('lone', src);
      map.addLayer({ id: 'lone', type: 'color-relief', source: 'lone', paint: { 'color-relief-color': loneColours(b) } }, 'subs');
      map.addLayer({ id: 'lone-shade', type: 'hillshade', source: 'lone', paint: { 'hillshade-exaggeration': b.top > 4300 ? 0.36 : 0.55, 'hillshade-shadow-color': '#3d3557', 'hillshade-highlight-color': '#fff6ea', 'hillshade-accent-color': '#6b5f7d', 'hillshade-illumination-anchor': 'viewport' } }, 'subs');
      map.setTerrain({ source: 'lone-dem', exaggeration: still ? b.vex : 0.01 }); map.on('zoomend', settle); refresh.current();
      const v = loneView(rings, b.turn, box.current!.clientWidth, box.current!.clientHeight); fit = Math.max(SUBS + 0.3, v.zoom); map.flyTo({ ...v, zoom: fit, pitch: 56, bearing: b.turn, duration: still ? 0 : 2000, essential: true });
      if (still) return;
      wait = setTimeout(() => { const t0 = performance.now(), step = (t: number) => { if (gone) return; const k = Math.min(1, Math.max(0, t - t0) / 1400); map.setTerrain({ source: 'lone-dem', exaggeration: Math.max(0.01, tall() * (1 - (1 - k) ** 3)) }); if (k < 1) frame = requestAnimationFrame(step); else risen = true; }; frame = requestAnimationFrame(step); }, 1900);
    }).catch(() => { if (!gone) setAlone(false); });
    return () => {
      gone = true; clearTimeout(wait); cancelAnimationFrame(frame); if (!up || !mapRef.current) return; lone.current = null; map.off('zoomend', settle); map.setTerrain(null);
      for (const l of ['lone-shade', 'lone']) if (map.getLayer(l)) map.removeLayer(l); for (const x of ['lone', 'lone-dem']) if (map.getSource(x)) map.removeSource(x);
      for (const [l, f] of old) map.setFilter(l, f ?? null); map.setPaintProperty('outside', 'fill-opacity', 0); refresh.current(); map.fire('zoomend');
    };
  }, [sub, range, ready, alone]);

  if (flat && wants?.trail) return <StaticMap trail={wants.trail.line} pins={[{ name: `Start: ${wants.trail.start}`, at: wants.trail.line[0] }, { name: wants.name, at: wants.trail.line[wants.trail.line.length - 1], end: true }]} />;
  if (flat && wants) return <StaticMap pins={[{ name: wants.name, at: [wants.x, wants.y], end: true }]} />;
  if (flat && sub) return <StaticMap pins={subranges.find(s => s.slug === sub)!.top.slice(0, 8).map(t => ({ name: t[1], at: [t[4], t[5]] as [number, number], href: hillHref({ id: t[0], peak: t[3] }), end: true }))} />;
  if (flat) return <StaticMap pins={peaks.filter(p => range ? p.range === range : p.lead).map(p => ({ name: p.name, at: [p.lon, p.lat] as [number, number], href: `/peak/${p.slug}/`, end: true }))} whole={!range} shape={range ? shapeOf(range).coordinates : undefined} />;
  return <><div className="map" ref={box} role="region" aria-label="Map of India. Every range and peak shown is also in the list beside it." />
    {ready && !fixed && <button className="fill" onClick={() => fill(!big)}><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={big ? 'M7 2v5H2M11 2v5h5M7 16v-5H2M11 16v-5h5' : 'M2 7V2h5M16 7V2h-5M2 11v5h5M16 11v5h-5'} /></svg>{big ? 'Show details' : 'Full map'}</button>}
    {ready && sub && !range && <div className="alone" role="group" aria-label="How to show this range"><button aria-pressed={alone} onClick={() => setAlone(true)}>On its own</button><button aria-pressed={!alone} onClick={() => setAlone(false)}>With neighbours</button></div>}</>;
}
