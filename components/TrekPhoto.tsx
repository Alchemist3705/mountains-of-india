'use client';
import { useEffect, useRef, useState } from 'react';
export type TrekPic = { base: string; name: string; h: number; by: string; licence: string; licenceUrl: string; page: string; caption: string };
/** A free photo shown straight from Wikimedia Commons. If it cannot load, it leaves no gap. */
export default function TrekPhoto({ p, small }: { p: TrekPic; small?: boolean }) {
  const [gone, setGone] = useState(false), img = useRef<HTMLImageElement>(null), at = (w: number) => `${p.base}/${w}px-${p.name}`;
  useEffect(() => { const i = img.current; if (i?.complete && !i.naturalWidth && i.currentSrc) setGone(true); }, []);
  if (gone) return small ? <span className="nopic" /> : null;
  const pic = <img ref={img} src={at(small ? 500 : 960)} {...(!small && { srcSet: `${at(500)} 500w, ${at(960)} 960w`, sizes: '(max-width:820px) 92vw, 340px' })} width={960} height={p.h} alt={small ? '' : p.caption} loading="lazy" decoding="async" onError={() => setGone(true)} />;
  return small ? pic : <figure className="trekpic">{pic}<figcaption>{p.caption}<small><a href={p.page} target="_blank" rel="noreferrer">Photo: {p.by}</a>, <a href={p.licenceUrl} target="_blank" rel="noreferrer">{p.licence}</a></small></figcaption></figure>;
}
