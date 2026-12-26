'use client';
import Link from 'next/link';
import { useState } from 'react';
import { climbing, STATUS } from '@/lib/climbing';
import { peaks, ranges } from '@/lib/data';
const sorted = [...peaks].sort((a, b) => b.height - a.height);
export default function PeakTable() {
  const [range, setRange] = useState(''), [status, setStatus] = useState('');
  const list = sorted.filter(p => (!range || p.range === range) && (!status || climbing[p.slug].status === status));
  return <><div className="filters"><label>Range <select value={range} onChange={e => setRange(e.target.value)}><option value="">All ranges</option>{ranges.map(r => <option key={r.slug} value={r.slug}>{r.name}</option>)}</select></label>
    <label>Access <select value={status} onChange={e => setStatus(e.target.value)}><option value="">Any</option>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label><p role="status" className="soft">{list.length} {list.length === 1 ? 'peak' : 'peaks'}</p></div>
    {list.length ? <table><thead><tr><th>Peak</th><th className="num">Height (m)</th><th>Access</th><th className="wide">State</th><th className="wide">First climbed</th></tr></thead><tbody>{list.map(p => <tr key={p.slug}><td><Link href={`/peak/${p.slug}/`}>{p.name}</Link></td><td className="num">{p.height.toLocaleString('en-IN')}</td><td><em className={climbing[p.slug].status}>{STATUS[climbing[p.slug].status]}</em></td><td className="wide">{p.state}</td><td className="wide">{p.firstClimbed ?? ''}</td></tr>)}</tbody></table> : <p>No peak matches both choices. Set one of them back to all.</p>}</>;
}
