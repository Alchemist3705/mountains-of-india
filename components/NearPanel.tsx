'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import HillRows, { type Row } from '@/components/HillRows';
import Listings from '@/components/Listings';
import Locate from '@/components/Locate';
import SearchBox from '@/components/SearchBox';
import { setAtlas } from '@/lib/atlas';
import { far, hills, km, toward, type Hill } from '@/lib/local';
import { subranges } from '@/lib/subranges';
/** The mountains around one village. */
export default function NearPanel() {
  const p = useSearchParams(), name = (p.get('n') ?? '').slice(0, 60), x = Number(p.get('x')), y = Number(p.get('y')), good = !!name && x > 60 && x < 100 && y > 5 && y < 39, you = name === 'you';
  const [got, setGot] = useState<{ key: string; rows: Row[]; big: Hill[]; sub?: string } | null>(null), [error, setError] = useState(false), key = `${x},${y}`;
  useEffect(() => {
    if (!good) return; let live = true; setAtlas({ focus: { kind: 'place', x, y, name: you ? 'You are here' : name } });
    hills().then(all => {
      if (!live) return; const here = { x, y }, near = all.map(h => ({ h, k: km(here, h) })).filter(a => a.k < 150).sort((a, b) => a.k - b.k), row = ({ h, k }: { h: Hill; k: number }) => ({ ...h, note: `${far(k)} ${toward(here, h)}` });
      const first = near.slice(0, 10), close = new Set(first.map(a => a.h.id)), big = near.filter(a => a.k < 80 && !close.has(a.h.id) && a.h.z <= 9).sort((a, b) => b.h.h - a.h.h).slice(0, 6);
      setGot({ key, rows: first.map(row), big: big.map(row) as unknown as Hill[], sub: near.find(a => a.h.sub)?.h.sub ?? undefined });
    }).catch(() => { if (live) setError(true); });
    return () => { live = false; };
  }, [good, x, y, name, you, key]);
  const sub = subranges.find(s => s.slug === got?.sub);
  return <><p className="crumbs"><Link href="/map/">Map</Link></p><h1>{good ? `Mountains near ${name}` : 'Mountains near you'}</h1><SearchBox />
    {!good ? <><p>Search for your village, or let the site find you.</p><Locate /></> : error ? <p>The list did not load. Check your connection and open the page again.</p> : !got || got.key !== key ? <p className="soft">Loading…</p> : <>
      {sub && <p>{you ? 'You are' : `${name} is`} closest to the <Link href={`/subrange/${sub.slug}/`}>{sub.name}</Link>. {sub.text}</p>}
      {got.rows.length ? <><h2>Closest first</h2><HillRows rows={got.rows} /></> : <p>There are no named hills within 150 km on our map.</p>}
      {got.big.length > 0 && <><h2>Higher ground within 80 km</h2><HillRows rows={got.big as unknown as Row[]} /></>}
      <Listings title="Guides and homestays near here" match={l => !!l.at && km({ x, y }, { x: l.at[0], y: l.at[1] }) < 40} />
      <p className="soft small">Distances are in a straight line. Many small hills are not named on any map yet. If yours is missing, tap a hill beside it and tell us.</p></>}</>;
}
