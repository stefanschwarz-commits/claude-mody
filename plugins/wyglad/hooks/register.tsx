import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import { copyOf, quiet } from './kopia'

import type { Last, Sprawa, Stamp } from '../types'
import { isProgress, progressLine, isYou, lettersOf, linkPaths, optionsOf, splitQuestions, splitReply, tipOf } from './split'
import type { Part, Reply } from './split'
import { svgOf } from './icons'
import { blocksOf, fileLinksOf, filesOf, hasMarks, inlineOf, leadOf, LINK, linkRe } from './zakreslacz'
import { isPermission, tilesOf } from './skroty'
import { accountOf, lookOf, unpainted } from './motyw'
import type { Account } from './motyw'

// Ink colours for the icons, light or dark as the theme is.
type Ink = { green: string; red: string; orange: string; blue: string; sand: string; grey: string; purple: string; text: string; link: string }
// `link`: the orange #F39200 Stefan chose (1A, 2026-12-14). A Text takes one fixed colour, not a mix with the text's,
// and the apps do not say whether they are light or dark; there #F39200 fades on a light ground (contrast 1.9),
// so the apps get its darker tone, about 3:1 or more on every tint in both looks.
const INK_DARK: Ink = { green: '#4caf50', red: '#e5484d', orange: '#e8a33d', blue: '#4a8fe0', sand: '#b8ad98', grey: '#8a8984', purple: '#a98bf0', text: '#e8e6e3', link: '#F39200' }
const INK_LIGHT: Ink = { green: '#2e7d32', red: '#c62828', orange: '#b26a00', blue: '#1e5fb3', sand: '#8a7f6a', grey: '#6b6a66', purple: '#6a3fc4', text: '#222222', link: '#A85C00' }

// An icon (Tabler outline) where the surface draws SVG; the old text glyph on the terminal.
type Drawers = { Svg?: (props: { source: string; alt: string; width?: number; height?: number }) => unknown; Text: (props: { dimColor?: boolean; bold?: boolean; color?: string; children?: unknown }) => unknown }
// A mail draft is a light sheet in both themes, so it never looks like Claude's own text.
const PAPER = { sheet: '#FBFAF6', ink: '#222222', label: '#6b6a66', edge: '#9a958a' }

// The apps (desktop, phone, VS Code) have their own light or dark look, which the /config "theme"
// row does not follow (2026-11-16: a light app with theme "dark" drew black text on dark tints).
// There the tints are translucent and the inks mid-tones, so both looks read well.
const TINT_ADAPTIVE = { blue: 'rgba(74,143,224,0.16)', orange: 'rgba(232,163,61,0.16)', grey: 'rgba(128,128,128,0.14)', green: 'rgba(76,175,80,0.14)', red: 'rgba(229,72,77,0.14)', sand: 'rgba(184,173,152,0.16)', purple: 'rgba(138,99,224,0.16)', mark: 'rgba(255,213,0,0.28)' }
const INK_ADAPTIVE: Ink = { green: '#3f9a45', red: '#d33a40', orange: '#cf8412', blue: '#3a82d8', sand: '#9a8f78', grey: '#8a8984', purple: '#8a63e0', text: '#8a8984', link: '#C47000' }

function inkOf(tint: { blue: string } | undefined): Ink {
  if (tint?.blue === TINT_ADAPTIVE.blue) return INK_ADAPTIVE
  return tint?.blue === '#EEF4FC' ? INK_LIGHT : INK_DARK
}

function icon(els: unknown, surface: string, name: string, color: string, glyph: string, size = 16): unknown {
  const { Svg, Text } = els as Drawers
  // The terminal's table answers every name, so the surface decides, not the table.
  if (Svg && surface !== 'terminal') return <Svg source={svgOf(name, color, size)} alt={glyph} width={size} height={size} />
  return <Text>{glyph}</Text>
}

type Run = { text: string; isMark?: boolean; kind?: 'word' | 'sentence'; href?: string }
type Size = 'caption' | 'footnote' | 'body' | 'heading' | 'title'
type TextEl = (props: { key?: string; size?: Size; weight?: 'semibold' | 'bold'; bold?: boolean; underline?: boolean; dimColor?: boolean; color?: string; children?: unknown }) => unknown
type LinkEl = (props: { key?: string; href: string; label?: string; children?: unknown }) => unknown

// A block's title: capitals, bold, in the block's colour (Stefan's 2B of 2026-12-14). The engine has no
// letter spacing, and of its sizes 13px is the nearest to the cards' 12.5px.
function label(els: unknown, title: string, color: string): unknown {
  const { Text } = els as { Text: TextEl }
  return <Text bold weight="bold" size="footnote" color={color}>{title.toLocaleUpperCase('pl')}</Text>
}

// One run of a sentence: a link is a Link; a marked word or sentence is bold in the full
// text color, while the rest of a block that holds a marked sentence is drawn dim (Stefan's
// 4A of 2026-11-04: a background looked dirty on the dark theme; the white-on-grey of the
// summary frames reads well on both themes).
// The link's colour sits on a Text inside the Link: the app gives the Link itself its own accent colour.
function emphasis(els: unknown, run: Run, link: string, key: string): unknown {
  const { Text, Link } = els as { Text: TextEl; Link?: LinkEl }
  if (run.href && Link) return <Link key={key} href={run.href}><Text bold weight="bold" underline dimColor={false} color={link}>{run.text}</Text></Link>
  if (!run.isMark) return run.text
  return <Text key={key} bold dimColor={false}>{run.text}</Text>
}

// Whether a block's rest is drawn dim: only beside a marked sentence, so a point with a
// single marked word keeps its full color.
function hasSentence(runs: { isMark: boolean; kind?: 'word' | 'sentence' }[]): boolean {
  return runs.some(run => run.isMark && run.kind === 'sentence')
}

// A text with its bold runs drawn as a marker, wherever it stands: a task's why, a question's
// why or option, a summary point's grey rest. Markdown keeps anything a span cannot draw.
function marked(els: unknown, text: string, link: string, isDim: boolean, key?: string): unknown {
  const { Text, Markdown } = els as { Text: TextEl; Markdown: (props: { text: string; dimColor?: boolean; key?: string }) => unknown }
  const blocks = blocksOf(text)
  const runs = blocks.length === 1 && blocks[0].kind === 'para' && hasMarks(blocks) ? blocks[0].runs : linkedOf(text)
  if (!runs) return <Markdown key={key} text={fileLinksOf(text)} dimColor={isDim} />
  return (
    <Text key={key} dimColor={isDim}>
      {runs.map((run, j) => emphasis(els, run, link, `r${j}`))}
    </Text>
  )
}

// The runs of a one-line text that holds a web link: Markdown would draw the link in the app's accent colour.
function linkedOf(text: string): Run[] | undefined {
  const runs = inlineOf(text)
  return runs?.some(run => run.href) ? runs : undefined
}

// A head (a question, a task, a point's result), bold whole; its links orange where a Text can draw it.
function head(els: unknown, text: string, link: string, size?: Size): unknown {
  const { Text, Markdown } = els as { Text: TextEl; Markdown: (props: { text: string }) => unknown }
  const flat = text.replace(/\*\*/g, '')
  const runs = size ? inlineOf(flat) : linkedOf(flat)
  if (!runs) return <Markdown text={`**${fileLinksOf(flat)}**`} />
  return <Text bold size={size}>{runs.map((run, j) => emphasis(els, run, link, `r${j}`))}</Text>
}

// A paragraph's runs back as the text they were cut from.
function sourceOf(runs: { text: string; href?: string; path?: string }[]): string {
  return runs.map(run => (run.href ? `[${run.text}](${run.href})` : run.path ? `[${run.text}](${run.path})` : run.text)).join('')
}

// Old frames on/off flag (shared by all sessions and accounts); ignored since 2026-12-02, only cleared.
const OFF = 'off'
// The app's colours by Claude account (decision "A: według konta", 2026-11-21); /wyglad motyw off|on.
const THEME_OFF = 'motyw-off'

const last = atom({ plugin: 'wyglad', key: 'last' } as const, null)
// Summary frames opened with their own "Pokaż szczegóły", by frame id ("<answer key>-<n>").
const openFrames = atom({ plugin: 'wyglad', key: 'openFrames' } as const, [] as string[])
// Tasks ticked off ("<answer key>:<n>") and long explanations opened (answer keys).
const doneTasks = atom({ plugin: 'wyglad', key: 'doneTasks' } as const, [] as string[])
// Tasks a newer answer replaced (a fresh login code, a new link): ticked, and drawn as "zastąpione".
const staleTasks = atom({ plugin: 'wyglad', key: 'staleTasks' } as const, [] as string[])
// Each answer's number in the conversation and the moment it was finished, by its key.
const stamps = atom({ plugin: 'wyglad', key: 'stamps' } as const, {} as Record<string, Stamp>)
// Questions Stefan has answered, by their id ("<answer key>:q1"): what he chose ("7B").
const answered = atom({ plugin: 'wyglad', key: 'answered' } as const, {} as Record<string, string>)

// "1.11.2026, 14:03:27" in local time; the day left out when it is `sameDayAs`.
function stampText(at: number, sameDayAs?: number): string {
  const d = new Date(at)
  const two = (n: number) => String(n).padStart(2, '0')
  const day = `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`
  const time = `${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`
  const isSameDay = sameDayAs !== undefined && new Date(sameDayAs).toDateString() === d.toDateString()
  return isSameDay ? time : `${day}, ${time}`
}
const openTexts = atom({ plugin: 'wyglad', key: 'openTexts' } as const, [] as string[])
// Every task asked of Stefan in this session, and the questions of the latest answer.
const sprawy = atom({ plugin: 'wyglad', key: 'sprawy' } as const, [] as Sprawa[])
// The text of the latest final answer, so a short one without ▶ is not taken for a work note.
const finalText = atom({ plugin: 'wyglad', key: 'finalText' } as const, null as string | null)
const PANE = 'sprawy'

