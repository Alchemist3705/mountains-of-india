'use client';
import Link from 'next/link';
import HillRows from '@/components/HillRows';
import Locate from '@/components/Locate';
import RangeList from '@/components/RangeList';
import SearchBox from '@/components/SearchBox';
import { useAtlas } from '@/lib/atlas';
import { subranges } from '@/lib/subranges';
/** Lists what the map shows: big ranges from far away, then their parts and hills. */
export default function MapPanel() {
  const { view } = useAtlas(), subs = view.subs.map(s => subranges.find(x => x.slug === s)!);
  return <><h1>The map</h1><p>Tap a range to raise it in 3D, then tap a smaller range inside it to see it on its own. Zoom in for hills and villages.</p><SearchBox /><Locate />
    {view.zoom < 5.8 || (!subs.length && !view.hills.length) ? <><RangeList /><p><Link href="/ranges/" className="more">All {subranges.length} smaller ranges</Link></p></> : <>
      {subs.length > 0 && <><h2>Ranges in view</h2><ul className="rows small-rows">{subs.map(s => <li key={s.slug}><Link href={`/subrange/${s.slug}/`}><b>{s.name}</b><span>{s.count} named hills</span></Link></li>)}</ul></>}
      {view.hills.length > 0 && <><h2>Hills in view</h2><HillRows rows={view.hills} /></>}</>}</>;
}
