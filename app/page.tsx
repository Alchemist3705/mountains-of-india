import Link from 'next/link';
import Ad from '@/components/Ad';
import { Footer, Header } from '@/components/Chrome';
import Quiz from '@/components/Quiz';
import RangeList from '@/components/RangeList';
import ReliefMap from '@/components/ReliefMap';
import SearchBox from '@/components/SearchBox';
import { BASE } from '@/lib/data';
export default function Home() {
  return <><main>
    <section className="hero"><img className="sky" src={`${BASE}/art/dawn-sky.jpg`} alt="" /><div className="shade" /><h1>Mountains <span>of India</span></h1>
      <img className="front" src={`${BASE}/art/dawn-front.webp`} alt="Artwork: a snow peak catching the first light above a sea of cloud" fetchPriority="high" /><div className="melt" /><Header over light />
      <div className="lead"><p>Fly to any peak in the country and walk around it in 3D.</p><SearchBox /></div></section>
    <section className="pad two"><div><h2 className="big">Ten ranges, from snow to rainforest</h2><RangeList /><p><Link href="/map/" className="more">Open the map</Link></p></div><ReliefMap /></section>
    <section className="feature"><img src={`${BASE}/art/ridge.jpg`} alt="Artwork: snow ridges and rock faces in low sunlight" loading="lazy" />
      <div className="pad"><h2>Nanda Devi</h2><p>7,816 m. The highest peak entirely inside India, ringed by high ridges.</p></div><Link href="/peak/nanda-devi/" className="pill">Walk around it</Link></section>
    <Quiz /><div className="pad"><Ad topic="home" /></div></main><Footer /></>;
}
