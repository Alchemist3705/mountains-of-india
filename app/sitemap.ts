import type { MetadataRoute } from 'next';
import { peaks, ranges, SITE } from '@/lib/data';
import { listingsOpen } from '@/lib/listings';
import { subranges } from '@/lib/subranges';
export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap { return ['/', '/map/', '/peaks/', '/permits/', '/climbers/', '/ranges/', '/near/', '/data/', '/contact/', ...(listingsOpen ? ['/list-your-company/'] : []), ...ranges.map(r => `/range/${r.slug}/`), ...subranges.map(s => `/subrange/${s.slug}/`), ...peaks.map(p => `/peak/${p.slug}/`)].map(u => ({ url: SITE + u })); }
