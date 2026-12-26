import type { Metadata } from 'next';
import { Suspense } from 'react';
import HillPanel from '@/components/HillPanel';
export const metadata: Metadata = { title: 'Hill', description: 'Height, villages and neighbours of any named hill in India.' };
export default function Page() { return <Suspense fallback={<p className="soft">Loading…</p>}><HillPanel /></Suspense>; }
