'use client';
import Link from 'next/link';
import { useState } from 'react';
import { metres, peaks, type Peak } from '@/lib/data';
const by = (slug: string) => peaks.find(p => p.slug === slug)!;
/** Two different peaks, far enough apart in height that small disputes between sources cannot change the answer. */
function pair(): [Peak, Peak] {
  for (;;) { const a = peaks[Math.floor(Math.random() * peaks.length)], b = peaks[Math.floor(Math.random() * peaks.length)]; if (Math.abs(a.height - b.height) > 100) return [a, b]; }
}
export default function Quiz() {
  const [two, setTwo] = useState<[Peak, Peak]>([by('kamet'), by('kangchenjunga')]), [pick, setPick] = useState<Peak | null>(null), [score, setScore] = useState({ right: 0, asked: 0 });
  const top = two[0].height > two[1].height ? two[0] : two[1], other = top === two[0] ? two[1] : two[0];
  const answer = (p: Peak) => { if (pick) return; setPick(p); setScore(s => ({ right: s.right + (p === top ? 1 : 0), asked: s.asked + 1 })); };
  return <section id="quiz" className="pad quiz"><h2>Which is higher?</h2>
    <div className="choices">{two.map(p => <button key={p.slug} onClick={() => answer(p)} aria-disabled={!!pick} className={pick ? (p === top ? 'right' : p === pick ? 'wrong' : '') : ''}>{p.name}</button>)}</div>
    <p role="status">{pick ? `${pick === top ? 'Correct.' : 'Not quite.'} ${top.name} is ${metres(top.height)} and ${other.name} is ${metres(other.height)}.` : 'Tap the one you think is higher.'}</p>
    {pick && <p className="after"><button className="solid" onClick={() => { setTwo(pair()); setPick(null); }}>Next pair</button><Link href={`/peak/${top.slug}/`}>See {top.name}</Link><span>{score.right} of {score.asked} right</span></p>}
  </section>;
}
