import type { Metadata, Viewport } from 'next';
import '@fontsource/cormorant/latin-500.css';
import '@fontsource/cormorant/latin-600.css';
import '@fontsource/figtree/latin-400.css';
import '@fontsource/figtree/latin-500.css';
import '@fontsource/figtree/latin-600.css';
import { BASE, SITE } from '@/lib/data';
import './globals.css';
/** The site's home. The older addresses (GitHub Pages, pages.dev and www) send visitors here, to the same page. */
const HOME = 'https://themountainsofindia.com', OLD_HOSTS = ['mountains-of-india.pages.dev', 'www.themountainsofindia.com'], old = SITE.includes('github.io');
export const metadata: Metadata = { metadataBase: new URL(old ? HOME : SITE), alternates: { canonical: './' }, title: { default: 'Mountains of India', template: '%s | Mountains of India' }, description: 'Climbing lines, approaches, permits and history for India’s great peaks, with 3D terrain.', openGraph: { title: 'Mountains of India', description: 'Climbing lines, approaches, permits and history for India’s great peaks, in 3D.', images: [`${SITE}/shots/home.jpg`] } };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#f5f6fa' };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><head><script dangerouslySetInnerHTML={{ __html: `${old ? '' : `if(${JSON.stringify(OLD_HOSTS)}.includes(location.hostname))`}location.replace(${JSON.stringify(HOME)}+location.pathname.replace(${JSON.stringify(BASE)},"")+location.search+location.hash)` }} /></head><body>{children}</body></html>;
}
