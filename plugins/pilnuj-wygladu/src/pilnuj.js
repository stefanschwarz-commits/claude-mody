// Tylko chmura: na komputerze kartę rysuje mod „wyglad”. Przy każdym błędzie automat milczy, żeby nie zablokować rozmowy.
const fs = require("fs");
const path = require("path");
const os = require("os");
const CO_ILE = 5;

const NAZWA = /^(ł|l)adnie-stefan$/;
// Wywołanie: „anthropic-skills:ładnie-stefan”, „ładnie-stefan:ładnie-stefan” albo z uciętą polską literą „ładnie-stefan:-adnie-stefan”.
const WYWOLANIE = /(^|[:łl-])adnie-stefan$/;

function foldery(sciezka) {
  try { return fs.readdirSync(sciezka); } catch { return []; }
}

// Działa tylko u osoby, która ma na koncie umiejętność „ładnie-stefan” (nowa nazwa: „ladnie-stefan”). U innych milczy.
// Umiejętność leży w skills/synced/<konto>/ albo, po wgraniu jako wtyczka, w <folder wtyczek>/<wtyczka>/skills/.
// Folder mówi tylko, czy umiejętność jest. Nazwę do wczytania Claude bierze ze swojej listy, bo bywa tam zapisana inaczej.
function maUmiejetnosc(srodowisko = process.env) {
  const dom = srodowisko.CLAUDE_CONFIG_DIR || path.join(os.homedir(), ".claude");
  const jest = folder => foldery(folder).some(n => NAZWA.test(n.normalize("NFC")));
  const umiejetnosci = path.join(dom, "skills", "synced");
  if (foldery(umiejetnosci).some(konto => jest(path.join(umiejetnosci, konto)))) return true;
  const wtyczki = path.join(dom, "plugins", "synced");
  const miejsca = foldery(wtyczki).map(konto => path.join(wtyczki, konto));
  if (srodowisko.CLAUDE_PLUGIN_ROOT) miejsca.push(path.dirname(srodowisko.CLAUDE_PLUGIN_ROOT));
  return miejsca.some(m => foldery(m).some(w => jest(path.join(m, w, "skills"))));
}

function analiza(tekst) {
  let odWczytania = null; // ile wiadomości człowieka od ostatniego udanego wczytania; null = nigdy
  const proby = new Set(); // wywołania umiejętności, które czekają na wynik
  let karta = false;      // czy w bieżącej turze narysowano kartę
  for (const linia of tekst.split("\n")) {
    if (!linia.trim()) continue;
    let w;
    try { w = JSON.parse(linia); } catch { continue; }
    if (w.isSidechain || w.isMeta) continue;
    const c = w.message && w.message.content;
    if (w.type === "user") {
      if (Array.isArray(c)) for (const b of c) {
        if (b.type === "tool_result" && proby.delete(b.tool_use_id) && !b.is_error) odWczytania = 0;
      }
      const odCzlowieka = typeof c === "string" || (Array.isArray(c) && c.some(b => b.type === "text") && !c.some(b => b.type === "tool_result"));
      if (odCzlowieka) { karta = false; if (odWczytania !== null) odWczytania++; }
    } else if (w.type === "assistant" && Array.isArray(c)) {
      for (const b of c) {
        if (b.type !== "tool_use") continue;
        if (/show_widget$/.test(b.name)) karta = true;
        if (b.name === "Skill" && WYWOLANIE.test(String((b.input || {}).skill || "").normalize("NFC"))) proby.add(b.id);
      }
    }
  }
  return { odWczytania, karta };
}

const UMIEJETNOSC = "umiejętność „ładnie-stefan” (użyj dokładnej nazwy z listy dostępnych umiejętności; może mieć przedrostek albo uciętą pierwszą literę)";

function reakcja(tryb, wejscie, stan) {
  if (tryb === "wiadomosc") {
    const wczytaj = stan.odWczytania === null || stan.odWczytania >= CO_ILE;
    const tresc = (wczytaj
      ? `[pilnuj-wygladu] Przed odpowiedzią wczytaj narzędziem Skill ${UMIEJETNOSC}; nie była wczytana albo minęło 5 odpowiedzi. `
      : "[pilnuj-wygladu] ") +
      `Odpowiedź końcowa: karta według punktu 17 umiejętności „ładnie-stefan” (narzędzie show_widget), a pod nią tylko jedna linia „**Teraz Ty:** …” albo „**Teraz <kto>:** …”.`;
    return { hookSpecificOutput: { hookEventName: "UserPromptSubmit", additionalContext: tresc } };
  }
  if (wejscie.stop_hook_active || stan.karta) return null; // zwracamy najwyżej raz na turę
  return { decision: "block", reason: `[pilnuj-wygladu] Odpowiedź nie ma karty. Wczytaj ${UMIEJETNOSC}, jeśli nie jest wczytana, i narysuj tę odpowiedź jako kartę według punktu 17, a pod nią jedną linię „Teraz …”. Bez przepraszania i bez powtarzania treści tekstem. Gdy nie masz narzędzia do rysowania, zastosuj część B, punkty 1–5.` };
}

if (require.main === module) {
  try {
    if (process.env.CLAUDE_CODE_REMOTE !== "true") process.exit(0);
    if (!maUmiejetnosc()) process.exit(0);
    const wejscie = JSON.parse(fs.readFileSync(0, "utf8"));
    let tekst = "";
    try { tekst = fs.readFileSync(wejscie.transcript_path, "utf8"); } catch { if (process.argv[2] === "koniec") process.exit(0); }
    const r = reakcja(process.argv[2], wejscie, analiza(tekst));
    if (r) process.stdout.write(JSON.stringify(r));
  } catch { process.exit(0); }
}
module.exports = { analiza, maUmiejetnosc, reakcja };
