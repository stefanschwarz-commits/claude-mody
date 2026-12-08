// Two copies of one mod on one computer: Stefan has the mods from the claude-mody repository, and from
// 2026-12 the organization libraries of ELMI and ATERIMA install the same mods for everyone.
// 0.50.0 made the library's copy silent whenever installed_plugins.json named the repository's copy. That was
// wrong: when an organization publishes a mod, the desktop app drops the local copy ("--plugin-dir copy of
// "wyglad" ignored: your organization requires its own copy", app log 2026-12-06), so the library's copy is the
// only one loaded – and it went silent too. Stefan saw no frames in any session of the ELMI app (2026-12-08,
// „mody wyświetlają się prawidłowo na wszystkich kontach, zawsze bez wyjątku”). The library's copy never gives way now.
import type { EngineInterface } from 'claude-code'

/** Was this copy loaded from an organization library (the app's rpm folder or plugins/synced)? */
export function isLibraryRoot(root: string): boolean {
  const path = root.split('\\').join('/')
  return path.includes('/rpm/') || path.includes('/plugins/synced/')
}

/** Which copy is this, for "/wyglad stan": the organization library's or the repository's, and its version. */
export function copyOf(root: string, pluginJson: string | undefined): string {
  let version = '?'
  try { version = String(JSON.parse(pluginJson ?? '{}').version ?? '?') } catch { /* unreadable: '?' */ }
  return `wersja ${version}, kopia ${isLibraryRoot(root) ? 'z biblioteki organizacji' : 'z repozytorium'}`
}

/** Never: the app loads only one copy when the organization has one, so silencing it leaves no copy at all. */
export function givesWay(_root: string, _installed: string | undefined, _name: string): boolean {
  return false
}

/** Does this copy give way? Kept as one place for every handler; always false (see above). */
export function quiet(_$: EngineInterface, _name: string): Promise<boolean> {
  return Promise.resolve(false)
}
