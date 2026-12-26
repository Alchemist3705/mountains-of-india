'use client';
import type * as MapLibre from 'maplibre-gl';
import maplibregl, { canDraw } from '@/lib/map';
import 'maplibre-gl/dist/maplibre-gl.css';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import StaticMap from '@/components/StaticMap';
import blocksJson from '@/data/range-blocks.json';
import shapesJson from '@/data/range-shapes.json';
import { BASE, metres, peaks, ranges } from '@/lib/data';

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

export default function IndiaMap({ range: fixed }: { range?: string }) {
  const box = useRef<HTMLDivElement>(null), mapRef = useRef<MapLibre.Map | null>(null), router = useRouter(), path = usePathname(), [flat, setFlat] = useState(false), [ready, setReady] = useState(false);
  const range = fixed ?? path.match(/^\/range\/([^/]+)/)?.[1], now = useRef(range), refresh = useRef(() => {});

  useEffect(() => {
    if (!canDraw()) { setFlat(true); return; }
    const outside = { type: 'Feature' as const, properties: {}, geometry: { type: 'Polygon' as const, coordinates: [] as number[][][] } };
    const map = new maplibregl.Map({
      container: box.current!, attributionControl: { compact: true }, maxZoom: 9.5, maxPitch: 75, maxBounds: [[50, -8], [115, 46]],
      bounds: [[68, 6.5], [97.5, 37.2]], fitBoundsOptions: { padding: 12 },
      style: {
        version: 8,
        sources: {
          relief: { type: 'image', url: `${BASE}/map/india.jpg`, coordinates: EDGE },
          shapes: { type: 'geojson', data: shapes as never, promoteId: 'slug', attribution: 'Boundary: Survey of India. Relief: Copernicus' },
          outside: { type: 'geojson', data: outside },
        },
        layers: [
          { id: 'sea', type: 'background', paint: { 'background-color': '#d3e2e6' } },
          { id: 'relief', type: 'raster', source: 'relief' },
          { id: 'shapes', type: 'fill', source: 'shapes', paint: { 'fill-color': '#c8502b', 'fill-opacity': ['case', ['boolean', ['feature-state', 'over'], false], 0.38, 0.13], 'fill-opacity-transition': { duration: 150 } } },
          { id: 'edges', type: 'line', source: 'shapes', paint: { 'line-color': '#c8502b', 'line-width': 1.4, 'line-opacity': 0.75 } },
          { id: 'outside', type: 'fill', source: 'outside', paint: { 'fill-color': '#f5f6fa', 'fill-opacity': 0, 'fill-opacity-transition': { duration: 700 } } },
        ],
      },
    });
    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right');

    // Tap or hover a range on the map itself
    let over: string | null = null;
    const hover = (s: string | null) => { if (over) map.setFeatureState({ source: 'shapes', id: over }, { over: false }); over = s; if (s) map.setFeatureState({ source: 'shapes', id: s }, { over: true }); map.getCanvas().style.cursor = s ? 'pointer' : ''; };
    const under = (p: MapLibre.Point, near = 0) => { // `near` forgives a tap just outside a thin range
      const at = (q: MapLibre.PointLike | [MapLibre.PointLike, MapLibre.PointLike]) => map.queryRenderedFeatures(q, { layers: ['shapes'] })[0]?.properties.slug as string | undefined;
      return at(p) ?? (near ? at([[p.x - near, p.y - near], [p.x + near, p.y + near]]) : undefined);
    };
    map.on('mousemove', e => { const s = under(e.point); hover(s && s !== now.current ? s : null); });
    map.on('mouseout', () => hover(null));
    map.on('click', e => { const s = under(e.point, 14); if (s && s !== now.current) { hover(null); router.push(`/range/${s}/`); } });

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
        const wanted = r ? i.kind === 'peak' && i.range === r : i.kind === 'range' || i.rank > 1e5 || z >= 5.5;
        const p = map.project(i.at), w = i.el.offsetWidth, left = i.kind === 'peak' ? p.x - 9 : p.x - w / 2, b = [left, p.y - 13, left + w, p.y + 13];
        const show = wanted && !used.some(u => b[0] < u[2] + 4 && b[2] > u[0] - 4 && b[1] < u[3] && b[3] > u[1]);
        i.el.classList.toggle('off', !show); if (show) used.push(b);
      }
    };
    refresh.current = declutter;
    map.on('move', declutter); map.on('resize', declutter); map.on('idle', declutter);
    map.on('load', () => { setReady(true); declutter(); });
    return () => { mapRef.current = null; map.remove(); };
  }, [router]);

  // Raise the chosen range out of the map, and lower the one before it
  useEffect(() => {
    now.current = range; const map = mapRef.current; if (!map || !ready) return;
    refresh.current();
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, small = box.current!.clientWidth < 600; let frame = 0, gone = false;
    const clear = () => { if (!mapRef.current) return; map.setTerrain(null); for (const l of ['block-edge', 'block-shade', 'block']) if (map.getLayer(l)) map.removeLayer(l); for (const s of ['block', 'block-dem']) if (map.getSource(s)) map.removeSource(s); };
    const grow = (from: number, to: number, ms: number, done?: () => void) => {
      if (still) { map.setTerrain({ source: 'block-dem', exaggeration: to }); done?.(); return; }
      const t0 = performance.now(), step = (t: number) => { if (gone && to > 0) return; const k = Math.min(1, Math.max(0, t - t0) / ms), e = 1 - (1 - k) ** 3; map.setTerrain({ source: 'block-dem', exaggeration: from + (to - from) * e }); if (k < 1) frame = requestAnimationFrame(step); else done?.(); };
      frame = requestAnimationFrame(step);
    };
    if (!range) {
      map.setPaintProperty('outside', 'fill-opacity', 0);
      for (const l of ['shapes', 'edges']) map.setLayoutProperty(l, 'visibility', 'visible');
      map.fitBounds([[68, 6.5], [97.5, 37.2]], { padding: 12, pitch: 0, bearing: 0, duration: still ? 0 : 1200 });
      return;
    }
    const b = blocks[range], shape = shapeOf(range), src = { type: 'raster-dem' as const, tiles: [`${location.origin}${BASE}/ranges/${range}/{z}/{x}/{y}.webp`], encoding: 'terrarium' as const, tileSize: 256, minzoom: 3, maxzoom: 8, bounds: b.bounds };
    map.setLayoutProperty('edges', 'visibility', 'none');
    (map.getSource('outside') as MapLibre.GeoJSONSource).setData({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[[40, -20], [125, -20], [125, 55], [40, 55], [40, -20]], ...shape.coordinates.map(p => p[0])] } });
    map.setPaintProperty('outside', 'fill-opacity', 0.62);
    map.setPaintProperty('shapes', 'fill-opacity', ['case', ['boolean', ['feature-state', 'over'], false], 0.5, 0.0]);
    map.addSource('block-dem', src); map.addSource('block', src);
    map.addLayer({ id: 'block', type: 'color-relief', source: 'block', paint: { 'color-relief-color': colours(b) } });
    map.addLayer({ id: 'block-shade', type: 'hillshade', source: 'block', paint: { 'hillshade-exaggeration': b.mean > 2000 ? 0.42 : 0.7, 'hillshade-shadow-color': '#3d3557', 'hillshade-highlight-color': '#fff6ea', 'hillshade-accent-color': '#6b5f7d', 'hillshade-illumination-anchor': 'viewport' } });
    const cam = map.cameraForBounds([[b.bounds[0], b.bounds[1]], [b.bounds[2], b.bounds[3]]], { padding: small ? { top: 60, bottom: 20, left: 16, right: 16 } : { top: 110, bottom: 50, left: 60, right: 90 }, bearing: FROM[range] ?? 0 });
    map.easeTo({ center: cam?.center, zoom: cam?.zoom, pitch: 52, bearing: FROM[range] ?? 0, duration: still ? 0 : 1500 });
    map.setTerrain({ source: 'block-dem', exaggeration: 0.01 });
    const start = () => { if (!gone) grow(0.01, b.vex, 1400); };
    const wait = setTimeout(start, still ? 0 : 700);
    return () => { gone = true; clearTimeout(wait); cancelAnimationFrame(frame); clear(); if (mapRef.current) map.setPaintProperty('shapes', 'fill-opacity', ['case', ['boolean', ['feature-state', 'over'], false], 0.38, 0.13]); };
  }, [range, ready]);

  if (flat) return <StaticMap pins={peaks.filter(p => range ? p.range === range : p.lead).map(p => ({ name: p.name, at: [p.lon, p.lat] as [number, number], href: `/peak/${p.slug}/`, end: true }))} whole={!range} shape={range ? shapeOf(range).coordinates : undefined} />;
  return <div className="map" ref={box} role="region" aria-label="Map of India. Every range and peak shown is also in the list beside it." />;
}
