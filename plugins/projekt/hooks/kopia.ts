// Two copies of one mod on one computer: Stefan has the mods from the claude-mody repository, and from
// 2026-12 the organization libraries of ELMI and ATERIMA install the same mods for everyone. Without a
// guard he would get every frame, band and tool twice. The library's copy gives way to the repository's
// copy (proposal for Stefan, 2026-12-06), so Stefan keeps his own, newer version and employees, who never
// install from the repository, keep the library's.
import type { EngineInterface } from 'claude-code'

/** Was this copy loaded from an organization library (the app's rpm folder or plugins/synced)? */
export function isLibraryRoot(root: string): boolean {
  const path = root.split('\\').join('/')
  return path.includes('/rpm/') || path.includes('/plugins/synced/')
}

/** The library's copy stays silent when installed_plugins.json also names the repository's copy. */
export function givesWay(root: string, installed: string | undefined, name: string): boolean {
  return isLibraryRoot(root) && typeof installed === 'string' && installed.includes(`"${name}@claude-mody"`)
}

async function silentOf($: EngineInterface, name: string): Promise<boolean> {
  const root = String($.plugin.root ?? "")
  if (!isLibraryRoot(root)) return false
  const home = (await $.env.get('USERPROFILE').catch(() => undefined)) ?? (await $.env.get('HOME').catch(() => undefined))
  const dir = ((await $.env.get('CLAUDE_CONFIG_DIR').catch(() => undefined)) ?? `${home}/.claude`).split('\\').join('/')
  const installed = await $.fs.read(`${dir}/plugins/installed_plugins.json`).catch(() => undefined)
  return givesWay(root, typeof installed === 'string' ? installed : undefined, name)
}

/** Does this copy give way? Asked once per loaded copy (the answer does not change while the app runs). */
let asked: Promise<boolean> | undefined
export function quiet($: EngineInterface, name: string): Promise<boolean> {
  asked ??= silentOf($, name).catch(() => false)
  return asked
}
