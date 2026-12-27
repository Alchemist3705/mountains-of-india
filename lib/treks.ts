import json from '@/data/treks.json';
import paths from '@/data/trails.json';
import type { Trail } from './atlas';
/** Short walks for everyone. `time`: half a day, one day, or more than one day. */
export type Trek = { slug: string; name: string; state: string; area: string; x: number; y: number; height: number | null; level: string; time: 'half' | 'day' | 'days'; walk: string; hours: string; season: string; start: string; text: string; know: string[]; rules: string; sources: { title: string; url: string }[] };
export const treks = json as Trek[];
export const TIME = { half: 'Half a day', day: 'One day', days: 'Two days or more' };
/** Paths from OpenStreetMap. Kept apart, so only the trek page loads them. */
export const trailFor = (slug: string) => (paths as unknown as Record<string, Trail | undefined>)[slug];
