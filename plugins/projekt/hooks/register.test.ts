import type { On } from 'claude-code'
import { expect, test } from 'claude-code/testing'
import { lengthLevel } from './register'

const NOW = Date.UTC(2026, 10, 7, 12)
const STAN = '# STAN\n\n**Zrobione:** mod dzwiek.\n\n**W toku:** pasek projektu.\n\n**Dalej:**\n- powiadomienia\n- bezpiecznik\n'
// A file the way Stefan's sessions write it: "Czeka" with bold leads, no "W toku".
const CZEKA = '# opiekunki24.pl — stan\n\n## Zasady\n- nic na żywo bez zgody\n\n## Czeka\n- **Dostęp od Dawida — nie wiadomo, do czego** — Dawid przysłał samo „OP24”.\n- **Spis panelu portalu** — wstrzymane.\n\n## Historia\n- 2026-10-21: decyzja.\n'
const BAND = { hasSurvey: false, isWorking: false, maxRows: 10, bodyColumns: 160 } as never
const SESSION = 'a6bdaef9-0212-4eac-8d1d-7db53dbe2ca3'

function folder(on: On, files: Record<string, string>, env: Record<string, string> = {}) {
  const written: Record<string, string> = {}
  const kept: Record<string, unknown> = {}
  const base = (path: string) => path.split(/[\\/]/).pop() ?? path
  on('session.cwd', () => ({ value: 'C:\\Projekty\\strona-elmi' }))
  on('session.id', () => ({ value: SESSION }))
  on('clock.now', () => ({ value: NOW }))
  on('env.get', ($, e) => ({ value: env[e.name] }))
  on('fs.read', ($, e) => {
    const text = files[base(e.path)] ?? written[base(e.path)]
    return text === undefined ? { deny: 'ENOENT' } : { value: text }
  })
  on('fs.list', ($, e) => ({ value: /sessions$/.test(e.path) ? [{ name: '101.json', kind: 'file', size: 10, mtimeMs: NOW, isLink: false }] : /store$/.test(e.path) ? Object.keys(files).filter(n => n.startsWith('kolory-firmy_')).map(name => ({ name, kind: 'file', size: 10, mtimeMs: NOW, isLink: false })) : [] }) as never)
  on('fs.exists', ($, e) => ({ value: base(e.path) in files || base(e.path) in written }))
  on('fs.ancestors', () => ({ value: [] }))
  on('fs.stat', ($, e) => (/\.jsonl$/.test(e.path) ? { deny: 'ENOENT' } : { value: { kind: 'file', size: 10, mtimeMs: NOW - 2 * 86_400_000, isLink: false } as never }))
  on('fs.write', ($, e) => {
    written[base(e.path)] = e.text
    return { value: undefined }
  })
  on('store.get', ($, e) => ({ value: kept[e.key] }))
  on('store.set', ($, e) => {
    kept[e.key] = e.value
    return { value: undefined }
  })
  on('turn.complete', ($, e) => ({ text: e.answer }))
  on('prompt.submit', ($, e) => ({ text: e.text }))
  // What the other mods draw in the shared band: nothing here.
  on('ui.render', () => ({ type: 'Box', props: {}, children: [] }) as never)
  return written
}

const RECORD = JSON.stringify({ sessionId: SESSION, name: '💻 🏡 ⚙️ Mody', startedAt: NOW - 3 * 86_400_000 })

test('pasek: konto, tytuł sesji, ostatnia aktywność i najpilniejsza sprawa', async ($, on) => {
  folder(on, { 'STAN.md': STAN, '101.json': RECORD }, { CLAUDE_CONFIG_DIR: 'C:/Users/Stefan/.claude-elmi' })
  await $.command.run({ command: 'stan', args: '' } as never)
  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ plugin: 'projekt', surface, component: 'AbovePrompt', props: BAND })
    expect(await ui.find({ type: 'Text', text: 'ELMI' })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /Mody/ })).toBeDefined()
    // Before any prompt of this run: the session's start, three days ago.
    expect(await ui.find({ type: 'Text', text: /ostatnio: 3 dni temu/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /w toku: pasek projektu/ })).toBeDefined()
    await ui.unmount()
  }
  // Stefan writes: the band counts from now, and the moment is kept for the next run.
  await $.prompt.submit({ text: 'cześć' } as never)
  const ui = await $.ui.mount({ plugin: 'projekt', surface: 'desktop', component: 'AbovePrompt', props: BAND })
  expect(await ui.find({ type: 'Text', text: /ostatnio: dziś/ })).toBeDefined()
})

