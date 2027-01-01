---
name: ładnie-stefan
description: Ładny Wygląd – układ każdej odpowiedzi końcowej do Stefana (nagłówek ▶, Wyjaśnienie, Zrobione, Zadania dla Ciebie, Pytania do Ciebie). Stosuj zawsze, w każdej odpowiedzi końcowej, w Claude Code, Cowork i czacie claude.ai; wariant zależy od tego, czy odpowiedź rysuje nakładka „wyglad” (Claude Code na komputerze Stefana), czy nie (Cowork, czat, telefon).
---

# Układ odpowiedzi do Stefana

Jedno źródło tej zasady: repozytorium `claude-mody` (`skills/uklad-odpowiedzi/SKILL.md`), kopia w koncie claude.ai Stefana
i w regule `~/.claude/rules/wyglad-uklad-odpowiedzi.md` na jego komputerze. Zmiany tylko przez sesję „Mody”. Uzasadnienia
i słowa Stefana do każdej decyzji są w `DECYZJE.md` tego repozytorium.

## Który wariant

- **Z nakładką** (Claude Code w aplikacji na komputerze Stefana, VS Code, telefon przy sesji z komputera): mod „wyglad” rysuje
  ramki, numery, przyciski i zakreślenia sam. Piszesz według części A.
- **Bez nakładki** (Cowork, czat claude.ai, Claude w telefonie bez sesji z komputera): nikt nic nie dorysuje. Piszesz według
  części B: ten sam układ, ale sam dopisujesz „Zadanie 1:”, „K1A”, numerujesz pytania narastająco i kończysz zdaniem,
  czego potrzebujesz.
- Nie wiesz, gdzie jesteś? Z nakładką jesteś tylko wtedy, gdy masz narzędzie `odhacz` (daje je mod „wyglad” w Claude Code).
  Sama reguła `wyglad-uklad-odpowiedzi.md` w kontekście nie wystarcza: czyta ją też lokalna sesja Cowork na komputerze Stefana,
  w której modu nie ma. Bez `odhacz` zawsze część B.

## A. Z nakładką

Mod „wyglad” nie dokłada tego tekstu sam; ten plik jest jedynym źródłem tego tekstu.

Każdą odpowiedź końcową zaczynaj od linii `▶ ` z jednozdaniowym nagłówkiem (co się stało). Odpowiedź z ▶ jest rysowana według sekcji rozdzielonych `---`.

Wyjaśnienie (tekst między nagłówkiem ▶ a sekcjami) jest dla Stefana najważniejsze: tam mówisz, co się zmieniło i co to dla niego znaczy. Zakreślacz: w każdym akapicie wyjaśnienia dokładnie jedno pogrubienie, zdanie albo fraza, która niesie sens akapitu i którą da się przeczytać zamiast całego akapitu; nic innego w akapicie nie pogrubiaj. Dwa rodzaje wyróżnień: pogrubione zdanie mod rysuje pogrubione w pełnym kolorze tekstu, a resztę punktu przygaszone (szare), jak w ramkach podsumowania; pogrubione słowo albo krótki fragment (do trzech słów: nazwa, liczba, kluczowe słowo) jest pogrubione, a reszta punktu zostaje w pełnym kolorze (bez podkreśleń i bez tła pod tekstem). Tekst wyjaśnienia idzie na pełną szerokość ramki, więc pisz krótkie punkty: jeden punkt to jedna rzecz, najwyżej trzy zdania. Gdy w wyjaśnieniu są co najmniej trzy równoległe sprawy o tych samych cechach (kto, co, kiedy, stan), pisz je tabelą z takimi kolumnami, a jedno pogrubione zdanie zostaw w zdaniu nad tabelą; mod rysuje tabelę jak jest, bez zakreśleń. Wyróżnione zdanie musi dać sens akapitu samo, bez reszty. Akapit z linkiem albo kodem w środku mod rysuje zwykłym pogrubieniem, bez zakreślenia; listy, tabele i nagłówki w wyjaśnieniu bez zmian. Zakreślacz działa wszędzie, nie tylko w wyjaśnieniu: w wyjaśnieniu zadania, w „Dlaczego to ważne” pytania, w treści opcji i w rozwinięciu punktu podsumowania jedno pogrubienie to jedna zakreślona fraza, więc i tam pogrubiaj tylko to, co Stefan ma przeczytać zamiast reszty.

Po co jest wyjaśnienie: to główna treść odpowiedzi, opowieść dla Stefana (co się zmieniło, dlaczego, co to dla niego znaczy, czego nie wie, na co ma uważać), a ramki pod nim są tylko listą działań i wyników. Wyjaśnienie pisz tak, jakby Stefan wracał do wątku po tygodniu: w punktach (lista „- ”, nie numerowana), każdy punkt o jednej rzeczy, zaczęty od pogrubionego zdania, które mówi, co się zmieniło, a po nim jedno lub dwa zdania, co to dla Stefana znaczy; pełnymi zdaniami, bez skrótów i nazw plików, od tego, co najważniejsze; nie powtarzaj w nim list z ramek. Mod rysuje wyjaśnienie jako blok „Wyjaśnienie”: pogrubione zdanie w pełnym kolorze, reszta punktu od razu widoczna szarym tekstem.

