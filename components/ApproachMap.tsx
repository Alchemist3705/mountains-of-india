'use client';
import maplibregl, { canDraw } from '@/lib/map';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useEffect, useRef, useState } from 'react';
import StaticMap from '@/components/StaticMap';
import type { Stop } from '@/lib/climbing';
import { BASE, type Peak } from '@/lib/data';
/** Main stops from the plains to the mountain, on the relief map. */
export default function ApproachMap({ peak, stops }: { peak: Peak; stops: Stop[] }) {
  const box = useRef<HTMLDivElement>(null), [flat, setFlat] = useState(false);
  useEffect(() => {
    if (!canDraw()) { setFlat(true); return; }
    const at = stops.map(s => [s[2], s[1]] as [number, number]), top: [number, number] = [peak.lon, peak.lat], all = [...at, top];
    const line = (c: [number, number][], foot: boolean) => ({ type: 'Feature' as const, properties: { foot }, geometry: { type: 'LineString' as const, coordinates: c } });
    const map = new maplibregl.Map({
      container: box.current!, maxZoom: 10, cooperativeGestures: matchMedia('(pointer: fine)').matches, attributionControl: { compact: true },
      bounds: all.reduce((b, c) => b.extend(c), new maplibregl.LngLatBounds(top, top)), fitBoundsOptions: { padding: { top: 46, bottom: 46, left: 50, right: 120 } },
      style: { version: 8, sources: {
        relief: { type: 'image', url: `${BASE}/map/india.jpg`, coordinates: [[66, 38], [99, 38], [99, 5], [66, 5]] },
        way: { type: 'geojson', attribution: 'Boundary: Survey of India. Relief: Copernicus', data: { type: 'FeatureCollection', features: [line(at, false), line([at[at.length - 1], top], true)] } } },
      layers: [{ id: 'relief', type: 'raster', source: 'relief' },
        { id: 'edge', type: 'line', source: 'way', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#fff', 'line-width': 8 } },
        { id: 'road', type: 'line', source: 'way', filter: ['!', ['get', 'foot']], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#1f3350', 'line-width': 4 } },
        { id: 'foot', type: 'line', source: 'way', filter: ['get', 'foot'], paint: { 'line-color': '#c8502b', 'line-width': 4, 'line-dasharray': [1.6, 1] } }] },
    });
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');
    const tags = [...stops.map(s => [s[0], [s[2], s[1]], 'stop'] as const), [peak.name, top, 'stop end'] as const].map(([text, c, cls]) => {
      const el = document.createElement('div'), s = document.createElement('span'); el.className = cls; s.textContent = text; el.append(s);
      new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat(c as [number, number]).addTo(map); return { s, c: c as [number, number] };
    });
    // Put each name on the first side where it does not cover another.
    const place = () => { const used: number[][] = []; for (const t of [...tags].reverse()) { const p = map.project(t.c), w = t.s.offsetWidth; let done = false;
      for (const [x, y] of [[12, -12], [-w - 12, -12], [-w / 2, -38], [-w / 2, 13]]) { const b = [p.x + x, p.y + y, p.x + x + w, p.y + y + 24]; if (b[0] > 0 && b[2] < map.getContainer().clientWidth && !used.some(u => b[0] < u[2] && b[2] > u[0] && b[1] < u[3] && b[3] > u[1])) { t.s.style.translate = `${x}px ${y}px`; used.push(b); done = true; break; } }
      t.s.style.visibility = done ? 'visible' : 'hidden'; } };
    map.on('move', place); map.on('resize', place); map.on('load', place); place();
    return () => map.remove();
  }, [peak, stops]);
  if (flat) return <div className="approach-map"><StaticMap pins={[...stops.map(s => ({ name: s[0], at: [s[2], s[1]] as [number, number] })), { name: peak.name, at: [peak.lon, peak.lat] as [number, number], end: true }]} joined /></div>;
  return <div className="approach-map"><div className="map" ref={box} role="region" aria-label={`Approach to ${peak.name}: ${stops.map(s => s[0]).join(', ')}`} /></div>;
}
