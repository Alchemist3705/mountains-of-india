import Link from 'next/link';
import { metres } from '@/lib/data';
import { hillHref } from '@/lib/local';
export type Row = { id: string; name: string; h: number; peak?: string | null | 0; note?: string };
export default function HillRows({ rows }: { rows: Row[] }) {
  return <ul className="rows small-rows">{rows.map(r => <li key={r.id}><Link href={hillHref(r)}><b>{r.name}</b><span>{metres(r.h)}{r.note && <><br />{r.note}</>}</span></Link></li>)}</ul>;
}
