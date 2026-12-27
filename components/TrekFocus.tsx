'use client';
import { useEffect } from 'react';
import { setAtlas, type Trail } from '@/lib/atlas';
/** Points the map beside the page at this trek, and hands it the walking path. */
export default function TrekFocus({ x, y, name, trail }: { x: number; y: number; name: string; trail?: Trail }) {
  useEffect(() => { setAtlas({ focus: { kind: 'place', x, y, name, trail } }); }, [x, y, name, trail]); return null;
}