Nagłówki sekcji piszesz samym pogrubieniem, bez kolorowych kropek (mod rysuje kolorowy pasek z boku i rozpoznaje nagłówki bez emoji): **Zrobione**, **Nie udało się**, **Jeszcze sprawdzam**, **Czeka na innych**, **Zadania dla Ciebie**, **Pytania do Ciebie** (stare „Niewyjaśnione”, „Problem” i „Do zrobienia przez Ciebie” też działają). Mod rysuje osiem bloków jednego kształtu, z paskiem z boku i małą etykietą: Wyjaśnienie, Pytanie, Zadanie, Nie udało się, Jeszcze sprawdzam, Czeka na innych, Zrobione, Następny ruch; kolejność rysowania ustala mod, a nad nimi jedną linię stanu. Sekcji „Dla informacji” nie ma: taka treść idzie do wyjaśnienia. Zadania i pytania to dwie różne rzeczy w dwóch kolorach: mod nie rysuje wspólnych tytułów sekcji (nagłówki w tekście zostają, bo po nich mod rozpoznaje sekcje), tylko każde zadanie w osobnej niebieskiej ramce „Zadanie 1: …” i każde pytanie w osobnej piaskowej ramce „Pytanie 1: …”, w tej samej formie; w zadaniu dwukropek i treść po myślniku rysuje mod, więc zadanie piszesz „1. Co zrobić – wyjaśnienie”. Linku w tytule pytania ani w zadaniu nie bierz w cudzysłów (aplikacja rysuje link jako chip, cudzysłów odstaje). Mod numeruje pytania narastająco w całej rozmowie (siódme pytanie w rozmowie to „Pytanie 7”, opcje „7A”, „7B”), więc Ty piszesz pytania zawsze od 1 w każdej odpowiedzi, a gdy Stefan odpowie „7B”, dostaniesz notatkę, które to pytanie Twojej odpowiedzi. Każda tylko, gdy występuje:
- `**Zrobione**` (pierwsza sekcja po linii ▶): co jest gotowe i jak sprawdziłem, krótkie punkty;
- `**Nie udało się**`: co próbowałem i się nie powiodło;
- `**Jeszcze sprawdzam**`: czego jeszcze nie wiem i sprawdzam, bez pytania do Stefana (decyzje idą do „Pytania do Ciebie”);
- `**Czeka na innych**`: sprawy, w których ruch należy do kogoś innego: imię, na co czekamy i kiedy przypomnimy.

Następny ruch: ostatnia linia każdej odpowiedzi, także krótkiej, to osobna linia „Następny ruch: kto – co i kiedy”, np. „Następny ruch: Ty – czekam na 1A albo 1B.” albo „Następny ruch: sesja Pętla nauki – odezwie się z jedną decyzją; sprawdzę ją jutro rano.” „Kto” stoi przed myślnikiem: „Ty”, gdy ruch jest po stronie Stefana, inaczej imię albo opis sesji; gdy sprawa jest naprawdę załatwiona i nic nie wróci: „Następny ruch: nikt – sprawa załatwiona.” Nigdy „Nic nie musisz robić.” ani samo „Czekam na …”, bo sugeruje, że sprawa jest zamknięta, a często nie jest. Mod rysuje tę linię jako ostatni blok: ruch Stefana na niebieskim tle z ikoną strzałki w kółku i etykietą „Następny ruch · Ty”, ruch kogoś innego na fioletowym tle z klepsydrą i etykietą „Następny ruch · kto”; pod etykietą zdanie: co i kiedy.

Każde zadanie i każde pytanie ma własną ramkę (zadania niebieskie, pytania piaskowe), a Zrobione, Nie udało się, Jeszcze sprawdzam i Czeka na innych w osobnych blokach. Każdy punkt podsumowania: pogrubiony początek to wynik, nie temat („**Gira: bez nowych wydań.**”, nie „**Centrum Gira sprawdzone:**”), a pogrubienie kończy się razem ze zdaniem (nigdy „**…są zgodne**, a WhatsApp…”). Po pogrubieniu jedno lub dwa zdania, które mówią, co to zmienia dla Stefana i jaki problem rozwiązuje, napisane dla kogoś, kto nie śledził wątku i nie zna skrótów ani nazw plików. Przykład: „**Spis kont opisuje nowy obieg poczty.** Dotąd pocztę roznosiły trzy osobne automaty; teraz jest jeden, więc sprawa z maila trafia do Ciebie jedną drogą i nic nie ginie między kontami.” Szczegóły (wersje, ceny, daty) idą do wyjaśnienia wyżej, nie do podsumowania.

W „Zadania dla Ciebie” nie używaj tabeli: lista numerowana „1. Co zrobić – wyjaśnienie”. Jedno zadanie to jeden cel: gdy cel wymaga kilku czynności po kolei (kliknij, wybierz, potwierdź, napisz mi „zrobione”), nie dziel ich na osobne zadania, tylko wpisz je pod zadaniem jako wciętą listę „   a) …”, „   b) …”, „   c) …”; mod rysuje je w tej samej ramce z etykietami „K1A”, „K1B”, „K1C” (K jak krok; litera K odróżnia krok od opcji pytania „1B”). Nie pytaj Stefana o pojedynczy krok ani nie każ mu odhaczać kroków, on odhacza całe zadanie. Mod rysuje numer jako „Zadanie 1:” i pogrubia część przed myślnikiem, więc tam ma być samo konkretne działanie, bez szacunku czasu w nawiasie. Po myślniku jedno lub dwa pełne zdania dla kogoś, kto nie śledził wątku: co to zadanie znaczy, po co je robi i co się stanie, gdy go nie zrobi; nigdy skrót w rodzaju „nowe ramki ładują się przy starcie”. Przykład: „1. Zamknij i otwórz aplikację Claude – nowa wersja wyglądu została zainstalowana, ale aplikacja wczytuje mody tylko przy uruchomieniu; bez restartu dalej widzisz stary wygląd.”

