import { listings, type Listing } from '@/lib/listings';
const KIND = { company: 'Trekking company', guide: 'Local guide', homestay: 'Homestay' };
/** Guides and homestays for one place. Shows nothing until somebody is listed there. */
export default function Listings({ title, match }: { title: string; match: (l: Listing) => boolean }) {
  const found = listings.filter(match); if (!found.length) return null;
  return <><h2>{title}</h2><ul className="people listings">{found.map(l => <li key={l.name}><h3>{l.name}</h3><p className="soft small">{KIND[l.kind]}. {l.paid ? 'Paid listing' : 'Free listing'}</p><p>{l.text}</p><p>{l.url && <a className="more" href={l.url} target="_blank" rel="sponsored nofollow noreferrer">Website</a>} {l.phone && <a className="more" href={`tel:${l.phone}`}>{l.phone}</a>}</p></li>)}</ul><p className="soft small">We ask to see registration papers, but we do not run these trips. Check insurance and permits yourself before you pay.</p></>;
}
