import type { Metadata } from 'next';
import { Header } from '@/components/Chrome';
import IndiaMap from '@/components/IndiaMap';
import RangeList from '@/components/RangeList';
import SearchBox from '@/components/SearchBox';
export const metadata: Metadata = { title: 'Map', description: 'A zoomable relief map of India’s mountain ranges and peaks.' };
export default function MapPage() {
  return <div className="screen"><Header /><div className="split"><main className="stage"><IndiaMap /></main><section className="panel"><h1>The map</h1><SearchBox /><RangeList /></section></div></div>;
}
