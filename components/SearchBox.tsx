'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { metres, ranges, search } from '@/lib/data';
export default function SearchBox() {
  const [q, setQ] = useState(''), router = useRouter(), text = q.trim().toLowerCase();
  const found = text ? [
    ...ranges.filter(r => `${r.name} ${r.where}`.toLowerCase().includes(text)).map(r => ({ href: `/range/${r.slug}/`, name: r.name, note: 'Range' })),
    ...search(q).map(p => ({ href: `/peak/${p.slug}/`, name: p.name, note: metres(p.height) })),
  ].slice(0, 6) : [];
  return <form className="search" role="search" onSubmit={e => { e.preventDefault(); if (found[0]) router.push(found[0].href); }}>
    <label htmlFor="q" className="sr">Search peaks, ranges and states</label>
    <input id="q" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search a peak, range or state" autoComplete="off" />
    <button aria-label="Search"><svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="9.5" cy="9.5" r="6.5" /><path d="M14.5 14.5 20 20" /></svg></button>
    {text && <ul>{found.length ? found.map(f => <li key={f.href}><Link href={f.href}><span>{f.name}</span><small>{f.note}</small></Link></li>) : <li className="none">No match. Try a state, such as Sikkim.</li>}</ul>}
  </form>;
}
