import { expect, mock, test } from 'claude-code/testing'

import { bolds } from './drzewo'
import { copyOf, givesWay, isLibraryRoot } from './kopia'

// An answer written exactly by the text rules of the team skill "ładnie" (skills/uklad-odpowiedzi-zespol):
// plain bold section headers, tasks "1. … – …" with steps "a)", questions "**1. …?**" with "- **A)**".
const TEAM = [
  '▶ Konto Google dla Ani założone.',
  '',
  '- **Ania może się już zalogować.** Brakuje tylko hasła tymczasowego.',
  '',
  '---',
  '',
  '**Zrobione**',
  '',
  '- **Konto założone.** Sprawdziłem logowanie.',
  '',
  '---',
  '',
  '**Zadania dla Ciebie**',
  '',
  '1. Przekaż Ani hasło tymczasowe – bez niego nie zaloguje się po raz pierwszy.',
  '   a) Otwórz plik z hasłem.',
  '   b) Wyślij hasło na WhatsAppie.',
  '',
  '---',
  '',
  '**Pytania do Ciebie**',
  '',
  '**1. Czy Ania ma mieć dostęp do folderu wniosków?**',
  'Dlaczego to ważne: bez niego nie zobaczy wniosków.',
  '- **A)** Pełny dostęp – plus: pracuje od razu; minus: widzi stare umowy.',
  '- **B)** Tylko folder wniosków – plus: widzi swoje; minus: resztę trzeba udostępniać.',
  '➜ Polecam 1B, bo stare umowy nie są jej potrzebne.',
].join('\n')

test('odpowiedź w układzie umiejętności „ładnie” dla zespołu: ramki zadania i pytania z przyciskami', async ($, on) => {
  mock.store(on)
  on('prompt.fill', () => ({ isFilled: true }))
  const ui = await $.ui.mount({ plugin: 'wyglad', surface: 'desktop', component: 'AssistantMessage', props: { text: TEAM, isFirstOfReply: true } as never })
  const heads = bolds(await ui.find({ type: 'Box' }))
  expect(heads.some(h => h.startsWith('Zadanie 1: Przekaż Ani hasło tymczasowe'))).toBe(true)
  expect(heads.some(h => h.startsWith('Pytanie 1: Czy Ania ma mieć dostęp'))).toBe(true)
  expect(await ui.find({ type: 'Text', text: 'Zrobione' })).toBeDefined()
  expect(await ui.find({ type: 'Button', text: 'Wybierz 1B ★' })).toBeDefined()
  expect(await ui.find({ type: 'Button', text: 'Wybierz 1A' })).toBeDefined()
})

test('kopia z biblioteki organizacji nigdy się nie wycisza (aplikacja wczytuje wtedy tylko ją)', () => {
  const rpm = 'C:\\Users\\a\\AppData\\Local\\Claude-Data\\x\\rpm\\383692c1\\1f6c04b3\\plugin_01AB'
  const synced = 'C:/Users/a/.claude/plugins/synced/1f6c04b3-x_y/wyglad'
  const repo = 'C:\\Users\\a\\.claude\\plugins\\cache\\claude-mody\\wyglad\\0.50.0'
  const stefan = '{ "plugins": { "wyglad@claude-mody": [] } }'
  expect(isLibraryRoot(rpm)).toBe(true)
  expect(isLibraryRoot(synced)).toBe(true)
  expect(isLibraryRoot(repo)).toBe(false)
  expect(givesWay(rpm, stefan, 'wyglad')).toBe(false)
  expect(givesWay(synced, stefan, 'wyglad')).toBe(false)
  expect(givesWay(repo, stefan, 'wyglad')).toBe(false)
  expect(givesWay(rpm, '{ "plugins": {} }', 'wyglad')).toBe(false)
  expect(givesWay(rpm, undefined, 'wyglad')).toBe(false)
  expect(givesWay(rpm, stefan, 'projekt')).toBe(false)
})

test('/wyglad stan mówi, która kopia rysuje i w jakiej wersji', () => {
  const rpm = 'C:/Users/a/AppData/Local/Claude-Data/x/rpm/383692c1/6de9bd9f/plugin_01YV'
  const repo = 'C:/Users/a/.claude/plugins/cache/claude-mody/wyglad/0.52.2'
  expect(copyOf(rpm, '{ "name": "wyglad", "version": "0.52.2" }')).toBe('wersja 0.52.2, kopia z biblioteki organizacji')
  expect(copyOf(repo, '{ "version": "0.52.2" }')).toBe('wersja 0.52.2, kopia z repozytorium')
  expect(copyOf(repo, undefined)).toBe('wersja ?, kopia z repozytorium')
  expect(copyOf(repo, 'zepsute')).toBe('wersja ?, kopia z repozytorium')
})
