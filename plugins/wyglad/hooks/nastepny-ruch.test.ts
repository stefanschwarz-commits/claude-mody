import type { On } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'

import { bolds, markdowns } from './drzewo'
import { splitQuestions, splitReply } from './split'

// Decision 31A / 1A of 2026-12-08: the last line "Następny ruch: kto – co i kiedy" is its own last block.

function setup(on: On) {
  mock.store(on)
  on('prompt.fill', () => ({ isFilled: true }))
}

const QUESTION = [
  '▶ Wybór wersji czeka na Ciebie.',
  '',
  '**Pytania do Ciebie**',
  '',
  '**1. Którą wersję wybierasz?**',
  'Dlaczego to ważne: od tego zależy wygląd.',
  '- **A)** Krótka – plus: mało tekstu; minus: mniej szczegółów.',
  '- **B)** Długa – plus: pełna; minus: długa.',
  '➜ Polecam 1A, bo jest krótsza.',
  '',
  'Następny ruch: Ty – czekam na 1A albo 1B.',
].join('\n')

test('linia po pytaniu jest osobnym blokiem i nie trafia do pytania', () => {
  const reply = splitReply(QUESTION)
  const next = reply?.parts.filter(p => p.kind === 'next') ?? []
  expect(next.length).toBe(1)
  expect(next[0].title).toBe('Ty')
  expect(next[0].body).toBe('czekam na 1A albo 1B.')
  const qs = reply!.parts.filter(p => p.kind === 'questions').flatMap(p => splitQuestions(p.body))
  expect(qs.some(q => q.text.includes('Następny ruch'))).toBe(false)
})

test('linia po zadaniach nie staje się zadaniem', () => {
  const reply = splitReply(['▶ Mod gotowy.', '', '**Zadania dla Ciebie**', '', '1. Zamknij i otwórz aplikację Claude – mod wczytuje się przy starcie.', '', '**Następny ruch:** Ty – zrestartuj aplikację dziś wieczorem.'].join('\n'))
  const todo = reply?.parts.find(p => p.kind === 'todo')
  expect(todo?.body.includes('Następny ruch')).toBe(false)
  expect(reply?.parts.find(p => p.kind === 'next')?.body).toBe('zrestartuj aplikację dziś wieczorem.')
})

test('ruch kogoś innego: kto przed myślnikiem', () => {
  const reply = splitReply(['▶ Czekamy na Marcina.', '', 'Wysłałem przypomnienie.', '', 'Następny ruch: Marcin – odeśle dokumenty; przypomnę w czwartek.'].join('\n'))
  const next = reply?.parts.find(p => p.kind === 'next')
  expect(next?.title).toBe('Marcin')
  expect(next?.body).toBe('odeśle dokumenty; przypomnę w czwartek.')
})

test('wzmianka w środku wyjaśnienia i linia w polu kodu nie są wyciągane', () => {
  const mid = splitReply(['▶ Zasada zmieniona.', '', '- **Następny ruch: kto – co i kiedy zastępuje stare zdanie.** Dotyczy każdej odpowiedzi.', '', '**Zrobione**', '', '- **Skill poprawiony.** Reguła przepisana.'].join('\n'))
  expect(mid?.parts.some(p => p.kind === 'next')).toBe(false)
  const fenced = splitReply(['▶ Wzór gotowy.', '', '```', 'Następny ruch: Ty – czekam.', '```'].join('\n'))
  expect(fenced?.parts.some(p => p.kind === 'next')).toBe(false)
})

test('rysunek: ostatni blok „Następny ruch · Ty” albo „Następny ruch · kto”', async ($, on) => {
  setup(on)
  const ui = await $.ui.mount({ plugin: 'wyglad', surface: 'desktop', component: 'AssistantMessage', props: { text: QUESTION, isFirstOfReply: true } as never })
  const root = await ui.find({ type: 'Box' })
  expect(bolds(root)).toContain('NASTĘPNY RUCH · TY')
  expect(markdowns(root).some(m => m.startsWith('Czekam na 1A albo 1B.'))).toBe(true)
  const other = await $.ui.mount({ plugin: 'wyglad', surface: 'desktop', component: 'AssistantMessage', props: { text: '▶ Czekamy.\n\nWysłane.\n\nNastępny ruch: Marcin – odeśle dokumenty.', isFirstOfReply: true } as never })
  expect(bolds(await other.find({ type: 'Box' }))).toContain('NASTĘPNY RUCH · MARCIN')
})
