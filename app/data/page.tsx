import type { Metadata } from 'next';
import { Footer, Header } from '@/components/Chrome';
import { peaks } from '@/lib/data';
export const metadata: Metadata = { title: 'About the data' };
export default function Data() {
  return <><Header /><main className="page text"><h1>Where the data comes from</h1><p>{peaks.filter(p => p.checkedOn).length} of {peaks.length} heights have been checked against a second source so far.</p>
    <h2>3D terrain</h2><p>Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.</p>
    <h2>India map</h2><p>Relief from Natural Earth. State and national lines come from an open dataset and are waiting for a check against Survey of India data.</p>
    <h2>Heights and positions</h2><p>Taken from Wikipedia lists. The 3D model measures the ground every 30 m, so its highest point can sit a little below the surveyed summit.</p>
    <h2>Climbing lines and history</h2><p>History, routes and dates come from the pages linked at the foot of each peak. The lines on the 3D mountains are approximate. A computer draws each one along the ridge or face named in the records. They are not climbing tracks, and you should not navigate by them.</p>
    <h2>Pictures</h2><p>The dawn mountain on the home page is artwork. It does not show a real peak.</p></main><Footer /></>;
}
