'use client';
import type * as MapLibre from 'maplibre-gl';
import maplibregl, { canDraw, NO_3D } from '@/lib/map';
import 'maplibre-gl/dist/maplibre-gl.css';
import mlcontour from 'maplibre-contour';
import { useEffect, useRef, useState } from 'react';
import { BASE, metres, type Peak } from '@/lib/data';
import { LINE, type Route } from '@/lib/climbing';
import type { Terrain } from '@/lib/terrain';

type Surface = 'natural' | 'contours' | 'heights';
const NOTICE = 'Terrain: Copernicus WorldDEM-30 © DLR e.V., Airbus Defence and Space GmbH';

/** Colour ramps by height in metres. */
function ramp(kind: Surface, low: number, high: number) {
  const at = (t: number) => low + (high - low) * t;
  const stops: (number | string)[] = kind === 'natural' && high < 3000 ? [at(0), '#93b272', at(0.35), '#7f9d5c', at(0.65), '#8f9462', at(0.85), '#a89a6e', at(1), '#c4b18c']
    : kind === 'natural' ? [0, '#9db07a', 1200, '#8da567', 2600, '#6f8f56', 3600, '#a39a6c', 4400, '#a39a92', 4900, '#cfd0d8', 5400, '#f3f6fb', 8600, '#ffffff']
    : kind === 'contours' ? [0, '#f3efdc', 9000, '#fbfaf2']
      : [at(0), '#78a060', at(0.25), '#d6cd80', at(0.5), '#d69654', at(0.75), '#965c42', at(1), '#faf6f0'];
  return ['interpolate', ['linear'], ['elevation'], ...stops] as unknown as MapLibre.ExpressionSpecification;
}

