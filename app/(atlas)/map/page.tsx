import type { Metadata } from 'next';
import RangeList from '@/components/RangeList';
import SearchBox from '@/components/SearchBox';
export const metadata: Metadata = { title: 'Map', description: 'Tap a mountain range of India and see it rise from the map in 3D.' };
export default function MapPage() { return <><h1>The map</h1><p>Tap a range to raise it in 3D.</p><SearchBox /><RangeList /></>; }
