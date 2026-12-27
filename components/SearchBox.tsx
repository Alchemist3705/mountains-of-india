'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { metres, ranges, search } from '@/lib/data';
import { hillHref, hills, nearHref, places, plain } from '@/lib/local';
import { treks } from '@/lib/treks';
import { subranges } from '@/lib/subranges';
type Hit = { href: string; name: string; note: string };
/** Finds ranges, peaks, small hills, towns and villages. */
export default function SearchBox() {
  const [q, setQ] = useState(''), [more, setMore] = useState<{ q: string; hits: Hit[] }>({ q: '', hits: [] }), router = useRouter(), text = q.trim().toLowerCase(), latest = useRef('');
  useEffect(() => {
    latest.current = text; if (text.length < 3) return;
    const wait = setTimeout(async () => {
      const k = plain(text), [h, p] = await Promise.all([hills().catch(() => []), places(text).catch(() => [])]); if (latest.current !== text) return;
      const starts = h.filter(x => !x.peak && plain(x.name).startsWith(k)).slice(0, 5), inside = starts.length < 5 ? h.filter(x => !x.peak && plain(x.name).includes(k) && !starts.includes(x)).slice(0, 5 - starts.length) : [];
      setMore({ q: text, hits: [...p.slice(0, 5).map(x => ({ href: nearHref(x), name: x.name, note: x.note })), ...[...starts, ...inside].map(x => ({ href: hillHref(x), name: x.name, note: metres(x.h) }))] });
    }, 180);
    return () => clearTimeout(wait);
  }, [text]);
  const found: Hit[] = text ? [
    ...treks.filter(t => t.name.toLowerCase().includes(text)).slice(0, 3).map(t => ({ href: `/trek/${t.slug}/`, name: t.name, note: 'Trek' })),
    ...ranges.filter(r => `${r.name} ${r.where}`.toLowerCase().includes(text)).slice(0, 3).map(r => ({ href: `/range/${r.slug}/`, name: r.name, note: 'Range' })),
    ...subranges.filter(r => r.name.toLowerCase().includes(text)).slice(0, 3).map(r => ({ href: `/subrange/${r.slug}/`, name: r.name, note: r.states })),
    ...search(q).slice(0, 4).map(p => ({ href: `/peak/${p.slug}/`, name: p.name, note: metres(p.height) })),
    ...(more.q === text ? more.hits : []),
  ].slice(0, 10) : [];
  const busy = text.length > 2 && more.q !== text;
  return <form className="search" role="search" onSubmit={e => { e.preventDefault(); if (found[0]) router.push(found[0].href); }}>
    <label htmlFor="q" className="sr">Search your village, a hill, a peak or a range</label>
    <input id="q" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Your village, a hill or a peak" autoComplete="off" />
    <button aria-label="Search"><svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="9.5" cy="9.5" r="6.5" /><path d="M14.5 14.5 20 20" /></svg></button>
    {text && <ul>{found.map(f => <li key={f.href}><Link href={f.href} onClick={() => setQ('')}><span>{f.name}</span><small>{f.note}</small></Link></li>)}{!found.length && <li className="none">{busy ? 'Looking…' : text.length < 3 ? 'Type three letters or more.' : 'No match. Try another spelling, or your nearest town.'}</li>}</ul>}
  </form>;
}