// Whether the engine draws a scrolling pane (Box overflowY="scroll", from Claude Code 2.1.337).
// Unknown or older: false, so the pane is never refused as a whole.
export function scrollsFrom(version: string | undefined): boolean {
  const m = /^(\d+)\.(\d+)\.(\d+)/.exec(version ?? '')
  if (!m) return false
  const [a, b, c] = m.slice(1).map(Number)
  return a > 2 || (a === 2 && (b > 1 || (b === 1 && c >= 337)))
}
async function canScroll($: { session: { version: () => Promise<{ version: string; base?: string }> } }): Promise<boolean> {
  try {
    const v = await $.session.version()
    return scrollsFrom(v.base ?? v.version)
  } catch {
    return false
  }
}

// A long explanation shows this many lines until opened.
const SHORT = 12
// …and folds at all only above this many lines.
const LONG = 40
// Zrobione, Problem and Dla informacji fold only above this many lines together.
const FOLD_LINES = 15

// What a work step was, in plain words, for its one faint line.
const STEPS: Record<string, string> = {
  Bash: 'polecenie', PowerShell: 'polecenie', Read: 'czytam plik', Write: 'zapisuję plik', Edit: 'zmieniam plik',
  Grep: 'szukam w plikach', Glob: 'szukam plików', WebSearch: 'szukam w internecie', WebFetch: 'czytam stronę',
  Agent: 'pomocnik', Skill: 'umiejętność', ToolSearch: 'przygotowuję narzędzia',
}
const stepOf = (tool: string) => STEPS[tool] ?? (tool.startsWith('mcp__') ? 'usługa zewnętrzna' : tool)

// The answer layout Claude is told about lives in ~/.claude/rules/wyglad-uklad-odpowiedzi.md:
// since Claude 2.1.304 a Team plan's built-in security plugin skips a mod's prompt.compose hook.

// The same reply always gets the same key, so the band can scroll to it.
function keyOf(headline: string): string {
  let hash = 0
  for (const char of headline) hash = (hash * 31 + char.charCodeAt(0)) | 0
  return `start-${(hash >>> 0).toString(36)}`
}

function summaryOf(reply: Reply): Last {
  // Count the items the frame draws, plus rows of an old-style task table (| 1 | … |);
  // a fenced block is one plain piece, so a pasted instruction never inflates the number.
  const todos = reply.parts
    .filter(part => part.kind === 'todo')
    .flatMap(part => itemsOf(part.body))
    .flatMap(item => (item.isItem ? [item] : item.text.startsWith('```') ? [] : item.text.split(/\r?\n/).filter(l => /^\s*\|\s*\d/.test(l))))
  const questions = reply.parts.filter(part => part.kind === 'questions').flatMap(part => splitQuestions(part.body))

  // Only an answer written in the sections can say "nothing for you"; a free-form one says nothing.
  const isStructured = reply.parts.some(part => part.kind !== 'plain')

  return { headline: reply.headline, key: keyOf(reply.headline), todos: todos.length, questions: questions.length, isStructured }
}

// The newest matters that fit the engine's limit for a value kept with the conversation (100,000 characters).
export function kept(list: Sprawa[]): Sprawa[] {
  let out = list.slice(-100)
  while (out.length > 1 && JSON.stringify(out).length > 90_000) out = out.slice(1)
  return out
}