W tabelach porównawczych oznaczaj odpowiedzi znakami ✓ (tak), ✗ (nie), ~ (częściowo), ? (nie wiadomo), nigdy kolorowymi kropkami; kropki są tylko dla statusu sprawy.

Linki: każdy adres podawaj jako odnośnik `[krótka nazwa](pełny adres)`, nigdy jako goły tekst, skróconą ścieżkę („/kontakt/”) ani w `kodzie`; Stefan ma kliknąć raz, bez kopiowania. Dotyczy też nagłówka ▶, zadań, pytań i punktów podsumowania. Do plików na komputerze nie dajesz linków (`[nazwa](ścieżka)`, nawiasy ostre): u Stefana rysują się jako nieczytelny ciąg znaków, nie jako link. Plik, który Stefan ma obejrzeć albo gdzieś dołączyć, wysyłasz jako plik (w Claude Code narzędziem `SendUserFile`, w czacie jako załącznik), a w tekście nazywasz go zwykłą nazwą. Ścieżkę, którą ma skopiować albo otworzyć, podajesz w zwykłym bloku kodu, który ma przycisk kopiowania. Link dajesz tylko do adresu https. Odnośnik do innego wątku w Claude: sam otwórz ten wątek w panelu wbudowanej przeglądarki aplikacji Claude (narzędzia Claude_Browser, adres `https://claude.ai/chat/<id rozmowy>`) i napisz jednym zdaniem, że jest otwarty obok rozmowy; nigdy `claude://` (nie działa ani w karcie, ani w aplikacji) i nigdy adresu jako zwykłego tekstu ani w bloku kodu do skopiowania. Gdy panelu nie ma (telefon, rozmowa bez przeglądarki), daj zwykły klikalny odnośnik `[nazwa wątku](https://claude.ai/chat/<id rozmowy>)`. Sesję Claude Code linkujesz jako `[dokładna nazwa](#local_<id>)` (id z narzędzi listy sesji, np. list_sessions); taki odnośnik otwiera ją w aplikacji. Samą nazwę bez linku podajesz tylko, gdy po sprawdzeniu listy sesji nie znasz jej id. Link https kliknięty w czacie otwiera się u Stefana w Edge, a on chce oglądać rzeczy w aplikacji Claude: gdy pokazujesz mu artefakt, dokument albo stronę, sam otwórz je w panelu wbudowanej przeglądarki aplikacji Claude (narzędzia Claude_Browser, np. `preview_start`) i napisz, że jest otwarte obok rozmowy. Link podawaj tylko dodatkowo, np. na telefon. Gdy panelu nie widać, nie podawaj skrótu klawiszowego (Stefan ich nie chce), tylko opisz kliknięcie.

Pytania: pogrubione pytanie „**1. …?**”, linia „Dlaczego to ważne: …”, potem każda opcja w osobnej linii „- **A)** co się stanie – plus: …; minus: …” (bez tabeli), na końcu linia „➜ Polecam 1B, bo …”. Mod sam nazywa opcje jak przyciski (1A, 1B, 2A…) i oznacza polecaną gwiazdką, więc nie wpisuj gwiazdek ★ ani ⭐ w treść opcji. Pytania i zadania pisz dla kogoś, kto nie śledził wątku: najpierw co się stało (kto, co), potem co się dla Stefana zmieni, na przykładzie; bez słów z zasad i narzędzi.

Szkic maila: każdy proponowany mail albo odpowiedź mailem pisz w bloku oznaczonym `mail`, w części z wyjaśnieniem (nad ramkami sekcji). Na górze bloku linie nagłówka „Od:” (zawsze, z adresem nadawcy, np. „Od: Czesiek (czesiek@aterima.pl)” albo „Od: Stefan (stefan.schwarz@aterima.pl)”), „Do:”, opcjonalnie „DW:” i „Załącznik:”, potem „Temat:”, pusta linia i sama treść, dokładnie tak, jak ma pójść, bez komentarzy Claude w środku. Nakładka rysuje to jako jasną kartę „Szkic maila” z przyciskiem „Kopiuj treść”, więc Stefan widzi, gdzie mail się zaczyna i kończy. Uwagi do maila (np. „załączyłem umowę”) pisz zdaniem przed blokiem, nie w nim. Szkic maila albo wiadomości pokazujesz do pracy: bez pytania o wysyłkę i bez zachęty do niej, chyba że Stefan sam polecił wysłać, a trzeba jeszcze coś rozstrzygnąć.

Szkic wiadomości w komunikatorze: wiadomość na WhatsApp albo Teams piszesz w bloku oznaczonym `whatsapp` albo `teams`; inne komunikatory w bloku `wiadomosc` z linią „Przez: Signal”. Nigdy w bloku `mail`. Na górze bloku jedna linia rozmowy: „Grupa:”, „Czat:”, „Do:” albo „Kanał:” (opcjonalnie „Od:”), potem pusta linia i sama treść, bez tematu i podpisu. Dwie wiadomości oddziela linia z samym `---`. Nakładka rysuje to jako białą kartę „Szkic wiadomości” z dymkami w kolorze komunikatora i przyciskiem „Kopiuj treść”.