test('aplikacja z jednym folderem: konto z organizacji sesji', async ($, on) => {
  folder(on, { 'STAN.md': STAN, '101.json': RECORD }, { CLAUDE_CODE_ORGANIZATION_UUID: '6de9bd9f-5915-4468-81fa-8e28071e05b9' })
  await $.command.run({ command: 'stan', args: '' } as never)
  const ui = await $.ui.mount({ plugin: 'projekt', surface: 'desktop', component: 'AbovePrompt', props: BAND })
  expect(await ui.find({ type: 'Text', text: 'ELMI' })).toBeDefined()
})

test('ATERIMA: bez drugiego znaczka konta, bo markę pokazuje kolory-firmy', async ($, on) => {
  folder(on, { 'STAN.md': STAN, '101.json': RECORD }, { CLAUDE_CODE_ORGANIZATION_UUID: '1f6c04b3-9eb2-479b-aa75-d2b914e7e274' })
  await $.command.run({ command: 'stan', args: '' } as never)
  const ui = await $.ui.mount({ plugin: 'projekt', surface: 'desktop', component: 'AbovePrompt', props: BAND })
  expect(await ui.find({ type: 'Text', text: 'ATERIMA' })).toBeUndefined()
  expect(await ui.find({ type: 'Text', text: /Mody/ })).toBeDefined()
})

test('bez zmiennej konta: Personal; sekcja „Czeka” daje sprawę z jej pogrubionego początku', async ($, on) => {
  folder(on, { 'STAN.md': CZEKA, '101.json': RECORD })
  await $.command.run({ command: 'stan', args: '' } as never)
  const ui = await $.ui.mount({ plugin: 'projekt', surface: 'desktop', component: 'AbovePrompt', props: BAND })
  expect(await ui.find({ type: 'Text', text: 'Personal' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /czeka: Dostęp od Dawida — nie wiadomo, do czego/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /w toku 0|dalej 0/ })).toBeUndefined()
})

test('/stan pokazuje tabelę spraw', async ($, on) => {
  folder(on, { 'STAN.md': STAN })
  const out = await $.command.run({ command: 'stan', args: '' } as never)
  expect(out.text).toContain('| Sprawa | Status |')
  expect(out.text).toContain('| pasek projektu. | W toku |')
  expect(out.text).toContain('| bezpiecznik | Dalej |')
})

test('bez STAN.md: pasek milczy o braku pliku, /stan podpowiada, a /stan nowy zakłada plik', async ($, on) => {
  const written = folder(on, {})
  const out = await $.command.run({ command: 'stan', args: '' } as never)
  expect(out.text).toContain('/stan nowy')
  const ui = await $.ui.mount({ plugin: 'projekt', surface: 'terminal', component: 'AbovePrompt', props: BAND })
  expect(await ui.find({ type: 'Text', text: /bez STAN.md/ })).toBeUndefined()
  const made = await $.command.run({ command: 'stan', args: 'nowy' } as never)
  expect(made.text).toContain('Założyłem')
  expect(written['STAN.md']).toContain('**Czeka:**')
})

