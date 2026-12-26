import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer, Header } from '@/components/Chrome';
import Photos from '@/components/Photos';
import Timeline from '@/components/Timeline';
import { climbers, climbing, day } from '@/lib/climbing';
import { peaks } from '@/lib/data';
export const metadata: Metadata = { title: 'Climbers and history', description: 'The people and events that shaped climbing on India’s high peaks.' };
export default function Climbers() {
  const of = (slug: string) => peaks.find(p => p.slug === slug)!;
  const events = Object.entries(climbing).flatMap(([slug, c]) => c.history.map(e => ({ ...e, when: day(e.date), peak: { slug, name: of(slug).name } }))).sort((a, b) => a.date.localeCompare(b.date));
  return <><Header /><main className="page"><h1>Climbers and history</h1>
    <ul className="people grid">{climbers.map(c => <li key={c.name}><h2>{c.name}</h2>{c.years && <p className="soft small">{c.years}</p>}<p>{c.text}</p><p className="tags">{c.peaks.map(s => <Link key={s} href={`/peak/${s}/`}>{of(s).name}</Link>)}</p></li>)}</ul>
    <Photos of="history" title="From the great expeditions" />
    <h2 className="mid">The story so far</h2><p className="soft">First climbs, attempts, losses and changes in the rules, oldest first.</p><Timeline events={events} /></main><Footer /></>;
}
