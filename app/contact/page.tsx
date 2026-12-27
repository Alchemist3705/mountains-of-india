import type { Metadata } from 'next';
import { Footer, Header } from '@/components/Chrome';
import ContactForm from '@/components/ContactForm';
import { notOpen } from '@/lib/climbing';
import { peaks } from '@/lib/data';
import { contact } from '@/lib/listings';
import { treks } from '@/lib/treks';
import { subranges } from '@/lib/subranges';
export const metadata: Metadata = { title: 'Contact', description: 'Want to climb or trek in India’s mountains? Tell us which one, and we will help you find the right people.' };
export default function Contact() {
  return <><Header /><main className="page text"><h1>Contact us</h1><p>Want to climb one of these mountains, or walk near it? Tell us your plan. We answer by email, and try to connect you with a trekking company or guide who works there.</p>
    <ContactForm email={contact.email} places={[...new Set([...treks, ...peaks, ...subranges].map(x => x.name))]} closed={peaks.filter(p => notOpen(p.slug)).map(p => p.name)} />
    <h2>Good to know</h2><ul className="plain"><li>We do not run climbs or treks ourselves. Before you pay a company, check its registration, insurance and permits.</li><li>Many high peaks need a permit, and some need a mountaineering course first. Plan months ahead.</li><li>We share your message with a company only if you agree.</li><li>In an emergency, call 112. Do not write here.</li></ul>
    <p>You can also write to us at <a href={`mailto:${contact.email}`}>{contact.email}</a>.</p></main><Footer /></>;
}
