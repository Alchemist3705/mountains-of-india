'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import HillRows, { type Row } from '@/components/HillRows';
import SearchBox from '@/components/SearchBox';
import { setAtlas } from '@/lib/atlas';
import { FIX, metres, ranges } from '@/lib/data';
import { detail, far, hills, km, nearHref, toward, type Detail, type Hill } from '@/lib/local';
import { subranges } from '@/lib/subranges';
/** Everything known about one hill, put into words from the map data. */
export default function HillPanel() {
  const id = useSearchParams().get('id'), [got, setGot] = useState<{ id: string | null; hill?: Hill; d?: Detail; around?: Row[]; error?: string }>({ id: null });
  useEffect(() => {
    let live = true; if (!id) return;
    hills().then(async all => {
      const hill = all.find(h => h.id === id); if (!hill) { if (live) setGot({ id, error: 'We could not find that hill. Search for it by name.' }); return; }
      const d = await detail(hill); if (!live) return;
      const around = all.filter(h => h !== hill && Math.abs(h.x - hill.x) < 0.5 && Math.abs(h.y - hill.y) < 0.5).map(h => ({ h, k: km(hill, h) })).sort((a, b) => a.k - b.k).slice(0, 7).map(({ h, k }) => ({ ...h, note: `${far(k)} ${toward(hill, h)}` }));
      setGot({ id, hill, d, around }); setAtlas({ focus: { kind: 'hill', x: hill.x, y: hill.y, name: hill.name, id } }); document.title = `${hill.name}, ${metres(hill.h)} | Mountains of India`;
    }).catch(() => { if (live) setGot({ id, error: 'The details did not load. Check your connection and open the page again.' }); });
    return () => { live = false; };
  }, [id]);
  if (!id || got.error) return <><h1>Find a hill</h1><p>{got.error ?? 'Search for a hill, or tap one on the map.'}</p><SearchBox /></>;
  const { hill, d } = got; if (got.id !== id || !hill || !d) return <p className="soft">Loading…</p>;
  const sub = subranges.find(s => s.slug === hill.sub), range = ranges.find(r => r.slug === sub?.parent), v = d.near[0], many = hill.type === 'hills';
  const kind = hill.type === 'pass' ? 'mountain pass' : hill.type === 'ridge' ? 'ridge' : many ? 'group of hills' : hill.h > 2500 || d.rise > 900 ? 'mountain' : 'hill';
  const size = d.rise > 900 ? 'It towers' : d.rise > 350 ? 'It stands high' : 'It rises';
  return <><p className="crumbs"><Link href="/map/">Map</Link>{range && <Link href={`/range/${range.slug}/`}>{range.name}</Link>}{sub && <Link href={`/subrange/${sub.slug}/`}>{sub.name}</Link>}</p>
    <h1>{hill.name}</h1>{(d.nat || d.alt) && <p className="local">{[d.nat, d.alt].filter(Boolean).join(', ')}</p>}
    <p>{hill.name} is a {kind}{d.dis ? ` in ${d.dis} district, ${d.st}` : ''}{sub ? <>, in the <Link href={`/subrange/${sub.slug}/`}>{sub.name}</Link></> : ''}. {hill.type !== 'pass' && d.rise > 30 && `${size}, with its top about ${metres(d.rise)} above the low ground around it. `}{v && `The nearest place on our map is ${v[0]}, ${far(v[1])} to the ${v[2]}.`}</p>
    <dl><div><dt>Height</dt><dd>{metres(hill.h)}</dd></div>{hill.type !== 'pass' && <div><dt>Rises above the land by</dt><dd>{metres(d.rise)}</dd></div>}<div><dt>Nearest town</dt><dd>{d.town[0]}, {d.town[1]} km</dd></div><div><dt>Position</dt><dd>{hill.y.toFixed(3)}° N, {hill.x.toFixed(3)}° E</dd></div></dl>
    <p><a className="more" href={`https://www.google.com/maps/dir/?api=1&destination=${hill.y},${hill.x}`} target="_blank" rel="noreferrer">Directions in Google Maps</a></p>
    <h2>Villages around it</h2><ul className="rows small-rows">{d.near.map(n => <li key={n[0]}><Link href={nearHref({ name: n[0], ...offset(hill, n[1], n[2]) })}><b>{n[0]}{n[3] && <small> {n[3]}</small>}</b><span>{far(n[1])} {n[2]}{hill.h - n[4] > 20 && n[4] > 0 && <><br />the top is {metres(hill.h - n[4])} higher</>}</span></Link></li>)}</ul>
    {got.around!.length > 0 && <><h2>Hills nearby</h2><HillRows rows={got.around!} /></>}
    {d.up && <p>The nearest higher summit is <Link href={`/hill/?id=${d.up[0]}`}>{d.up[1]}</Link>, {metres(d.up[4])}, {far(d.up[2])} to the {d.up[3]}.</p>}
    <h2>Do you live near it?</h2><p>Tell us its local name, its stories, its temple or its trails, and we will add them.</p><p><a className="more" target="_blank" rel="noreferrer" href={`${FIX}?${new URLSearchParams({ title: `About ${hill.name} (${id})`, body: `Hill: ${hill.name}, ${d.dis}, ${d.st}\nLocal name:\nWhat people should know:\n` })}`}>Tell us about {hill.name}</a></p>
    <p className="soft small">{d.hs ? 'Height as recorded on OpenStreetMap.' : 'Height measured from satellite terrain data, so it can be some metres off.'} Name from {id.startsWith('o') ? 'OpenStreetMap contributors' : 'GeoNames'}. The newest districts may be missing.{d.w && <> <a href={`https://${d.w.split(':')[0]}.wikipedia.org/wiki/${encodeURIComponent(d.w.split(':').slice(1).join(':'))}`} target="_blank" rel="noreferrer">Read more on Wikipedia</a>.</>}</p></>;
}
/** A point the given distance and direction away, close enough to open the right part of the map. */
function offset(h: Hill, k: number, dir: string) { const a = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'].indexOf(dir) * (Math.PI / 4); return { x: h.x + (k * Math.sin(a)) / (111.32 * Math.cos((h.y * Math.PI) / 180)), y: h.y + (k * Math.cos(a)) / 110.57 }; }
