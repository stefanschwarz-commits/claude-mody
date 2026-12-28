import type { On } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'

import type { Node } from './drzewo'
import { kept } from './register'
import { optionsOf, splitQuestions } from './split'

// 2026-12-28: the app shuts idle sessions down and starts them again on the next message. A value
// written without `lasts` is gone then: tasks came back unticked, answered questions got their
// buttons back and the numbers started over. Every value an answer is drawn from is kept.

const ANSWER = ['▶ Próba.', '', '---', '**Zadania dla Ciebie**', '1. Kliknij przycisk – próba.', '', '---', '**Pytania do Ciebie**', '**1. Tak czy nie?**', '- **A)** Tak', '- **B)** Nie'].join('\n')

function setup(on: On) {
  mock.store(on)
  on('turn.complete', () => ({ text: '' }))
  on('ui.toast', () => ({ value: undefined }) as never)
  on('ui.status', () => ({ value: undefined }) as never)
  on('ui.notify', () => ({ value: { isSent: true } }) as never)
  on('ui.invalidate', () => ({ value: undefined }) as never)
  on('prompt.submit', ($, e) => ({ text: e.text }) as never)
}

const textOfTree = (root: unknown): string => {
  const out: string[] = []
  const walk = (n: Node | string) => {
    if (typeof n === 'string') return void out.push(n)
    if (typeof n.props?.text === 'string') out.push(n.props.text)
    if (typeof n.props?.label === 'string') out.push(n.props.label)
    n.children?.forEach(walk)
  }
  walk(root as Node)
  return out.join('\n')
}

test('wszystko, z czego rysuje się odpowiedź, zostaje z rozmową po uśpieniu sesji', async ($, on) => {
  setup(on)
  const writes: Record<string, unknown[]> = {}
  on('state.set', ($, e, next) => {
    const one = e as unknown as { key: string; lasts?: string }
    ;(writes[one.key] ??= []).push(one.lasts)
    return next(e)
  })
  await $.turn.complete({ reason: 'answer', answer: ANSWER, durationMs: 1, isAborted: false, turnId: 'a' } as never)
  await $.prompt.submit({ text: '1A' } as never)
  await $.tool.call({ tool: 'mcp__wyglad__odhacz', numery: [1] } as never)
  for (const key of ['last', 'finalText', 'stamps', 'sprawy', 'answered', 'doneTasks', 'staleTasks']) {
    expect({ key, lasts: [...new Set(writes[key] ?? ['brak zapisu'])] }).toEqual({ key, lasts: ['transcript'] })
  }
})

test('lista spraw mieści się w limicie silnika na zachowaną wartość', () => {
  const big = Array.from({ length: 150 }, (_, i) => ({ id: `k:${i}`, kind: 'todo' as const, text: 'x'.repeat(3000), letters: [] }))
  const out = kept(big)
  expect(JSON.stringify(out).length <= 90_000).toBe(true)
  expect(out[out.length - 1].id).toBe('k:149')
})

test('tabela obok opcji nie kasuje opcji ani przycisków', async ($, on) => {
  setup(on)
  const body = ['**1. Czekać czy kupić?**', 'Dlaczego to ważne: termin.', '- **A)** Czekamy – plus: taniej', '- **B)** Kupujemy – plus: od razu', '', '| Sklep | Cena |', '|---|---|', '| Pierwszy | 160 zł |', '', '➜ Polecam 1A, bo taniej.'].join('\n')
  const [q] = splitQuestions(body)
  expect(optionsOf(q).map(o => o.id)).toEqual(['1A', '1B'])
  const ui = await $.ui.mount({ plugin: 'wyglad', surface: 'desktop', component: 'AssistantMessage', props: { text: `▶ Próba.\n\n---\n**Pytania do Ciebie**\n${body}`, isFirstOfReply: true } as never })
  const text = textOfTree(await ui.find({ type: 'Box' }))
  for (const piece of ['Czekamy', 'Kupujemy', 'Wybierz 1A ★', 'Wybierz 1B', 'Pierwszy', '160 zł']) expect(text).toContain(piece)
})

test('krótka notatka w dwóch liniach nie gubi drugiej', async ($, on) => {
  setup(on)
  const ui = await $.ui.mount({ plugin: 'wyglad', surface: 'desktop', component: 'AssistantMessage', props: { text: 'Pierwsza linia.\n\nNastępny ruch: Ty – druga linia.', isFirstOfReply: true } as never })
  expect(textOfTree(await ui.find({ type: 'Box' }))).toContain('druga linia')
})
