import Link from 'next/link';
import { Header } from '@/components/Chrome';
import IndiaMap from '@/components/IndiaMap';
/** The map stays in place while the panel beside it changes, so a range can rise and sink smoothly. */
export default function Atlas({ children }: { children: React.ReactNode }) {
  return <div className="screen"><Header /><div className="split"><main className="stage"><IndiaMap /></main><section className="panel">{children}<nav className="panel-foot" aria-label="More"><Link href="/permits/">Permits</Link><Link href="/climbers/">Climbers</Link><Link href="/data/">Data, safety and privacy</Link></nav></section></div></div>;
}
