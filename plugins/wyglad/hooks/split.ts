export type Kind = 'done' | 'failed' | 'open' | 'waiting' | 'todo' | 'questions' | 'info' | 'next' | 'plain'

export type Part = { kind: Kind; title: string; body: string }

export type Question = { number: string; text: string; options: string[]; table: string[]; tip: string }

export type Reply = { headline: string; parts: Part[] }

// A section is known by its icon or by the words of its title, as a heading or bold.
const LEAD = String.raw`^(#+\s*)?(\p{Extended_Pictographic}️?)?\s*\**\s*`
const MARK = new RegExp(LEAD, 'u')
const KINDS: readonly [Kind, RegExp][] = [
  ['done', new RegExp(`${LEAD}zrobione`, 'iu')],
  ['failed', new RegExp(`${LEAD}(nie udało się|problem|brak uprawnień)`, 'iu')],
  ['open', new RegExp(`${LEAD}(niewyjaśnion|jeszcze sprawdzam)`, 'iu')],
  ['waiting', new RegExp(`${LEAD}czeka na innych`, 'iu')],
  ['todo', new RegExp(`${LEAD}(do zrobienia|zadani[ae] dla)`, 'iu')],
  ['questions', new RegExp(`${LEAD}pytani`, 'iu')],
  ['info', new RegExp(`${LEAD}dla informacji`, 'iu')],
]

// Short, one or two lines, no ▶: a message written while Claude works.
export function isProgress(text: string): boolean {
  const lines = text.trim().split(/\r?\n/).filter(line => line.trim() !== '')
  return !text.includes('▶') && lines.length <= 2 && text.length <= 300
}

