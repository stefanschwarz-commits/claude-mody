# pilnuj-wygladu
Pilnuje karty „ładnie-stefan” w rozmowach w chmurze (czat, Cowork, telefon). Na komputerze nic nie robi – tam rysuje mod „wyglad”.
1. Przy każdej wiadomości przypomina układ, a co 5 odpowiedzi każe wczytać umiejętność od nowa.
2. Gdy odpowiedź nie ma karty, zwraca ją do poprawki, najwyżej raz.

Działa tylko u osoby, która ma na koncie umiejętność „ładnie-stefan”; u innych nic nie robi.
Haki czytają tylko nazwy folderów z umiejętnościami i zapis bieżącej rozmowy. Nic nie zapisują i nic nie wysyłają.

Nie ma jej w katalogu `marketplace.json`, bo na komputerze jest zbędna. Wgrywa się ją ręcznie na claude.ai, na każde konto osobno, bez „Publish to org”.
Testy: `node --test plugins/pilnuj-wygladu/test/pilnuj.test.js`. Wyłączenie: usuń wtyczkę z konta.
