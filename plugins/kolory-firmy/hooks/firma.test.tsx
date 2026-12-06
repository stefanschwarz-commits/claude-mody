import type { On } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'

import { firmaOf, lookOf, markaOf, unpainted } from './firma'

const ATERIMA = '1f6c04b3-9eb2-479b-aa75-d2b914e7e274'
const ELMI = '6de9bd9f-5915-4468-81fa-8e28071e05b9'

function stand(on: On, org: string | undefined): void {
  mock.store(on)
  on('env.get', ($, e) => ({ value: e.name === 'CLAUDE_CODE_ORGANIZATION_UUID' ? org : undefined }) as never)
  on('ui.invalidate', () => ({ value: undefined }) as never)
  on('ui.render', () => ({ type: 'Text', props: {}, children: ['zwykły pasek'] }) as never)
}

test('firma z organizacji; inna organizacja nic nie dostaje', () => {
  expect(firmaOf(ATERIMA)).toBe('ATERIMA')
  expect(firmaOf(ELMI.toUpperCase())).toBe('ELMI')
  expect(firmaOf('8a5350ca-2541-4066-8c79-d4cc738ae76c')).toBe(null)
  expect(firmaOf(undefined)).toBe(null)
  expect(markaOf(' med ')).toBe('MED')
  expect(markaOf('care')).toBe('CARE')
  expect(markaOf('akademia')).toBe('AKADEMIA')
  expect(markaOf('HCS')).toBe('HCS')
  expect(markaOf('hr')).toBe(null)
})

test('Desktop maluje kolory obu firm, tekst bez problemów kontrastu', () => {
  for (const [firma, marka] of [['ELMI', null], ['ATERIMA', null], ['ATERIMA', 'GRUPA'], ['ATERIMA', 'MED'], ['ATERIMA', 'WORK'], ['ATERIMA', 'CARE'], ['ATERIMA', 'AKADEMIA'], ['ATERIMA', 'HCS']] as const) {
    const { problems } = lookOf(firma, marka)
    expect(unpainted(problems)).toBe(undefined)
    expect(problems.filter(line => /^text-(primary|secondary|muted) on surface/.test(line))).toEqual([])
  }
})

for (const surface of ['terminal', 'desktop'] as const) {
  test(`ATERIMA (${surface}): najpierw wybór marki, potem stały napis`, async ($, on) => {
    stand(on, ATERIMA)
    const ui = await $.ui.mount({ plugin: 'kolory-firmy', surface, component: 'AbovePrompt', props: { hasSurvey: false, isWorking: false } as never })
    expect(await ui.find({ type: 'Text', text: /W której marce/ })).toBeDefined()
    await ui.press({ key: 'marka-MED' })
    const after = await $.ui.mount({ plugin: 'kolory-firmy', surface, component: 'AbovePrompt', props: { hasSurvey: false, isWorking: false } as never })
    expect(await after.find({ type: 'Text', text: /ATERIMA MED/ })).toBeDefined()
  })
}

test('ELMI i inne konta: bez napisu marki', async ($, on) => {
  stand(on, ELMI)
  const ui = await $.ui.mount({ plugin: 'kolory-firmy', surface: 'desktop', component: 'AbovePrompt', props: { hasSurvey: false, isWorking: false } as never })
  expect(await ui.find({ type: 'Text', text: /W której marce/ })).toBeUndefined()
})

test('/marka work i /marka care zmieniają napis, nieznana marka dostaje podpowiedź', async ($, on) => {
  stand(on, ATERIMA)
  const out = await $.command.run({ command: 'marka', args: 'work' } as never)
  expect(out.text).toContain('ATERIMA WORK')
  const care = await $.command.run({ command: 'marka', args: 'care' } as never)
  expect(care.text).toContain('ATERIMA CARE')
  const bad = await $.command.run({ command: 'marka', args: 'hr' } as never)
  expect(bad.text).toContain('/marka med')
})

test('pracownik ATERIMA: pasek projekt z biblioteki (folder rpm) pokazuje markę, więc kolory-firmy nie rysuje drugiego napisu', async ($, on) => {
  mock.store(on)
  on('ui.invalidate', () => ({ value: undefined }) as never)
  on('ui.render', () => ({ type: 'Text', props: {}, children: ['zwykły pasek'] }) as never)
  const env: Record<string, string> = { CLAUDE_CODE_ORGANIZATION_UUID: ATERIMA, USERPROFILE: 'C:\Users\a', LOCALAPPDATA: 'C:\Users\a\AppData\Local' }
  on('env.get', ($, e) => ({ value: env[e.name] }) as never)
  const dir = (name: string) => ({ name, kind: 'dir', size: 0, mtimeMs: 0, isLink: false })
  on('fs.list', ($, e) => {
    const path = String(e.path).split('\\').join('/')
    if (path.endsWith('/Claude-Data')) return { value: [dir('app')] } as never
    if (path.endsWith('/app/rpm')) return { value: [dir('383692c1')] } as never
    if (path.endsWith('/rpm/383692c1/1f6c04b3')) return { value: [dir('plugin_01AB')] } as never
    return { value: [] } as never
  })
  on('fs.read', ($, e) => {
    const path = String(e.path).split('\\').join('/')
    if (path.endsWith('/plugin_01AB/.claude-plugin/plugin.json')) return { value: '{ "name": "projekt", "version": "0.5.0" }' } as never
    if (path.endsWith('/installed_plugins.json')) return { value: '{ "version": 2, "plugins": {} }' } as never
    return { deny: 'ENOENT' } as never
  })
  await $.command.run({ command: 'marka', args: 'med' } as never)
  const ui = await $.ui.mount({ plugin: 'kolory-firmy', surface: 'desktop', component: 'AbovePrompt', props: { hasSurvey: false, isWorking: false } as never })
  expect(await ui.find({ type: 'Text', text: /ATERIMA MED/ })).toBeUndefined()
  expect(await ui.find({ type: 'Text', text: /zwykły pasek/ })).toBeDefined()
})