// "https://x.pl/a/ · /b/ · /c/": bare paths beside a full address on the same line
// become links to that address, so every page named is one click away.
export function linkPaths(text: string): string {
  let inFence = false
  return text
    .split(/\r?\n/)
    .map(line => {
      if (/^\s*```/.test(line)) inFence = !inFence
      if (inFence) return line
      // claude.ai links stay https: claude:// works neither in the card nor in the app (Stefan, decision 7A of 2026-11-22,
      // „to jest jakiś dramat”); the 2026-11-21 rewrite to claude:// is gone. Opening a chat beside the conversation
      // is Claude's job (built-in browser), not the overlay's.
      const origin = /https?:\/\/[^\s/)\]]+/.exec(line)?.[0]
      if (!origin) return line
      return line.replace(/(^|[\s·,;(])(\/[\w\-./]*\/?)(?=$|[\s·,;)])/g, (m, before: string, path: string) => `${before}[${path}](${origin}${path})`)
    })
    .join('\n')
}

// A work note on one faint line: all of its lines, so none of what was written is lost.
export function progressLine(text: string): string {
  return text.trim().split(/\r?\n/).map(line => line.trim()).filter(Boolean).join(' ').replace(/[*_`]/g, '')
}

function kindOf(line: string): Kind {
  return KINDS.find(([, pattern]) => pattern.test(line.trim()))?.[0] ?? 'plain'
}

// "🟢 **Zrobione**", "## Do zrobienia przez Ciebie:" — the header alone, no sentence after it.
function isHeaderOnly(line: string): boolean {
  const text = line.trim().replace(MARK, '').replace(/\*\*/g, '').replace(/:\s*$/, '').trim()
  return text.length <= 40 && !/[.!?]/.test(text)
}

// A reply in Stefan's form: the ▶ line, then sections under known headers,
// with or without `---` rules between them.
export function splitReply(text: string): Reply | undefined {
  const lines = text.split(/\r?\n/)
  let at = lines.findIndex(line => line.trimStart().startsWith('▶'))
  // No ▶, but the known sections are there: the answer was written in Stefan's form and
  // only the mark was dropped, so its first line is the headline and the frames are drawn.
  if (at < 0) {
    const hasSections = lines.some(line => kindOf(line) !== 'plain' && isHeaderOnly(line))
    const first = lines.findIndex(line => line.trim() !== '')
    if (!hasSections || first < 0 || (kindOf(lines[first]) !== 'plain' && isHeaderOnly(lines[first]))) return undefined
    at = first
  }

  const headline = lines[at].trim().replace(/^▶\s*/, '').replace(/^#+\s*/, '').replace(/\*\*/g, '')
  const all = [...lines.slice(0, at), ...lines.slice(at + 1)]
  // The last line "Następny ruch: kto – co i kiedy" is its own last block (decision 31A/1A of 2026-12-08),
  // taken out before the sections so it never ends up inside the last task or question.
  const next = nextOf(all)
  const rest = (next ? all.filter((_, i) => i !== next.at) : all).join('\n')
  const parts: Part[] = []

  // A section starts at a `---` rule or at a line that is only a known header,
  // so answers without rules between sections are drawn the same way.
  const chunks: string[] = []
  let inFence = false
  for (const line of rest.split(/\r?\n/)) {
    if (/^\s*```/.test(line)) inFence = !inFence
    const isRule = !inFence && /^\s*---+\s*$/.test(line)
    const isHead = !inFence && kindOf(line) !== 'plain' && isHeaderOnly(line)
    if (isRule || isHead || chunks.length === 0) chunks.push('')
    if (!isRule) chunks[chunks.length - 1] += `${line}\n`
  }

  for (const chunk of chunks) {
    const body = chunk.trim()
    if (body === '') continue
    const [head, ...tail] = body.split(/\r?\n/)
    const kind = isHeaderOnly(head) ? kindOf(head) : 'plain'
    if (kind === 'plain') {
      // A question written inside the explanation, without its header ("Pytanie 1: …" with
      // its options after it; Stefan's screenshot of 2026-11-11 from the ELMI session, which
      // asked one question at a time and dropped the section): from that line on it is the
      // questions part, so it gets its frame, buttons and number like any other question.
      const bodyLines = body.split(/\r?\n/)
      // A line inside a code block is quoted text, never the start of a question.
      let fenced = false
      const q = bodyLines.findIndex(line => {
        if (/^\s*```/.test(line)) fenced = !fenced
        return !fenced && INLINE_QUESTION.test(line)
      })
      if (q >= 0) {
        const before = bodyLines.slice(0, q).join('\n').trim()
        if (before !== '') parts.push({ kind, title: '', body: before })
        parts.push({ kind: 'questions', title: 'Pytania do Ciebie', body: bodyLines.slice(q).join('\n').trim() })
      } else {
        parts.push({ kind, title: '', body })
      }
    } else {
      const title = head.replace(MARK, '').replace(/\*\*/g, '').replace(/:\s*$/, '').trim()
      parts.push({ kind, title, body: tail.join('\n').trim() })
    }
  }

  if (next) parts.push({ kind: 'next', title: next.who, body: next.what })
  return { headline, parts }
}

// "Następny ruch: Ty – czekam na 1A." (also bold, with a dash or ➜ in front, or "Następny ruch · Ty: …"):
// who moves next and what. Only the last non-empty line outside a code block counts, so a sentence
// that merely mentions the rule is left where it is.
const NEXT = /^\s*(?:[-*•➜]\s*)?\**\s*Następny ruch\s*(?:·\s*([^:*]+?))?\s*\**\s*:\s*\**\s*(.+?)\s*\**\s*$/iu

export function isYou(who: string): boolean {
  return /^(ty|ciebie|twój|twoj)\b/iu.test(who.trim())
}

