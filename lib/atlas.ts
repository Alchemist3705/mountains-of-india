import { useSyncExternalStore } from 'react';
import type { Hill } from './local';
/** Shared between the map and the panel beside it. */
/** A walking path, from its start to its end. */
export type Trail = { start: string; end?: string; note?: string; metres: number; line: [number, number][] };
type Focus = { kind: 'hill' | 'place'; x: number; y: number; name: string; id?: string; trail?: Trail } | null;
type State = { focus: Focus; view: { zoom: number; hills: Hill[]; subs: string[] } };
let state: State = { focus: null, view: { zoom: 0, hills: [], subs: [] } };
const start = state, heard = new Set<() => void>();
export const setAtlas = (s: Partial<State>) => { state = { ...state, ...s }; heard.forEach(f => f()); };
export const useAtlas = () => useSyncExternalStore(f => { heard.add(f); return () => { heard.delete(f); }; }, () => state, () => start);
