import type { MetadataRoute } from 'next';
import { peaks, ranges, SITE } from '@/lib/data';
export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap { return ['/', '/map/', '/peaks/', '/permits/', '/climbers/', '/data/', ...ranges.map(r => `/range/${r.slug}/`), ...peaks.map(p => `/peak/${p.slug}/`)].map(u => ({ url: SITE + u })); }
