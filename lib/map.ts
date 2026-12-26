import * as maplibregl from 'maplibre-gl';
import { BASE } from './data';
/** MapLibre does its heavy work in a separate file, copied to public/map by `npm run worker`. */
if (typeof window !== 'undefined') maplibregl.setWorkerUrl(`${location.origin}${BASE}/map/maplibre-worker.js`);
export default maplibregl;
