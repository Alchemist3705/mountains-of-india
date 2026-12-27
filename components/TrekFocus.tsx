'use client';
import { useEffect } from 'react';
import { setAtlas } from '@/lib/atlas';
/** Points the map beside the page at this trek. */
export default function TrekFocus({ x, y, name }: { x: number; y: number; name: string }) {
  useEffect(() => { setAtlas({ focus: { kind: 'place', x, y, name } }); }, [x, y, name]); return null;
}
