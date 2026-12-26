import type { Metadata } from 'next';
import { Footer, Header } from '@/components/Chrome';
import PeakTable from '@/components/PeakTable';
import { peaks } from '@/lib/data';
export const metadata: Metadata = { title: 'All peaks', description: 'Every peak in the atlas, highest first, with access and range.' };
export default function Peaks() { return <><Header /><main className="page"><h1>All {peaks.length} peaks, highest first</h1><PeakTable /></main><Footer /></>; }
