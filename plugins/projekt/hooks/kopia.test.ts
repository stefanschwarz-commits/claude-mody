import { expect, test } from 'claude-code/testing'

import { givesWay } from './kopia'

test('pasek z biblioteki organizacji ustępuje pasekowi z claude-mody, u pracownika zostaje', () => {
  const rpm = 'C:/Users/a/AppData/Local/Claude-Data/x/rpm/383692c1/6de9bd9f/plugin_01CD'
  expect(givesWay(rpm, '{ "projekt@claude-mody": [] }', 'projekt')).toBe(true)
  expect(givesWay(rpm, '{ "wyglad@claude-mody": [] }', 'projekt')).toBe(false)
  expect(givesWay('C:/Users/a/.claude/plugins/cache/claude-mody/projekt/0.5.0', '{ "projekt@claude-mody": [] }', 'projekt')).toBe(false)
})
