import Link from 'next/link';
import { metres, peaksIn, ranges } from '@/lib/data';
export default function RangeList() {
  return <ul className="rows">{ranges.map(r => { const t = peaksIn(r.slug)[0]; return <li key={r.slug}><Link href={`/range/${r.slug}/`}><b>{r.name}</b><span>{t ? <>{t.name}<br />{metres(t.height)}</> : <>Highest peak<br />being checked</>}</span></Link></li>; })}</ul>;
}
