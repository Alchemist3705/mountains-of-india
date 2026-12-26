import type { Metadata } from 'next';
import { Footer, Header } from '@/components/Chrome';
import { contact, listingsOpen } from '@/lib/listings';
export const metadata: Metadata = { title: 'List your trekking company', description: 'For trekking companies, mountain guides and homestays in India’s hills.', ...(!listingsOpen && { robots: { index: false } }) };
const FORM = ['Business name:', 'Trekking company, guide or homestay:', 'Your name and phone:', 'Village or town, and state:', 'Peaks, treks or hills you cover:', 'Registration number, and who issued it:', 'Insurance for guests (yes or no):', 'Languages you speak:', 'Website or social page:'].join('\n');
export default function ListYours() {
  const q = `subject=${encodeURIComponent('Listing on Mountains of India')}&body=${encodeURIComponent(FORM)}`;
  return <><Header /><main className="page text"><h1>List your trekking company</h1><p>People come here to learn about a mountain. Many of them then need a guide, a trek or a place to stay. Your listing appears on the pages of the peaks and hills where you work.</p>
    <h2>Who can be listed</h2><ul className="plain"><li>Trekking and expedition companies</li><li>Mountain guides</li><li>Homestays and small hotels near the hills</li></ul>
    <h2>What we ask for</h2><ul className="plain"><li>Your registration number, and the office that issued it</li><li>Insurance for your guests, if you run treks or climbs</li><li>The peaks, treks or villages you cover</li><li>A phone number or website that guests can use</li></ul><p>We check these before we list you. We do not list trips to peaks that are closed to climbers.</p>
    <h2>What it costs</h2><p>Listings are free while we start. We will ask you first if that changes, and you can leave at any time. Paid listings are always marked as paid. Payment never changes what we write about a mountain.</p>
    <h2>How to apply</h2>{listingsOpen ? <><p>Send us your details. The message opens with the questions already filled in.</p><p className="apply">{contact.email && <a className="button" href={`mailto:${contact.email}?${q}`}>Write an email</a>}{contact.whatsapp && <a className="button" href={`https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(FORM)}`} target="_blank" rel="noreferrer">Send on WhatsApp</a>}</p>{contact.email && <p className="soft">If the button does not work, write to {contact.email}.</p>}<p className="soft small">We use your details only to check and show your listing.</p></> : <p>Applications open soon.</p>}</main><Footer /></>;
}
