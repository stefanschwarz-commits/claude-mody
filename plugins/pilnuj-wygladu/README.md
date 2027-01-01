# pilnuj-wygladu
Pilnuje karty „ładnie-stefan” w rozmowach w chmurze (czat, Cowork, telefon). Na komputerze nic nie robi – tam rysuje mod „wyglad”.
1. Przy każdej wiadomości przypomina układ, a co 5 odpowiedzi każe wczytać umiejętność od nowa.
2. Gdy odpowiedź nie ma karty, zwraca ją do poprawki, najwyżej raz.

Przypomina i zwraca odpowiedź u każdego, kto ma tę wtyczkę. Kto nie ma umiejętności „ładnie-stefan”, temu tylko przeszkadza, dlatego nie wolno jej publikować w organizacji.
Haki czytają tylko zapis bieżącej rozmowy. Nic nie zapisują i nic nie wysyłają.

Nie ma jej w katalogu `marketplace.json`, bo na komputerze jest zbędna. Wgrywa się ją ręcznie na claude.ai, na każde konto osobno, bez „Publish to org”.
Testy: `node --test plugins/pilnuj-wygladu/test/pilnuj.test.js`. Wyłączenie: usuń wtyczkę z konta.
