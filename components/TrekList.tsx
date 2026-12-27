'use client';
import Link from 'next/link';
import { useState } from 'react';
import { TIME, treks } from '@/lib/treks';
const states = [...new Set(treks.map(t => t.state))].sort();
export default function TrekList() {
  const [state, setState] = useState(''), [time, setTime] = useState(''), list = treks.filter(t => (!state || t.state === state) && (!time || t.time === time));
  return <><div className="filters"><label>State <select value={state} onChange={e => setState(e.target.value)}><option value="">All states</option>{states.map(s => <option key={s}>{s}</option>)}</select></label>
    <label>Time <select value={time} onChange={e => setTime(e.target.value)}><option value="">Any</option>{Object.entries(TIME).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label><p role="status" className="soft">{list.length} {list.length === 1 ? 'trek' : 'treks'}</p></div>
    {list.length ? <ul className="rows cols">{list.map(t => <li key={t.slug}><Link href={`/trek/${t.slug}/`}><b>{t.name}</b><span>{t.state}<br />{TIME[t.time]}</span></Link></li>)}</ul> : <p>No trek matches both choices. Set one of them back to all.</p>}</>;
}
