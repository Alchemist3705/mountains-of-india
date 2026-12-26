import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer, Header } from '@/components/Chrome';
import { ranges } from '@/lib/data';
import { subranges, within } from '@/lib/subranges';
export const metadata: Metadata = { title: 'All ranges', description: 'The mountain ranges of India and the smaller ranges inside them.' };
export default function Ranges() {
  const groups = [...ranges.map(r => ({ key: r.slug, name: r.name, href: `/range/${r.slug}/` })), { key: 'other', name: 'Hills outside the big ranges', href: '' }];
  return <><Header /><main className="page"><h1>{subranges.length} ranges and hill groups</h1>{groups.map(g => <section key={g.key} className="group"><h2>{g.href ? <Link href={g.href}>{g.name}</Link> : g.name}</h2><ul className="rows cols small-rows">{within(g.key).map(s => <li key={s.slug}><Link href={`/subrange/${s.slug}/`}><b>{s.name}</b><span>{s.states}</span></Link></li>)}</ul></section>)}</main><Footer /></>;
}
