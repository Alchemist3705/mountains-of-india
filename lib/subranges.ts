import json from '@/data/subranges.json';
export type Top = [id: string, name: string, height: number, peak: string | 0, lon: number, lat: number];
export type Subrange = { slug: string; name: string; parent: string; states: string; text: string; facts: string[]; label: [number, number]; bounds: [number, number, number, number]; area: number; mean: number; count: number; top: Top[]; passes: [string, string, number][]; districts: string[]; sources?: { title: string; url: string }[]; checked?: 'full' | 'part' };
export const subranges = json as unknown as Subrange[];
export const within = (range: string) => subranges.filter(s => s.parent === range);
