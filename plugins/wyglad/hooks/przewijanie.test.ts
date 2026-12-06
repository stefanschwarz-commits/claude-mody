import { expect, mock, test } from 'claude-code/testing'
import { scrollsFrom } from './register'

test('przewijanie panelu dopiero od Claude Code 2.1.337', () => {
  expect(scrollsFrom('2.1.337')).toBe(true)
  expect(scrollsFrom('2.1.340-dev')).toBe(true)
  expect(scrollsFrom('2.2.0')).toBe(true)
  expect(scrollsFrom('2.1.336')).toBe(false)
  expect(scrollsFrom(undefined)).toBe(false)
  expect(scrollsFrom('dev')).toBe(false)
})

const REPLY = ['▶ **Dużo spraw.**', '', '---', '', '**Zadania dla Ciebie**', '', ...Array.from({ length: 25 }, (_, i) => `${i + 1}. Zadanie numer ${i + 1} – po to`)].join('\n')

async function paneAt($: Parameters<Parameters<typeof test>[1]>[0], on: Parameters<Parameters<typeof test>[1]>[1], version?: string, surface = 'terminal') {
  mock.store(on)
  if (version) on('session.version', () => ({ value: { version, base: version } }) as never)
  on('turn.complete', () => ({ text: '' }))
  on('ui.toast', () => ({ value: undefined }) as never)
  on('ui.status', () => ({ value: undefined }) as never)
  await $.turn.complete({ reason: 'answer', answer: REPLY, durationMs: 1, isAborted: false, turnId: 'a' } as never)
  return $.ui.mount({ plugin: 'wyglad', surface, component: 'Pane', requestId: 'sprawy', props: {} as never } as never)
}

test('panel Moje sprawy przewija się na 2.1.337', async ($, on) => {
  const pane = await paneAt($, on, '2.1.337')
  expect((await pane.find({ type: 'Box' }))?.props.overflowY).toBe('scroll')
  expect(await pane.find({ type: 'Text', text: 'Zadanie numer 25 – po to' })).toBeDefined()
})

test('na starszej wersji panel rysuje się jak dotąd, bez przewijania', async ($, on) => {
  const pane = await paneAt($, on, '2.1.336')
  expect((await pane.find({ type: 'Box' }))?.props.overflowY).toBeUndefined()
  expect(await pane.find({ type: 'Text', text: 'Zadanie numer 25 – po to' })).toBeDefined()
})

test('w aplikacji na komputerze panel też się rysuje (aplikacja przewija go sama)', async ($, on) => {
  const pane = await paneAt($, on, '2.1.337', 'desktop')
  expect(await pane.find({ type: 'Text', text: 'Zadanie numer 25 – po to' })).toBeDefined()
})

test('gdy wersji nie da się odczytać, panel rysuje się bez przewijania', async ($, on) => {
  const pane = await paneAt($, on)
  expect((await pane.find({ type: 'Box' }))?.props.overflowY).toBeUndefined()
  expect(await pane.find({ type: 'Text', text: 'Zadanie numer 25 – po to' })).toBeDefined()
})
