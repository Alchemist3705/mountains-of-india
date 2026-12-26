import type { Metadata } from 'next';
import { Footer, Header } from '@/components/Chrome';
import { FIX } from '@/lib/data';
export const metadata: Metadata = { title: 'About the data' };
export default function Data() {
  return <><Header /><main className="page text"><h1>Where the data comes from</h1><p>This is a first draft. Heights come from published lists. On each peak page you can compare the listed height with the top of our 3D model, which is measured separately from space.</p><p>Found a mistake? <a href={FIX} target="_blank" rel="noreferrer">Tell us on GitHub</a>.</p>
    <h2>3D terrain</h2><p>Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.</p>
    <h2>India map</h2><p>Relief from Natural Earth. State and national lines come from an open dataset and are waiting for a check against Survey of India data.</p>
    <h2>Heights and positions</h2><p>Taken from Wikipedia lists. The 3D model measures the ground every 30 m, so its highest point sits below the surveyed summit. On sharp peaks the gap can reach 200 m. Positions on the peak pages are the highest point of the model.</p>
    <h2>Climbing lines and history</h2><p>History, routes and dates come from the pages linked at the foot of each peak. The lines on the 3D mountains are approximate. A computer draws each one along the ridge or face named in the records. They are not climbing tracks, and you should not navigate by them.</p>
    <h2>Pictures</h2><p>The dawn mountain on the home page is artwork. It does not show a real peak.</p>
    <h2>Safety</h2><p>Mountains are dangerous. This site is for planning and learning. It does not replace training, a guide, an up-to-date map or official advice.</p>
    <h2>Privacy</h2><p>This site sets no cookies, asks for no account and does not track you. It is hosted on GitHub Pages, and GitHub may record visitor IP addresses for security.</p></main><Footer /></>;
}
