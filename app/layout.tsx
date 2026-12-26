import type { Metadata, Viewport } from 'next';
import '@fontsource/cormorant/latin-500.css';
import '@fontsource/cormorant/latin-600.css';
import '@fontsource/figtree/latin-400.css';
import '@fontsource/figtree/latin-500.css';
import '@fontsource/figtree/latin-600.css';
import { SITE } from '@/lib/data';
import './globals.css';
export const metadata: Metadata = { metadataBase: new URL(SITE), title: { default: 'Mountains of India', template: '%s | Mountains of India' }, description: 'Climbing lines, approaches, permits and history for India’s great peaks, with 3D terrain.', openGraph: { title: 'Mountains of India', description: 'Climbing lines, approaches, permits and history for India’s great peaks, in 3D.', images: [`${SITE}/shots/home.jpg`] } };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#f5f6fa' };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
