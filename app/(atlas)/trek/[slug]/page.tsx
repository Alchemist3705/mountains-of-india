import type { Metadata } from 'next';
import Link from 'next/link';
import TrekPhoto, { type TrekPic } from '@/components/TrekPhoto';
import photosJson from '@/data/trek-photos.json';
import TrekFocus from '@/components/TrekFocus';
import { BASE, FIX, metres } from '@/lib/data';
import { TIME, trailFor, treks } from '@/lib/treks';
const photos = photosJson as Record<string, TrekPic[]>;
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => treks.map(t => ({ slug: t.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { slug } = await params, t = treks.find(x => x.slug === slug)!; return { title: `${t.name} trek`, description: `${t.name}, ${t.state}. ${t.walk}. ${t.text}` }; }
export default async function TrekPage({ params }: Props) {
  const { slug } = await params, i = treks.findIndex(x => x.slug === slug), t = treks[i], next = treks[(i + 1) % treks.length], before = treks[(i + treks.length - 1) % treks.length], trail = trailFor(slug);
  return <><TrekFocus x={t.x} y={t.y} name={t.name} trail={trail} /><p className="crumbs"><Link href="/treks/">Easy treks</Link></p><h1>{t.name}</h1><p>{t.text}</p>{photos[slug]?.[0] && <TrekPhoto p={photos[slug][0]} />}
    <dl><div><dt>Where</dt><dd>{t.area}, {t.state}</dd></div><div><dt>How hard</dt><dd>{t.level}</dd></div><div><dt>Time</dt><dd>{TIME[t.time]}</dd></div>{t.height && <div><dt>Height</dt><dd>About {metres(t.height)}</dd></div>}</dl>
    <h2>The walk</h2><ul className="plain"><li>{t.walk}.</li><li>{t.hours}.</li><li>Best time: {t.season}.</li></ul>
    {trail && <p>The red line on the map is the walking path, about {(trail.metres / 1000).toFixed(1)} km long. It starts at: {trail.start}. {trail.note}</p>}
    {photos[slug]?.[1] && <TrekPhoto p={photos[slug][1]} />}
    <h2>Before you go</h2><p>{t.rules}</p><ul className="plain">{t.know.map(k => <li key={k}>{k}</li>)}</ul>
    <p><a className="more" href={`https://www.google.com/maps/dir/?api=1&destination=${trail ? `${trail.line[0][1]},${trail.line[0][0]}` : encodeURIComponent(t.start)}`} target="_blank" rel="noreferrer">Directions to the start</a></p>
    <p className="apply"><a className="button" href={`${BASE}/contact/?plan=trek&place=${encodeURIComponent(t.name)}`}>Ask about this trek</a></p>
    <p className="soft small">Sources: {t.sources.map((s, k) => <span key={s.url}>{k > 0 && '; '}<a href={s.url} target="_blank" rel="noreferrer">{s.title}</a></span>)}. Read on 27 December 2026. Distances differ between guides, and rules change, so confirm them locally. {trail ? 'The path is drawn by volunteers on OpenStreetMap. We have not walked it, and trails move after landslides and snow. Use it to plan, not to find your way in bad light or mist.' : 'The map shows the place. It does not show the path.'} <a href={FIX} target="_blank" rel="noreferrer">Suggest a correction</a>.</p>
    <p className="pager"><Link href={`/trek/${before.slug}/`}>{before.name}</Link><Link href={`/trek/${next.slug}/`}>{next.name}</Link></p></>;
}
