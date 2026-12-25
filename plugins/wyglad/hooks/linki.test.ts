import type { On } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'

import { linkPaths } from './split'
import { inlineOf, leadOf, runsOf } from './zakreslacz'

test('gołe ścieżki obok pełnego adresu w tej samej linii stają się linkami', () => {
  const line = 'Strony do obejrzenia: https://akademiaopiekunow.pl/dyzury-ekspertow/ · /jak-pracuja-eksperci/ · /kontakt/'
  expect(linkPaths(line)).toBe('Strony do obejrzenia: https://akademiaopiekunow.pl/dyzury-ekspertow/ · [/jak-pracuja-eksperci/](https://akademiaopiekunow.pl/jak-pracuja-eksperci/) · [/kontakt/](https://akademiaopiekunow.pl/kontakt/)')
  expect(linkPaths('Ścieżka /tmp/plik bez adresu w linii')).toBe('Ścieżka /tmp/plik bez adresu w linii')
  expect(linkPaths('```\nhttps://x.pl/ · /a/\n```')).toBe('```\nhttps://x.pl/ · /a/\n```')
  expect(linkPaths('[Strona](https://x.pl/a/) i /b/')).toBe('[Strona](https://x.pl/a/) i [/b/](https://x.pl/b/)')
})

test('link do rozmowy, projektu albo nowego wątku na claude.ai zostaje https, nigdy claude:// (decyzja 7A, 2026-11-22)', () => {
  expect(linkPaths('Zobacz [Teams od Martyny](https://claude.ai/chat/abc-123).')).toBe('Zobacz [Teams od Martyny](https://claude.ai/chat/abc-123).')
  expect(linkPaths('[Biuro](https://claude.ai/project/p1) i [nowy](https://claude.ai/new?q=x)')).toBe('[Biuro](https://claude.ai/project/p1) i [nowy](https://claude.ai/new?q=x)')
  expect(linkPaths('[Strona](https://claude.ai/artifact/xyz)')).toBe('[Strona](https://claude.ai/artifact/xyz)')
  expect(linkPaths('```\nhttps://claude.ai/chat/abc\n```')).toBe('```\nhttps://claude.ai/chat/abc\n```')
  expect(linkPaths('Wątek https://claude.ai/chat/abc')).not.toContain('claude://')
})

// A link in the headline, in the head of a task, of a summary point and of a question is a
// Link of its own in a bold Text: clickable, and orange, which Markdown cannot draw.
const REPLY = [
  '▶ **Dokument gotowy: [Strona główna](https://claude.ai/artifact/xyz)**',
  '',
  '---',
  '',
  '🔵 **Do zrobienia przez Ciebie**',
  '',
  '1. Otwórz [dokument](https://claude.ai/artifact/abc) i kliknij Share (2 minuty) – tam dodasz prawnika',
  '',
  '---',
  '',
  '🔵 **Pytania do Ciebie**',
  '',
  '**1. Zostawić [stary wpis](https://example.org/wpis)?**',
  '- **A)** Tak – plus: nic; minus: nic.',
  '- **B)** Nie – plus: nic; minus: nic.',
  '➜ Polecam 1A.',
  '',
  '---',
  '',
  '🟢 **Zrobione**',
  '- **Opublikowałem [politykę](https://example.org/polityka).** Sprawdziłem na stronie.',
].join('\n')

function setup(on: On) {
  mock.store(on)
  on('prompt.fill', () => ({ isFilled: true }))
}

type Node = { type: string; props?: Record<string, unknown>; children?: (Node | string)[] }

// The whole text of a node, through its inline children.
const textOf = (n: Node | string): string => (typeof n === 'string' ? n : (n.children ?? []).map(textOf).join(''))

function all(root: unknown, type: string): Node[] {
  const out: Node[] = []
  const walk = (n: Node) => {
    if (n.type === type) out.push(n)
    n.children?.forEach(c => typeof c === 'object' && walk(c))
  }
  walk(root as Node)
  return out
}

async function draw($: any, text: string, surface: 'desktop' | 'terminal' | 'mobile' | 'vscode' = 'desktop'): Promise<unknown> {
  const ui = await $.ui.mount({ plugin: 'wyglad', surface, component: 'AssistantMessage', props: { text, isFirstOfReply: true } as never })
  const root = await ui.find({ type: 'Box' })
  await ui.unmount()
  return root
}

test('linki są pomarańczowe, pogrubione i podkreślone: w nagłówku, zadaniu, pytaniu i punkcie (1A z 2026-12-14)', async ($, on) => {
  setup(on)
  const root = await draw($, REPLY)
  const links = all(root, 'Link')
  expect(links.map(n => n.props?.href)).toEqual(['https://claude.ai/artifact/xyz', 'https://example.org/wpis', 'https://claude.ai/artifact/abc', 'https://example.org/polityka'])
  for (const link of links) {
    const inside = link.children?.[0] as Node
    // The colour is on the Text inside: the app colours the Link itself with its own accent.
    expect(inside.type).toBe('Text')
    expect(inside.props).toMatchObject({ color: '#C47000', bold: true, weight: 'bold', underline: true })
  }
  const heads = all(root, 'Text').filter(n => n.props?.bold).map(textOf)
  expect(heads).toContain('Dokument gotowy: Strona główna')
  expect(heads).toContain('Zadanie 1: Otwórz dokument i kliknij Share (2 minuty)')
  expect(heads).toContain('Pytanie 1: Zostawić stary wpis?')
  expect(heads).toContain('Opublikowałem politykę.')
  expect(all(root, 'Text').some(n => textOf(n).includes(']('))).toBe(false)
})

