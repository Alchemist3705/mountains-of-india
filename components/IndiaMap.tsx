'use client';
import maplibregl, { canDraw } from '@/lib/map';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import StaticMap from '@/components/StaticMap';
import { BASE, metres, peaks, ranges } from '@/lib/data';

const EDGE: [[number, number], [number, number], [number, number], [number, number]] = [[66, 38], [99, 38], [99, 5], [66, 5]];

export default function IndiaMap({ range }: { range?: string }) {
  const box = useRef<HTMLDivElement>(null), router = useRouter(), [flat, setFlat] = useState(false);
  useEffect(() => {
    if (!canDraw()) { setFlat(true); return; }
    const r = ranges.find(x => x.slug === range);
    const map = new maplibregl.Map({
      container: box.current!, attributionControl: { compact: true }, maxZoom: 8.5, maxBounds: [[55, -4], [110, 44]],
      style: {
        version: 8,
        sources: {
          relief: { type: 'image', url: `${BASE}/map/india.jpg`, coordinates: EDGE },
          crest: { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: r?.crest ?? [] } }, attribution: 'Relief: Natural Earth' },
        },
        layers: [
          { id: 'sea', type: 'background', paint: { 'background-color': '#b0d6e4' } },
          { id: 'relief', type: 'raster', source: 'relief' },
          { id: 'crest', type: 'line', source: 'crest', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#c8502b', 'line-width': 3.5, 'line-opacity': 0.8 } },
        ],
      },
      ...(r ? { bounds: r.crest.reduce((b, c) => b.extend(c), new maplibregl.LngLatBounds(r.crest[0], r.crest[0])), fitBoundsOptions: { padding: { left: 40, top: 50, bottom: 50, right: 140 } } }
        : { bounds: [[68, 6.5], [97.5, 37.2]], fitBoundsOptions: { padding: 12 } }),
    });
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right');

    // HTML labels: crisp at any zoom, tappable, and hidden when they would collide.
    const items: { el: HTMLElement; at: [number, number]; rank: number; minZoom: number }[] = [];
    const add = (text: string, cls: string, at: [number, number], href: string, rank: number, minZoom: number, anchor: 'left' | 'center') => {
      const el = document.createElement('a');
      const s = document.createElement('span'); s.textContent = text; el.append(s); el.className = cls; el.href = BASE + href; el.tabIndex = -1; // same links are in the list beside the map
      el.onclick = e => { e.preventDefault(); router.push(href); };
      new maplibregl.Marker({ element: el, anchor, offset: anchor === 'left' ? [-9, 0] : [0, 0] }).setLngLat(at).addTo(map);
      items.push({ el, at, rank, minZoom });
    };
    if (!r) ranges.forEach(x => add(x.name, 'range-label', x.label, `/range/${x.slug}/`, 1e6, 0, 'center'));
    peaks.forEach(p => add(`${p.name} ${metres(p.height)}`, 'peak-label', [p.lon, p.lat], `/peak/${p.slug}/`, (p.range === range ? 5e5 : 0) + (p.lead ? 1e5 : 0) + p.height, p.range === range || p.lead ? 0 : 5.5, 'left'));
    items.sort((a, b) => b.rank - a.rank);
    const declutter = () => {
      const used: number[][] = [], z = map.getZoom();
      for (const i of items) {
        const p = map.project(i.at), w = i.el.offsetWidth, left = i.el.className.includes('peak') ? p.x - 9 : p.x - w / 2, b = [left, p.y - 13, left + w, p.y + 13];
        const show = z >= i.minZoom && !used.some(u => b[0] < u[2] + 4 && b[2] > u[0] - 4 && b[1] < u[3] && b[3] > u[1]);
        i.el.classList.toggle('off', !show); if (show) used.push(b);
      }
    };
    map.on('move', declutter); map.on('load', declutter); map.on('resize', declutter); declutter();
    return () => map.remove();
  }, [range, router]);
  if (flat) { const r = ranges.find(x => x.slug === range); return <StaticMap pins={peaks.filter(p => r ? p.range === range : p.lead).map(p => ({ name: p.name, at: [p.lon, p.lat] as [number, number], href: `/peak/${p.slug}/`, end: true }))} whole={!r} />; }
  return <div className="map" ref={box} role="region" aria-label="Map of India. Every peak shown is also in the list beside it." />;
}
