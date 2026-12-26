'use client';
/** Turns the 3D view to a climbing line. */
export default function ShowRoute({ i, name }: { i: number; name: string }) {
  return <button className="link" aria-label={`Show ${name} on the mountain`} onClick={() => window.dispatchEvent(new CustomEvent('show-route', { detail: i }))}>Show on the mountain</button>;
}
