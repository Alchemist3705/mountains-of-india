import Link from 'next/link';
import { metres, type Peak } from '@/lib/data';
export default function PeakList({ peaks, note }: { peaks: Peak[]; note?: (p: Peak) => string }) {
  return <ul className="rows">{peaks.map(p => <li key={p.slug}><Link href={`/peak/${p.slug}/`}><b>{p.name}</b><span>{note ? note(p) : p.state}<br />{metres(p.height)}</span></Link></li>)}</ul>;
}
