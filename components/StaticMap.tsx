import { BASE } from '@/lib/data';
type Pin = { name: string; at: [number, number]; href?: string; end?: boolean };
/** A plain picture map for browsers without 3D graphics. Covers 66–99° E and 5–38° N, in map units of 1/1000 of the picture width. */
const merc = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const H = ((merc(38) - merc(5)) / ((33 * Math.PI) / 180)) * 1000;
const xy = ([lon, lat]: [number, number]) => [((lon - 66) / 33) * 1000, ((merc(38) - merc(lat)) / (merc(38) - merc(5))) * H];
export default function StaticMap({ pins, joined, whole, shape, trail }: { pins: Pin[]; joined?: boolean; whole?: boolean; shape?: number[][][][]; trail?: [number, number][] }) {
  const p = pins.map(x => xy(x.at)), way = trail?.map(xy), edge = shape?.flatMap(a => a[0].map(c => xy(c as [number, number]))) ?? [], xs = [...p, ...edge, ...(way ?? [])].map(q => q[0]), ys = [...p, ...edge, ...(way ?? [])].map(q => q[1]);
  const w = whole ? 1000 : Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), trail ? 2 : joined ? 40 : 60) * (shape ? 1.15 : 1.7), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, u = w / 100;
  const used: number[][] = [];
  const names = pins.map((x, i) => { // first free side for each name
    const len = x.name.length * u * 1.75; for (const [dx, dy] of [[u * 2, u], [-len - u * 2, u], [-len / 2, -u * 2], [-len / 2, u * 4.4]]) { const b = [p[i][0] + dx, p[i][1] + dy - u * 3, p[i][0] + dx + len, p[i][1] + dy + u]; if (!used.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) { used.push(b); return [b[0], p[i][1] + dy]; } } return null; });
  return <svg className="map flat" viewBox={whole ? `0 0 1000 ${H}` : `${cx - w / 2} ${cy - w / 2} ${w} ${w}`} preserveAspectRatio={whole || shape ? 'xMidYMid meet' : 'xMidYMid slice'} role="img" aria-label={`Map showing ${pins.map(x => x.name).join(', ')}`}>
    <image href={`${BASE}/map/india.jpg`} width="1000" height={H} preserveAspectRatio="none" />
    {shape && <path d={shape.flatMap(a => a.map(r => `M${r.map(c => xy(c as [number, number]).map(v => v.toFixed(1)).join()).join('L')}Z`)).join('')} fill="#c8502b" fillOpacity="0.28" fillRule="evenodd" stroke="#c8502b" strokeWidth={u * 0.5} />}
    {joined && <polyline points={p.map(q => q.join()).join(' ')} fill="none" stroke="#1f3350" strokeWidth={u * 0.8} strokeLinejoin="round" />}
    {way && <><polyline points={way.map(q => q.join()).join(' ')} fill="none" stroke="#fff" strokeWidth={u * 1.7} strokeLinejoin="round" /><polyline points={way.map(q => q.join()).join(' ')} fill="none" stroke="#d3341f" strokeWidth={u * 0.9} strokeLinejoin="round" /></>}
    {pins.map((x, i) => { const g = <><circle cx={p[i][0]} cy={p[i][1]} r={u * 1.1} fill={x.end ? '#c8502b' : '#1f3350'} stroke="#fff" strokeWidth={u * 0.35} />{names[i] && <text x={names[i]![0]} y={names[i]![1]} fontSize={u * 3.2} fontWeight="600" fill="#1f3350" stroke="#fff" strokeWidth={u * 0.9} paintOrder="stroke" strokeLinejoin="round">{x.name}</text>}</>; return x.href ? <a key={x.name} href={BASE + x.href}>{g}</a> : <g key={x.name}>{g}</g>; })}
  </svg>;
}
