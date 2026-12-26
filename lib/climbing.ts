import climbingJson from '@/data/climbing.json';
import climbersJson from '@/data/climbers.json';
export type Route = { name: string; kind: string; bearing: number; km: number; first: string; note: string; standard: boolean };
export type Stop = [name: string, lat: number, lon: number];
export type Event = { date: string; text: string; kind: 'climb' | 'explore' | 'event' | 'loss' };
export type Climbing = {
  status: 'open' | 'ask' | 'restricted' | 'closed'; statusText: string; name: string | null; routes: Route[];
  access: { roadhead: Stop; stops: Stop[]; legs: string[] } | null; history: Event[]; trivia: string[]; sources: { title: string; url: string }[]; checked: string;
};
export type Climber = { name: string; years: string; text: string; peaks: string[] };
export const climbing = climbingJson as unknown as Record<string, Climbing>;
export const climbers = climbersJson as Climber[];
export const STATUS = { open: 'Open with a permit', ask: 'Special permission', restricted: 'Restricted area', closed: 'Closed' };
/** Line colours, in route order. Chosen to stand out on snow and rock. */
export const LINE = ['#d3341f', '#1257c4', '#8a2bb0'];
export const compass = (b: number) => ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(b / 45) % 8];
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const day = (d: string) => { const [y, m, n] = d.split('-'); return [n && +n, m && MONTH[+m - 1], y].filter(Boolean).join(' '); };
