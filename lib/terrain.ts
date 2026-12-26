import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
export type Terrain = { minzoom: number; maxzoom: number; bounds: [number, number, number, number]; low: number; high: number };
/** Read at build time. Null until scripts/build_terrain.py has been run for this peak. */
export function terrainFor(slug: string): Terrain | null {
  const f = join(process.cwd(), 'public/terrain', slug, 'terrain.json');
  return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null;
}
/** The highest point of the 3D model, and approximate climbing lines from scripts/build_routes.py, in the same order as the routes in data/climbing.json. */
export function linesFor(slug: string): { top: [number, number] | null; height: number | null; lines: [number, number][][]; camps?: { name: string; height: number; at: [number, number] }[][] } {
  const f = join(process.cwd(), 'public/terrain', slug, 'routes.json');
  return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : { top: null, height: null, lines: [] };
}
