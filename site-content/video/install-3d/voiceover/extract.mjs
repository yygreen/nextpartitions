// Pulls each detailed video's timed captions out of its scene file and writes a voice-over script per video:
// one line per caption with its start time, the time it has before the next line, and a speaking-time estimate
// (about 2.8 words a second, a steady narration pace), flagging lines that won't fit. Run: node voiceover/extract.mjs
import { readFileSync, writeFileSync } from 'node:fs'
const VIDEOS = { obd: 'Overhead braced', fmd: 'Floor mounted', chd: 'Ceiling hung', ftcd: 'Floor to ceiling', phd: 'Phenolic (overhead braced)', psd: 'Powder coated steel (overhead braced)', sad: 'Powder coated steel in an alcove', hpd: 'Solid plastic (overhead braced)', fma: 'Floor mounted steel in an alcove', lcd: 'Plastic laminate, in-corner (overhead braced)', cha: 'Ceiling hung steel in an alcove', fca: 'Floor to ceiling steel in an alcove', pha: 'Phenolic in an alcove (overhead braced)', measure: 'How to measure your restroom', chc: 'Powder coated steel, ceiling hung, in-corner', scf: 'Stainless steel, in-corner, floor mounted' }
// scenes not named install-<key>.js
const FILES = { measure: 'measure.js' }
const WPS = 2.8
const fmt = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`
let summary = '| Video | Lines | Words | Characters | Lines that run long |\n|---|---|---|---|---|\n'
for (const [k, name] of Object.entries(VIDEOS)) {
  const src = readFileSync(FILES[k] ?? `install-${k}.js`, 'utf8')
  const a = src.indexOf('const STEPS = ['), b = src.indexOf('\n]', src.indexOf('export const CAPTIONS')) + 2
  const body = src.slice(a, b).replace('export const CAPTIONS', 'const CAPTIONS')
  // only the single-line constants the captions actually use (and what those use in turn)
  const all = [...src.matchAll(/^const ([A-Z][A-Za-z0-9_]*)\s*=\s*([^\n]*)$/gm)].filter(([l]) => !/[\[{(,]\s*$/.test(l) && !/=>|THREE|HW\./.test(l) && !body.includes(l))
  const need = new Set(), text = [body]
  for (let changed = true; changed;) { changed = false; for (const [l, n] of all) if (!need.has(l) && text.some((t) => new RegExp(`\\b${n}\\b`).test(t))) { need.add(l); text.push(l); changed = true } }
  const consts = all.filter(([l]) => need.has(l)).map(([l]) => l).join('\n')
  let caps, dur
  try { ({ caps, dur } = new Function(`${consts}\n${body}\nreturn { caps: CAPTIONS, dur: typeof DURATION !== 'undefined' ? DURATION : null }`)()) }
  catch (e) { console.log(k, 'could not read captions:', e.message); continue }
  caps = caps.slice().sort((x, y) => x[0] - y[0])
  let out = `# Voice-over: ${name}\n\nRead each line starting at its time. "Room" is the time until the next line; "Needs" is an estimate at a calm pace. Lines marked LONG need a faster read or a shorter wording.\n\n| Start | Line | Room | Needs |\n|---|---|---|---|\n`
  let long = 0, words = 0, chars = 0
  caps.forEach(([t, x], i) => {
    const next = i + 1 < caps.length ? caps[i + 1][0] : (dur ?? t + 6)
    const w = x.split(/\s+/).length, need = w / WPS + 0.3, room = next - t
    words += w; chars += x.length
    const flag = need > room ? ' **LONG**' : ''
    if (flag) long++
    out += `| ${fmt(t)} | ${x} | ${room.toFixed(1)} s | ${need.toFixed(1)} s${flag} |\n`
  })
  out += `\nPlain text for ElevenLabs (one line per caption):\n\n\`\`\`\n${caps.map(([, x]) => x).join('\n')}\n\`\`\`\n`
  writeFileSync(`voiceover/${k}.md`, out)
  summary += `| ${name} | ${caps.length} | ${words} | ${chars} | ${long} |\n`
}
writeFileSync('voiceover/README.md', `# Voice-over scripts for the detailed videos\n\nGenerated from each video's captions by \`node voiceover/extract.mjs\` (rerun after any caption change). One file per video.\n\n${summary}`)
console.log(summary)
