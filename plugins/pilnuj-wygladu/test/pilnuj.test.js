// Uruchomienie: node --test plugins/pilnuj-wygladu/test/pilnuj.test.js
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");
const { analiza, maUmiejetnosc } = require("../src/pilnuj.js");
const SKRYPT = path.join(__dirname, "..", "src", "pilnuj.js");

const czlowiek = t => ({ type: "user", message: { content: t } });
const narzedzie = (name, input = {}) => ({ type: "assistant", message: { content: [{ type: "tool_use", name, input, id: "n1" }] } });
const wynik = is_error => ({ type: "user", message: { content: [{ type: "tool_result", tool_use_id: "n1", is_error }] } });
const zapis = (...w) => w.map(x => JSON.stringify(x)).join("\n");
const PROBA = narzedzie("Skill", { skill: "anthropic-skills:ładnie-stefan" });
const SKILL = [PROBA, wynik()];
const KARTA = narzedzie("mcp__visualize__show_widget");

function dom(...sciezki) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "pilnuj-"));
  for (const s of sciezki) fs.mkdirSync(path.join(d, s), { recursive: true });
  return d;
}
const JAKO_UMIEJETNOSC = "skills/synced/konto/ładnie-stefan";
const JAKO_WTYCZKA = "plugins/synced/konto/ładnie-stefan~g2/skills/ładnie-stefan";

function uruchom(tryb, wpisy, { folder = dom(JAKO_UMIEJETNOSC), zdalnie = "true", wejscie = {} } = {}) {
  const plik = path.join(folder, "zapis.jsonl");
  fs.writeFileSync(plik, zapis(...wpisy));
  const env = { ...process.env, CLAUDE_CONFIG_DIR: folder, CLAUDE_CODE_REMOTE: zdalnie, CLAUDE_PLUGIN_ROOT: "" };
  const r = spawnSync(process.execPath, [SKRYPT, tryb], { input: JSON.stringify({ transcript_path: plik, ...wejscie }), env, encoding: "utf8" });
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
test("milczy na komputerze i u osoby bez umiejętności", () => {
  assert.strictEqual(uruchom("koniec", [czlowiek("a")], { zdalnie: "" }), null);
  assert.strictEqual(uruchom("wiadomosc", [czlowiek("a")], { folder: dom("skills/synced/konto/ładnie", "plugins/synced/konto/ładnie/skills/ładnie") }), null);
});
test("umiejętność wgrana jako wtyczka (konto ATERIMA od 1.01.2027)", () => {
  const folder = dom(JAKO_WTYCZKA);
  assert.match(przypomnienie(uruchom("wiadomosc", [czlowiek("a")], { folder })), /wczytaj/);
  assert.strictEqual(uruchom("koniec", [czlowiek("a")], { folder }).decision, "block");
});
test("umiejętność w folderze obok tej wtyczki", () => {
  const d = dom("w/pilnuj-wygladu", "w/inna/skills/ładnie-stefan");
  assert.ok(maUmiejetnosc({ CLAUDE_CONFIG_DIR: d, CLAUDE_PLUGIN_ROOT: path.join(d, "w/pilnuj-wygladu") }));
});
test("działa też pod nową nazwą „ladnie-stefan”", () => {
  assert.ok(maUmiejetnosc({ CLAUDE_CONFIG_DIR: dom("skills/synced/konto/ladnie-stefan") }));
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
