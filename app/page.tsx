import Link from 'next/link';
import Ad from '@/components/Ad';
import { Footer, Header } from '@/components/Chrome';
import Quiz from '@/components/Quiz';
import { climbing, isWalk, STATUS } from '@/lib/climbing';
import { metres, peaks, type Peak } from '@/lib/data';
import { TIME, treks } from '@/lib/treks';
import { subranges } from '@/lib/subranges';
import RangeList from '@/components/RangeList';
import ReliefMap from '@/components/ReliefMap';
import Locate from '@/components/Locate';
import SearchBox from '@/components/SearchBox';
import { BASE } from '@/lib/data';
const list = (keep: (p: Peak) => boolean) => [...peaks].sort((a, b) => b.height - a.height).filter(keep).map(p => <li key={p.slug}><Link href={`/peak/${p.slug}/`}><b>{p.name}</b><span>{metres(p.height)}<br /><em className={climbing[p.slug].status}>{STATUS[climbing[p.slug].status]}</em></span></Link></li>);
export default function Home() {
  return <><main>
    <section className="hero"><img className="sky" src={`${BASE}/art/dawn-sky.jpg`} alt="" /><div className="shade" /><h1>Mountains <span>of India</span></h1>
      <img className="front" src={`${BASE}/art/dawn-front.webp`} alt="Artwork: a snow peak catching the first light above a sea of cloud" fetchPriority="high" /><div className="melt" /><Header over light />
      <div className="lead"><p>From the great Himalayan peaks to the hill behind your village.</p><SearchBox /><Locate /></div></section>
    <section className="pad guides"><h2 className="big">Easy treks for everyone</h2>
      <ul className="rows cols">{treks.slice(0, 10).map(t => <li key={t.slug}><Link href={`/trek/${t.slug}/`}><b>{t.name}</b><span>{t.state}<br />{TIME[t.time]}</span></Link></li>)}</ul>
      <p><Link href="/treks/" className="more">See all easy treks</Link></p>
      <h2 className="mid">Plan a climb</h2>
      <ul className="rows cols">{list(p => ['open', 'check'].includes(climbing[p.slug].status))}</ul>
      <p><Link href="/peaks/" className="more">See all {peaks.length} peaks</Link></p>
      <h2 className="mid">Hilltops you can visit</h2><ul className="rows cols">{list(p => isWalk(climbing[p.slug]) && p.slug !== 'saramati')}</ul>
      <p><Link href="/permits/" className="more">How permits work</Link></p></section>
    <section className="pad two"><div><h2 className="big">Ten ranges, from snow to rainforest</h2><RangeList /><p><Link href="/map/" className="more">Open the map</Link> <Link href="/ranges/" className="more">See all {subranges.length} smaller ranges</Link></p></div><ReliefMap /></section>
    <section className="feature"><img src={`${BASE}/art/ridge.jpg`} alt="Artwork: snow ridges and rock faces in low sunlight" loading="lazy" />
      <div className="pad"><h2>Nanda Devi</h2><p>7,816 m. First climbed in 1936. Closed to climbers since 1983, so this is the way to see its lines.</p></div><Link href="/peak/nanda-devi/" className="pill">Walk around it</Link></section>
    <Quiz /><div className="pad"><Ad topic="home" /></div></main><Footer /></>;
}
