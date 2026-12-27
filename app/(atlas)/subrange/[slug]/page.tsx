import type { Metadata } from 'next';
import Link from 'next/link';
import HillRows from '@/components/HillRows';
import Listings from '@/components/Listings';
import { BASE, FIX, metres, ranges } from '@/lib/data';
import { subranges, within } from '@/lib/subranges';
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => subranges.map(s => ({ slug: s.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { slug } = await params, s = subranges.find(x => x.slug === slug)!; return { title: s.name, description: `${s.text} ${s.states}.` }; }
export default async function Subrange({ params }: Props) {
  const { slug } = await params, s = subranges.find(x => x.slug === slug)!, r = ranges.find(x => x.slug === s.parent), all = within(s.parent), i = all.indexOf(s), next = all[(i + 1) % all.length], before = all[(i + all.length - 1) % all.length];
  return <><p className="crumbs"><Link href="/map/">Map</Link>{r ? <Link href={`/range/${r.slug}/`}>{r.name}</Link> : <Link href="/ranges/">Other hills</Link>}</p><h1>{s.name}</h1><p>{s.text}</p><ul className="plain">{s.facts.map(f => <li key={f}>{f}</li>)}</ul>
    <dl><div><dt>Where</dt><dd>{s.states}</dd></div>{s.districts.length > 0 && <div><dt>Districts</dt><dd>{s.districts.slice(0, 6).join(', ')}</dd></div>}<div><dt>Area shown</dt><dd>About {s.area.toLocaleString('en-IN')} sq km</dd></div><div><dt>Average height</dt><dd>{metres(s.mean)}</dd></div><div><dt>Named hills on our map</dt><dd>{s.count}</dd></div></dl>
    {s.top.length > 0 && <><h2>Highest named hills</h2><HillRows rows={s.top.map(t => ({ id: t[0], name: t[1], h: t[2], peak: t[3] }))} /></>}
    {s.passes.length > 0 && <><h2>Passes</h2><HillRows rows={s.passes.map(t => ({ id: t[0], name: t[1], h: t[2] }))} /></>}
    <p className="apply"><a className="button" href={`${BASE}/contact/?plan=trek&place=${encodeURIComponent(s.name)}`}>Ask about a trek here</a></p>
    <Listings title="Guides and homestays" match={l => !!l.subranges?.includes(slug)} />
    <p className="soft small">Zoom in on the map to see every named hill and the villages around it. Names on open maps are patchy, so some well-known hills may still be missing.</p>
    <p className="soft small">{s.sources ? <>Sources: {s.sources.map((x, k) => <span key={x.url}>{k > 0 && '; '}<a href={x.url} target="_blank" rel="noreferrer">{x.title}</a></span>)}. Read on 26 December 2026.{s.checked === 'part' && ' Some details still need a source.'}</> : 'The description is a first draft and has not been checked against a source yet.'} <a href={FIX} target="_blank" rel="noreferrer">Suggest a correction</a>.</p>
    <p className="pager"><Link href={`/subrange/${before.slug}/`}>{before.name}</Link><Link href={`/subrange/${next.slug}/`}>{next.name}</Link></p></>;
}