// One short line for a folded section: its first sentence.
function gist(part: Part): string {
  const text = part.kind === 'done' && part.title.length > 30 ? part.title : part.body
  const line = text.split(/\r?\n/).map(l => l.replace(/^\s*([-*]|\d+\.)\s*/, '').replace(/[*_`]/g, '').trim()).find(l => l !== '') ?? ''
  const more = text.split(/\r?\n/).filter(l => /^\s*([-*]|\d+\.)/.test(l)).length - 1

  return more > 0 ? `${line} (+${more})` : line
}

// A task list split into its items ("1. …", "- …"), each to get its own dot.
// Other lines in a row (a sentence, a table) stay together as one block.
// A fenced block (``` … ```) is text to copy, never a list of tasks: it stays one
// piece, fences included, so a pasted instruction is not turned into tick boxes.
// "Zmień hasło (5 min) – po to": what to do reads bold, why reads faint.
// "[plan.pdf](plan.pdf)", "[Plan](C:\Projekty\plan.pdf)": a link to a file on this
// computer, not a web address. Returns its label and path.
export function fileOf(text: string): { label: string; path: string } | undefined {
  const link = new RegExp(String.raw`^\s*\**\s*` + LINK + String.raw`\s*\**\s*[.;,]?\s*$`).exec(text)
  if (!link) return undefined
  const path = link[2]
  if (/^(https?|mailto|ftp):/i.test(path)) return undefined
  return { label: link[1], path }
}

// A mail draft, written as a fenced block tagged `mail`: header lines ("Do: Anna",
// "Temat: …") up to the first blank line, then the body exactly as it is to be sent.
export type Mail = { headers: [string, string][]; body: string }
const MAIL_HEADER = /^(Do|DW|UDW|Od|Temat|Załączniki?)\s*:\s*(.*)$/i

// Takes the mail drafts out of a text, so they can be drawn as cards of their own.
export function mailsOf(text: string): { rest: string; mails: Mail[] } {
  const mails: Mail[] = []
  const rest = text.replace(/^[ \t]*```+[ \t]*(mail|e-?mail|mejl)[ \t]*\r?\n([\s\S]*?)\r?\n[ \t]*```+[ \t]*$/gim, (_all, _tag, inner: string) => {
    const lines = inner.split(/\r?\n/)
    const headers: [string, string][] = []
    let at = 0
    while (at < lines.length && MAIL_HEADER.test(lines[at])) {
      const m = MAIL_HEADER.exec(lines[at])!
      headers.push([m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase(), m[2].trim()])
      at++
    }
    if (headers.length > 0) while (at < lines.length && lines[at].trim() === '') at++
    mails.push({ headers, body: lines.slice(at).join('\n').replace(/\s+$/, '') })
    return ''
  })
  return { rest: rest.replace(/\n{3,}/g, '\n\n').trim(), mails }
}

// A messenger draft (WhatsApp, Teams…), written as a fenced block tagged `whatsapp`, `teams`
// or `wiadomosc` with a "Przez: Signal" line: who it goes to, then the text. A line of only
// "---" starts the next message, since each one is sent apart (Stefan 2026-12-06, „2A”).
export type Chat = { app: string; headers: [string, string][]; messages: string[] }
const CHAT_HEADER = /^(Do|Rozmowa|Grupa|Czat|Kanał|Kanal|Od|Przez|Komunikator)\s*:\s*(.*)$/i
const CHAT_APPS: Record<string, string> = { whatsapp: 'WhatsApp', teams: 'Teams', signal: 'Signal', messenger: 'Messenger', telegram: 'Telegram', sms: 'SMS' }
// The messenger's own window in dark mode (Stefan 2026-12-10: „niech wygląda jak WhatsApp w trybie ciemnym”, „1B”):
// a grey bar with the avatar and the conversation, under it the black chat inside the same frame,
// a „Szkic” badge like a date in the chat, the bubbles on the right as sent messages.
type ChatPalette = { frame: string; wall: string; bubble: string; ink: string; sub: string; avatar: string; badge: string }
export const CHAT_COLORS: Record<string, ChatPalette> = {
  WhatsApp: { frame: '#202C33', wall: '#0B141A', bubble: '#005C4B', ink: '#E9EDEF', sub: '#8696A0', avatar: '#6A7175', badge: '#182229' },
  Teams: { frame: '#292929', wall: '#1F1F1F', bubble: '#3D3E66', ink: '#FFFFFF', sub: '#ADADAD', avatar: '#4F52B2', badge: '#2E2E2E' },
}
const CHAT_DEFAULT: ChatPalette = { frame: '#1F2A3A', wall: '#111822', bubble: '#2F5DA8', ink: '#EEF2F8', sub: '#93A1B5', avatar: '#5B6B82', badge: '#1A2433' }

// Initials for the round avatar in the bar: „Piotr Stolarczyk” → „PS”, „Mieszkańcy Willi Muzyków” → „MW”.
export function initialsOf(name: string): string {
  const words = name.replace(/[„”"]/g, '').split(/\s+/).filter(w => /^\p{L}/u.test(w))
  return ((words[0]?.[0] ?? '?') + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase()
}

// Takes the messenger drafts out of a text, so they can be drawn as cards of their own.
export function chatsOf(text: string): { rest: string; chats: Chat[] } {
  const chats: Chat[] = []
  const rest = text.replace(
    /^[ \t]*```+[ \t]*(whatsapp|teams|signal|messenger|telegram|sms|wiadomo(?:ść|sc))[ \t]*\r?\n([\s\S]*?)\r?\n[ \t]*```+[ \t]*$/gim,
    (_all, tag: string, inner: string) => {
      const lines = inner.split(/\r?\n/)
      const headers: [string, string][] = []
      let app = CHAT_APPS[tag.toLowerCase()] ?? ''
      let at = 0
      while (at < lines.length && CHAT_HEADER.test(lines[at])) {
        const m = CHAT_HEADER.exec(lines[at])!
        const label = m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase()
        const value = m[2].trim()
        if (/^(przez|komunikator)$/i.test(label)) app = app || CHAT_APPS[value.toLowerCase()] || value
        else headers.push([label === 'Kanal' ? 'Kanał' : label, value])
        at++
      }
      while (at < lines.length && lines[at].trim() === '') at++
      const messages = lines
        .slice(at)
        .join('\n')
        .split(/\r?\n[ \t]*---+[ \t]*(?=\r?\n|$)/)
        .map(m => m.replace(/^\s+|\s+$/g, ''))
        .filter(m => m !== '')
      chats.push({ app: app || 'Komunikator', headers, messages })
      return ''
    },
  )
  return { rest: rest.replace(/\n{3,}/g, '\n\n').trim(), chats }
}

// One-line places (the pane, a struck task, a folded gist) cannot draw a link, so
// "[nazwa](adres)" becomes its name and the markers go; nothing raw is shown.
function plainOf(text: string): string {
  return text.replace(linkRe('g'), '$1').replace(/[*_`]/g, '')
}

function taskOf(text: string): { what: string; why: string } {
  // "**Zadanie 1:** …" (instruction v7) would double the number the frame draws. The what loses
  // its bold (it is drawn bold whole); the why keeps it, so a bold run there becomes a marker.
  const raw = text.replace(/^\*\*Zadanie\s+\d+:\*\*\s*/i, '').replace(/^Zadanie\s+\d+:\s*/i, '')
  const unbold = (part: string) => part.replace(/\*\*/g, '')
  const at = /\s[–—-]\s/.exec(raw)
  if (!at) {
    // No dash: "Usuń starą kartę (minuta). Na otwartej karcie …" – the first sentence is what to do.
    const stop = /[.!?]\s+(?=\S)/.exec(raw)
    if (!stop) return { what: unbold(raw), why: '' }
    return { what: unbold(raw.slice(0, stop.index)), why: raw.slice(stop.index + stop[0].length) }
  }
  // The why after the dash is a sentence of its own in the frame, so it opens with a capital.
  const why = raw.slice(at.index + at[0].length)
  return { what: unbold(raw.slice(0, at.index)), why: why.charAt(0).toLocaleUpperCase('pl') + why.slice(1) }
}

// A task's steps: indented "a) …", "b) …" (or "-") lines under it, drawn as "Krok 1a", "Krok 1b".
type Item = { isItem: boolean; text: string; steps?: string[] }

function itemsOf(body: string): Item[] {
  const out: Item[] = []
  let inFence = false
  for (const line of body.split(/\r?\n/)) {
    const prev = out[out.length - 1]
    if (/^\s*```/.test(line)) {
      if (!inFence) out.push({ isItem: false, text: line })
      else if (prev) prev.text += `\n${line}`
      inFence = !inFence
      continue
    }
    if (inFence) {
      if (prev) prev.text += `\n${line}`
      continue
    }
    if (line.trim() === '') continue
    // One task, several actions: an indented "a)" / "b)" / "-" line is a step of the task above.
    const step = /^\s{2,}(?:[a-z][.)]|[-*])\s+(.*)$/.exec(line)
    if (step && prev?.isItem) {
      prev.steps = [...(prev.steps ?? []), step[1]]
      continue
    }
    const item = /^\s*(\d+\.|[-*])\s+(.*)$/.exec(line)
    // A link to a file on this computer is not a task: it is drawn below the frame.
    if (item && fileOf(item[2])) out.push({ isItem: false, text: item[2] })
    else if (item) out.push({ isItem: true, text: item[2] })
    else if (/^\s*plik[a-z]*:\s*$/i.test(line)) continue
    else if (prev && !prev.isItem && !fileOf(prev.text)) prev.text += `\n${line}`
    else out.push({ isItem: false, text: line })
  }
  return out
}

// Points in the summary get numbers instead of bullets: fewer dots on screen.
// Numbering restarts after a paragraph; nested points and tables stay as they are.
function numbered(body: string): string {
  let n = 0
  let inFence = false
  return body
    .split(/\r?\n/)
    .map(line => {
      if (/^\s*```/.test(line)) inFence = !inFence
      if (inFence || /^\s*```/.test(line)) return line
      const point = /^[-*•]\s+(.*)$/.exec(line)
      if (point) {
        n += 1
        return `${n}. ${point[1]}`
      }
      // A sub-point under a numbered point needs a deeper indent to stay inside it.
      const sub = /^\s+[-*•]\s+(.*)$/.exec(line)
      if (sub && n > 0) return `    - ${sub[1]}`
      if (line.trim() !== '' && !/^\s/.test(line)) n = 0
      return line
    })
    .join('\n')
}

// How each summary section is drawn: its title, frame colour and tint.
const SECTION = {
  done: { title: 'Zrobione', color: 'success', tint: 'green', icon: 'circle-check', glyph: '✓' },
  failed: { title: 'Nie udało się', color: 'error', tint: 'red', icon: 'x', glyph: '✗' },
  open: { title: 'Jeszcze sprawdzam', color: 'inactive', tint: 'grey', icon: 'search', glyph: '…' },
  waiting: { title: 'Czeka na innych', color: 'inactive', tint: 'grey', icon: 'hourglass', glyph: '⧗' },
  info: { title: 'Dla informacji', color: 'inactive', tint: 'grey', icon: 'info-circle', glyph: 'i' },
} as const

// A summary split into drawable pieces: a numbered point is { n, lead, rest },
// where the lead (first sentence, or Claude's own bold start) reads bold and the
// rest faint; anything else (a table, a sub-point, a sentence) is kept as text.
// Indented lines under a point (a sub-point, a link) are its `subs`, drawn inside the
// point with their indent stripped: left as-is, four leading spaces would read as code.
type Piece = { n: string; lead: string; rest: string; subs: string[] } | { text: string }

function pieces(body: string): Piece[] {
  const out: Piece[] = []
  let fence: { text: string } | undefined
  for (const line of body.split(/\r?\n/)) {
    // A fenced block is one piece, kept whole.
    if (fence) {
      fence.text += `\n${line}`
      if (/^\s*```/.test(line)) fence = undefined
      continue
    }
    if (/^\s*```/.test(line)) {
      fence = { text: line }
      out.push(fence)
      continue
    }
    if (line.trim() === '') continue
    const last = out[out.length - 1]
    if (/^\s+\S/.test(line) && last && 'n' in last) {
      last.subs.push(line.trim())
      continue
    }
    const point = /^(\d+)\.\s+(.*)$/.exec(line)
    if (!point) {
      out.push({ text: line })
      continue
    }
    const bold = /^\*\*(.+?)\*\*\s*(.*)$/.exec(point[2])
    if (bold) {
      // A bold that stops mid-sentence ("**…wersją**, a WhatsApp…") keeps its sentence whole in the
      // lead, so no grey line ever opens with a comma.
      const open = /^[,;:–-]/.test(bold[2]) ? /^(.*?[.!?])(?:\s+(\S.*))?$/.exec(bold[2]) : null
      if (open) out.push({ n: point[1], lead: `${bold[1]}${open[1]}`, rest: open[2] ?? '', subs: [] })
      else if (/^[,;:–-]/.test(bold[2])) out.push({ n: point[1], lead: `${bold[1]}${bold[2]}`, rest: '', subs: [] })
      else out.push({ n: point[1], lead: bold[1], rest: bold[2], subs: [] })
      continue
    }
    const cut = /^(.*?[.:!?])\s+(\S.*)$/.exec(point[2])
    out.push(cut ? { n: point[1], lead: cut[1], rest: cut[2], subs: [] } : { n: point[1], lead: point[2], rest: '', subs: [] })
  }
  return out
}

// Faint blue inside the question cards and faint orange behind the tasks,
// light or dark as the theme is.
async function tintOf($: { config: { list: () => Promise<readonly { key: string; value: unknown }[]> } }, surface?: string): Promise<{ blue: string; orange: string; grey: string; green: string; red: string; sand: string; purple: string; mark: string } | undefined> {
  if (surface && surface !== 'terminal') return TINT_ADAPTIVE
  try {
    const theme = String((await $.config.list()).find(row => row.key === 'theme')?.value ?? 'dark')
    return theme.includes('light') ? { blue: '#EEF4FC', orange: '#FDF3E7', grey: '#F2F2F0', green: '#EEF6EA', red: '#FCEEEE', sand: '#F6F3EC', purple: '#F3EEFC', mark: '#FFF0A6' } : { blue: '#17212E', orange: '#2A1F14', grey: '#222326', green: '#172116', red: '#2A1616', sand: '#262320', purple: '#221B2E', mark: '#3a3720' }
  } catch {
    return undefined
  }
}

function needsOf(todos: number, questions: number): string {
  return [
    todos > 0 ? count(todos, 'zadanie', 'zadania', 'zadań') : '',
    questions > 0 ? count(questions, 'pytanie', 'pytania', 'pytań') : '',
  ].filter(Boolean).join(' i ')
}

// Tasks of the latest answer, in the order of their numbers in the frame.
async function tasksOfLast($: Parameters<typeof read>[0]): Promise<Sprawa[]> {
  const answer = await read($, last)
  if (!answer) return []
  return (await read($, sprawy)).filter(one => one.kind === 'todo' && one.id.startsWith(`${answer.key}:`))
}

// A system notification. The engine's own `$.ui.notify` reaches terminals only
// (the desktop app answers `no-surface`), so Windows draws the toast itself,
// through PowerShell; the XML travels on stdin, so no quoting can break it.
async function notify($: Parameters<typeof read>[0], title: string, text: string): Promise<void> {
  const sent = await $.ui.notify(text, { title }).catch(() => ({ isSent: false as const }))
  if (sent.isSent) return
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  const xml = `<toast><visual><binding template="ToastGeneric"><text>${esc(title)}</text><text>${esc(text)}</text></binding></visual></toast>`
  const script = [
    '[Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime] | Out-Null',
    '[Windows.Data.Xml.Dom.XmlDocument, Windows.Data.Xml.Dom.XmlDocument, ContentType = WindowsRuntime] | Out-Null',
    '$x = New-Object Windows.Data.Xml.Dom.XmlDocument',
    '$x.LoadXml([Console]::In.ReadToEnd())',
    '$t = New-Object Windows.UI.Notifications.ToastNotification $x',
    "[Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier('{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\\WindowsPowerShell\\v1.0\\powershell.exe').Show($t)",
  ].join('; ')
  await $.process.run(['powershell', '-NoProfile', '-NonInteractive', '-Command', script], { stdin: xml, timeoutMs: 15_000 }).catch(() => undefined)
}

// Two buttons for a file on this computer: open it in its program, or show it selected in
// its folder. Both through Windows itself (the app's own reveal tool did nothing for Stefan).
async function openFile($: Parameters<typeof read>[0], path: string, how: 'open' | 'reveal', label: string): Promise<void> {
  const full = path.replace(/\//g, '\\')
  const argv = how === 'open' ? ['cmd', '/c', 'start', '', full] : ['explorer.exe', `/select,${full}`]
  await $.process.run(argv, { timeoutMs: 15_000 }).catch(() => $.ui.toast(`Nie udało się otworzyć ${label}`))
}

function fileButtons(els: unknown, $: Parameters<typeof read>[0], keyBase: string, file: { label: string; path: string }): unknown {
  const { Box, Button } = els as { Box: (p: object) => unknown; Button: (p: object) => unknown }
  return (
    <Box flexDirection="row" gap={1}>
      <Button key={`${keyBase}-open`} label="Otwórz" onPress={() => void openFile($, file.path, 'open', file.label)} />
      <Button key={`${keyBase}-reveal`} label="Pokaż w folderze" onPress={() => void openFile($, file.path, 'reveal', file.label)} />
    </Box>
  )
}

// The folder the session works in, as its short name: the nearest thing to a
// session title a mod can read.
async function placeOf($: Parameters<typeof read>[0]): Promise<string> {
  const cwd = await $.session.cwd().catch(() => '')
  return cwd.replace(/[\\/]+$/, '').split(/[\\/]/).pop() ?? ''
}

// The Polish word for what the turn is doing, drawn in the working row.
const DOING: Record<string, string> = { thinking: 'Myślę', requesting: 'Pytam model', 'tool-use': 'Pracuję', 'tool-input': 'Pracuję', responding: 'Piszę odpowiedź' }

// "1B" → "B": the letter of an option id, whatever number it carries.
function letterOfId(id: string): string {
  return id.replace(/^\d+/, '')
}

function count(n: number, one: string, few: string, many: string): string {
  const word = n === 1 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many
  return `${n} ${word}`
}

// What the last theme set came to, for "/wyglad stan".
const motyw: { account: Account | null; note: string } = { account: null, note: 'jeszcze nie ustawiony' }
// Sets the account's colours. Never throws: a broken theme must not take the frames with it.
// Is the company mod "kolory-firmy" synced from this organization's library? It then owns the company
// colours (brand chosen once: GRUPA, MED, WORK, CARE), so this mod leaves the theme to it (2026-11-23).
async function hasTeamMod($: EngineInterface, org: string | undefined): Promise<boolean> {
  if (!org) return false
  const home = (await $.env.get('USERPROFILE').catch(() => undefined)) ?? (await $.env.get('HOME').catch(() => undefined))
  const dir = await $.env.get('CLAUDE_CONFIG_DIR').catch(() => undefined)
  const synced = `${(dir ?? `${home}/.claude`).replace(/\\/g, '/')}/plugins/synced`
  const installed = await $.fs.read(`${(dir ?? `${home}/.claude`).replace(/\\/g, '/')}/plugins/installed_plugins.json`).catch(() => undefined)
  if (typeof installed === 'string' && installed.includes('"kolory-firmy@')) return true
  const orgs = await $.fs.list(synced).catch(() => [])
  for (const o of orgs) {
    if (o.kind !== 'dir' || !o.name.toLowerCase().startsWith(org.toLowerCase())) continue
    const plugins = await $.fs.list(`${synced}/${o.name}`).catch(() => [])
    for (const p of plugins) {
      if (p.kind !== 'dir') continue
      const text = await $.fs.read(`${synced}/${o.name}/${p.name}/.claude-plugin/plugin.json`).catch(() => undefined)
      if (typeof text === 'string' && /"name"\s*:\s*"kolory-firmy"/.test(text)) return true
    }
  }
  // The desktop app loads the organization's library itself, from <LOCALAPPDATA>/Claude-Data/<app>/rpm/<user>/<org>/plugin_*.
  const local = await $.env.get('LOCALAPPDATA').catch(() => undefined)
  if (!local) return false
  const data = `${local.replace(/\\/g, '/')}/Claude-Data`
  const org8 = org.toLowerCase().slice(0, 8)
  for (const app of await $.fs.list(data).catch(() => [])) {
    if (app.kind !== 'dir') continue
    for (const user of await $.fs.list(`${data}/${app.name}/rpm`).catch(() => [])) {
      if (user.kind !== 'dir') continue
      const base = `${data}/${app.name}/rpm/${user.name}/${org8}`
      for (const p of await $.fs.list(base).catch(() => [])) {
        if (p.kind !== 'dir' || !p.name.startsWith('plugin_')) continue
        const text = await $.fs.read(`${base}/${p.name}/.claude-plugin/plugin.json`).catch(() => undefined)
        if (typeof text === 'string' && /"name"\s*:\s*"kolory-firmy"/.test(text)) return true
      }
    }
  }
  return false
}

async function setTheme($: EngineInterface): Promise<void> {
  try {
    const org = await $.env.get('CLAUDE_CODE_ORGANIZATION_UUID').catch(() => undefined)
    const dir = await $.env.get('CLAUDE_CONFIG_DIR').catch(() => undefined)
    const account = accountOf(org, dir)
    motyw.account = account
    if (account === null) {
      motyw.note = 'nie ustawiony: organizacja spoza ELMI i ATERIMA'
      return
    }
    if (account !== 'Personal' && (await hasTeamMod($, org))) {
      motyw.note = 'kolory daje mod firmy „kolory-firmy” (marka: /marka)'
      return
    }
    const { theme, problems } = lookOf(account)
    const stop = unpainted(problems)
    if (stop) {
      motyw.note = `nie ustawiony: ${stop}`
      return
    }
    const set = await $.theme.set({ colors: theme })
    motyw.note = set.isDrawn ? 'ustawiony' : `ustawiony, ale ten ekran go nie rysuje (${set.reason})`
  } catch (err) {
    motyw.note = `nie ustawiony: ${err instanceof Error ? err.message : String(err)}`
  }
}

export const register: Register = on => {
  // Every handler first asks quiet(): the library's copy gives way to the repository's copy on Stefan's computer (kopia.ts).
  // How often this session asked the mod to draw an answer, and on which screens (for "/wyglad stan").
  const drawn: { count: number; surfaces: string[] } = { count: 0, surfaces: [] }
  on('session.start', async ($, e, next) => {
    if (await quiet($, 'wyglad')) return next(e)
    await $.command.register({
      name: 'wyglad',
      description: 'Wygląd odpowiedzi jest włączony zawsze: /wyglad pokazuje stan, /wyglad motyw on|off (kolory aplikacji według konta)',
    })
    // The account's colours; on a reload too, and never a clear here (it would wipe any theme).
    if ((await $.store.get(THEME_OFF)) !== true) await setTheme($)
    await $.command.register({ name: 'sprawy', description: 'Panel „Moje sprawy”: zadania do odhaczenia i pytania' })
    // A tool Claude calls to tick tasks off in "Moje sprawy" when Stefan says "1 zrobiłem".
    await $.tool.register({
      name: 'odhacz',
      description: 'Odhacza zadania w panelu „Moje sprawy”. Wywołaj, gdy użytkownik napisze, że zadanie zrobił („1 zrobiłem”) albo że odpada; numery to numery z ramki „Zadania dla Ciebie” ostatniej odpowiedzi. Gdy dajesz użytkownikowi nowe zadanie zamiast wcześniejszego (nowy kod logowania, nowy link, zmieniony krok), wywołaj z `tekst` = fragment treści starego zadania i `stan` = nieaktualne, żeby stare zadanie znikło z panelu i było skreślone jako zastąpione.',
      inputSchema: {
        type: 'object',
        properties: {
          numery: { type: 'array', items: { type: 'integer', minimum: 1 }, description: 'Numery zadań z ostatniej odpowiedzi' },
          tekst: { type: 'string', description: 'Fragment treści zadania z dowolnej wcześniejszej odpowiedzi (zamiast numerów), np. „kod C57H2”' },
          stan: { type: 'string', enum: ['zrobione', 'odpada', 'nieaktualne', 'otwarte'], description: 'zrobione i odpada skreślają zadanie; nieaktualne skreśla je jako zastąpione nowszym; otwarte przywraca je' },
        },
      },
      isDeferred: false,
    })

    return next(e)
  })

  on('tool.call', { tool: 'mcp__wyglad__odhacz' }, async ($, e, next) => {
    if (await quiet($, 'wyglad')) return next(e)
    const input = e as unknown as { numery?: number[]; tekst?: string; stan?: string }
    const tasks = await tasksOfLast($)
    const stan = input.stan ?? 'zrobione'
    const hit: { n: number | string; task?: Sprawa }[] = (input.numery ?? []).map(n => ({ n, task: tasks[n - 1] }))
    // A fragment names a task of any earlier answer, open or not, newest match first.
    const fragment = input.tekst?.trim().toLowerCase()
    if (fragment) {
      const found = (await read($, sprawy)).filter(one => one.kind === 'todo' && plainOf(one.text).toLowerCase().includes(fragment)).reverse()
      hit.push(found.length > 0 ? { n: `„${input.tekst}”`, task: found[0] } : { n: `„${input.tekst}”` })
    }
    const ids = hit.flatMap(h => (h.task ? [h.task.id] : []))
    await update($, doneTasks, list => (stan === 'otwarte' ? list.filter(id => !ids.includes(id)) : [...list.filter(id => !ids.includes(id)), ...ids]), { lasts: 'transcript' })
    await update($, staleTasks, list => (stan === 'nieaktualne' ? [...list.filter(id => !ids.includes(id)), ...ids] : list.filter(id => !ids.includes(id))), { lasts: 'transcript' })
    await $.ui.invalidate('ui.render')
    const lines = hit.map(h => (h.task ? `${h.n}. ${h.task.text} – ${stan}` : `${h.n}. brak takiego zadania`))
    const open = tasks.length - (await read($, doneTasks)).filter(id => tasks.some(t => t.id === id)).length
    $.ui.status(open > 0 ? `czeka: ${count(open, 'zadanie', 'zadania', 'zadań')}` : undefined)
    return { result: [...lines, `Otwartych zadań z ostatniej odpowiedzi: ${open}.`].join('\n') }
  }).catch(($, e, next) => (next.called ? next(e) : { deny: 'wyglad: odhaczanie nie powiodło się' }))

  // "1 zrobiłem, 3 odpada": the model reads which tasks those numbers name.
  const SAID = /(\d+(?:\s*(?:,|i|oraz)\s*\d+)*)\s*(zrobi[łl][ae]m|zrobione|gotowe|załatwione|odpada|odpad[łl]o|pomijam|rezygnuj[eę]|nie zrobi[eę])/giu
  on('prompt.submit', async ($, e, next) => {
    if (await quiet($, 'wyglad')) return next(e)
    if (e.text.length > 400) return next(e)
    const tasks = await tasksOfLast($)
    const notes: string[] = []
    // "7B": the running number of a question of the latest answer, which the model knows as "Pytanie 1".
    const answer = await read($, last)
    const stamp = answer ? (await read($, stamps))[answer.key] : undefined
    if (answer && stamp && stamp.questions > 0) {
      for (const m of e.text.matchAll(/\b(\d+)\s*([A-Z])\b/g)) {
        const n = Number(m[1])
        if (n > stamp.qBase && n <= stamp.qBase + stamp.questions) {
          notes.push(`${m[1]}${m[2]}: Pytanie ${n - stamp.qBase} z Twojej ostatniej odpowiedzi (u użytkownika numerowane narastająco jako ${n}), opcja ${m[2]}.`)
          const id = `${answer.key}:q${n - stamp.qBase}`
          await update($, answered, all => ({ ...all, [id]: `${n}${m[2]}` }), { lasts: 'transcript' })
        }
      }
    }
    for (const m of e.text.matchAll(SAID)) {
      const stan = /zrobi|gotowe|załatw/i.test(m[2]) ? 'zrobione' : 'odpada'
      for (const n of m[1].split(/\D+/).filter(Boolean).map(Number)) {
        const task = tasks[n - 1]
        notes.push(task ? `Zadanie ${n} („${task.text}”): ${stan}.` : `Zadanie ${n}: brak takiego numeru w ostatniej odpowiedzi.`)
      }
    }
    if (notes.length === 0) return next(e)
    const note = [`Numery w wiadomości użytkownika odnoszą się do Twojej ostatniej odpowiedzi (zadania z ramki „Zadania dla Ciebie”, pytania numerowane narastająco w całej rozmowie):`, ...notes, 'Zadania odhacz narzędziem odhacz i potwierdź jednym zdaniem.'].join('\n')
    return next({ ...e, context: [...(e.context ?? []), note] })
  })

  on('command.run', { command: 'sprawy' }, async ($, e, next) => {
    if (await quiet($, 'wyglad')) return next(e)
    await $.ui.open({ id: PANE, title: 'Moje sprawy' })

    return { text: 'Otworzyłem panel „Moje sprawy”.' }
  })

  // The pane is a table of contents: one line per task or question, a tick box
  // for tasks, and ↗ to jump to the full text in the answer, where it is answered.
  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e, next) => {
    if (await quiet($, 'wyglad')) return next(e)
    const { Box, Text, Button } = $.ui.resolve(e)
    const list = await read($, sprawy)
    const ticked = await read($, doneTasks)
    const stale = await read($, staleTasks)
    const tasks = list.filter(one => one.kind === 'todo')
    const open = tasks.filter(one => !ticked.includes(one.id))
    const done = tasks.filter(one => ticked.includes(one.id))
    const replied = await read($, answered)
    const asks = list.filter(one => one.kind === 'question' && !replied[one.id])
    const tick = (id: string) => () => void update($, doneTasks, l => (l.includes(id) ? l.filter(x => x !== id) : [...l, id]), { lasts: 'transcript' })
    const jump = (target: string) => () => void $.ui.scroll({ to: { key: target }, block: 'start' }).catch(() => undefined)
    const answerOf = (id: string) => id.split(':')[0]
    // Decision (2026-12-06, Stefan: "Od razu"): a long list scrolls instead of being cut off.
    // overflowY="scroll" exists from Claude Code 2.1.337; an older engine refuses the prop and would
    // skip the whole pane, so there the list is drawn as before. The engine passes it to the terminal
    // alone: the desktop app, VS Code and the phone drop it and scroll the pane by themselves.
    const scrolls = await canScroll($)

    const list_ = (
      <Box flexDirection="column" gap={1}>
        <Text bold>{`Do zrobienia (${open.length})`}</Text>
        {open.length === 0 ? <Text dimColor>Nic nie czeka na Ciebie.</Text> : null}
        {open.map(one => (
          <Box key={one.id} flexDirection="row" gap={1}>
            <Button key={`p-${one.id}`} label="☐" onPress={tick(one.id)} />
            <Button key={`j-${one.id}`} label="↗" onPress={jump(`${answerOf(one.id)}-todo`)} />
            <Text wrap="truncate-end">{plainOf(one.text)}</Text>
          </Box>
        ))}
        {asks.length > 0 ? <Text bold>{`Pytania (${asks.length})`}</Text> : null}
        {asks.map(one => (
          <Box key={one.id} flexDirection="row" gap={1}>
            <Button key={`j-${one.id}`} label="↗" onPress={jump(`${answerOf(one.id)}-${one.id.split(':')[1]}`)} />
            <Text wrap="truncate-end">{plainOf(one.text)}</Text>
          </Box>
        ))}
        {done.length > 0 ? <Text bold dimColor>{`Odhaczone (${done.length})`}</Text> : null}
        {done.map(one => (
          <Box key={one.id} flexDirection="row" gap={1}>
            <Button key={`p-${one.id}`} label="☑" onPress={tick(one.id)} />
            <Text dimColor strikethrough wrap="truncate-end">{plainOf(one.text)}</Text>
            {stale.includes(one.id) ? <Text dimColor>zastąpione</Text> : null}
          </Box>
        ))}
      </Box>
    )
    return scrolls ? <Box flexDirection="column" flexGrow={1} overflowY="scroll">{list_}</Box> : list_
  })

  on('command.run', { command: 'wyglad' }, async ($, e, next) => {
    if (await quiet($, 'wyglad')) return next(e)
    const arg = e.args.trim().toLowerCase()
    // "/wyglad motyw on|off": the app's colours by account, apart from the frames' on/off.
    if (arg === 'motyw' || arg.startsWith('motyw ')) {
      const want = arg.slice(5).trim()
      const isOff = want === 'off' ? true : want === 'on' ? false : (await $.store.get(THEME_OFF)) !== true
      await $.store.set(THEME_OFF, isOff)
      if (isOff) {
        await $.theme.clear().catch(() => undefined)
        motyw.note = 'wyłączony'
        return { text: 'Kolory aplikacji: zwykłe. Włączysz: /wyglad motyw on' }
      }
      await setTheme($)
      return { text: `Kolory aplikacji według konta ${motyw.account ?? ''}: ${motyw.note}. Wyłączysz: /wyglad motyw off` }
    }
    // Decision (2026-12-02, replaces 1A): "ja nie chce miec wybotu tylko chce miec to wlaczone wszedzie i zawsze".
    // The frames have no switch any more: every "/wyglad" (stan, on, off, nothing) only shows the state.
    // The old shared "off" flag is ignored everywhere and cleared here, so nothing can switch the frames off.
    // "/wyglad stan" also says whether the app handed this session's answers to the mod to draw:
    // some sessions (e.g. ones run in the background) are shown by the app on its own.
    if ((await $.store.get(OFF)) !== undefined) await $.store.set(OFF, false)
    const seen = drawn.count === 0
      ? 'Aplikacja w tej sesji jeszcze ani razu nie dała modowi odpowiedzi do narysowania. Ramek tu nie będzie: tę sesję aplikacja pokazuje sama, bez modów (tak bywa w sesjach w tle).'
      : `Mod narysował w tej sesji ${count(drawn.count, 'odpowiedź', 'odpowiedzi', 'odpowiedzi')} (ekran: ${drawn.surfaces.join(', ')}).`
    const themeOff = (await $.store.get(THEME_OFF)) === true
    const colours = themeOff ? 'Kolory aplikacji wyłączone (/wyglad motyw on).' : `Kolory aplikacji: konto ${motyw.account ?? 'nieznane'}, ${motyw.note}.`
    const asked = arg === 'off' || arg === 'on' ? ' Wyglądu nie da się wyłączyć: jest włączony zawsze, we wszystkich sesjach.' : ''
    // Which copy draws (library or repository) and its version: the live check after every release (CLAUDE.md).
    const root = String($.plugin.root ?? '')
    const manifest = await $.fs.read(`${root}/.claude-plugin/plugin.json`).catch(() => undefined)
    const copy = copyOf(root, typeof manifest === 'string' ? manifest : undefined)
    return { text: `Wygląd odpowiedzi włączony zawsze (${copy}).${asked} ${seen} ${colours}` }
  })

  // Remember the last answer for the band above the prompt.
  on('turn.complete', async ($, e, next) => {
    if (await quiet($, 'wyglad')) return next(e)
    const done = await next(e)
    if (e.reason === 'answer' && e.agentId === undefined) {
      // Kept with the conversation, like every value below: the app shuts an idle session down and starts it
      // again on the next message, and a value written without `lasts` is gone then (2026-12-28).
      // The end alone: it is compared with a message of at most 300 characters.
      await update($, finalText, () => e.answer.trim().slice(-300) || null, { lasts: 'transcript' })
      const reply = splitReply(e.answer)
      const summary = reply ? summaryOf(reply) : null
      await update($, last, () => summary, { lasts: 'transcript' })
      if (summary) {
        const at = await $.clock.now().catch(() => Date.now())
        await update($, stamps, all => (all[summary.key] ? all : { ...all, [summary.key]: { n: Object.keys(all).length + 1, at, qBase: Object.values(all).reduce((sum, s) => sum + (s.questions ?? 0), 0), questions: summary.questions } }), { lasts: 'transcript' })
      }
      if (reply && summary) {
        const tasks: Sprawa[] = reply.parts
          .filter(part => part.kind === 'todo')
          .flatMap(part => itemsOf(part.body))
          .flatMap((item, i) => (item.isItem ? [{ id: `${summary.key}:${i}`, kind: 'todo' as const, text: item.text.replace(/[*_`]/g, ''), letters: [] }] : []))
        // Questions are numbered on through the conversation ("Pytanie 7"), so no two share a number.
        const qBase = (await read($, stamps))[summary.key]?.qBase ?? 0
        const asks: Sprawa[] = reply.parts
          .filter(part => part.kind === 'questions')
          .flatMap(part => splitQuestions(part.body))
          .map(q => ({ id: `${summary.key}:q${q.number}`, kind: 'question' as const, text: `${qBase + Number(q.number)}. ${q.text.split(`\n\n`)[0].replace(/\*\*/g, '')}`, letters: lettersOf(q).map(l => `${qBase + Number(q.number)}${l}`), options: optionsOf(q).map(o => ({ ...o, id: `${qBase + Number(q.number)}${letterOfId(o.id)}` })) }))
        await update($, sprawy, list => kept([
          ...list.filter(one => one.kind === 'todo' && !tasks.some(t => t.id === one.id)),
          ...tasks,
          ...asks,
        ]), { lasts: 'transcript' })
      }
      const needs = summary ? needsOf(summary.todos, summary.questions) : ''
      if (needs) $.ui.toast(`Gotowe. Potrzebuję od Ciebie: ${needs}`, { timeoutMs: 8000 })
      // The status line keeps the count in view without scrolling.
      $.ui.status(needs ? `czeka: ${needs}` : undefined)
      // A question stops the work until Stefan answers, so it is the one thing
      // that leaves the window: a system notification, not just a toast.
      if (summary && summary.questions > 0) {
        const where = await placeOf($)
        await notify($, `Claude czeka na Twoją odpowiedź${where ? ` · ${where}` : ''}`, `${summary.headline} Czeka: ${count(summary.questions, 'pytanie', 'pytania', 'pytań')}.`)
      }
    }

    return done
  })

  // A compaction keeps what waits on Stefan: the summarizer is told the open tasks
  // and questions of the latest answer, so their numbers survive the summary.
  on('session.compact', async ($, e, next) => {
    if (await quiet($, 'wyglad')) return next(e)
    if (e.agentId !== undefined || e.trigger === 'precompute') return next(e)
    const answer = await read($, last)
    if (!answer) return next(e)
    const mine = (await read($, sprawy)).filter(one => one.id.startsWith(`${answer.key}:`))
    const ticked = await read($, doneTasks)
    const tasks = mine.filter(one => one.kind === 'todo')
    const lines = [
      ...tasks.map((t, i) => `${i + 1}. ${plainOf(t.text)}${ticked.includes(t.id) ? ' (odhaczone)' : ''}`),
      ...mine.filter(one => one.kind === 'question').map(q => `Pytanie ${plainOf(q.text)} (opcje: ${q.letters.join(', ')})`),
    ]
    if (lines.length === 0) return next(e)
    const note = [
      'Zachowaj w streszczeniu dosłownie, jako osobną sekcję „Czeka na użytkownika (z ostatniej odpowiedzi)”, z tymi samymi numerami:',
      `Ostatnia odpowiedź: „${answer.headline}”.`,
      ...lines,
      'Użytkownik odpowiada numerami zadań („1 zrobiłem”) i nazwami opcji („1A”), więc numeracja nie może się zmienić.',
    ].join('\n')
    return next({ ...e, instructions: e.instructions ? `${e.instructions}\n\n${note}` : note })
  })

  // Typing "1" after an answer offers its buttons' names ("1A", "1B") and
  // "1 zrobiłem" for its tasks, so a reply is two keystrokes.
  on('prompt.autocomplete', { token: /^\d/ }, async ($, e, next) => {
    if (await quiet($, 'wyglad')) return next(e)
    const below = await next(e)
    const answer = await read($, last)
    if (!answer) return below
    const mine = (await read($, sprawy)).filter(one => one.id.startsWith(`${answer.key}:`))
    const tasks = mine.filter(one => one.kind === 'todo')
    const letters = mine.flatMap(one => one.letters)
    const rows = [
      ...letters.map(l => ({ text: l, description: 'odpowiedź na pytanie' })),
      ...tasks.map((t, i) => ({ text: `${i + 1} zrobiłem`, description: t.text })),
    ].filter(row => row.text.toLowerCase().startsWith(e.token.toLowerCase()) && row.text !== e.token)
    return { suggestions: [...below.suggestions, ...rows] }
  })

  // The working row speaks Polish: "Myślę", "Pracuję", "Piszę odpowiedź".
  on('ui.render', { component: 'Spinner' }, async ($, e, next) => {
    if (await quiet($, 'wyglad')) return next(e)
    const word = DOING[e.props.mode]
    return word ? next({ ...e, props: { ...e.props, word } }) : next(e)
  })

  // The band above the prompt belongs to the "projekt" mod since 2026-11-07 (Stefan: the
  // line with "Potrzebuję od Ciebie" and the two buttons "nie sprawdziła się w ogóle").
  // The "Moje sprawy" pane stays, opened with /sprawy.

  // Work steps: a run of calls is one faint line, a single call too. Errors and
  // running calls keep the engine's own drawing, so nothing that matters hides.
  on('ui.render', { component: 'ToolGroup' }, async ($, e, next) => {
    if (await quiet($, 'wyglad')) return next(e)
    if (e.props.isExpanded) return next(e)
    const els = $.ui.resolve(e)
    const { Box, Text } = els
    const ink = inkOf(await tintOf($, e.surface))
    const kinds = [...new Set(e.props.calls.map(call => stepOf(call.tool)))].slice(0, 3).join(', ')
    const running = e.props.calls.some(call => call.isRunning) ? ' …' : ''
    return (
      <Box flexDirection="row" gap={1}>
        {icon(els, e.surface, 'settings', ink.grey, '·', 14)}
        <Text dimColor italic wrap="truncate-end">{`${count(e.props.calls.length, 'krok', 'kroki', 'kroków')} w tle (${kinds})${running}`}</Text>
      </Box>
    )
  })

  on('ui.render', { component: 'ToolUse' }, async ($, e, next) => {
    if (await quiet($, 'wyglad')) return next(e)
    const { tool, isRunning, isErrored, isInterrupted } = e.props
    if (isRunning || isErrored || isInterrupted) return next(e)
    const els = $.ui.resolve(e)
    const { Box, Text } = els
    const ink = inkOf(await tintOf($, e.surface))
    return (
      <Box flexDirection="row" gap={1}>
        {icon(els, e.surface, 'settings', ink.grey, '·', 14)}
        <Text dimColor italic>{stepOf(tool)}</Text>
      </Box>
    )
  })

  on('ui.render', { component: 'AssistantMessage' }, async ($, e, next) => {
    if (await quiet($, 'wyglad')) return next(e)
    const { text, isSummary } = e.props
    drawn.count += 1
    if (!drawn.surfaces.includes(e.surface)) drawn.surfaces.push(e.surface)
    if (isSummary) return next(e)

    const els = $.ui.resolve(e)
    const { Box, Text, Markdown, Button } = els

    // Messages written while Claude works: one faint, slanted line.
    // The final answer never is one, even short and without ▶: it keeps the engine's drawing.
    const answer = await read($, finalText)
    const isFinal = answer !== null && text.trim() !== '' && answer.endsWith(text.trim())
    if (isProgress(text) && !isFinal) {
      return (
        <Box>
          <Text dimColor italic>{`· ${progressLine(text)}`}</Text>
        </Box>
      )
    }

    const reply = splitReply(linkPaths(text))
    if (!reply) return next(e)

    const key = keyOf(reply.headline)
    const opened = await read($, openFrames)
    // Zrobione, Problem and Dla informacji show in full; only a really long lot folds.
    const isLongFold = reply.parts
      .filter(part => part.kind === 'done' || part.kind === 'failed' || part.kind === 'open' || part.kind === 'waiting' || part.kind === 'info')
      .reduce((n, part) => n + part.body.split(/\r?\n/).filter(l => l.trim() !== '').length, 0) > FOLD_LINES
    const isLatest = (await read($, last))?.key === key
    const ticked = await read($, doneTasks)
    const stale = await read($, staleTasks)
    const replied = await read($, answered)
    // The bar names the answer and the moment it was finished, so two answers are never confused.
    const stamp = (await read($, stamps))[key]
    const now = await $.clock.now().catch(() => Date.now())
    const barText = stamp ? `Odpowiedź ${stamp.n} · ${stampText(stamp.at, isLatest ? undefined : now)}` : isLatest ? 'Nowa odpowiedź' : 'Odpowiedź'
    const isOpen = (await read($, openTexts)).includes(key)
    const tint = await tintOf($, e.surface)
    const ink = inkOf(tint)
    const tick = (id: string) => () => void update($, doneTasks, list => (list.includes(id) ? list.filter(x => x !== id) : [...list, id]), { lasts: 'transcript' })
    const fill = (value: string) => () => {
      void $.prompt.fill({ text: `${value} `, mode: 'append' }).catch(() => undefined)
    }

    const todos = reply.parts.filter(part => part.kind === 'todo')
    const questions = reply.parts.filter(part => part.kind === 'questions').flatMap(part => splitQuestions(part.body))
    const plain = reply.parts.filter(part => part.kind === 'plain')
    const ORDER = ['failed', 'open', 'waiting', 'done', 'info']
    const folded = reply.parts.filter(part => ORDER.includes(part.kind)).sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind))

    return (
      <Box flexDirection="column" gap={1}>
        <Box key={key} flexDirection="column" gap={1}>
          {/* One quiet line: which answer this is and what waits for Stefan. */}
          {(() => {
            const t = tilesOf(reply.parts, questions.length)
            const count = (n: number, one: string, few: string, many: string) =>
              `${n} ${n === 1 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many}`
            const waits = [
              t.questions > 0 ? count(t.questions, 'pytanie', 'pytania', 'pytań') : '',
              t.todo > 0 ? count(t.todo, 'zadanie', 'zadania', 'zadań') : '',
            ].filter(Boolean)
            return (
              <Box flexDirection="row" gap={1} flexWrap="wrap">
                <Text dimColor bold={isLatest}>{barText}</Text>
                {isLatest && stamp ? <Text dimColor>najnowsza</Text> : null}
                {waits.length > 0 ? <Text bold color={ink.orange}>{`· czeka na Ciebie: ${waits.join(', ')}`}</Text> : null}
                {t.failed > 0 ? <Text bold color={ink.red}>{`· nie udało się: ${t.failed}`}</Text> : null}
              </Box>
            )
          })()}
          {/* The explanation is a block like the others (Stefan 2026-11-15): grey ground. A side bar only
              where there is no tinted ground (Stefan 2026-11-15: "jeżeli wszystko ma zabarwione tła, to pasek
              nie jest potrzebny; jeżeli nie ma, to jest potrzebny"). */}
          <Box flexDirection="row" backgroundColor={tint?.grey}>
          {!tint?.grey && <Box width={1} flexShrink={0} backgroundColor={ink.text} />}
          <Box flexDirection="column" flexGrow={1} paddingX={1} paddingY={1} gap={1}>
          <Box flexDirection="row" gap={1}>
            {icon(els, e.surface, 'info-circle', ink.text, 'i')}
            {label(els, 'Wyjaśnienie', 'text')}
          </Box>
          {/* Bold body text, not a ### heading: headings use another typeface in the app (Stefan 2026-11-17). */}
          {head(els, reply.headline, ink.link, 'body')}
        {(() => {
          // A long explanation shows its first lines until opened.
          const lines = chatsOf(mailsOf(plain.map(part => part.body).join('\n\n')).rest).rest.split('\n')
          if (lines.length === 1 && lines[0] === '') return null
          // Cut only at a blank line outside a table, so no table is ever split.
          // …and never right after a heading ("Zrobię sam:", "**Na ciebie**"), which would leave it empty.
          const isHeading = (line = '') => /:\s*\**\s*$/.test(line.trim()) || /^(#+\s|\*\*[^*]+\*\*$)/.test(line.trim())
          const lastText = (n: number) => [...lines.slice(0, n)].reverse().find(l => l.trim() !== '')
          const cut = lines.findIndex(
            (line, n) => n >= SHORT && line.trim() === '' && !lines[n - 1]?.trim().startsWith('|') && !isHeading(lastText(n)),
          )
          const isLong = lines.length > LONG && cut > 0 && cut < lines.length - 2
          // A bold run in a prose paragraph is the paragraph's point: drawn as a marker,
          // and "Tylko wyróżnione" leaves those runs alone, one per line.
          const blocks = blocksOf(isLong && !isOpen ? lines.slice(0, cut).join('\n') : lines.join('\n'))
          return (
            <Box flexDirection="column" gap={1}>
              {blocks.map((block, i) => (
                    <Box key={`b${i}`} flexDirection="column">
                      {block.kind === 'md' || (!block.runs.some(run => run.isMark) && !block.isBullet && !inlineOf(sourceOf(block.runs))) ? (
                        <Markdown text={block.kind === 'md' ? block.text : fileLinksOf(sourceOf(block.runs))} />
                      ) : (
                        (() => {
                          // 14px, the result on a line of its own and the rest beneath it (Stefan 2026-12-14).
                          const cut = leadOf(block.runs)
                          const draw = (runs: Run[]) => runs.map((run, j) => emphasis(els, run, ink.link, `r${j}`))
                          return (
                            <Box flexDirection="row" alignItems="flex-start" gap={1} paddingLeft={block.isBullet && (block.level ?? 1) > 1 ? 2 : 0}>
                              {block.isBullet && (block.level ?? 1) > 1 ? <Text>◦</Text> : null}
                              {cut ? (
                                <Box flexDirection="column" flexShrink={1}>
                                  <Text size="body">{draw(cut.lead)}</Text>
                                  <Text size="body" dimColor>{draw(cut.rest)}</Text>
                                </Box>
                              ) : (
                                <Text size="body" dimColor={hasSentence(block.runs)}>{draw(block.runs)}</Text>
                              )}
                            </Box>
                          )
                        })()
                      )}
                      {/* A file named in the block: a row with a button that shows it in its folder,
                          since the desktop opens no file link inline; on the phone a note. */}
                      {filesOf(block).map((file, k) => (
                        <Box key={`f${i}-${k}`} flexDirection="row" alignItems="flex-start" gap={1} paddingLeft={block.isBullet ? ((block.level ?? 1) > 1 ? 4 : 2) : 0}>
                          {icon(els, e.surface, 'file', ink.grey, '·')}
                          <Text dimColor>{file.label}</Text>
                          {e.surface === 'mobile' ? (
                            <Text dimColor>plik na komputerze, poproś o załącznik</Text>
                          ) : (
                            fileButtons(els, $, `file-${key}-b${i}-${k}`, file)
                          )}
                        </Box>
                      ))}
                    </Box>
                  ))}
              {isLong ? (
                <Box>
                  <Button
                    key={`open-${key}`}
                    label={isOpen ? 'Pokaż mniej' : `Pokaż więcej (${lines.length - cut} linii)`}
                    onPress={() => void update($, openTexts, list => (list.includes(key) ? list.filter(x => x !== key) : [...list, key]))}
                  />
                </Box>
              ) : null}
            </Box>
          )
        })()}
          </Box>
          </Box>
        </Box>
        {/* A mail draft reads like a sheet of paper: who and what on top, then only the text to send. */}
        {mailsOf(plain.map(part => part.body).join('\n\n')).mails.map((mail, i) => (
          <Box key={`${key}-mail${i}`} flexDirection="column" borderStyle="round" borderColor={PAPER.edge} backgroundColor={PAPER.sheet} paddingX={1} gap={1}>
            <Box flexDirection="row" gap={1}>
              {icon(els, e.surface, 'mail', PAPER.edge, '✉')}
              <Text bold color={PAPER.ink}>Szkic maila</Text>
            </Box>
            {mail.headers.length > 0 ? (
              <Box flexDirection="column">
                {mail.headers.map(([label, value], j) => (
                  <Box key={`${key}-mail${i}-h${j}`} flexDirection="row" gap={1}>
                    <Text color={PAPER.label}>{`${label}:`}</Text>
                    <Text color={PAPER.ink} bold={label === 'Temat'}>{value}</Text>
                  </Box>
                ))}
              </Box>
            ) : null}
            <Box flexDirection="column" gap={1}>
              {mail.body.split(/\r?\n[ \t]*\r?\n/).map((paragraph, j) => (
                <Text key={`${key}-mail${i}-p${j}`} color={PAPER.ink}>{paragraph}</Text>
              ))}
            </Box>
            <Box>
              <Button
                key={`${key}-mail${i}-copy`}
                label="Kopiuj treść"
                onPress={(press: { surface?: string }) =>
                  void $.ui
                    .copy({ text: mail.body, surface: press?.surface as never })
                    .then(out => $.ui.toast(out.isCopied ? 'Skopiowałem treść maila.' : 'Nie udało się skopiować; zaznacz treść myszą.'))
                    .catch(() => undefined)
                }
              />
            </Box>
          </Box>
        ))}
        {/* A messenger draft is not a mail (Stefan 2026-12-06, „2A”): the messenger's dark window (2026-12-10, „1B”),
            on top its name and the conversation, then each message as its own bubble with its own copy. */}
        {chatsOf(mailsOf(plain.map(part => part.body).join('\n\n')).rest).chats.map((chat, i) => {
          const c = CHAT_COLORS[chat.app] ?? CHAT_DEFAULT
          const many = chat.messages.length > 1
          // The conversation names the bar; „Od:” and other lines go small under it.
          const talk = chat.headers.find(([label]) => label !== 'Od')
          const others = chat.headers.filter(h => h !== talk)
          const name = talk?.[1] ?? chat.app
          return (
            <Box key={`${key}-chat${i}`} flexDirection="column" backgroundColor={c.frame} borderStyle="round" borderColor={c.frame} overflow="hidden">
              <Box flexDirection="row" gap={1} paddingX={1} alignItems="center">
                <Box borderStyle="round" borderColor={c.avatar} backgroundColor={c.avatar} paddingX={1} flexShrink={0}>
                  <Text bold color={c.ink}>{initialsOf(name)}</Text>
                </Box>
                <Box flexDirection="column">
                  <Text bold color={c.ink}>{name}</Text>
                  <Box flexDirection="row" gap={1}>
                    <Text color={c.sub}>Szkic wiadomości</Text>
                    <Text color={c.sub}>·</Text>
                    <Text color={c.sub}>{chat.app}</Text>
                    {others.map(([label, value], j) => (
                      <Text key={`${key}-chat${i}-h${j}`} color={c.sub}>{`· ${label}: ${value}`}</Text>
                    ))}
                  </Box>
                </Box>
              </Box>
              <Box flexDirection="column" backgroundColor={c.wall} borderStyle="round" borderColor={c.wall} paddingX={1} paddingY={1} gap={1}>
                <Box flexDirection="row" justifyContent="center">
                  <Box backgroundColor={c.badge} borderStyle="round" borderColor={c.badge} paddingX={1}>
                    <Text color={c.sub}>Szkic – jeszcze nie wysłany</Text>
                  </Box>
                </Box>
                {chat.messages.map((message, j) => (
                  <Box key={`${key}-chat${i}-m${j}`} flexDirection="column" alignItems="flex-end" gap={1}>
                    <Box flexDirection="row" width="65%" justifyContent="flex-end">
                      <Box flexDirection="column" backgroundColor={c.bubble} borderStyle="round" borderColor={c.bubble} paddingX={1} gap={1}>
                        {message.split(/\r?\n[ \t]*\r?\n/).map((paragraph, k) => (
                          <Text key={`${key}-chat${i}-m${j}-p${k}`} color={c.ink}>{paragraph}</Text>
                        ))}
                        <Box flexDirection="row" justifyContent="flex-end">
                          <Text color={c.sub}>szkic 🕓</Text>
                        </Box>
                      </Box>
                    </Box>
                    {many || j === chat.messages.length - 1 ? (
                      <Box>
                        <Button
                          key={`${key}-chat${i}-m${j}-copy`}
                          label={many ? `Kopiuj wiadomość ${j + 1}` : 'Kopiuj treść'}
                          onPress={(press: { surface?: string }) =>
                            void $.ui
                              .copy({ text: message, surface: press?.surface as never })
                              .then(out => $.ui.toast(out.isCopied ? 'Skopiowałem treść wiadomości.' : 'Nie udało się skopiować; zaznacz treść myszą.'))
                              .catch(() => undefined)
                          }
                        />
                      </Box>
                    ) : null}
                  </Box>
                ))}
              </Box>
            </Box>
          )
        })}
        {todos.length + questions.length > 0 ? (
          <Box flexDirection="column" gap={1}>
            {/* Each question is its own frame, in the same form as a task: "Pytanie 7: title", why, options, advice, buttons. */}
            {questions.map((q, i) => {
              const [title, ...why] = q.text.split('\n\n')
              // The number runs on through the conversation once the answer is recorded.
              const g = (stamp?.qBase ?? 0) + Number(q.number)
              const named = (id: string) => `${g}${letterOfId(id)}`
              const choice = replied[`${key}:q${q.number}`]
              // Answered: the question keeps its title and the choice, loses its options and buttons.
              if (choice) {
                return (
                  <Box key={`${key}-q${q.number}`} flexDirection="row">
                    <Box width={1} flexShrink={0} backgroundColor={ink.grey} />
                    <Box flexDirection="row" alignItems="flex-start" flexGrow={1} paddingX={1} paddingY={1} gap={1}>
                    <Markdown text={`**Pytanie ${g}: ${title.replace(/\*\*/g, '')}**`} dimColor />
                    <Text dimColor>{`odpowiedziałeś ${choice}`}</Text>
                  </Box></Box>
                )
              }
              return (
                <Box key={`${key}-q${q.number}`} flexDirection="row" backgroundColor={tint?.orange}>
                  {!tint?.orange && <Box width={1} flexShrink={0} backgroundColor={ink.orange} />}
                  <Box flexDirection="column" flexGrow={1} paddingX={1} paddingY={1} gap={1}>
                  <Box flexDirection="row" gap={1}>
                    {icon(els, e.surface, 'help-circle', ink.orange, '?')}
                    {label(els, 'Czeka na Ciebie · decyzja', ink.orange)}
                  </Box>
                  <Box flexDirection="row" alignItems="flex-start" gap={1}>
                    {head(els, `Pytanie ${g}: ${title}`, ink.link)}
                  </Box>
                  {why.length > 0 ? marked(els, why.join('\n\n'), ink.link, true) : null}
                  {/* One option per line, named as its button; the star marks the advice. */}
                  {optionsOf(q).map(option => (
                    <Box key={`o${i}-${option.id}`} flexDirection="row" alignItems="flex-start" gap={1}>
                      <Text bold>{`${named(option.id)}${option.isBest ? ' ★' : ''}`}</Text>
                      {marked(els, option.text.replace(/\s*[★⭐]️?\s*/gu, ' ').trim(), ink.link, false)}
                    </Box>
                  ))}
                  {q.tip ? head(els, tipOf(q).replace(/(Polecam\s+)\d+/i, `$1${g}`), ink.link) : null}
                  {optionsOf(q).length > 0 ? (
                    <Box flexDirection="row" flexWrap="wrap" gap={2}>
                      {optionsOf(q).map(option => (
                        <Button
                          key={`b${i}-${option.id}`}
                          label={`Wybierz ${named(option.id)}${option.isBest ? ' ★' : ''}`}
                          onPress={fill(named(option.id))}
                        />
                      ))}
                    </Box>
                  ) : null}
                </Box></Box>
              )
            })}
            {todos.length > 0 ? (() => {
              // Each task is its own frame, in the same form as a question: "Zadanie 1: what", then why.
              // A fenced block (text to copy) and a file row are drawn below the frames.
              const all = todos.flatMap(part => itemsOf(part.body))
              const isFence = (text: string) => text.startsWith('```')
              return (
                <Box key={`${key}-todo`} flexDirection="column" gap={1}>
                  {all.map((item, i) => {
                    if (!item.isItem) return isFence(item.text) || fileOf(item.text) ? null : <Markdown key={`d${i}`} text={item.text} />
                    const n = all.slice(0, i + 1).filter(one => one.isItem).length
                    const isTicked = ticked.includes(`${key}:${i}`)
                    return (
                      <Box key={`${key}-todo-${n}`} flexDirection="row" backgroundColor={isTicked ? undefined : tint?.blue}>
                        {(isTicked || !tint?.blue) && <Box width={1} flexShrink={0} backgroundColor={isTicked ? ink.grey : 'suggestion'} />}
                        <Box flexDirection="column" flexGrow={1} paddingX={1} paddingY={1} gap={1}>
                        {isTicked ? (
                          <Box flexDirection="row" alignItems="flex-start" gap={1}>
                            {icon(els, e.surface, 'square-check', ink.grey, '☑')}
                            <Text dimColor strikethrough>{`Zadanie ${n}: ${plainOf(item.text)}`}</Text>
                            {stale.includes(`${key}:${i}`) ? <Text dimColor>zastąpione</Text> : null}
                          </Box>
                        ) : (
                          <Box flexDirection="column" gap={1}>
                            <Box flexDirection="row" gap={1}>
                              {icon(els, e.surface, 'hand-finger', ink.blue, '☞')}
                              {label(els, 'Czeka na Ciebie · zadanie', ink.blue)}
                            </Box>
                            {/* The why is plain, not grey: it is the task. */}
                            <Box flexDirection="row" alignItems="flex-start" gap={1}>
                              {head(els, `Zadanie ${n}: ${taskOf(item.text).what}`, ink.link)}
                            </Box>
                            {taskOf(item.text).why ? marked(els, taskOf(item.text).why, ink.link, false) : null}
                            {(item.steps ?? []).map((step, k) => (
                              <Box key={`k${k}`} flexDirection="row" alignItems="flex-start" gap={1}>
                                {/* The label never wraps: it keeps its width, the step text takes the rest. */}
                                <Box flexShrink={0}>
                                  <Text bold>{`K${n}${String.fromCharCode(65 + k)}`}</Text>
                                </Box>
                                <Box flexGrow={1} flexShrink={1}>{marked(els, step, ink.link, false)}</Box>
                              </Box>
                            ))}
                          </Box>
                        )}
                      </Box></Box>
                    )
                  })}
                  {all.filter(item => !item.isItem && isFence(item.text)).map((item, i) => (
                    <Markdown key={`fence${i}`} text={item.text} />
                  ))}
                  {/* Files on this computer: a row each, with a button that shows the file in its folder
                      (the desktop app's own tool); on the phone a note, as the file is not there. */}
                  {all.flatMap(item => (!item.isItem && fileOf(item.text) ? [fileOf(item.text)!] : [])).map((file, i) => (
                    <Box key={`file${i}`} flexDirection="row" alignItems="flex-start" gap={1}>
                      {icon(els, e.surface, 'file', ink.grey, '·')}
                      <Text>{file.label}</Text>
                      {e.surface === 'mobile' ? (
                        <Text dimColor>plik na komputerze, poproś o załącznik</Text>
                      ) : (
                        fileButtons(els, $, `file-${key}-${i}`, file)
                      )}
                    </Box>
                  ))}
                </Box>
              )
            })() : null}
          </Box>
        ) : null}
        {folded.length > 0 ? (
          // The summary: one frame per section in its own colour, each with its title inside.
          <Box flexDirection="column" gap={1}>
            {folded.map((part, i) => {
              // Each frame folds and opens on its own button.
              const full = opened.includes(`${key}-${i}`)
              const base = SECTION[part.kind as keyof typeof SECTION] ?? SECTION.info
              const look = base
              const body = part.kind === 'done' && part.title.length > 30 ? `${part.title}

${part.body}` : part.body
              const all = pieces(numbered(body))
              // A block to paste (```) is drawn whole, below the frame, so its fences
              // never become empty code boxes inside it.
              const isFence = (piece: Piece) => 'text' in piece && piece.text.startsWith('```')
              return (
                <Box key={`f${i}`} flexDirection="column" gap={1}>
                <Box flexDirection="row" backgroundColor={tint?.[look.tint]}>
                  {!tint?.[look.tint] && <Box width={1} flexShrink={0} backgroundColor={look.color} />}
                  <Box flexDirection="column" flexGrow={1} paddingX={1} paddingY={1} gap={1}>
                  <Box flexDirection="row" gap={1}>
                    {icon(els, e.surface, part.kind === 'failed' && isPermission(part.body) ? 'lock' : look.icon, ink[look.tint], look.glyph)}
                    {label(els, look.title, ink[look.tint])}
                  </Box>
                  {!isLongFold || full ? (
                    all.filter(piece => !isFence(piece)).map((piece, j) =>
                      'n' in piece ? (
                        <Box key={`s${i}-${j}`} flexDirection="row" alignItems="flex-start" gap={1}>
                          <Text>{`${piece.n}.`}</Text>
                          <Box flexDirection="column">
                            {head(els, piece.lead, ink.link)}
                            {piece.rest ? marked(els, piece.rest, ink.link, true) : null}
                            {piece.subs.map((sub, k) => marked(els, sub, ink.link, true, `sub${i}-${j}-${k}`))}
                          </Box>
                        </Box>
                      ) : (
                        <Markdown key={`s${i}-${j}`} text={piece.text} />
                      ),
                    )
                  ) : (
                    // Folded: the bold result of every point stays; "Pokaż szczegóły" opens the explanations.
                    all.some(piece => 'n' in piece) ? (
                      all.filter(piece => 'n' in piece).map((piece, j) =>
                        'n' in piece ? (
                          <Box key={`s${i}-${j}`} flexDirection="row" alignItems="flex-start" gap={1}>
                            <Text>{`${piece.n}.`}</Text>
                            {head(els, piece.lead, ink.link)}
                          </Box>
                        ) : null,
                      )
                    ) : (
                      <Text wrap="truncate-end">{plainOf(gist(part))}</Text>
                    )
                  )}
                  {/* The button sits inside the frame it opens, so it is clear what it shows. */}
                  {isLongFold ? (
                    <Box>
                      <Button key={`more-${key}-${i}`} label={full ? 'Zwiń szczegóły' : 'Pokaż szczegóły'} onPress={() => void update($, openFrames, list => (list.includes(`${key}-${i}`) ? list.filter(x => x !== `${key}-${i}`) : [...list, `${key}-${i}`]))} />
                    </Box>
                  ) : null}
                </Box></Box>
                {(!isLongFold || full ? all.filter(isFence) : []).map((piece, j) => (
                  <Markdown key={`fence${i}-${j}`} text={'text' in piece ? piece.text : ''} />
                ))}
                </Box>
              )
            })}
          </Box>
        ) : null}
        {/* "Następny ruch": always the last block (decision 1A of 2026-12-08). Stefan's move: blue with an
            arrow in a circle; anyone else's: purple with an hourglass. Under the label, what and when. */}
        {reply.parts.filter(part => part.kind === 'next').map((part, i) => {
          const mine = isYou(part.title)
          const tone = mine ? 'blue' : 'purple'
          const who = mine ? 'Ty' : part.title || 'kto'
          return (
            <Box key={`next${i}`} flexDirection="row" backgroundColor={tint?.[tone]}>
              {!tint?.[tone] && <Box width={1} flexShrink={0} backgroundColor={ink[tone]} />}
              <Box flexDirection="column" flexGrow={1} paddingX={1} paddingY={1} gap={1}>
                <Box flexDirection="row" gap={1}>
                  {icon(els, e.surface, mine ? 'circle-arrow-right' : 'hourglass', ink[tone], mine ? '➜' : '⧗')}
                  {label(els, `Następny ruch · ${who}`, ink[tone])}
                </Box>
                {marked(els, part.body.replace(/^./u, c => c.toUpperCase()), ink.link, false)}
              </Box>
            </Box>
          )
        })}
      </Box>
    )
  })
}