test('drzewo z kolorowym linkiem przyjmuje każdy ekran', async ($, on) => {
  setup(on)
  for (const surface of ['terminal', 'desktop', 'mobile', 'vscode'] as const) expect(all(await draw($, REPLY, surface), 'Link').length).toBe(4)
})

test('link w zwykłym zdaniu wyjaśnienia i w „Następny ruch” też jest pomarańczowy; w tabeli zostaje Markdown', async ($, on) => {
  setup(on)
  const root = await draw($, ['▶ Strona gotowa.', '', 'Zobacz [stronę](https://example.org/a) sam.', '', '| Co | Gdzie |', '|---|---|', '| Wpis | [wpis](https://example.org/t) |', '', '---', '**Zrobione**', '- **Gotowe.** Tak.', '', 'Następny ruch: Ty – obejrzyj [podgląd](https://example.org/p).'].join('\n'))
  expect(all(root, 'Link').map(n => n.props?.href)).toEqual(['https://example.org/a', 'https://example.org/p'])
  expect(all(root, 'Markdown').some(n => String(n.props?.text).includes('[wpis](https://example.org/t)'))).toBe(true)
})

test('inlineOf: tekst tylko z pogrubieniem i linkiem do strony; resztę rysuje Markdown, żeby nic nie przestało działać', () => {
  expect(inlineOf('Zobacz [stronę](https://x.pl/a_b) i **to**.')?.map(r => r.text)).toEqual(['Zobacz ', 'stronę', ' i ', 'to', '.'])
  for (const text of ['Adres https://x.pl/a', 'www.x.pl', 'Pisz: a@x.pl', 'To *ważne* słowo', 'Plik `a.md`', '~~stare~~', '[sesja](#local_abc)', '[plan.md](C:\\Projekty\\plan.md)', '![obraz](https://x.pl/a.png)', '- punkt', '1. punkt', 'dwie\nlinie', '']) {
    expect(inlineOf(text)).toBeUndefined()
  }
})

test('leadOf: wynik w osobnej linii tylko, gdy punkt zaczyna się pełnym pogrubionym zdaniem', () => {
  const cut = (text: string) => {
    const c = leadOf(runsOf(text))
    return c && [c.lead.map(r => r.text).join(''), c.rest.map(r => r.text).join('')]
  }
  expect(cut('**Strona działa od dziś rano.** Sprawdziłem na telefonie.')).toEqual(['Strona działa od dziś rano.', 'Sprawdziłem na telefonie.'])
  expect(cut('**Strona działa od dziś rano**. Sprawdziłem.')).toEqual(['Strona działa od dziś rano.', 'Sprawdziłem.'])
  expect(cut('**Wpis jest na [stronie głównej](https://x.pl).** Reszta.')).toEqual(['Wpis jest na stronie głównej.', 'Reszta.'])
  // Not cut: no rest, a single word, a bold in the middle, a bold that runs on into its sentence.
  for (const text of ['**Strona działa od dziś rano.**', '**Gotowe.** Tak.', 'Od dziś **strona działa na każdym telefonie.** Tak.', '**Strona działa od dziś rano**, a poczta nie.', 'Bez pogrubienia.']) expect(cut(text)).toBeUndefined()
})

test('wyjaśnienie: tekst 14px (body), wynik punktu w osobnej linii, rozwinięcie szare pod nim', async ($, on) => {
  setup(on)
  const root = await draw($, ['▶ Strona gotowa.', '', '- **Strona działa od dziś rano.** Sprawdziłem na telefonie.', '- Drugi punkt z **jednym słowem** w środku.'].join('\n') + '\n\n---\n**Zrobione**\n- **Gotowe.** Tak.')
  const body = all(root, 'Text').filter(n => n.props?.size === 'body')
  expect(body.map(textOf)).toEqual(['Strona gotowa.', 'Strona działa od dziś rano.', 'Sprawdziłem na telefonie.', 'Drugi punkt z jednym słowem w środku.'])
  expect(body.map(n => n.props?.dimColor === true)).toEqual([false, false, true, false])
  const column = all(root, 'Box').find(n => n.children?.length === 2 && n.children.every(c => typeof c === 'object' && c.type === 'Text') && textOf(n).startsWith('Strona działa'))
  expect(column?.props?.flexDirection).toBe('column')
})

test('tytuły bloków: drukowane litery z polskimi znakami, pogrubione, w kolorze bloku; Wyjaśnienie w pełnym kolorze tekstu (2B z 2026-12-14)', async ($, on) => {
  setup(on)
  const root = await draw($, ['▶ Prawie.', '', 'Opis.', '', '---', '**Nie udało się**', '- **Sala.** Zajęta.', '', 'Następny ruch: Łukasz – odpisze.'].join('\n'))
  const titles = all(root, 'Text').filter(n => n.props?.size === 'footnote')
  expect(titles.map(textOf)).toEqual(['WYJAŚNIENIE', 'NIE UDAŁO SIĘ', 'NASTĘPNY RUCH · ŁUKASZ'])
  expect(titles.map(n => n.props?.color)).toEqual(['text', '#d33a40', '#8a63e0'])
  expect(titles.every(n => n.props?.weight === 'bold')).toBe(true)
})