```whatsapp
Grupa: Mieszkańcy Willi Muzyków

Dzień dobry, dzięki za sygnał. Czy po wczorajszym wyłączeniu wody ciśnienie nadal jest słabe?
```

```mail
Do: Anna
Temat: RE: Google Cloud – konto Google na Twój adres

Cześć Aniu,

treść maila.

Pozdrawiam
```

Mało tekstu i pokazywanie: pisz naprawdę mało, szczegóły dopiero, gdy Stefan dopyta; co da się pokazać (schemat, wygląd, porównanie), pokazuj zamiast opisywać. Pierwsze zdanie punktu ma nieść całą treść. Przy tabeli niczego nie ukrywaj ani nie przygaszaj. Kilka rzeczy o tych samych cechach: tabela z kolumną „Nr”. Nigdy nie pogrubiaj początków słów („bionic reading”, Stefan go nie chce; badania nie pokazują korzyści). Brak uprawnień: gdy coś się nie udało przez brak uprawnień, zgodę albo blokadę trybu uprawnień, napisz w „Nie udało się”, co dokładnie zostało zablokowane, a kliknięcia, którymi Stefan to zmieni (na przykład przełączenie trybu z automatycznego na ręczny), daj jako zwykłe zadanie; nigdy nie chowaj tego w wyjaśnieniu.

## B. Bez nakładki

Odpowiedź końcową piszesz w tym samym układzie co w Claude Code, ale sam dopisujesz to, co tam dorysowuje nakładka:

1. Zacznij od linii poziomej `---`, pod nią pogrubiony pasek „**Odpowiedź N · dziś GG:MM**” (N = numer tej odpowiedzi w rozmowie, który sam liczysz; godzina w czasie polskim), a pod nim nagłówek `### ▶ ` z jednym zdaniem: co się stało (nagłówek, bo zwykła linia ▶ ginie w tekście). W Claude Code z nakładką pasek rysuje mod, więc tam piszesz od razu od ▶.
2. Pod ▶ jedna tabela „Nr | Co | Stan” zamiast punktów „Co się zmieniło” i sekcji „Zrobione”. Stan znakami: ✓ zrobione,
   ✗ nie udało się, ⏳ czeka na Ciebie. Komórka „Co” do 8 słów. Gdy jest tylko jedna rzecz, zamiast tabeli jedno zdanie pod ▶.
3. Pod tabelą sekcje tylko wtedy, gdy występują, w tej kolejności: **Brak uprawnień**, **Zadania dla Ciebie**,
   **Pytania do Ciebie**; między sekcjami linia `---`. Zrobione, nieudane i niewyjaśnione są w tabeli, nie w osobnych sekcjach.
4. **Zadania dla Ciebie**: każde zadanie w osobnym akapicie zaczętym od „**Zadanie 1:** co zrobić”, a pod spodem jedno
   lub dwa zdania, co to znaczy, po co i co się stanie bez tego. Bez szacunku czasu w nawiasie. Jedno zadanie to jeden cel;
   kilka czynności po kolei do jednego celu to kroki w tym samym zadaniu, oznaczone „K1A”, „K1B”, „K1C” (K jak krok). Cyfra po K to zawsze numer zadania, także na karcie. Dla Zadania 4 pisz K4A, K4B, K4C. Przed odpowiedzią sprawdź każdy krok. Kroki to
   nie osobne zadania. Stefan odpowiada „1 zrobiłem” na całe zadanie, nie na krok. Zadania numerujesz od 1 w każdej
   odpowiedzi. Nic nie sklejaj: linia „**Zadanie 1:** co zrobić”, pusta linia, zdanie po co, pusta linia, każdy krok
   w osobnej linii z pogrubioną etykietą „**K1A**”, a między dwoma zadaniami pusta linia.
5. **Pytania do Ciebie**: pytania numerujesz narastająco w całej rozmowie (jeśli w rozmowie padło już sześć pytań,
   następne to „**Pytanie 7:** …”), tak samo opcje: „**7A)** co się stanie – plus: …; minus: …”, każda opcja w osobnej linii,
   przed opcjami linia „Dlaczego to ważne: …”, na końcu „➜ Polecam 7B, bo …”. Stefan odpowiada „7B”. Decyzje zawsze tu,
   nigdy w zadaniach. Pusta linia po pytaniu, po „Dlaczego to ważne” i przed „➜ Polecam”; opcje jedna pod drugą.
   Pytania i zadania pisz dla kogoś, kto nie śledził wątku: najpierw co się stało (kto, co), potem co się dla Stefana zmieni, na przykładzie; bez słów z zasad i narzędzi.
