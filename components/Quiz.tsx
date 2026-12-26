'use client';
import Link from 'next/link';
import { useState } from 'react';
import { metres, peaks, type Peak } from '@/lib/data';
const by = (slug: string) => peaks.find(p => p.slug === slug)!, any = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const climbed = peaks.filter(p => p.firstClimbed);
type Q = { kind: 'height' | 'year'; two: [Peak, Peak] };
/** Two different peaks, far enough apart that small disputes between sources cannot change the answer. */
function next(last: Q['kind']): Q {
  const kind = last === 'height' ? 'year' : 'height';
  for (;;) { const a = any(kind === 'year' ? climbed : peaks), b = any(kind === 'year' ? climbed : peaks); if (kind === 'year' ? Math.abs(a.firstClimbed! - b.firstClimbed!) > 1 : Math.abs(a.height - b.height) > 100) return { kind, two: [a, b] }; }
}
export default function Quiz() {
  const [q, setQ] = useState<Q>({ kind: 'height', two: [by('kamet'), by('kangchenjunga')] }), [pick, setPick] = useState<Peak | null>(null), [score, setScore] = useState({ right: 0, asked: 0 });
  const [a, b] = q.two, high = q.kind === 'height', top = (high ? a.height > b.height : a.firstClimbed! < b.firstClimbed!) ? a : b, other = top === a ? b : a;
  const answer = (p: Peak) => { if (pick) return; setPick(p); setScore(s => ({ right: s.right + (p === top ? 1 : 0), asked: s.asked + 1 })); };
  return <section id="quiz" className="pad quiz"><h2>{high ? 'Which is higher?' : 'Which was climbed first?'}</h2>
    <div className="choices">{q.two.map(p => <button key={p.slug} onClick={() => answer(p)} aria-disabled={!!pick} className={pick ? (p === top ? 'right' : p === pick ? 'wrong' : '') : ''}>{p.name}</button>)}</div>
    <p role="status">{pick ? `${pick === top ? 'Correct.' : 'Not quite.'} ${high ? `${top.name} is ${metres(top.height)} and ${other.name} is ${metres(other.height)}.` : `${top.name} was first climbed in ${top.firstClimbed} and ${other.name} in ${other.firstClimbed}.`}` : 'Tap your answer.'}</p>
    {pick && <p className="after"><button className="solid" onClick={() => { setQ(next(q.kind)); setPick(null); }}>Next question</button><Link href={`/peak/${top.slug}/`}>See {top.name}</Link><span>{score.right} of {score.asked} right</span></p>}
  </section>;
}
