import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer, Header } from '@/components/Chrome';
import PeakList from '@/components/PeakList';
import TrekList from '@/components/TrekList';
import { climbing, isWalk } from '@/lib/climbing';
import { BASE, peaks } from '@/lib/data';
export const metadata: Metadata = { title: 'Easy treks', description: 'Short and easy treks in India for beginners, families and weekends: Triund, Kheerganga, Chandrashila, Valley of Flowers, Dzukou, Girnar and more.' };
export default function Treks() {
  return <><Header /><main className="page"><h1>Easy treks</h1><p className="lede">You do not need to be a climber. These walks suit beginners with ordinary fitness.</p><TrekList /><p className="soft small">Photos are from Wikimedia Commons. The photographer and licence are named on each trek’s page.</p>
    <h2 className="mid">Hilltops you can visit</h2><p className="lede">Reached by a path or a road. Each has its own page.</p><PeakList peaks={peaks.filter(p => isWalk(climbing[p.slug]) && p.slug !== 'saramati')} />
    <h2 className="mid">For your first trek</h2><ul className="plain"><li>Start early, and turn back in time to finish before dark.</li><li>Carry water, food, a torch, a rain jacket and a charged phone.</li><li>Tell somebody where you are going and when you will be back.</li><li>Above about 2,500 m, go up slowly. If you get a bad headache or feel sick, go down.</li><li>Bring all your rubbish back with you.</li><li>In an emergency, call 112. Many trails have no phone signal.</li></ul>
    <p className="apply"><a className="button" href={`${BASE}/contact/?plan=trek`}>Ask us which trek suits you</a> <Link href="/map/" className="button second">Open the map</Link></p></main><Footer /></>;
}