function nextOf(lines: string[]): { at: number; who: string; what: string } | undefined {
  let inFence = false
  let last = -1
  lines.forEach((line, i) => {
    const isFence = /^\s*```/.test(line)
    if (isFence) inFence = !inFence
    if (line.trim() !== '' && !isFence && !inFence) last = i
    else if (isFence || inFence) last = -2
  })
  if (last < 0) return undefined
  const m = NEXT.exec(lines[last])
  if (!m) return undefined
  const text = m[2].replace(/\*\*/g, '').trim()
  if (m[1]) return { at: last, who: m[1].trim(), what: text }
  const dash = /^(.{1,60}?)\s+[–—-]\s+(.+)$/u.exec(text)
  if (dash) return { at: last, who: dash[1].trim(), what: dash[2].trim() }
  return { at: last, who: isYou(text) ? 'Ty' : '', what: text }
}

// A line that opens a question where no header announced one: "Pytanie 1: …", also with
// a dot or an emoji in front and in bold.
const INLINE_QUESTION = /^(?:[^\p{L}\p{N}*]*)\**\s*Pytanie\s+\d+[.:]/iu

// Options written one after another in a single line ("**1A)** … **1B)** … **1C)** …"),
// each on its own line, so the frame draws a button per option.
export function splitInlineOptions(line: string): string[] {
  const starts = [...line.matchAll(/\*\*\d*[A-Z]\)\s*★?\s*\*\*/g)].map(m => m.index)
  if (starts.length < 2) return [line]
  return starts.map((at, i) => line.slice(at, starts[i + 1] ?? line.length).trim()).filter(Boolean)
}

const ANSWER_HINT = /^\**(?:Odpisz|Odpowiedz|Napisz)\s+\**\d*[A-Z]\**\s+(?:albo|lub)\s+\**\d*[A-Z]\**[.!]?\**$/iu
const ANSWER_HINT_TAIL = /\s*(?:Odpisz|Odpowiedz|Napisz)\s+\**\d*[A-Z]\**\s+(?:albo|lub)\s+\**\d*[A-Z]\**[.!]?\**$/iu

// "**1. Pytanie?**", "Dlaczego…", "- **A)** …", "➜ Polecam …" per question.
export function splitQuestions(body: string): Question[] {
  const out: Question[] = []
  let current: Question | undefined
  let inFence = false
  for (const raw of body.split(/\r?\n/)) {
    // A code block (e.g. the wording of a rule to approve) is shown whole, inside the question,
    // and nothing in it starts a question or an option (Stefan's screenshot, 2026-11-21).
    const isFence = /^\s*```/.test(raw)
    if (inFence || isFence) {
      if (!current) {
        current = { number: '1', text: '', options: [], table: [], tip: '' }
        out.push(current)
      }
      current.text += `${current.text ? (inFence ? '\n' : '\n\n') : ''}${raw.replace(/\s+$/, '')}`
      if (isFence) inFence = !inFence
      continue
    }
    for (const piece of splitInlineOptions(raw.trim())) {
    const line = piece.trim().replace(/^[-*]\s+/, '')
    if (line === '') continue
    // "**1. Pytanie?**" or "**Pytanie 1: Pytanie?**" (the card adds "Pytanie N:" itself).
    const start = /^(?:#+\s*)?(?:[^\p{L}\p{N}*]*)\**\s*(?:Pytanie\s+)?(\d+)[.:]\s*\**\s*(.*?)\**\s*$/iu.exec(line)
    if (start) {
      current = { number: start[1], text: `**${start[2]}**`, options: [], table: [], tip: '' }
      out.push(current)
      continue
    }
    if (!current) {
      current = { number: '1', text: '', options: [], table: [], tip: '' }
      out.push(current)
    }
    // "- **1A) ★** text", "- **1A) ★ Title.** text" (the bold runs into the text) and a bare
    // "**1A)** text" (no dash) all count.
    if (/^\*\*\d*[A-Z]\)\s*★?/.test(line)) current.options.push(line)
    else if (line.startsWith('|')) current.table.push(line)
    // "Odpisz 1A albo 1B." repeats the buttons with the answer's own numbers, while the frame
    // numbers questions through the conversation (3A, 7B): shown, it names options that are not there.
    else if (ANSWER_HINT.test(line)) continue
    else if (/^➜/.test(line)) current.tip = line.replace(ANSWER_HINT_TAIL, '').trim()
    else current.text += `${current.text ? '\n\n' : ''}${line}`
    }
  }

  // A table beside a list of options, or one with no option in it (prices, a comparison), is not the
  // options: it stays whole in the question's text, and the options keep their lines and buttons (2026-12-28).
  for (const q of out) {
    if (q.table.length === 0 || (q.options.length === 0 && q.table.some(row => ROW.test(row)))) continue
    q.text += `${q.text ? '\n\n' : ''}${q.table.join('\n')}`
    q.table = []
  }
  return out
}

// "| **A)** | …" or "| A | …": one table row per option.
const ROW = /^\|\s*\**\s*([A-Z])\)?\s*\**\s*\|/

