import Link from 'next/link';
type Item = { when: string; text: string; kind: string; peak?: { slug: string; name: string } };
export default function Timeline({ events }: { events: Item[] }) {
  return <ol className="time">{events.map(e => <li key={e.when + e.text} className={e.kind}><b>{e.when}</b><p>{e.peak && <><Link href={`/peak/${e.peak.slug}/`}>{e.peak.name}</Link>. </>}{e.text}</p></li>)}</ol>;
}