test('pasek: liczba pytań i zadań z ostatniej odpowiedzi oraz ostrzeżenie o długiej sesji', async ($, on) => {
  folder(on, { 'STAN.md': STAN, '101.json': RECORD, [`${SESSION}.jsonl.json`]: '{"offset": 50000000, "streszczenia": 0}' })
  await $.command.run({ command: 'stan', args: '' } as never)
  const answer = '▶ Gotowe.\n\n🔵 **Zadania dla Ciebie**\n1. Zrestartuj – bo tak.\n   a) krok\n2. Sprawdź – bo tak.\n\n🟤 **Pytania do Ciebie**\n**1. Który?**\n- **A)** ten\n'
  await $.turn.complete({ answer } as never)
  const ui = await $.ui.mount({ plugin: 'projekt', surface: 'desktop', component: 'AbovePrompt', props: BAND })
  expect(await ui.find({ type: 'Text', text: /na Ciebie: 1 pyt\., 2 zad\./ })).toBeDefined()
  // 50 MB: the red mark in the same line, the sentence only on hover (Stefan, 2026-12-06, „2A”).
  expect(await ui.find({ type: 'Text', text: 'wymień' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /Sesja jest za długa/ })).toBeUndefined()
  const hidden = (await ui.findAll({ type: 'Box' })).find(b => b.props.display === 'none')
  expect(JSON.stringify(hidden)).toContain('Sama zakłada następczynię')
})

test('długa sesja: żółte „długa” po jednym streszczeniu albo 25 MB, czerwone „wymień” po dwóch albo 40 MB', async () => {
  expect(lengthLevel({ offset: 0, streszczenia: 0 })).toBeUndefined()
  expect(lengthLevel({ offset: 24 * 1048576 })).toBeUndefined()
  expect(lengthLevel({ streszczenia: 1 })).toBe('długa')
  expect(lengthLevel({ offset: 25 * 1048576 })).toBe('długa')
  expect(lengthLevel({ streszczenia: 2 })).toBe('wymień')
  expect(lengthLevel({ offset: 40 * 1048576, streszczenia: 1 })).toBe('wymień')
})

test('długa sesja na wąskim pasku: znacznik zostaje w linii, skraca się „ostatnio…”', async ($, on) => {
  folder(on, { 'STAN.md': STAN, '101.json': RECORD, [`${SESSION}.jsonl.json`]: '{"offset": 0, "streszczenia": 1}' })
  await $.command.run({ command: 'stan', args: '' } as never)
  const ui = await $.ui.mount({ plugin: 'projekt', surface: 'desktop', component: 'AbovePrompt', props: { ...(BAND as object), bodyColumns: 60 } as never })
  expect(await ui.find({ type: 'Text', text: 'długa' })).toBeDefined()
  const row = (await ui.findAll({ type: 'Box' })).find(b => JSON.stringify(b).includes('długa') && JSON.stringify(b).includes('Mody') && b.props.display !== 'none' && !JSON.stringify(b).includes('Sesja się wydłuża'))
  expect(row).toBeDefined()
  const line = JSON.stringify(row)
  expect(line).toContain('…')
  expect(line).not.toContain('w toku: pasek projektu')
})

test('ATERIMA: wybrana marka z kolory-firmy na początku tej samej linii co tytuł sesji', async ($, on) => {
  folder(on, { 'STAN.md': STAN, '101.json': RECORD, 'kolory-firmy_claude-mody-1.json': '{ "marka": "MED" }' }, { CLAUDE_CODE_ORGANIZATION_UUID: '1f6c04b3-9eb2-479b-aa75-d2b914e7e274' })
  await $.command.run({ command: 'stan', args: '' } as never)
  const ui = await $.ui.mount({ plugin: 'projekt', surface: 'desktop', component: 'AbovePrompt', props: BAND })
  const rows = await ui.findAll({ type: 'Box' })
  const row = rows.find(b => { const t = JSON.stringify(b); return t.includes('ATERIMA MED') && t.includes('Mody') && !t.includes('"column"') })
  expect(row).toBeDefined()
})

test('inna organizacja (nie ELMI, nie ATERIMA, nie Personal): bez znaczka konta, nigdy zielone „Personal”', async ($, on) => {
  folder(on, { 'STAN.md': STAN, '101.json': RECORD }, { CLAUDE_CODE_ORGANIZATION_UUID: '00000000-1111-2222-3333-444444444444' })
  await $.command.run({ command: 'stan', args: '' } as never)
  const ui = await $.ui.mount({ plugin: 'projekt', surface: 'desktop', component: 'AbovePrompt', props: BAND })
  expect(await ui.find({ type: 'Text', text: 'Personal' })).toBeUndefined()
  expect(await ui.find({ type: 'Text', text: /Mody/ })).toBeDefined()
})
