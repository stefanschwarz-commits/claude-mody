# Zgłoszenie do Anthropic: „Nest under” dla wielu sesji naraz

Przygotowane 2026-12-13 na prośbę Stefana („przygotuj zgłoszenie do Anthropic”), po sprawdzeniu, że mod ani narzędzia Claude tego nie zrobią (STAN.md, „Grupowe podpinanie sesji”).

Opublikowane 2026-12-13 (decyzja Stefana 1A): https://github.com/anthropics/claude-code/issues/116894 – Priority: Medium, Category: Other; tekst podzielony na pola formularza, w „Alternative Solutions” dopisane obecne obejście (klikanie „Nest under” po jednej sesji).

---

**Title:** Desktop app (Code tab): nest several sessions under another session at once ("Nest under" for a multi-selection, or a tool for it)

**What I want to do**
I run long-lived "coordinator" sessions that start many side sessions. When a coordinator's conversation gets too long, I replace it with a fresh successor session. The side sessions of the old coordinator should then sit under the successor in the sidebar, so the tree stays readable.

**What happens today**
- "Nest under" in a session's menu moves one session at a time. With 10–30 side sessions this is a lot of clicking.
- Claude cannot help: `detach_session` only moves a session to top level (one-way), and `move_sessions` files sessions into a group or section, but cannot nest them under another session.
- Plugins (mods) have no API for the sidebar tree, so a mod cannot add this either; a context-menu row could only run plugin code that has nothing to call.

**What would solve it (any one is enough)**
1. Multi-select in the sidebar + "Nest under…" applied to all selected sessions.
2. A `parent_session_id` (or `nest_under`) parameter in `move_sessions`, or a new `nest_sessions` tool, so Claude can re-nest sessions when it hands work to a successor session (with the usual approval in default mode).
3. "Move side sessions to…" in a session's menu: re-nest all sessions under this one beneath another session in one step.

**Why it matters**
Replacing an overgrown session with a successor is the recommended way to keep context small, but today every replacement breaks the sidebar tree or costs many manual clicks.
