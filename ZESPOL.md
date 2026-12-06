# Mody dla zespołu (ELMI i ATERIMA): instalacja u pracownika

Mody działają tylko w aplikacji Claude na komputerze, w części do pracy z kodem (Claude Code). Nie działają w zwykłym czacie claude.ai ani w telefonie.

## Które mody dla pracowników
- **wyglad** – ramki z zadaniami i pytaniami, przyciski odpowiedzi. Rysuje je tylko wtedy, gdy Claude pisze w układzie odpowiedzi z instrukcji organizacji (patrz niżej).
- **projekt** – pasek nad polem wpisywania: kolorowa nazwa organizacji, tytuł sesji, ostatnia aktywność, najpilniejsza sprawa z pliku STAN.md.
- **dzwiek** – dźwięk, gdy Claude skończy albo o coś pyta (opcjonalnie).
- Nie dla pracowników: **komputer** i **straznik** (blokady i narzędzia ustawione pod Stefana).

## Instalacja
Od wdrożenia (decyzja Stefana „1A”, 2026-12) mody **wyglad**, **projekt** i **kolory-firmy** są w bibliotece modów organizacji ELMI i ATERIMA jako „instalowane domyślnie”: pracownik nic nie instaluje, wystarczy, że raz zamknie i otworzy aplikację Claude. Kopia z biblioteki ustępuje kopii z tego repozytorium, gdy ktoś ma obie (komputer Stefana).

Ręcznie (tylko dzwiek albo poza biblioteką), w terminalu:

```
claude plugin marketplace add stefanschwarz-commits/claude-mody
claude plugin install dzwiek@claude-mody
```

## Układ odpowiedzi
Ramki rysują się tylko wtedy, gdy Claude pisze w układzie odpowiedzi (linia ▶, sekcje „Zrobione”, „Zadania dla Ciebie”, „Pytania do Ciebie”). Układ daje umiejętność organizacji „ładnie” (`skills/uklad-odpowiedzi-zespol`); instrukcja organizacji odsyła do niej jednym zdaniem, bo pole ma limit 3000 znaków. Gdy Claude ma narzędzie `odhacz` (mod wyglad), pisze tekstem, a mod rysuje ramki. Zmiana instrukcji organizacji tylko po „tak” Stefana do konkretnego tekstu.

## Organizacje na pasku
Pasek rozpoznaje organizację po jej numerze: ELMI niebieski, ATERIMA czerwony, konto prywatne zielone.
