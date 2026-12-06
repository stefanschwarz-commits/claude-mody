export type Section = 'done' | 'doing' | 'waiting' | 'next'

// The most urgent matter of STAN.md: the first item of the first "W toku" or "Czeka"
// section in the file, with which of the two it stands in.
export type Urgent = { text: string; kind: 'doing' | 'waiting' }

export type Status = {
  project: string
  hasFile: boolean
  doing: string[]
  waiting: string[]
  next: string[]
  done: string[]
  urgent: Urgent | null
  // Which Claude account the session runs on (Personal, ELMI, ATERIMA), from the config folder.
  account: string
  // The session's title as the app shows it, from the engine's session record; '' until known.
  session: string
  // When Stefan last wrote in this session, in clock milliseconds; null when unknown.
  lastAt: number | null
  ageDays: number | null
  // What the last answer left for Stefan: numbered questions and tasks.
  asks?: { questions: number; tasks: number }
  // The long-session guard's counts as a mark: „długa” (one summary or 25 MB), „wymień” (two or 40 MB).
  long?: 'długa' | 'wymień'
  // Before 0.6.0: true at „wymień”. Kept so an older stored value still reads; no longer written.
  tooLong?: boolean
}

declare module 'claude-code' {
  interface PluginState {
    projekt: { status: Status | null }
  }
}
