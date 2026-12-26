'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { nearHref } from '@/lib/local';
/** The position stays in the visitor's browser. It is only used to open the right part of the map. */
export default function Locate() {
  const router = useRouter(), [note, setNote] = useState('');
  const ask = () => {
    if (!navigator.geolocation) { setNote('This browser cannot give your position. Search for your village instead.'); return; }
    setNote('Finding you…');
    navigator.geolocation.getCurrentPosition(p => { setNote(''); router.push(nearHref({ name: 'you', x: p.coords.longitude, y: p.coords.latitude })); }, () => setNote('We could not get your position. Search for your village instead.'), { timeout: 12000, maximumAge: 600000 });
  };
  return <div className="locate"><button className="solid" onClick={ask}>Mountains near me</button>{note && <p role="status" className="small">{note}</p>}</div>;
}
