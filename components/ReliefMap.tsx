import Link from 'next/link';
import { BASE, peaks } from '@/lib/data';
// Position of the white relief picture: 66.3 E, 37.9 N at its inner top-left corner.
const spot = (lon: number, lat: number) => ({ left: `${(260 + (lon - 66.3) * 65.015) / 26.2}%`, top: `${(260 + (37.9 - lat) * 70) / 27.8}%` });
const labels: Record<string, string> = { 'saltoro-kangri': 'far', 'nanda-devi': 'near', kangchenjunga: 'up', 'guru-shikhar': 'left', anamudi: 'left' };
export default function ReliefMap() {
  return <div className="relief"><img src={`${BASE}/map/relief-white.webp`} width={2620} height={2780} alt="White relief model of India" loading="lazy" />
    {Object.entries(labels).map(([slug, side]) => { const p = peaks.find(x => x.slug === slug)!; return <Link key={slug} href={`/peak/${slug}/`} className={`dot ${side}`} style={spot(p.lon, p.lat)}><span>{p.name}</span></Link>; })}</div>;
}