export default function PeakView({ peak, terrain, routes = [], lines = [], top, camps = [] }: { peak: Peak; terrain: Terrain; routes?: Route[]; lines?: [number, number][][]; top?: [number, number] | null; height?: number | null; camps?: { name: string; height: number; at: [number, number] }[][] }) {
  const box = useRef<HTMLDivElement>(null), mapRef = useRef<MapLibre.Map | null>(null);
  const [surface, setSurface] = useState<Surface>('natural'), [hour, setHour] = useState(8), [scale, setScale] = useState(peak.height < 3000 ? 1.8 : 1), [ready, setReady] = useState(false), [turn, setTurn] = useState(false), [failed, setFailed] = useState(false), [hint, setHint] = useState(''), [show, setShow] = useState(true), [pick, setPick] = useState<number | null>(null);
  // Long lines need a view from further back, so their lower camps stay on the screen
  const back = (l?: [number, number][]) => { if (!l?.length || !top) return 12; const km = Math.max(...l.map(p => Math.hypot((p[0] - top[0]) * 111.3 * Math.cos(top[1] * Math.PI / 180), (p[1] - top[1]) * 110.6))); return Math.max(11.2, Math.min(12, 12 - Math.log2(km / 3))); };
  const low = peak.height < 3000, home = { center: top ?? [peak.lon, peak.lat] as [number, number], zoom: low ? 13 : back(lines[Math.max(0, routes.findIndex(r => r.standard))]), pitch: 66, bearing: lines.length ? ((routes.find(r => r.standard) ?? routes[0]).bearing + 160) % 360 : 20 };

  useEffect(() => {
    if (!canDraw()) { setFailed(true); return; }
    const url = `${location.origin}${BASE}/terrain/${peak.slug}/{z}/{x}/{y}.webp`;
    const dem = new mlcontour.DemSource({ url, encoding: 'terrarium', maxzoom: terrain.maxzoom, worker: true });
    dem.setupMaplibre(maplibregl as never);
    const src = { type: 'raster-dem' as const, tiles: [url], encoding: 'terrarium' as const, tileSize: 256, minzoom: terrain.minzoom, maxzoom: terrain.maxzoom, bounds: terrain.bounds };
    const contours = { type: 'vector' as const, tiles: [dem.contourProtocolUrl({ thresholds: { 11: [200, 1000], 12: [100, 500], 13: [50, 250] }, contourLayer: 'contours', elevationKey: 'ele', levelKey: 'level' })], maxzoom: 14 };
    const [w, s, e, n] = terrain.bounds, inside = (d: number): [number, number, number, number] => [(w + e) / 2 - d, (s + n) / 2 - d + 0.02, (w + e) / 2 + d, (s + n) / 2 + d - 0.02]; // contours need a finished tile on every side
    const mouse = matchMedia('(pointer: fine)').matches;
    setHint(mouse ? 'Drag to move. Right-drag to turn. Ctrl or ⌘ and scroll to zoom.' : 'Drag to move. Pinch to zoom. Twist with two fingers to turn.');
    const map = new maplibregl.Map({
      container: box.current!, ...home, minZoom: 10.4, maxZoom: 14.5, maxPitch: 78, cooperativeGestures: mouse, attributionControl: { compact: true },
      maxBounds: [[peak.lon - 0.21, peak.lat - 0.19], [peak.lon + 0.21, peak.lat + 0.19]],
      style: {
        version: 8,
        sources: {
          dem: { ...src, attribution: NOTICE }, shade: src, // terrain and shading need their own copies
          routes: { type: 'geojson', data: { type: 'FeatureCollection', features: lines.map((l, i) => ({ type: 'Feature' as const, properties: { i, colour: LINE[i % LINE.length] }, geometry: { type: 'LineString' as const, coordinates: l } })) } },
          lines: { ...contours, minzoom: 12, bounds: inside(0.2) }, far: { ...contours, minzoom: 11, bounds: inside(0.12) },
        },
        terrain: { source: 'dem', exaggeration: scale },
        sky: { 'sky-color': '#6f9cc6', 'horizon-color': '#f6dcc6', 'fog-color': '#efe3df', 'sky-horizon-blend': 0.35, 'horizon-fog-blend': 0.75, 'fog-ground-blend': 0.6 },
        layers: [
          { id: 'ground', type: 'background', paint: { 'background-color': '#efe3df' } },
          { id: 'colour', type: 'color-relief', source: 'shade', paint: { 'color-relief-color': ramp('natural', terrain.low, terrain.high) } },
          { id: 'shade', type: 'hillshade', source: 'shade', paint: { 'hillshade-exaggeration': 0.6, 'hillshade-illumination-anchor': 'map', 'hillshade-shadow-color': '#34416e', 'hillshade-highlight-color': '#fff3e4', 'hillshade-accent-color': '#6b5f7d' } },
          { id: 'lines', minzoom: 12, type: 'line', source: 'lines', 'source-layer': 'contours', layout: { visibility: 'none' }, paint: { 'line-color': '#a8551b', 'line-opacity': 0.75, 'line-width': ['match', ['get', 'level'], 1, 1.6, 0.7] } },
          { id: 'far', maxzoom: 12, type: 'line', source: 'far', 'source-layer': 'contours', layout: { visibility: 'none' }, paint: { 'line-color': '#a8551b', 'line-opacity': 0.75, 'line-width': ['match', ['get', 'level'], 1, 1.6, 0.7] } },
          { id: 'route-edge', type: 'line', source: 'routes', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#ffffff', 'line-width': 7, 'line-opacity': 0.85 } },
          { id: 'route', type: 'line', source: 'routes', layout: { 'line-join': 'round' }, paint: { 'line-color': ['get', 'colour'], 'line-width': 3.6, 'line-dasharray': [2.4, 1] } },
        ],
      },
    });
    mapRef.current = map;
    if (box.current!.clientWidth < 600) { map.setPadding({ top: 0, bottom: 60, left: 0, right: 0 }); setTimeout(() => box.current?.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show'), 6000); } // leave room for the lower camps, and fold the credits behind (i)
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right');
    // One finger or the mouse moves the view. Two fingers zoom, turn and tilt.
    const touched = (e: { originalEvent?: unknown }) => { if (e.originalEvent) { setTurn(false); } };
    map.on('dragstart', touched); map.on('rotatestart', touched); map.on('zoomstart', touched); map.on('pitchstart', touched);
    const el = document.createElement('div'); el.className = 'summit'; el.title = `${peak.name}, ${metres(peak.height)}`;
    new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat(top ?? [peak.lon, peak.lat]).addTo(map);
    map.once('idle', () => setReady(true));
    return () => { mapRef.current = null; map.remove(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [peak.slug]);

  useEffect(() => {
    const m = mapRef.current; if (!m || !ready) return;
    m.setPaintProperty('colour', 'color-relief-color', ramp(surface, terrain.low, terrain.high));
    for (const id of ['lines', 'far']) m.setLayoutProperty(id, 'visibility', surface === 'natural' ? 'none' : 'visible');
  }, [surface, ready, terrain]);
  useEffect(() => {
    const m = mapRef.current; if (!m || !ready) return;
    for (const id of ['route', 'route-edge']) m.setLayoutProperty(id, 'visibility', show ? 'visible' : 'none');
    m.setPaintProperty('route', 'line-opacity', pick === null ? 1 : ['case', ['==', ['get', 'i'], pick], 1, 0.35]);
  }, [show, pick, ready]);
  useEffect(() => { // camps of the chosen line, or of the usual one
    const m = mapRef.current; if (!m || !ready || !show) return;
    const usual = Math.max(0, routes.findIndex(r => r.standard)), i = pick ?? (camps[usual]?.length ? usual : camps.findIndex(c => c.length));
    const tags = (camps[i] ?? []).map(c => {
      const el = document.createElement('div'), s = document.createElement('span'); el.className = 'camp'; el.style.setProperty('--c', LINE[i % LINE.length]); s.textContent = `${c.name}, ${metres(c.height)}`; el.append(s);
      return { s, at: c.at, mark: new maplibregl.Marker({ element: el, anchor: 'center', opacityWhenCovered: '0.15' }).setLngLat(c.at).addTo(m) };
    });
    // Names go left and right in turn, and hide when they would cover each other.
    const place = () => { const used: number[][] = [], w = m.getContainer().clientWidth; tags.forEach((t, k) => { const p = m.project(t.at), l = t.s.offsetWidth, sides = k % 2 ? [-l - 12, 12] : [12, -l - 12]; const x = sides.find(x => { const b = [p.x + x, p.y - 13, p.x + x + l, p.y + 13]; return b[0] > 4 && b[2] < w - 4 && !used.some(u => b[0] < u[2] && b[2] > u[0] && b[1] < u[3] && b[3] > u[1]) && !!used.push(b); }); t.s.style.visibility = x === undefined ? 'hidden' : 'visible'; if (x !== undefined) t.s.style.translate = `${x}px -50%`; }); };
    m.on('move', place); m.on('idle', place); place();
    return () => { m.off('move', place); m.off('idle', place); tags.forEach(t => t.mark.remove()); };
  }, [pick, show, ready, camps, routes]);
  useEffect(() => { // the list under the view asks for a route to be shown
    const on = (e: Event) => {
      const i = (e as CustomEvent<number>).detail, r = routes[i]; setPick(i); setShow(true); setTurn(false);
      box.current?.scrollIntoView({ block: 'start' });
      mapRef.current?.easeTo({ ...home, bearing: (r.bearing + 180) % 360, zoom: back(lines[i]), duration: 1800 });
    };
    window.addEventListener('show-route', on); return () => window.removeEventListener('show-route', on);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routes]);
  useEffect(() => { // sun moves from east through south to west
    const m = mapRef.current; if (!m || !ready) return;
    m.setPaintProperty('shade', 'hillshade-illumination-direction', Math.round(90 + ((hour - 6) / 12) * 180));
  }, [hour, ready]);
  useEffect(() => { if (ready) mapRef.current?.setTerrain({ source: 'dem', exaggeration: scale }); }, [scale, ready]);
  useEffect(() => {
    if (!turn) return; let id = 0, last = performance.now();
    const step = (t: number) => { const m = mapRef.current; if (m) m.setBearing(m.getBearing() + (t - last) * 0.006); last = t; id = requestAnimationFrame(step); };
    id = requestAnimationFrame(step); return () => cancelAnimationFrame(id);
  }, [turn]);

  if (failed) return <><img src={`${BASE}/shots/${peak.slug}.jpg`} alt={`${peak.name} from the 3D terrain model${lines.length ? ', with its climbing lines' : ''}`} /><p className="note">{NO_3D}</p></>;
  return <>
    <div className="view"><div className="map" ref={box} role="region" aria-label={`3D view of ${peak.name}`} />{!ready && <p className="loading">Loading the mountain…</p>}</div>
    <div className="under">
      {lines.length > 0 && <div className="lines" role="group" aria-label="Climbing lines">{lines.map((_, i) => <button key={i} aria-pressed={show && pick === i} onClick={() => window.dispatchEvent(new CustomEvent('show-route', { detail: i }))}><i style={{ background: LINE[i % LINE.length] }} />{routes[i].name}</button>)}</div>}
      <div className="bar">
        <div role="group" aria-label="Surface">{(['natural', 'contours', 'heights'] as const).map(s => <button key={s} aria-pressed={surface === s} onClick={() => setSurface(s)}>{s[0].toUpperCase() + s.slice(1)}</button>)}</div>
        <label>Sunlight <input id="sun" type="range" min="7" max="17" step="0.5" value={hour} onChange={e => setHour(+e.target.value)} /><output>{Math.floor(hour)}:{hour % 1 ? '30' : '00'}</output></label>
        <label>Vertical <input id="scale" type="range" min="1" max="2" step="0.1" value={scale} onChange={e => setScale(+e.target.value)} /><output>{scale.toFixed(1)}×</output></label>
        <span>{lines.length > 0 && <button aria-pressed={show} onClick={() => setShow(!show)}>Lines</button>}
          <button aria-pressed={turn} onClick={() => setTurn(!turn)}>{turn ? 'Stop' : 'Turn'}</button>
          <button onClick={() => { setPick(null); mapRef.current?.easeTo(home); }}>Reset</button></span>
      </div>
      <p className="soft">{hint}{lines.length > 0 && ' Climbing lines are approximate and not for navigation.'}</p>
    </div>
  </>;
}
