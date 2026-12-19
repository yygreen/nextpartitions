import type { StateShape } from '../state-shapes.gen'

// The state's outline with the places we cover marked: the same drawing idea as the city pages on the main
// site, drawn light on the dark hero. Decorative context only: no links, no installer names.
export interface MapPlace { name: string; lat: number; lng: number }

export function project(s: StateShape, lat: number, lng: number): [number, number] {
  const r = Math.PI / 180
  // Rounded so the server and the browser print the same numbers.
  const r1 = (n: number) => Math.round(n * 10) / 10
  return [r1(s.tx + s.k * (lng + s.rot) * r), r1(s.ty - s.k * Math.log(Math.tan(Math.PI / 4 + (lat * r) / 2)))]
}

export function StateMap({ shape: s, stateSlug, stateName, places, highlight }: { shape: StateShape | null | undefined; stateSlug: string; stateName: string; places: MapPlace[]; highlight?: string }) {
  if (!s) return null
  const [vx, vy, vw, vh] = s.vb
  const cx = vx + vw / 2
  const pts = places.map((p) => ({ ...p, xy: project(s, p.lat, p.lng) })).filter((p) => p.xy[0] >= vx && p.xy[0] <= vx + vw && p.xy[1] >= vy && p.xy[1] <= vy + vh)
  const label = pts.length
    ? `${pts.map((p) => p.name).join(', ')} on a map of ${stateName}`
    : `Outline map of ${stateName}`
  const id = `hatch-${stateSlug}`
  // Names never overlap: each goes on the side facing the middle of the state, or the other side if that is
  // taken; where neither side is free (the Los Angeles cluster) the place keeps its dot and drops its name.
  const boxes: [number, number, number, number][] = pts.map((p) => [p.xy[0] - 7, p.xy[1] - 7, p.xy[0] + 7, p.xy[1] + 7])
  const hits = (b: [number, number, number, number], skip: number) => boxes.some((o, i) => i !== skip && b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])
  const labels = new Map<string, 'left' | 'right'>()
  pts.forEach((p, i) => {
    const w = p.name.length * 7.6 + 6
    const box = (side: 'left' | 'right'): [number, number, number, number] => side === 'left' ? [p.xy[0] - 10 - w, p.xy[1] - 8, p.xy[0] - 8, p.xy[1] + 8] : [p.xy[0] + 8, p.xy[1] - 8, p.xy[0] + 10 + w, p.xy[1] + 8]
    const first = p.xy[0] > cx ? 'left' : 'right'
    for (const side of [first, first === 'left' ? 'right' : 'left'] as const) {
      const b = box(side)
      if (!hits(b, i)) { labels.set(p.name, side); boxes.push(b); return }
    }
  })
  return (
    <svg viewBox={`${vx} ${vy} ${vw} ${vh}`} role="img" aria-label={label} className="hidden lg:block w-full max-h-[300px] justify-self-end">
      <defs>
        <pattern id={id} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="8" height="8" fill="#ffffff" fillOpacity="0.06" />
          <line x1="0" y1="0" x2="0" y2="8" stroke="#ffffff" strokeOpacity="0.16" strokeWidth="1.5" />
        </pattern>
      </defs>
      <path d={s.d} fill={`url(#${id})`} stroke="#ffffff" strokeOpacity="0.75" strokeWidth="1.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      {pts.map((p) => {
        const on = !highlight || p.name === highlight
        const l = labels.get(p.name)
        return (
          <g key={p.name}>
            <circle cx={p.xy[0]} cy={p.xy[1]} r={on ? 5.5 : 4} fill={on ? 'var(--brand-red)' : '#ffffff'} fillOpacity={on ? 1 : 0.7} stroke="#333333" strokeWidth="1.5" />
            {l && <text x={p.xy[0] + (l === 'left' ? -10 : 10)} y={p.xy[1] + 4.5} textAnchor={l === 'left' ? 'end' : 'start'} fontSize="13" fontWeight={on ? 700 : 500} fill="#ffffff" fillOpacity={on ? 1 : 0.75} stroke="#333333" strokeWidth="4" paintOrder="stroke" strokeLinejoin="round">{p.name}</text>}
          </g>
        )
      })}
    </svg>
  )
}
