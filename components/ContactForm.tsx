'use client';
import { useEffect, useState } from 'react';
type Props = { email: string; places: string[]; closed: string[] };
const EMPTY = { place: '', plan: 'Climb to the top', when: '', people: '', from: '', experience: '', name: '', phone: '', message: '' };
/** Turns the answers into an email in the visitor's own mail. Nothing is sent or kept by this site. */
export default function ContactForm({ email, places, closed }: Props) {
  const [f, setF] = useState(EMPTY), [share, setShare] = useState(false), [said, setSaid] = useState('');
  useEffect(() => { const q = new URLSearchParams(location.search), p = q.get('place')?.slice(0, 80) ?? '', trek = q.get('plan') === 'trek' || closed.includes(p); if (p || trek) setF(o => ({ ...o, place: p, ...(trek && { plan: 'Go on a trek' }) })); }, [closed]);
  const set = (k: keyof typeof EMPTY) => (e: { target: { value: string } }) => { setSaid(''); setF({ ...f, [k]: e.target.value }); };
  const shut = closed.includes(f.place.trim()), subject = `${f.plan}${f.place.trim() ? `: ${f.place.trim()}` : ''}`;
  const body = [['Mountain or place', f.place], ['I want to', f.plan], ['When', f.when], ['People', f.people], ['Coming from', f.from], ['Experience', f.experience], ['Name', f.name], ['Mobile number', f.phone], ['You may share this with a trekking company', share ? 'Yes' : 'No, ask me first']].filter(x => x[1].trim()).map(x => `${x[0]}: ${x[1].trim()}`).join('\n') + (f.message.trim() ? `\n\n${f.message.trim()}` : '') + '\n';
  const q = encodeURIComponent, mail = `mailto:${email}?subject=${q(subject)}&body=${q(body.replace(/\n/g, '\r\n'))}`, gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${q(email)}&su=${q(subject)}&body=${q(body)}`;
  const copy = async () => { try { await navigator.clipboard.writeText(`To: ${email}\nSubject: ${subject}\n\n${body}`); setSaid(`Copied. Paste it into an email to ${email}.`); } catch { setSaid(`Copying did not work. Please write to ${email}.`); } };
  return <form className="ask" onSubmit={e => e.preventDefault()}>
    <label>Mountain or place<input list="places" value={f.place} onChange={set('place')} maxLength={80} autoComplete="off" /></label><datalist id="places">{places.map(p => <option key={p} value={p} />)}</datalist>
    {shut && <p className="shut" role="status">{f.place.trim()} is not open for ordinary climbing. You can still ask about a trek in the region, or about a peak that is open.</p>}
    <label>What do you want to do?<select value={f.plan} onChange={set('plan')}>{!shut && <option>Climb to the top</option>}<option>Go on a trek</option><option>Find a guide</option><option>School or college visit</option><option>Correct a mistake</option><option>Something else</option></select></label>
    <div className="pair"><label>When<input value={f.when} onChange={set('when')} maxLength={60} placeholder="May 2027" /></label><label>How many people<input value={f.people} onChange={set('people')} maxLength={20} inputMode="numeric" /></label></div>
    <div className="pair"><label>Your name<input value={f.name} onChange={set('name')} maxLength={80} autoComplete="name" /></label><label>Mobile number (optional)<input type="tel" value={f.phone} onChange={set('phone')} maxLength={20} autoComplete="tel" placeholder="+91" /></label></div>
    <div className="pair"><label>Your town or city<input value={f.from} onChange={set('from')} maxLength={80} /></label><label>Experience<select value={f.experience} onChange={set('experience')}><option value="">Choose one</option><option>New to trekking</option><option>I have done a few treks</option><option>I have climbed above 5,000 m</option><option>I have done a mountaineering course</option></select></label></div>
    <label>Your message<textarea rows={5} value={f.message} onChange={set('message')} maxLength={1000} /></label>
    <label className="tick"><input type="checkbox" checked={share} onChange={e => setShare(e.target.checked)} />You may share my message with a trekking company that can help</label>
    <p>These buttons open your email with everything filled in. Check it there, then press Send.</p>
    <p className="apply"><a className="button" href={mail}>Open my email app</a><a className="button second" href={gmail} target="_blank" rel="noreferrer">Open Gmail</a><button type="button" className="button second" onClick={copy}>Copy message</button></p>
    <p role="status" className="soft">{said}</p>
  </form>;
}
