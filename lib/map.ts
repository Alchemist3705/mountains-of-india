import * as maplibregl from 'maplibre-gl';
import { BASE } from './data';
/** MapLibre does its heavy work in a separate file, copied to public/map by `npm run worker`. */
if (typeof window !== 'undefined') maplibregl.setWorkerUrl(`${location.origin}${BASE}/map/maplibre-worker.js`);
export default maplibregl;

/** Some browsers have no 3D graphics. There the map is left out and the rest of the page still works. */
export function canDraw() {
  try { const c = document.createElement('canvas'), g = c.getContext('webgl2'); g?.getExtension('WEBGL_lose_context')?.loseContext(); return !!g; } catch { return false; }
}
export const NO_3D = 'Still picture. This browser cannot draw 3D, so try Chrome or Safari on your phone to move around the mountain.';
