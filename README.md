# Claude mody

Źródłem kodu i instrukcji jest [claude-mody, gałąź main](https://github.com/stefanschwarz-commits/claude-mody). Manifest katalogu jest w `.claude-plugin/marketplace.json`, wersja każdego moda w `plugins/<mod>/.claude-plugin/plugin.json`.

## Co wybrać

| Mod | Wersja z 26.12.2026 | Zastosowanie | Dystrybucja |
| --- | --- | --- | --- |
| wyglad | 0.56.0 | Kolorowe ramki, nagłówki, linki, zadania i przyciski odpowiedzi | Osobisty i zespołowy |
| projekt | 0.6.1 | Pasek projektu, sesji i aktywności, sprawy z `STAN.md` | Osobisty i zespołowy |
| kolory-firmy | 0.2.8 | Kolorystyka organizacji i wybór marki | Tylko ELMI i ATERIMA SERVICES |
| dzwiek | 0.1.0 | Sygnały końca pracy i prośby o zgodę | Osobisty, opcjonalny dla zespołu |
| komputer | 0.2.0 | Pusta rejestracja. Znacznik 💻 dodaje osobny lokalny skrypt `znaczek-komputer.js` | Osobisty |
| straznik | 0.1.0 | Ochrona dostosowana do lokalnego środowiska | Osobisty |
| pilnuj-wygladu | 0.1.3 | W chmurze (czat, Cowork) przypomina układ „ładnie-stefan” i cofa odpowiedź bez karty | Osobisty, wgrywany ręcznie na claude.ai |

**Jeden wariant instrukcji na użytkownika.** [ładnie-stefan](skills/uklad-odpowiedzi/SKILL.md) jest osobisty na Personal, ELMI i ATERIMA SERVICES. [ładnie](skills/uklad-odpowiedzi-zespol/SKILL.md) jest dla pracowników obu organizacji. Przy aktywnej wersji osobistej wyłącz zespołową u siebie. Numery wersji skilli są lokalne dla konta. Porównuj treść.

**Warunki działania.** W Claude Code z aktywnym `wyglad` i narzędziem `odhacz` obowiązuje część A, także przez telefon podłączony do tej sesji. Mod dodaje elementy graficzne i oznaczenia. W Code bez nakładki, Cowork, zwykłym czacie i na samodzielnym telefonie obowiązuje część B. Pola `size` i `weight` wymagają silnika od 2.1.309. Sprawdź silnik uruchomiony przez aplikację. Wersja CLI może się różnić.

## Instalacja i aktualizacja

**Pracownik** korzysta z [biblioteki organizacji](ZESPOL.md). **Instalacja lokalna** wymaga dodania katalogu raz. Przykład dla wyglądu w zakresie użytkownika.

```sh
claude plugin marketplace add stefanschwarz-commits/claude-mody
claude plugin install wyglad@claude-mody
claude plugin list
```

Przed aktualizacją sprawdź wersję na main, historię, zakresy instalacji i możliwość powrotu. Dla zatwierdzonego wydania wykonaj `claude plugin marketplace update claude-mody` i `claude plugin update wyglad@claude-mody`. Dla istniejącej instalacji projektowej wykonaj aktualizację z `--scope project` w jej katalogu. Dla innych modów podstaw nazwę z tabeli. Zachowaj instalacje potrzebne do publikacji. Nie instaluj kolorów na Personal.

**Która kopia działa?** GitHub przechowuje źródło. Rejestr instalacji opisuje zakresy lokalne. Desktop przy kolizji potrafi wybrać wydanie organizacji (`Using remote`) nawet przy nowszej lokalnej wersji. Kopia wydawcy może mieć własny identyfikator. Foldery `rpm` i `plugins/synced` potwierdzają pobranie. Pozostaw je pod kontrolą aplikacji. Po zmianie kodu potrzebne są osobne publikacje w każdej bibliotece.

## Jak sprawdzić wynik

Uruchom `claude plugin validate .` oraz `claude plugin test plugins/wyglad`, podmieniając nazwę dla kolejnych modów. W nowej sesji każdego profilu sprawdź dziennik wyboru kopii, `/wyglad stan`, dostępność `odhacz` i rzeczywistą odpowiedź. Na fikcyjnych danych sprawdź pojedyncze ramki, wybór opcji, numerację, link do pliku, pasek projektu i markę. Sprawdź też wariant bez nakładki. Test kodu i publikację raportuj oddzielnie od widoku użytkownika.

Szczegóły wydawania i generowania reguły zawiera [CLAUDE.md](CLAUDE.md). Historię zachowuje [DECYZJE.md](DECYZJE.md).

## Przydatne polecenia

- `/dzwiek test` – zagraj oba dźwięki
- `/dzwiek off` – wycisz, `/dzwiek on` – włącz
- całkowite wyłączenie: `claude plugin disable dzwiek@claude-mody`
- `/stan` – stan projektu w tabeli
- `/stan nowy` – zakłada pusty STAN.md w bieżącym folderze
- pasek zwijasz znakiem `[-]` po jego prawej stronie
- `/sprawy` – panel „Moje sprawy”
