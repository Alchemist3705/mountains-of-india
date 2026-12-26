import photosJson from '@/data/photos.json';
import { BASE } from '@/lib/data';
type Photo = { file: string; w: number; h: number; by: string; licence: string; licenceUrl: string; page: string; caption: string };
const photos = photosJson as Record<string, Photo[]>;
/** Real photographs, each with the credit its licence asks for. */
export default function Photos({ of, title }: { of: string; title?: string }) {
  const list = photos[of]; if (!list?.length) return null;
  return <section className="pad photos">{title && <h2>{title}</h2>}<div className={`n${Math.min(list.length, 3)}`}>{list.map(p => <figure key={p.file} style={{ flexGrow: p.w / p.h, flexBasis: `${(p.w / p.h) * 230}px` }}><img src={`${BASE}/photos/${p.file}`} width={p.w} height={p.h} alt={p.caption} loading="lazy" />
    <figcaption>{p.caption}<small><a href={p.page} target="_blank" rel="noreferrer">Photo: {p.by}</a>, {p.licenceUrl ? <a href={p.licenceUrl} target="_blank" rel="noreferrer">{p.licence}</a> : p.licence}</small></figcaption></figure>)}</div></section>;
}