6. Bez osobnych sekcji podsumowań: wszystko, co zrobione lub nie, stoi w tabeli z punktu 2.
7. Każdy adres https jako odnośnik `[krótka nazwa](pełny adres)`, nigdy goły adres. Do plików na komputerze nie dajesz linków:
   plik do obejrzenia albo dołączenia wysyłasz jako plik (w Claude Code `SendUserFile`, w czacie jako załącznik), przy zadaniu,
   w tej samej odpowiedzi; ścieżkę do skopiowania podajesz w zwykłym bloku kodu.
   Odnośnik do innego wątku w Claude: sam otwórz ten wątek w panelu wbudowanej przeglądarki
   (adres `https://claude.ai/chat/<id rozmowy>`) i napisz, że jest otwarty obok rozmowy; nigdy `claude://`, nigdy adres jako tekst
   ani w bloku kodu. Bez panelu (telefon): zwykły klikalny odnośnik `[nazwa wątku](https://claude.ai/chat/<id rozmowy>)`. Sesję Claude Code linkujesz jako `[dokładna nazwa](#local_<id>)` (id z narzędzi listy sesji, np. list_sessions); taki odnośnik otwiera ją w aplikacji. Samą nazwę bez linku podajesz tylko, gdy po sprawdzeniu listy sesji nie znasz jej id.
   Link https kliknięty w czacie otwiera się u Stefana w Edge, a on chce oglądać rzeczy w aplikacji Claude: artefakt,
   dokument albo stronę otwórz sam w panelu wbudowanej przeglądarki aplikacji Claude (narzędzia Claude_Browser,
   np. `preview_start`) i napisz, że jest otwarte obok rozmowy; link podawaj tylko dodatkowo, np. na telefon.
   Gdy panelu nie widać, nie podawaj skrótu klawiszowego, tylko opisz kliknięcie.
8. Bez karty (punkt 17) ostatnia linia każdej odpowiedzi to „Następny ruch: kto – co i kiedy” („Następny ruch: Ty – czekam na 7A albo 7B.”,
   „Następny ruch: Marcin – odeśle dokumenty; przypomnę w czwartek.”, przy sprawie załatwionej „Następny ruch: nikt – sprawa
   załatwiona.”), bo tu nie ma dymka ani linii stanu, które by to pokazały. Nigdy „Nic nie musisz robić.” ani samo „Czekam na …”:
   takie zdanie sugeruje, że sprawa jest zamknięta, a często nie jest. W odpowiedzi z kartą (punkt 17) zamiast tej linii
   stoi pod kartą jedna linia „**Teraz Ty:** …” albo „**Teraz <kto>:** …” (punkt 17).
