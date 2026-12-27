import climbingJson from '@/data/climbing.json';
import climbersJson from '@/data/climbers.json';
export type Route = { name: string; kind: string; bearing: number; km: number; first: string; note: string; standard: boolean; camps?: { name: string; height: number }[]; campSource?: { title: string; url: string } };
export type Stop = [name: string, lat: number, lon: number];
export type Event = { date: string; text: string; kind: 'climb' | 'explore' | 'event' | 'loss' };
export type Climbing = {
  status: 'open' | 'check' | 'ask' | 'restricted' | 'closed' | 'trek' | 'visit'; season: string; statusText: string; name: string | null; routes: Route[];
  access: { roadhead: Stop; stops: Stop[]; legs: string[] } | null; history: Event[]; trivia: string[]; sources: { title: string; url: string }[]; checked: string;
};
export type Climber = { name: string; years: string; text: string; peaks: string[] };
export const climbing = climbingJson as unknown as Record<string, Climbing>;
export const climbers = climbersJson as Climber[];
export const STATUS = { open: 'Open with a permit', check: 'Permit needed', ask: 'Special permission', restricted: 'Restricted area', closed: 'Closed', trek: 'Trek', visit: 'Easy visit' };
/** Hills reached by a path or a road, with no expedition permit. */
export const isWalk = (c?: Climbing) => c?.status === 'trek' || c?.status === 'visit';
/** Line colours, in route order. Chosen to stand out on snow and rock. */
export const LINE = ['#d3341f', '#1257c4', '#8a2bb0', '#0b7a5b'];
export const compass = (b: number) => ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(b / 45) % 8];
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const day = (d: string) => { const [y, m, n] = d.split('-'); return [n && +n, m && MONTH[+m - 1], y].filter(Boolean).join(' '); };
/** Closed peaks, and those in military areas. The site does not offer to arrange climbs there. */
export const notOpen = (slug: string) => climbing[slug]?.status === 'closed' || /not open for ordinary climbing/.test(climbing[slug]?.statusText ?? '');
