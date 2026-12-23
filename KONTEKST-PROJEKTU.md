# Kontekst projektu „Kiedy wywóz?” – Słupsk, Ustka i okolice

- Adres: https://smieci.naszlastminute.pl/ (GitHub Pages, plik `CNAME`; nie usuwać `CNAME` ani `.nojekyll`).
- Wszystkie pliki leżą w katalogu głównym, bez podfolderów. Repozytorium jest publiczne: żadnych haseł, kluczy ani danych prywatnych.
- Terminów nie wolno zgadywać. Wpisujemy tylko to, co jest w harmonogramie gminy lub firmy odbierającej odpady.

## Pliki
- `dane.json` – gminy, opłaty, terminy. `groups` = nazwane listy dat, `places` = ulice i wsie (`n` nazwa, `gm` gmina, `f` frakcja → grupa, `fi` firma, `w` numery z utrudnionym dojazdem, `brak: 1` = brak harmonogramu na dany rok).
- W gminie: `wkr` = komunikat „harmonogramu jeszcze nie ma”, `do` = ostatni dzień ogłoszonego harmonogramu, `opl.po` = stawka od podanej daty.
- `app.js`, `index.html`, `style.css`, `config.js`, `sw.js` – aplikacja.
- `generuj-podstrony.py` – po zmianie `dane.json` uruchomić: `python3 generuj-podstrony.py` (podstrony gmin, kafelki, `sitemap.xml`).

## Nowa wersja
1. Zmienić `akt` i `wersja` w `dane.json`, uruchomić generator.
2. Podnieść numer w: `wersja.json`, `index.html` (`?v=`, `APP_VER`, „Wersja aplikacji”), `app.js` (`SMIECI_DANE_V || …`), `sw.js` (`CACHE` i `?v=`).

## Źródła i stan na 23.12.2026
| Obszar | Stan 2027 | Źródło |
|---|---|---|
| Słupsk – KING | cały rok | https://www.king.slupsk.pl/harmonogramy,dla-mieszkancow.html |
| Słupsk – Sommer | cały rok | https://i-sommer.pl/harmonogram.php |
| Słupsk – PGK | brak | https://pgkslupsk.pl/harmonogram-odbioru-odpadow |
| Gmina Redzikowo | styczeń–czerwiec | https://ug-slupsk.esog.pl/ |
| Gmina Kobylnica – Sommer | cały rok | https://i-sommer.pl/harmonogram.php |
| Gmina Kobylnica – pozostałe | brak | https://kobylnica.pl/harmonogram-wywozu-odpadow-komunalnych.html |
| Miasto Ustka | brak | https://www.zgkustka.pl/harmonogram-odbioru-odpadow.html |
| Gmina Ustka | brak | https://ustka.ug.gov.pl/harmonogram-wywoz-odpadow.html |

Sprawdzać: do uzupełnienia braków co kilka dni, potem raz w miesiącu; w czerwcu druga połowa roku dla gminy Redzikowo; w grudniu harmonogramy na kolejny rok.

## Mapa i wyszukiwarka
- Mapa gmin (`<svg id="mapa">` w `index.html`) ma granice z serwisu GUGiK (ULDK) z 23.12.2026. Dotknięcie gminy działa jak kafelek.
- Pole „Wpisz wieś lub ulicę” szuka we wszystkich gminach naraz.

## Historia
- 23.12.2026 (v1): pierwsza wersja.
- 23.12.2026 (v2): mapa gmin i wyszukiwarka wszystkich miejscowości i ulic.
- 23.12.2026 (v3): karta „Postaw kawę” pod terminami (link i kod QR w `config.js`: `kawaUrl`, `kawaNazwa`, `kawaQr`).
