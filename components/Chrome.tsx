import Link from 'next/link';
import { listingsOpen } from '@/lib/listings';
/** Page header. `over` places it on top of a picture; `light` makes it white. */
export function Header({ over, light }: { over?: boolean; light?: boolean }) {
  return <header className={`top${over ? ' over' : ''}${light ? ' light' : ''}`}>
    <Link href="/" className="logo" aria-label="Mountains of India, home"><svg width="42" height="27" viewBox="0 0 40 26" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" aria-hidden="true"><path d="M1 25 14 4l7 11 5-6 13 16" /></svg></Link>
    <nav aria-label="Main"><Link href="/map/">Map</Link><Link href="/peaks/">Peaks</Link><Link href="/treks/">Treks</Link><Link href="/contact/">Contact</Link></nav>
  </header>;
}
export function Footer() {
  return <footer className="pad foot"><p>Boundary of India as published by the Survey of India. Relief and 3D terrain from Copernicus elevation data.</p><nav aria-label="Footer"><Link href="/peaks/">All peaks</Link><Link href="/treks/">Easy treks</Link><Link href="/permits/">Permits</Link><Link href="/climbers/">Climbers</Link><Link href="/#quiz">Quiz</Link><Link href="/contact/">Contact</Link>{listingsOpen && <Link href="/list-your-company/">List your trekking company</Link>}<Link href="/data/">Data, safety and privacy</Link></nav></footer>;
}
