import Link from 'next/link';
import ApproachMap from '@/components/ApproachMap';
import ShowRoute from '@/components/ShowRoute';
import Timeline from '@/components/Timeline';
import { climbers, compass, day, isWalk, LINE, STATUS, type Climbing } from '@/lib/climbing';
import { FIX, metres, type Peak } from '@/lib/data';
/** The climbing guide on a peak page. */
export default function Climb({ peak, c, has3d }: { peak: Peak; c: Climbing; has3d: boolean }) {
  const people = climbers.filter(x => x.peaks.includes(peak.slug)), a = c.access;
  const drive = a && `https://www.google.com/maps/dir/?api=1&origin=${a.stops[0][1]},${a.stops[0][2]}&destination=${a.roadhead[1]},${a.roadhead[2]}`;
  return <>
    <section className="pad status"><h2><em className={c.status}>{STATUS[c.status]}</em></h2><p>{c.statusText}</p>{!isWalk(c) && <Link href="/permits/" className="more">How permits work</Link>}</section>
    {c.routes.length > 0 && <section className="pad block"><h2>Climbing lines</h2>
      <ol className="routes">{c.routes.map((r, i) => <li key={r.name}><i style={{ background: LINE[i % LINE.length] }} /><h3>{r.name}</h3><p>{r.note}</p>
        <p className="soft small">{`From the ${compass(r.bearing)}. ${/^\d/.test(r.first) ? `First climbed ${r.first}` : 'First climb: date to be checked'}.${r.standard ? ' The usual line on this mountain.' : ''}`}</p>
        {r.camps && <><ul className="camps">{r.camps.map(k => <li key={k.name}>{k.name}<b>{metres(k.height)}</b></li>)}</ul><p className="soft small">Camps from <a href={r.campSource!.url} target="_blank" rel="noreferrer">{r.campSource!.title}</a></p></>}{has3d && <ShowRoute i={i} name={r.name} />}</li>)}</ol>
      <p className="soft small wide-text">The lines in 3D are approximate. A computer draws each one along the ridge or face named in the climbing records. They show which side a route takes, not where to put your feet. {c.routes.some(r => r.camps) && 'Camps are marked where the line reaches the height given by a past expedition. Teams choose their own places, and heights differ between reports.'}</p></section>}
    {a && <section className="pad two block"><div><h2>Getting there</h2><ol className="legs">{a.legs.map(l => <li key={l}>{l}</li>)}</ol>
      <a className="more" href={drive!} target="_blank" rel="noreferrer">Road directions in Google Maps</a></div>
      <figure className="approach"><ApproachMap peak={peak} stops={a.stops} /><figcaption className="soft small">The line joins the main stops. It does not trace the road or trail.</figcaption></figure></section>}
    <section className={`pad block facts${c.history.length ? ' two' : ''}`}>{c.history.length > 0 && <div><h2>History</h2><Timeline events={c.history.map(e => ({ ...e, when: day(e.date) }))} /></div>}
      <div>{people.length > 0 && <><h2>Climbers</h2><ul className="people">{people.map(x => <li key={x.name}><h3>{x.name}</h3><p>{x.text}</p></li>)}</ul></>}
        {(c.name || c.trivia.length > 0) && <><h2>Good to know</h2><ul className="people">{c.name && <li><p>The name: {c.name}</p></li>}{c.trivia.map(t => <li key={t}><p>{t}</p></li>)}</ul></>}</div></section>
    <p className="pad soft small sources">{c.sources.length ? 'Sources: ' : 'This page is a first draft from general knowledge and has not been checked against a source yet'}{c.sources.map((s, i) => <span key={s.url}>{i > 0 && '; '}<a href={s.url} target="_blank" rel="noreferrer">{s.title}</a></span>)}. Written {day(c.checked)}. {isWalk(c) ? 'Confirm entry rules locally before you travel.' : 'Some dates still need a second source. Confirm access and rules with the Indian Mountaineering Foundation.'} <a href={FIX} target="_blank" rel="noreferrer">Suggest a correction</a>.</p>
  </>;
}
