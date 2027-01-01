# Biblioteki ELMI i ATERIMA SERVICES

## Dla pracownika

W obu organizacjach `wyglad` 0.56.1, `projekt` 0.6.1, `kolory-firmy` 0.2.8 i skill `ładnie` są dodawane domyślnie. Każdy może je wyłączyć. `dzwiek` jest opcjonalny. Instalacja lokalna jest opisana w [README](README.md).

W Claude Code sprawdź `/wyglad stan` i pasek projektu. Kolor organizacji na pasku to niebieski dla ELMI i czerwony dla ATERIMA. W ATERIMA wybierz markę odpowiednią dla sprawy, np. `/marka grupa`, `/marka work` albo `/marka med`. ELMI nie wymaga wyboru marki. Pasek powinien pokazać markę tylko raz.

[Skill ładnie](skills/uklad-odpowiedzi-zespol/SKILL.md) określa układ. Przy dostępnym `odhacz` mod rysuje ramki i przyciski w Code. Bez nakładki korzystaj z układu tekstowego. Zmiana instrukcji organizacji wymaga odrębnej akceptacji tekstu.

## Dla wydawcy

Sprawdź treść skilla niezależnie od numeracji wersji w każdej bibliotece. Zachowaj nazwę `ładnie`. Pomiń wariant osobisty, `komputer` i `straznik`. Do paczek dołącz wyłącznie wymagane pliki wykonawcze i manifest. Wyklucz osobiste ścieżki, dane użytkowników, sesji i prywatne instrukcje. Sprawdź działanie obu motywów firmowych oraz brak motywu na koncie prywatnym.

Po testach użyj `Upload new version` przy istniejącej pozycji. Po publikacji odśwież bibliotekę i sprawdź wersję oraz `Everyone · added by default`. Zachowaj możliwość wyłączenia. Zweryfikuj nową sesję według README. W razie regresji wróć do poprzedniego wydania z historii lub zabezpieczonej kopii. Dla nowej pozycji przywróć brak dostępności bez usuwania.
