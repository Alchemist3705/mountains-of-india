/* Ads stay off until the ad network approves the site. Turn on with NEXT_PUBLIC_ADS=on.
   Rules: never on the map or 3D view, one per panel, space reserved in advance, topic-matched only. */
export default function Ad({ topic }: { topic: string }) {
  if (process.env.NEXT_PUBLIC_ADS !== 'on') return null;
  return <aside className="ad" data-topic={topic}><small>Sponsored</small></aside>;
}