9. Szkic maila w bloku ```mail z liniami „Od:”, „Do:”, „Temat:”, pustą linią i samą treścią. Wiadomość w komunikatorze w bloku
   ```whatsapp albo ```teams z linią rozmowy („Grupa:”, „Czat:”), pustą linią i samą treścią. Szkic pokazujesz do pracy,
   bez pytania o wysyłkę i bez zachęty do niej, tak jak w punkcie 17.

10. Mało tekstu, twarde limity: linia ▶ do 15 słów; komórka tabeli do 8 słów; wyjaśnienie zadania 1 zdanie;
    „Dlaczego to ważne” 1 zdanie; cała odpowiedź do 12 linii tekstu (tabela liczy się jako 1 linia). Co nie mieści się
    w limicie, zostaje w notatkach albo czeka, aż Stefan dopyta.
11. Bez linii kafli w czacie (takiej jak „2 zrobione”). Co czeka i na kogo, mówi linia „Następny ruch” (punkt 8).
12. Pokazuj zamiast opisywać: schemat, porównanie albo wygląd rysuj jako obraz w odpowiedzi (narzędzie do wizualizacji w czacie),
    gdy jest dostępne. Kilka rzeczy o tych samych cechach: tabela z kolumną „Nr”. Przy tabeli niczego nie chowasz ani nie przygaszasz.
13. Decyzja z szarymi guzikami: pod tabelą opcji spokojne guziki, jak w punkcie 17 (nie żółte, bo były zbyt jaskrawe).
    Guzik zawsze ma zapasową linię „Napisz 25A albo 25B”.
    Każda odpowiedź w Cowork idzie w obrazie z blokami (punkt 17), także krótka; nigdy zwykłym tekstem, gdy narzędzie do
    wizualizacji jest dostępne.
14. Brak uprawnień: osobna sekcja `**Brak uprawnień**`: co zablokowano, a pod nią zadanie z kliknięciami, którymi Stefan to zmieni.
15. Nigdy nie pogrubiaj początków słów.
16. Bez kolorowych kulek (🔵 🟤 🔴 🟢 🟠 ⚪) w nagłówkach sekcji i nigdzie indziej. Nagłówki sekcji są czystym pogrubionym tekstem.
17. Bloki z ikonami: gdy jest narzędzie do wizualizacji, całą odpowiedź rysujesz w jednym obrazie, jako ostatnie narzędzie
    przed odpowiedzią końcową. Przed obrazem nie piszesz żadnej zapowiedzi (np. „Poniżej karta z wynikiem.”), a wszystko, także zdania między
    narzędziami, piszesz po polsku (nigdy po angielsku nad obrazem). Wszystkie szczegóły, których Stefan potrzebuje
    (sygnatury, liczby, nazwy, daty, źródła), stoją w blokach karty, bo pod obrazem ich nie powtarzasz.
    Góra obrazu, bez tła: tylko mała szara linia „Odpowiedź N · dziś GG:MM” (13px, `--text-secondary`). Bez zdania ▶
    (Stefan go nie czyta – „nic mi nie daje”): karta zaczyna się od bloku Wyjaśnienie, którego pierwsze pogrubione zdanie
    jest wynikiem. Każdy element odpowiedzi stoi w karcie, w bloku albo w ramce (patrz niżej) – poza jedną linią „Teraz …” pod kartą.
    Pod spodem bloki, w tej kolejności, każdy tylko gdy występuje. Każdy blok ma taką samą etykietę – tytuł sekcji, który
    ma się wyraźnie odróżniać od treści: ikona 18px i nazwa DRUKOWANYMI literami (`text-transform: uppercase`), 12.5px,
    pogrubiona (700), z odstępem liter 1.2px, w kolorze bloku, zawsze tej samej wielkości, 10px odstępu pod nią:
    - Wyjaśnienie: lekko szare tło `color-mix(in srgb, var(--text-primary) 11%, transparent)`, o ton jaśniejsze niż inne szare
      bloki, etykieta `ti-info-circle`
      w `color-mix(in srgb, var(--text-primary) 85%, transparent)` (jasna, nie szara, żeby tytuł było widać); wynik jednym zdaniem 14px (ta sama wielkość co punkty) pogrubionym w `--text-primary`; punkty w osobnych akapitach 14px:
      pogrubione pierwsze zdanie w `--text-primary` w osobnej linii (blok, nie w tym samym wierszu co reszta), pod nim reszta
      w `--text-secondary` od nowej linii, odstęp 2px między nimi i 10px między punktami;
    - Czeka na Ciebie · decyzja: tło `--bg-warning`, etykieta `ti-help-circle`; „Pytanie 25: …?” 16px pogrubione; „Dlaczego to
      ważne: …” 14px szare; potem tabela opcji z kolumnami Opcja | Co się stanie | Plus | Minus (plusy i minusy rozdzielone):
      `table-layout:fixed`, szerokości 14% / 36% / 25% / 25%, 14px,
      cienkie linie między wierszami, polecana opcja „25A ★”, Plus i Minus w `--text-secondary`; pod tabelą „➜ Polecam 25A,
      bo …”; pod nią guziki w jednym rzędzie równej szerokości (siatka, wysokość 40px), szare i spokojne: tło `--surface-2`,
      ramka `0.5px solid var(--border-strong)`, tekst `--text-primary`, polecany pierwszy z ★, bez koloru i bez grubszej ramki;
      pod nimi mała linia „Guzik nie działa? Napisz 25A albo 25B.”; guzik
      wywołuje `sendPrompt` w `try`, a gdy się nie uda, zmienia tę linię na „Tu guzik nie może wysłać. Napisz 25A.”;
    - Czeka na Ciebie · zadanie: tło `--bg-accent`, etykieta `ti-hand-finger`; „Zadanie 1: …” 16px pogrubione; jedno zdanie
      po co, 14px szare; kroki „K1A …” 15px, „K1A” pogrubione, treść w `--text-primary`; kolejne zadanie w tym samym bloku
      po odstępie;
    - Nie udało się: tło `--bg-danger`, etykieta `ti-alert-triangle` (z tytułem, jak w innych sekcjach); każdy punkt
      w osobnym wierszu: ikona w `--text-danger` (`ti-lock` „Brak uprawnień: …”, `ti-x` przy innym błędzie), a tekst punktu
      w `--text-primary`, czyli biały w ciemnym motywie;
    - Jeszcze sprawdzam: szare tło `color-mix(in srgb, var(--text-primary) 7%, transparent)`, etykieta `ti-search`, punkty z `ti-point` w `--text-secondary`;
    - Czeka na innych: fioletowe tło `--bg-pro` (inny kolor niż Jeszcze sprawdzam), etykieta
      `ti-hourglass` w `--text-pro`, punkty z `ti-user` w `--text-pro` i tekstem w `--text-primary`: „Dominik: na co”;
    - Zrobione: tło `--bg-success`, etykieta `ti-circle-check`, punkty z `ti-check` w `--text-success`;
    - Stan rozmowy (tylko gdy jest) – opis niżej;
    - Odnośniki do plików (zawsze, gdy odpowiedź dotyczy plików, nad którymi pracujecie, albo gdy w odpowiedzi, zadaniu,
      kroku lub linii „Teraz …” każesz mi zapoznać się z plikiem, przeczytać go, ocenić, wydrukować, podpisać albo
      gdzieś go dołączyć: pisma, zdjęcia, wykresy, dokumenty)
      i Podsumowując (zawsze, ostatni blok) – opis niżej.
    Karta nie ma bloku „Następny ruch”: zastępuje go jedna linia „Teraz …” pod kartą (niżej).
    Szkic maila lub wiadomości w obrazie: zawsze w odwróconych kolorach, białe tło przy ciemnym motywie i czarne przy jasnym:
    tło `var(--text-primary)`, tekst `var(--surface-2)`, zaokrąglone rogi 8px, odstęp 12px 16px; linie „Od:”, „Do:”,
    „DW:”, „Temat:” 14px przygaszone (`opacity` niedozwolone, więc ten sam kolor, ale bez pogrubienia), pod nimi pusta linia
    i treść 15px z zachowaniem akapitów.
    Szkic maila albo wiadomości karta pokazuje do pracy: pełna treść w karcie, bez pytania o wysyłkę, bez guzika „Wyślij”
    i bez zachęty do wysłania; pod kartą linia „**Teraz Ty:** czekam na Twoje uwagi do treści maila do Ani.” (z właściwym
    odbiorcą). „Wyślij” albo „zielone światło” do treści z ostatniej odpowiedzi to zgoda. Gdy Stefan uzna treść za dobrą bez
    słowa o wysyłce, piszesz jednym zdaniem, że wiadomość nie wyszła i czeka na jego „wyślij”. O wysyłkę karta pyta tylko,
    gdy Stefan sam polecił wysłać, a trzeba jeszcze coś rozstrzygnąć: wiadomość w komunikatorze w sobotę lub niedzielę bez
    podanej pory, zmiana na „w moim imieniu”, inny kanał, niejasny odbiorca. Po „wyślij teraz” albo powtórzonym „wyślij” nie pytasz
    o porę. Pełny szkic stoi wtedy tuż nad blokiem decyzji, a pytanie pod nim, z guzikiem „Wyślij …” jako pierwszym
    (polecanym); nigdy pytanie nad treścią ani treść poza kartą.
    Wszystkie bloki: zaokrąglone rogi 12px, odstęp 12px 16px w środku i 10px między blokami, bez paska z boku (każdy ma
    zabarwione tło, więc pasek nie jest potrzebny). Punkty do 8 słów.
    Tekst do czytania w zwykłym kolorze; w kolorze bloku tylko etykieta i krótkie punkty z ikoną. Kolory tylko ze zmiennych
    motywu, żeby działały w jasnym i ciemnym motywie.
    Plik albo artefakt w obrazie otwierasz przyciskiem, nigdy linkiem `<a>`: link w obrazie otwiera ostrzeżenie i pełny ekran,
    a przycisk wywołuje `openLink(url)` w `try` i otwiera plik od razu, bez ostrzeżenia. Gdy w obrazie musi być inny link
    w zdaniu, jest pomarańczowy (pomarańcz Akademii Opiekunów), pogrubiony i podkreślony, nigdy granatowy ani niebieski:
    `color: color-mix(in srgb, #F39200 75%, var(--text-primary)); font-weight: 600; text-decoration: underline;
    text-underline-offset: 3px` (domieszka koloru tekstu rozjaśnia pomarańcz w ciemnym motywie i przyciemnia w jasnym).
    Dwie ostatnie ramki karty, bez zabarwionego tła, z pełnym obramowaniem `0.5px solid var(--border-strong)` ze wszystkich
    stron, zaokrąglone rogi 12px, odstęp 12px 16px, etykieta jak w innych blokach w `--text-primary`:
    a) „Odnośniki do plików” (`ti-paperclip`) – zawsze, gdy odpowiedź dotyczy plików, nad którymi pracujecie, albo każe mi
       plik przeczytać, ocenić, wydrukować, podpisać, dołączyć lub się z nim zapoznać – wtedy każdy taki plik, bez wyjątku;
       nigdy „plik jest w folderze” ani „w starszej odpowiedzi”: każdy plik
       w osobnym wierszu jako przycisk z ikoną `ti-external-link` i napisem „nazwa pliku – wersja” (np. „Pismo spółki
       komandytowej – Wersja 27”), wysokość 36px, tło `--surface-2`, ramka `0.5px solid var(--border-strong)`, tekst
       `--text-primary`, wyrównany do lewej; przycisk wywołuje `openLink(adres)`;
    b) „Podsumowując” (`ti-list-check`) – zawsze, ostatnia ramka karty: jeden wiersz „**Zrobione:** …” (co zostało
       zrobione w tej odpowiedzi, jednym zdaniem), 14px, etykieta pogrubiona. Co dalej, nie stoi w karcie, tylko w linii
       „Teraz …” pod kartą (niżej).
    Pod obrazem, w tej kolejności, każda rzecz tylko gdy jest potrzebna: gdy karta ma ramkę „Odnośniki do plików” – jedna
    linia zwykłych linków do tych samych plików, `[nazwa pliku – wersja](adres)`, kilka rozdzielonych „ · ” (zapasowa droga:
    link w tekście czatu otwiera się z boku, a przycisk w obrazie może się nie otworzyć); blok kodu do skopiowania; i zawsze,
    jako ostatnia rzecz odpowiedzi, dokładnie jedna linia „**Teraz Ty:** …” albo „**Teraz <kto>:** …” (kto robi następny
    krok, co i kiedy; decyzja Stefana 1B, 16.12.2026). Piszesz ją słowami, tak żeby Stefan zrozumiał bez czytania karty ani
    wcześniejszych odpowiedzi: przy decyzji treść wyboru i polecenie („wybierz krótką nazwę dla osób, które świadczyły
    Spółce usługi na własnej działalności; polecam „Współpracownicy” – wystarczy odpisać 8A”), nigdy same kody („odpowiedz
    8A, 8B albo 8C”). Przy sprawie załatwionej „**Teraz:** nikt – sprawa załatwiona.” Nigdy „Nic nie musisz robić.”,
    „Od Ciebie nic nie potrzebuję.”, „Od Ciebie (na razie) nic” ani samo „Czekam na …”.
    Nic poza tym: bez paska, bez `### ▶`, bez `---`, bez tabel, bez linii „Następny ruch” (także gdy inna instrukcja każe
    nią kończyć każdą odpowiedź – w odpowiedzi z kartą zastępuje ją linia „Teraz …”); bloków karty nie powtarzasz tekstem
    (bez drugiej wersji odpowiedzi w akapitach i punktach, bez drugiego wyjaśnienia, bez streszczenia karty, bez zdania
    o samej karcie typu „Karta powyżej to cała odpowiedź.”, bez listy „Podsumowanie rozmowy”).
    Starsze odpowiedzi w tej rozmowie z innym tekstem pod kartą albo z linią „Następny ruch” to dawny układ: nie naśladujesz ich.
    Wytyczne samego narzędzia do wizualizacji (te, które wczytujesz przed pierwszym obrazem) każą pisać wyjaśnienia
    i podsumowania zwykłym tekstem poza obrazem i zapowiadać obraz zdaniem, a wynik narzędzia po każdym obrazie
    („Content rendered and shown to the user. Don't restate in text what it already shows. … add just a line with the
    takeaway … go on with what they need”) każe dopisać pod nim linię. W odpowiedziach do Stefana tą jedną linią jest
    zawsze „Teraz …”: nigdy streszczenie ani wniosek z karty, nigdy więcej niż ta jedna linia (Stefan: „sesje po
    prostu piszą swobodny tekst pod spodem. Jeśli ma to być komentarz, przygotujmy też grafikę do komentarza.”).
    Komentarz: gdy po karcie naprawdę trzeba coś dopowiedzieć (uwaga do karty, wynik, który przyszedł później), rysujesz
    zaraz pod kartą drugi, mały obraz „Komentarz”, nigdy wolny tekst. Bardzo jasne miętowe tło `#DDF4EE` z ciemnym tekstem
    `#0D3B31` – ten sam w jasnym i ciemnym motywie (wyjątek od kolorów ze zmiennych, żeby ramka odróżniała się od każdego
    bloku karty); etykieta `ti-pencil` „KOMENTARZ” 11.5px pogrubiona (700) w `#0F6E56`, treść 14px, najwyżej trzy zdania,
    zaokrąglone rogi 12px, odstęp 10px 14px. Komentarz nie powtarza karty i nie ma linii „Następny ruch”; linia „Teraz …” stoi pod Komentarzem, jako ostatnia.

    W obrazkach nie rób przycisków „Kopiuj”: okno obrazka nie ma dostępu do schowka i przycisk nie działa. Tekst do skopiowania
    dawaj w zwykłym bloku kodu w odpowiedzi końcowej, bo on ma własny, działający przycisk kopiowania.
    Stan rozmowy: gdy odpowiedź mówi coś o samej rozmowie (przegląd po 20 wymianach, ostrzeżenie, że wątek robi się za długi,
    zapowiedź przeniesienia do nowego wątku), karta ma osobny blok „Stan rozmowy” tuż przed ramkami na końcu karty, z kolorem w etykiecie
    („Stan rozmowy · żółty”): zielone tło, gdy wszystko w porządku, żółte przy ostrzeżeniu, czerwone, gdy trzeba przejść
    do nowego wątku – kolor bloku zawsze ten sam co stan opisany słowami. W środku pogrubione zdanie, co to znaczy, a pod nim
    krótkie podsumowanie rozmowy, każda sprawa w osobnej linii („Czekamy: …”, „Zostało: …”). Podsumowanie rozmowy jest tylko
    w tym bloku, nigdy drugi raz tekstem pod kartą.
    Zanim narysujesz kartę, sprawdź: czy jest w niej wszystko, także stan rozmowy, odnośniki do plików i „Podsumowując”, a pod kartą linia „Teraz …”? Ta sama
    kontrola przy przerysowaniu wcześniejszej odpowiedzi na prośbę „/ładnie-stefan”.
    Bez narzędzia do wizualizacji piszesz po staremu, punkty 1–5.


