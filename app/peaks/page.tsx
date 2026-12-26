import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer, Header } from '@/components/Chrome';
import { peaks, ranges } from '@/lib/data';
export const metadata: Metadata = { title: 'All peaks', description: 'Every peak in the atlas, highest first.' };
export default function Peaks() {
  return <><Header /><main className="page"><h1>All {peaks.length} peaks, highest first</h1><table><thead><tr><th>Peak</th><th className="num">Height (m)</th><th>State</th><th className="wide">Range</th></tr></thead><tbody>{[...peaks].sort((a, b) => b.height - a.height).map(p => <tr key={p.slug}><td><Link href={`/peak/${p.slug}/`}>{p.name}</Link></td><td className="num">{p.height.toLocaleString('en-IN')}</td><td>{p.state}</td><td className="wide">{ranges.find(r => r.slug === p.range)?.name}</td></tr>)}</tbody></table></main><Footer /></>;
}
