import type { Metadata } from 'next';
import Link from 'next/link';
import Ad from '@/components/Ad';
import { within } from '@/lib/subranges';
import PeakList from '@/components/PeakList';
import blocks from '@/data/range-blocks.json';
import { metres, peaksIn, ranges } from '@/lib/data';
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => ranges.map(r => ({ slug: r.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { slug } = await params, r = ranges.find(x => x.slug === slug)!; return { title: r.name, description: r.summary }; }
export default async function RangePage({ params }: Props) {
  const { slug } = await params, r = ranges.find(x => x.slug === slug)!, list = peaksIn(slug);
  const b = blocks[slug as keyof typeof blocks], i = ranges.indexOf(r), next = ranges[(i + 1) % ranges.length], before = ranges[(i + ranges.length - 1) % ranges.length];
  return <><Link href="/map/" className="more">All ranges</Link><h1>{r.name}</h1><p>{r.summary}</p>
    <dl><div><dt>Where</dt><dd>{r.where}</dd></div><div><dt>Area shown</dt><dd>About {b.area.toLocaleString('en-IN')} sq km</dd></div><div><dt>Average height</dt><dd>{metres(b.mean)}</dd></div></dl>
    <h2>Ranges inside it</h2><ul className="rows small-rows">{within(slug).map(s => <li key={s.slug}><Link href={`/subrange/${s.slug}/`}><b>{s.name}</b><span>{s.count} named hills</span></Link></li>)}</ul>
    <h2>Main peaks</h2>{list.length ? <PeakList peaks={list} /> : <p className="soft">Peak entries for this range are still being checked.</p>}
    <h2>Good to know</h2><ul className="plain">{r.facts.map(f => <li key={f}>{f}</li>)}</ul>
    <Ad topic={slug} /><p className="soft small">Heights in the raised view are stretched about {Math.round(b.vex)} times, so the shape is easy to see. The edge of a range is our own reading of the land. Books draw it in different places.</p>
    <p className="pager"><Link href={`/range/${before.slug}/`}>{before.name}</Link><Link href={`/range/${next.slug}/`}>{next.name}</Link></p></>;
}
