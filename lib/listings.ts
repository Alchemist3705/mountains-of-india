import json from '@/data/listings.json';
import contactJson from '@/data/contact.json';
/** Companies, guides and homestays shown on the site. `paid` decides the label. `seen` is the day their papers were checked. */
export type Listing = { name: string; kind: 'company' | 'guide' | 'homestay'; text: string; peaks?: string[]; subranges?: string[]; at?: [number, number]; url?: string; phone?: string; paid: boolean; seen: string };
export const listings = json as Listing[];
/** Listings open once there is an address to write to. WhatsApp is digits only, with the country code. */
export const contact = contactJson as { email: string; whatsapp: string };
export const listingsOpen = !!(contact.email || contact.whatsapp);