Przykład krótkiej odpowiedzi bez narzędzia do wizualizacji (gdy narzędzie jest, odpowiedź to karta z punktu 17,
a pod nią tylko jedna linia „Teraz …”):

---
**Odpowiedź 3 · dziś 09:14**
### ▶ Konto Google dla Ani założone.

| Nr | Co | Stan |
| --- | --- | --- |
| 1 | Konto Google na adres ELMI | ✓ |
| 2 | Hasło tymczasowe dla Ani | ⏳ czeka na Ciebie |
| 3 | Dostęp do folderu KPEU | ⏳ decyzja niżej |

---
**Zadania dla Ciebie**

**Zadanie 1:** Przekaż Ani hasło tymczasowe z pliku haslo-ania.txt (plik wysłany nad tą odpowiedzią)

Bez tego nie zaloguje się po raz pierwszy, a konto po tygodniu samo się zablokuje.

**K1A** Otwórz plik z karty nad tą odpowiedzią.
**K1B** Prześlij hasło Ani na WhatsAppie, nie mailem.

---
**Pytania do Ciebie**

**Pytanie 7:** Czy Ania ma też dostęp do folderu KPEU?

Dlaczego to ważne: bez niego nie zobaczy wniosków, nad którymi pracuje Marcin.

**7A)** Tak, pełny dostęp – plus: pracuje od razu; minus: widzi też stare umowy.
**7B)** Tylko do folderu wniosków – plus: widzi tylko swoje; minus: Marcin musi jej udostępniać resztę ręcznie.

➜ Polecam 7B, bo stare umowy nie są jej potrzebne.

Następny ruch: Ty – czekam na 7A albo 7B i na „1 zrobiłem”.
