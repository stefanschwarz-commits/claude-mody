// Uruchomienie: node --test plugins/pilnuj-wygladu/test/pilnuj.test.js
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");
const { analiza } = require("../src/pilnuj.js");
const SKRYPT = path.join(__dirname, "..", "src", "pilnuj.js");

const czlowiek = t => ({ type: "user", message: { content: t } });
const narzedzie = (name, input = {}) => ({ type: "assistant", message: { content: [{ type: "tool_use", name, input, id: "n1" }] } });
const wynik = is_error => ({ type: "user", message: { content: [{ type: "tool_result", tool_use_id: "n1", is_error }] } });
const zapis = (...w) => w.map(x => JSON.stringify(x)).join("\n");
const PROBA = narzedzie("Skill", { skill: "anthropic-skills:ładnie-stefan" });
const SKILL = [PROBA, wynik()];
const KARTA = narzedzie("mcp__visualize__show_widget");

// Układ widziany w chmurze 2027-01-01: bez CLAUDE_CONFIG_DIR, wtyczka w plugins/synced/<a>_<b>/, umiejętność tylko na liście, bez folderu.
function uruchom(tryb, wpisy, { zdalnie = "true", wejscie = {} } = {}) {
  const dom = fs.mkdtempSync(path.join(os.tmpdir(), "pilnuj-"));
  const wtyczka = path.join(dom, ".claude", "plugins", "synced", "a_b", "pilnuj-wygladu");
  fs.mkdirSync(path.join(wtyczka, "src"), { recursive: true });
  fs.copyFileSync(SKRYPT, path.join(wtyczka, "src", "pilnuj.js"));
  const plik = path.join(dom, "zapis.jsonl");
  fs.writeFileSync(plik, zapis(...wpisy));
  const env = { ...process.env, HOME: dom, USERPROFILE: dom, CLAUDE_CODE_REMOTE: zdalnie, CLAUDE_PLUGIN_ROOT: wtyczka };
  delete env.CLAUDE_CONFIG_DIR;
  const r = spawnSync(process.execPath, [path.join(wtyczka, "src", "pilnuj.js"), tryb], { input: JSON.stringify({ transcript_path: plik, ...wejscie }), env, encoding: "utf8" });
  fs.rmSync(dom, { recursive: true, force: true });
  assert.strictEqual(r.status, 0);
  return r.stdout ? JSON.parse(r.stdout) : null;
}
const przypomnienie = r => r.hookSpecificOutput.additionalContext;

test("pierwsza wiadomość: każe wczytać umiejętność", () => {
  assert.match(przypomnienie(uruchom("wiadomosc", [czlowiek("hej")])), /wczytaj narzędziem Skill umiejętność „ładnie-stefan” \(użyj dokładnej nazwy z listy/);
});
test("po wczytaniu tylko krótkie przypomnienie, po pięciu wiadomościach znów pełne", () => {
  const wiadomosci = n => Array.from({ length: n }, () => czlowiek("x"));
  assert.doesNotMatch(przypomnienie(uruchom("wiadomosc", [czlowiek("a"), ...SKILL, ...wiadomosci(4)])), /wczytaj/);
  assert.match(przypomnienie(uruchom("wiadomosc", [czlowiek("a"), ...SKILL, ...wiadomosci(5)])), /wczytaj/);
});
test("odpowiedź bez karty wraca raz, z kartą przechodzi", () => {
  assert.strictEqual(uruchom("koniec", [czlowiek("a"), ...SKILL]).decision, "block");
  assert.strictEqual(uruchom("koniec", [czlowiek("a"), ...SKILL], { wejscie: { stop_hook_active: true } }), null);
  assert.strictEqual(uruchom("koniec", [czlowiek("a"), ...SKILL, KARTA]), null);
});
test("karta z poprzedniej tury się nie liczy", () => {
  assert.strictEqual(uruchom("koniec", [czlowiek("a"), KARTA, czlowiek("b")]).decision, "block");
});
test("milczy na komputerze", () => {
  assert.strictEqual(uruchom("koniec", [czlowiek("a")], { zdalnie: "" }), null);
  assert.strictEqual(uruchom("wiadomosc", [czlowiek("a")], { zdalnie: "" }), null);
});
test("działa, choć umiejętności nie ma w żadnym folderze, a bez niej na liście każe pominąć", () => {
  assert.match(przypomnienie(uruchom("wiadomosc", [czlowiek("a")])), /nie ma umiejętności „ładnie-stefan”, pomiń/);
  const r = uruchom("koniec", [czlowiek("a")]);
  assert.strictEqual(r.decision, "block");
  assert.match(r.reason, /nie ma umiejętności „ładnie-stefan”, pomiń/);
});
test("nieudane wczytanie się nie liczy, udane tak", () => {
  const po = (...w) => analiza(zapis(czlowiek("a"), PROBA, ...w)).odWczytania;
  assert.strictEqual(po(), null);
  assert.strictEqual(po(wynik(true)), null);
  assert.strictEqual(po(wynik(false)), 0);
  assert.match(przypomnienie(uruchom("wiadomosc", [czlowiek("a"), PROBA, wynik(true), czlowiek("b")])), /wczytaj/);
});
test("rozpoznaje każdy zapis nazwy, a zespołowej „ładnie” nie", () => {
  const po = skill => analiza(zapis(czlowiek("a"), narzedzie("Skill", { skill }), wynik())).odWczytania;
  for (const s of ["ładnie-stefan", "anthropic-skills:ladnie-stefan", "ładnie-stefan:ładnie-stefan", "ładnie-stefan:-adnie-stefan", "ładnie-stefan".normalize("NFD")]) assert.strictEqual(po(s), 0, s);
  assert.strictEqual(po("ładnie:ładnie"), null);
});
test("uszkodzony zapis nie blokuje rozmowy", () => {
  assert.strictEqual(uruchom("koniec", [], { wejscie: { transcript_path: "/nie/ma" } }), null);
});
