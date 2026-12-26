import type { Metadata } from 'next';
import { Suspense } from 'react';
import NearPanel from '@/components/NearPanel';
export const metadata: Metadata = { title: 'Mountains near you', description: 'Find the hills and mountains around your own village.' };
export default function Page() { return <Suspense fallback={<p className="soft">Loading…</p>}><NearPanel /></Suspense>; }
