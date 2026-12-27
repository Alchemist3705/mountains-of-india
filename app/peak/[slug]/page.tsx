import type { Metadata } from 'next';
import Link from 'next/link';
import Ad from '@/components/Ad';
import { Footer, Header } from '@/components/Chrome';
import IndiaMap from '@/components/IndiaMap';
import Photos from '@/components/Photos';
import PeakList from '@/components/PeakList';
import PeakView from '@/components/PeakView';
import { BASE, distanceKm, metres, peaks, ranges, SITE } from '@/lib/data';
import { climbing, notOpen } from '@/lib/climbing';
import Climb from '@/components/Climb';
import Listings from '@/components/Listings';
import { linesFor, terrainFor } from '@/lib/terrain';
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => peaks.map(p => ({ slug: p.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { slug } = await params, p = peaks.find(x => x.slug === slug)!; return { title: `${p.name}, ${metres(p.height)}`, description: `${p.name} in ${p.state}. ${p.summary}`, ...(terrainFor(slug) && { openGraph: { title: `${p.name}, ${metres(p.height)}`, description: 'Climbing lines, approach, permits and history, with a 3D view.', images: [`${SITE}/shots/${slug}.jpg`] } }) }; }
export default async function PeakPage({ params }: Props) {
  const { slug } = await params, p = peaks.find(x => x.slug === slug)!, r = ranges.find(x => x.slug === p.range)!, terrain = terrainFor(slug), c = climbing[slug], model = linesFor(slug).height, [lon, lat] = linesFor(slug).top ?? [p.lon, p.lat];
  const near = peaks.filter(x => x !== p).sort((a, b) => distanceKm(p, a) - distanceKm(p, b)).slice(0, 3);
  const rank = peaks.filter(x => x.height > p.height).length + 1;
  return <><main><section className={`peak${terrain || p.height > 5000 ? '' : ' onmap'}`}>
    {terrain ? <PeakView peak={p} terrain={terrain} routes={c?.routes} {...linesFor(slug)} /> : p.height > 5000 ? <img src={`${BASE}/art/ridge.jpg`} alt="" /> : <IndiaMap range={p.range} />}
    <Header over /><div className="title"><h1>{p.name}</h1><p>{metres(p.height)}</p></div>
    {!terrain && <p className="note">{p.height > 5000 ? `Artwork, not ${p.name}. ` : ''}The 3D view of {p.name} is being prepared.</p>}
  </section>
  <section id="about" className="pad two facts"><div><p className="story">{p.summary}</p><p><Link href={`/range/${r.slug}/`} className="more">Explore the {r.name}</Link></p><p className="apply"><a className="button" href={`${BASE}/contact/?place=${encodeURIComponent(p.name)}`}>{notOpen(slug) ? 'Ask us about this mountain' : c?.status === 'trek' || c?.status === 'visit' ? 'Ask about a trip here' : 'Ask about climbing this peak'}</a></p></div>
    <dl><div><dt>State</dt><dd>{p.state}</dd></div><div><dt>Range</dt><dd>{r.name}</dd></div><div><dt>Position</dt><dd>{lat.toFixed(3)}° N, {lon.toFixed(3)}° E</dd></div>{p.firstClimbed && <div><dt>First climbed</dt><dd>{p.firstClimbed}</dd></div>}<div><dt>Rank in this atlas</dt><dd>{rank} of {peaks.length}</dd></div>{c && <div><dt>Best months</dt><dd>{c.season}</dd></div>}<div><dt>Height from</dt><dd>{p.heightSource}</dd></div>{model && <div><dt>Our 3D model reads</dt><dd>{metres(model)}</dd></div>}</dl></section>
  <Photos of={slug} />
  {c ? <Climb peak={p} c={c} has3d={!!terrain && linesFor(slug).lines.length > 0} /> : p.height > 5000 && <section className="pad"><p className="soft">The climbing guide for {p.name} is still being researched.</p></section>}
  <section className="pad two facts"><div><h2>Nearby</h2><PeakList peaks={near} note={x => `${Math.round(distanceKm(p, x))} km away`} /></div><div>{c?.status !== 'closed' && <Listings title="Guides for this peak" match={l => !!l.peaks?.includes(slug)} />}<Ad topic={p.range} /></div></section>
  {terrain && <p className="pad soft small">3D terrain produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.</p>}</main><Footer /></>;
}