// The letters a question offers, from its list or its table.
export function lettersOf(q: Question): string[] {
  const fromTable = q.table.map(row => ROW.exec(row)?.[1]).filter((l): l is string => l !== undefined)
  return [...q.options.map(letterOf), ...fromTable].filter((l, i, all) => l !== '?' && all.indexOf(l) === i)
}

// The letter the tip recommends: "➜ Polecam **B**, bo…".
export function recommendedOf(q: Question): string | undefined {
  return /Polecam\s+\**(?:\d+)?([A-Z])\b/i.exec(q.tip)?.[1]?.toUpperCase()
}

// The option's first cell says what its button says ("1B"), with one cue only:
// a star on the recommended row, explained in the header.
function mark(row: string, q: Question, letter: string | undefined): string {
  const at = ROW.exec(row)
  if (!at) return row
  const star = at[1] === letter ? ' ★' : ''
  return `| **${q.number}${at[1]}**${star} ${row.slice(at[0].length - 1)}`
}

// "➜ Polecam **B**" names the option as its button does: "➜ Polecam 1B".
export function tipOf(q: Question): string {
  return q.tip.replace(/(Polecam\s+)\**([A-Z])\**(?=\b|\W)/i, (_, lead: string, l: string) => `${lead}${q.number}${l.toUpperCase()}`).replace(/\*\*/g, '')
}

// The options as a table: Claude's own table, or one made from the A/B list.
export function tableOf(q: Question): string {
  const best = recommendedOf(q)
  const head = (row: string) => (best ? row.replace(/^\|\s*Opcja\s*\|/, '| Opcja (★ polecam) |') : row)
  if (q.table.length > 0) return q.table.map((row, i) => (i === 0 ? head(row) : mark(row, q, best))).join('\n')
  if (q.options.length === 0) return ''
  const rows = q.options.map(option => {
    const rest = textOf(option).replaceAll('|', '/')
    return mark(`| **${letterOf(option)}** | ${rest} |`, q, best)
  })
  return [head('| Opcja | Co się stanie |'), '|---|---|', ...rows].join('\n')
}

export type Option = { id: string; isBest: boolean; text: string }

// The options one per line, named as their buttons are ("1B"): from Claude's
// table ("Co się stanie · Plus: … · Minus: …") or from the A/B list.
export function optionsOf(q: Question): Option[] {
  const best = recommendedOf(q)
  const cells = (row: string) => row.replace(/^\|/, '').replace(/\|\s*$/, '').split('|').map(c => c.trim())
  if (q.table.length > 0) {
    const head = cells(q.table[0])
    return q.table.flatMap(row => {
      const at = ROW.exec(row)
      if (!at) return []
      const [, what = '', ...rest] = cells(row)
      const more = rest.map((c, i) => (c ? `${head[i + 2] ?? ''}: ${c}`.replace(/^: /, '') : '')).filter(Boolean)
      return [{ id: `${q.number}${at[1]}`, isBest: at[1] === best, text: [what, ...more].filter(Boolean).join(' · ') }]
    })
  }
  return q.options.map(option => {
    const letter = letterOf(option)
    return { id: `${q.number}${letter}`, isBest: letter === best || /★/.test(option), text: textOf(option) }
  })
}

export function letterOf(option: string): string {
  return /\*\*\d*([A-Z])\)\s*★?/.exec(option)?.[1] ?? '?'
}

// The option without its "**1A) ★**" head. When the bold ran on into the text
// ("**1A) ★ Title.** rest"), the bold is reopened so the title stays bold.
export function textOf(option: string): string {
  return option.replace(/^\*\*\d*[A-Z]\)\s*★?\s*(\*\*\s*)?/, (_, close?: string) => (close ? '' : '**'))
}
