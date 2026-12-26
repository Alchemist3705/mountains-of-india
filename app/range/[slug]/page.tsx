import type { Metadata } from 'next';
import Link from 'next/link';
import Ad from '@/components/Ad';
import { Header } from '@/components/Chrome';
import IndiaMap from '@/components/IndiaMap';
import PeakList from '@/components/PeakList';
import { peaksIn, ranges } from '@/lib/data';
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => ranges.map(r => ({ slug: r.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { slug } = await params, r = ranges.find(x => x.slug === slug)!; return { title: r.name, description: r.summary }; }
export default async function RangePage({ params }: Props) {
  const { slug } = await params, r = ranges.find(x => x.slug === slug)!, list = peaksIn(slug);
  return <div className="screen"><Header /><div className="split"><main className="stage"><IndiaMap range={slug} /></main><section className="panel">
    <Link href="/map/" className="more">All ranges</Link><h1>{r.name}</h1><p>{r.summary}</p><p className="soft">{r.where}</p>
    {list.length ? <PeakList peaks={list} /> : <p className="soft">Peak entries for this range are still being checked.</p>}
    <h2>Good to know</h2><ul className="plain">{r.facts.map(f => <li key={f}>{f}</li>)}</ul>
    <Ad topic={slug} /><p className="soft small">The orange line follows the crest approximately.</p></section></div></div>;
}
