import type { Metadata } from 'next';
import MapPanel from '@/components/MapPanel';
export const metadata: Metadata = { title: 'Map', description: 'Every mountain range of India in 3D. Zoom in to find the hills around your own village.' };
export default function MapPage() { return <MapPanel />; }
