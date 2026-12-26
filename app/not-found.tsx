import Link from 'next/link';
import { Footer, Header } from '@/components/Chrome';
import SearchBox from '@/components/SearchBox';
export default function NotFound() { return <><Header /><main className="page panel"><h1>That page is not here</h1><p>Search for a peak, or see the <Link href="/peaks/">full list</Link>.</p><SearchBox /></main><Footer /></>; }
