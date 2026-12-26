# claude-mody – zasady dla sesji wydających mody

[README](README.md) opisuje zakres osobisty i zespołowy. Trzy profile mogą korzystać ze wspólnych plików lokalnych. Wersję wybraną przez Desktop sprawdzaj oddzielnie na każdym koncie.

## Zanim coś zmienisz

Sprawdź `git status`, porównaj HEAD z main na serwerze i ustal, czy trwa inna edycja. Zachowaj kopie i identyfikatory publikacji. Nie nadpisuj pracy innej sesji.
Przeczytaj `STAN.md` (co jest w toku) i ostatnie wpisy `DECYZJE.md` (co Stefan już postanowił; nie cofaj tego).

## Każda zmiana w modzie, w tej kolejności
1. Edycja w `plugins/<mod>/` (narzędziem Edit, nie skryptami z `\n` w heredocu – psują się escape'y).
2. `claude plugin validate .` oraz `claude plugin test plugins/<mod>` (wszystkie testy muszą przejść; nowy przypadek = nowy test).
3. Podbij `version` w `plugins/<mod>/.claude-plugin/plugin.json`.
4. Dopisz wpis do `DECYZJE.md` (co i dlaczego, z datą) i zaktualizuj wiersz w `STAN.md`.
5. `git commit` + `git push`.
6. Aktualizuj istniejące zakresy lokalne według README. Sprawdź `installed_plugins.json`, w tym zakres projektu, jeśli występuje.
7. Dla `wyglad` sprawdź silnik Desktop (pola `size` i `weight` od 2.1.309).
8. W granicach zgody na publikację zaktualizuj oddzielnie obie biblioteki według [ZESPOL.md](ZESPOL.md). Zachowaj identyfikator przez `Upload new version`. Desktop może wybrać kopię organizacji mimo nowszej lokalnej (`Using remote`). Sprawdź dziennik i foldery `rpm` oraz `plugins/synced`. Nie czyść ich ręcznie.
9. W nowej sesji Personal, ELMI i ATERIMA SERVICES bez zamykania aktywnych sesji sprawdź `/wyglad stan`, `odhacz`, jedną ramkę na sekcję i działanie przycisków. W CLI sprawdzisz wersję instalacji. W Desktop sprawdź wybór kopii w dzienniku aplikacji, w tym osobnym dzienniku okna ELMI. Brak zapisu oznacza brak dowodu. Test pracowniczy z przykładowym katalogiem `rpm` oznacz jako zastępczy. Wskaż każdy niepotwierdzony profil.

## Ustalenia wyglądu (nie zmieniać bez decyzji Stefana)
Kolorowe kropki zamiast kolorowego tekstu; tytuł ramki wewnątrz ramki z ikoną Tabler; opcje nazywane jak
przyciski (1A, 1B), polecana z białą ★ z czcionki; zadania numerowane, bez kratek w odpowiedzi; niebieska
ramka zadań i pytań, pomarańczowe „Niewyjaśnione”; pogrubiony początek punktu to wynik, szare rozwinięcie;
blok do wklejenia i linki do plików na komputerze pod ramką, nie w niej.

## Instrukcje globalne: jedne dla wszystkich kont
Pole instrukcji w Ustawieniach claude.ai (plik `instrukcje-globalne-vN.md` w OneDrive „Instrukcje Claude”) jest
jedno dla profilu Stefana: Personal, ELMI i ATERIMA SERVICES mają tę samą treść (sprawdzone 2026-10-19), więc
wkleja się je raz. Bez nich Claude pisze w innym układzie i mod rysuje tylko część ramek; jeśli ramki rozjeżdżają
się tylko na jednym koncie, najpierw sprawdź, czy sesja ma instrukcje w kontekście. Zmiany w instrukcjach idą
przez sesję „Instrukcje dla Claude”. Pamięć sesji i reguły w `~/.claude/rules` są wspólne dla komputera.

## Skill osobisty „ładnie-stefan” (dla zespołu: „ładnie” z folderu skills/uklad-odpowiedzi-zespol; opis „Ładny Wygląd”; jedno źródło układu odpowiedzi, od 2026-11-01; dawniej „uklad-odpowiedzi”, potem „ladny”)
**Źródłem jest `skills/uklad-odpowiedzi/SKILL.md`, reguła `~/.claude/rules/wyglad-uklad-odpowiedzi.md` jest jego kopią**
(decyzja Stefana 1B, 2026-11-20; do tej pory było odwrotnie i zmiany zrobione tylko w skillu groziły cofnięciem). SKILL.md = część A
(układ z nakładką, Claude Code) + część B (układ bez nakładki dla Cowork i czatu).
Każda zmiana układu odpowiedzi, w tej kolejności: edycja SKILL.md → `python -X utf8 skills/uklad-odpowiedzi/do-reguly.py` (przepisuje
treść do reguły, nagłówek YAML reguły zostaje, kopia starej w `~/.claude/kopie-regul/`) → commit i push → po „tak” Stefana wgraj
nową wersję na wszystkich trzech kontach przez Plugins → Your plugins → Upload new version. Pakiet .skill ma zawierać `ładnie-stefan/SKILL.md` z zachowanym „ł”. Sprawdź tę samą nazwę, identyfikator, treść i aktywność po odświeżeniu. Nie publikuj osobistego wariantu w bibliotece. Duplikat wyłącz dopiero po weryfikacji następcy.
Reguły nie edytuj bezpośrednio: zmiana wpisana tylko w regule zniknie przy następnym przepisaniu. Przed edycją SKILL.md uruchom
skrypt z `--sprawdz` – „Reguła już zgodna ze skillem” znaczy, że nikt nie zmienił reguły ręcznie; inaczej najpierw przenieś tę zmianę do SKILL.md.
Folder w repo zostaje `skills/uklad-odpowiedzi/` (cytują go reguła i część A); nazwę daje tylko linia `name:`, która
musi zostać `name: ładnie-stefan` (polska litera przechodzi); nagłówka YAML przy edycji nie zmieniaj.
Replace w claude.ai odrzuca zmianę nazwy („Skill name mismatch”), więc przy kolejnej zmianie nazwy: nowy skill przez Upload,
stary tylko wyłączony; usunięcie starego wyłącznie po zgodzie Stefana.
