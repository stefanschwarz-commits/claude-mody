import type { On } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'

import { chatsOf, initialsOf, mailsOf } from './register'

const WODA = [
  '▶ **Odpowiedź do sąsiadów gotowa.**',
  '',
  'Wyślę po Twoim zielonym świetle:',
  '',
  '```whatsapp',
  'Grupa: Mieszkańcy Willi Muzyków',
  '',
  'Dzień dobry, dzięki za sygnał. Czy po wczorajszym wyłączeniu wody ciśnienie nadal jest słabe?',
  '---',
  'Po zakręceniu wody rdza z rur często zatyka sitka w kranach.',
  '',
  'Jeśli nie pomoże, proszę dać znać.',
  '```',
  '',
  'Po bloku.',
].join('\n')

const TEAMS = ['▶ **Szkic do Ani.**', '', '```teams', 'Czat: Anna', '', 'Aniu, sprawdzisz umowę do jutra do 12?', '```'].join('\n')

function setup(on: On) {
  mock.store(on)
  on('prompt.fill', () => ({ isFilled: true }))
  on('ui.toast', () => ({ value: undefined }) as never)
  on('ui.status', () => ({ value: undefined }) as never)
  on('turn.complete', () => ({ text: '' }))
  on('ui.render', () => ({ type: 'Box', props: {}, children: [] }) as never)
}

test('chatsOf wyjmuje szkic wiadomości: komunikator, rozmowa, osobne wiadomości', () => {
  const { rest, chats } = chatsOf(WODA)
  expect(rest).not.toContain('```')
  expect(rest).toContain('Po bloku.')
  expect(chats).toHaveLength(1)
  expect(chats[0].app).toBe('WhatsApp')
  expect(chats[0].headers).toEqual([['Grupa', 'Mieszkańcy Willi Muzyków']])
  expect(chats[0].messages).toEqual([
    'Dzień dobry, dzięki za sygnał. Czy po wczorajszym wyłączeniu wody ciśnienie nadal jest słabe?',
    'Po zakręceniu wody rdza z rur często zatyka sitka w kranach.\n\nJeśli nie pomoże, proszę dać znać.',
  ])
})

test('blok wiadomość z „Przez:” i „Od:”; mail i kod zostają nietknięte', () => {
  const { chats } = chatsOf(['```wiadomość', 'Przez: Signal', 'Od: Claude Kowalski', 'Do: Ligia', '', 'Treść.', '```'].join('\n'))
  expect(chats[0].app).toBe('Signal')
  expect(chats[0].headers).toEqual([['Od', 'Claude Kowalski'], ['Do', 'Ligia']])
  expect(chats[0].messages).toEqual(['Treść.'])
  expect(chatsOf('```wiadomosc\nSama treść.\n```').chats[0]).toEqual({ app: 'Komunikator', headers: [], messages: ['Sama treść.'] })
  expect(chatsOf('```mail\nDo: Anna\n\nTreść.\n```').chats).toEqual([])
  expect(mailsOf('```whatsapp\nDo: Anna\n\nTreść.\n```').mails).toEqual([])
  expect(mailsOf('```teams\nTreść.\n```').mails).toEqual([])
})

for (const surface of ['terminal', 'desktop'] as const) {
  test(`szkic WhatsApp to karta „Szkic wiadomości” bez pól maila (${surface})`, async ($, on) => {
    setup(on)
    const ui = await $.ui.mount({ plugin: 'wyglad', surface, component: 'AssistantMessage', props: { text: WODA, isFirstOfReply: true } as never })
    expect(await ui.find({ type: 'Text', text: 'Szkic wiadomości' })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: 'WhatsApp' })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: 'Mieszkańcy Willi Muzyków' })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: 'Szkic maila' })).toBeUndefined()
    expect(await ui.find({ type: 'Text', text: 'Temat:' })).toBeUndefined()
    expect(await ui.find({ type: 'Button', text: 'Kopiuj wiadomość 1' })).toBeDefined()
    expect(await ui.find({ type: 'Button', text: 'Kopiuj wiadomość 2' })).toBeDefined()
  })

  test(`szkic Teams: jedna wiadomość, jeden przycisk „Kopiuj treść” (${surface})`, async ($, on) => {
    setup(on)
    const ui = await $.ui.mount({ plugin: 'wyglad', surface, component: 'AssistantMessage', props: { text: TEAMS, isFirstOfReply: true } as never })
    expect(await ui.find({ type: 'Text', text: 'Teams' })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: 'Anna' })).toBeDefined()
    expect(await ui.find({ type: 'Button', text: 'Kopiuj treść' })).toBeDefined()
  })

  test(`karta jak ciemne okno komunikatora: pasek z inicjałami, plakietka szkicu, spokojny przycisk (${surface})`, async ($, on) => {
    setup(on)
    const text = ['▶ **Poprawka adresu.**', '', '```whatsapp', 'Czat: Piotr Stolarczyk', '', 'Poprawka: mieszkam pod numerem 4.', '```'].join('\n')
    const ui = await $.ui.mount({ plugin: 'wyglad', surface, component: 'AssistantMessage', props: { text, isFirstOfReply: true } as never })
    expect(await ui.find({ type: 'Text', text: 'PS' })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: 'Piotr Stolarczyk' })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: 'Czat:' })).toBeUndefined()
    const button = (await ui.find({ type: 'Button', text: 'Kopiuj treść' })) as { props?: { variant?: string } } | undefined
    expect(button).toBeDefined()
    expect(button?.props?.variant).not.toBe('primary')
    expect(await ui.find({ type: 'Text', text: 'Szkic – jeszcze nie wysłany' })).toBeDefined()
  })
}

test('inicjały do kółka w pasku', () => {
  expect(initialsOf('Piotr Stolarczyk')).toBe('PS')
  expect(initialsOf('Mieszkańcy Willi Muzyków')).toBe('MM')
  expect(initialsOf('Anna')).toBe('A')
  expect(initialsOf('„Zespół ELMI”')).toBe('ZE')
})

test('„Kopiuj wiadomość 2” kopiuje samą drugą wiadomość', async ($, on) => {
  setup(on)
  const copied: string[] = []
  on('ui.copy', ($, e) => {
    copied.push((e as { text: string }).text)
    return { value: { isCopied: true } } as never
  })
  const ui = await $.ui.mount({ plugin: 'wyglad', surface: 'desktop', component: 'AssistantMessage', props: { text: WODA, isFirstOfReply: true } as never })
  const button = await ui.find({ type: 'Button', text: 'Kopiuj wiadomość 2' })
  await ui.press({ key: button!.key! })
  expect(copied).toEqual(['Po zakręceniu wody rdza z rur często zatyka sitka w kranach.\n\nJeśli nie pomoże, proszę dać znać.'])
})
