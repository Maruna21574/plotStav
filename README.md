# PlotStav – nový web (PHP + HTML + SCSS + JS)

Kompletný redizajn plotstav.sk. Bez frameworku, bez databázy, bez externých služieb (fonty aj 3D knižnica sú hosťované lokálne) – stačí bežný PHP hosting (Websupport).

## Nasadenie na Websupport

1. V administrácii hostingu nastavte **PHP 8.1 alebo novšie** a zapnite **HTTPS** (certifikát Let's Encrypt) pre doménu.
2. Cez FTP/SFTP nahrajte **celý obsah tohto priečinka** do koreňa webu (`/web`, resp. priečinok, na ktorý ukazuje doména). Súbor `.htaccess` musí byť nahratý tiež (skrytý súbor).
   - *Nenahrávajte* priečinok `scss/` (je len zdroj; hosting ho aj tak blokuje cez `.htaccess`).
3. Otvorte `inc/config.php` a skontrolujte:
   - `MAIL_TO` – kam majú chodiť dopyty (predvolene `kontakt@plotstav.sk`),
   - `MAIL_FROM` – odosielateľ. **Musí to byť existujúca schránka na vašej doméne** (napr. `web@plotstav.sk`), inak môže byť e-mail označený ako spam. Schránku vytvorte vo Websupporte.
   - Tajný kľúč formulárov je v `inc/secret.php`. Nie je v gite: nahrajte ho cez FTP spolu s webom (ak chýba, web si vytvorí nový).
4. Priečinok `data/` musí byť zapisovateľný (chmod 755/775). Ukladá sa doň záloha každého dopytu (`data/inquiries.log`) a počítadlá proti spamu. Je chránený `.htaccess`.
5. Otvorte kontrolu nasadenia: `https://plotstav.sk/kontrola.php?k=KĽÚČ` (kľúč zistíte lokálne príkazom `php kontrola.php`). Skontroluje PHP, zápis do `data/`, `mail()`, limity nahrávania a vie poslať skúšobný e-mail. **Po otestovaní súbor `kontrola.php` zmažte.**
6. Otestujte formulár na `/kontakt/` a v 3D konfigurátore. Dopyt príde e-mailom (aj s fotkami a obrázkom návrhu v prílohe) a zároveň sa zapíše do `data/inquiries.log`. Prílohy sa ukladajú aj do `data/uploads/` – občas ich vyčistite.
7. V Google Search Console odošlite `https://plotstav.sk/sitemap.xml`.

> URL adresy zostali rovnaké ako na starom webe (`/betonove-ploty/`, `/2d-a-3d-pletiva/`, `/zahony/`, `/galeria/`), takže SEO sa nestratí. Nové sú `/konfigurator/`, `/kontakt/` a `/ochrana-udajov/`.

## Štruktúra

```
index.php                  úvodná stránka
betonove-ploty/ …          podstránky služieb (každá má vlastný index.php)
konfigurator/              3D konfigurátor
lokality/                  stránky miest (Žilina, Trenčín…) – dáta v inc/cities.php, šablóna inc/city-page.php
kontrola.php               kontrola nasadenia (po otestovaní zmazať)
galeria/, kontakt/, ochrana-udajov/
odoslat.php                spracovanie formulárov (e-mail + záloha, antispam)
404.php                    chybová stránka
inc/                       PHP jadro: config, layout (hlavička/pätička), formulár, sekcie, zoznam fotiek
scss/                      zdrojové štýly (SCSS)
assets/css/main.css        skompilované CSS (načítava sa na webe)
assets/js/main.js          menu, animácie, lightbox, filter galérie, formuláre
assets/js/configurator.js  3D konfigurátor (Three.js)
assets/js/vendor/          Three.js + OrbitControls (lokálne, minifikované)
assets/img/                fotky (webp) + t/ náhľady 640 px
assets/fonts/              Poppins (lokálne woff2)
```

## Úpravy

- **Texty a kontakty:** `inc/config.php` (telefóny, e-mail, adresa, sociálne siete) a jednotlivé `index.php`.
- **Pridanie fotky do galérie:** nahrajte `nazov.webp` (max ~1440 px) do `assets/img/` a náhľad (640 px) do `assets/img/t/`, potom pridajte riadok do `inc/gallery-data.php` (`f` = názov bez prípony, `c` = `beton` / `pletivo` / `zahony`, `w`/`h` = rozmery, `alt` = popis).
- **Štýly:** upravujte `scss/*.scss` a prekompilujte:
  ```
  npm i -g sass
  sass scss/main.scss assets/css/main.css --style=compressed --no-source-map
  ```
  (alebo počas vývoja `sass --watch scss/main.scss:assets/css/main.css`)
- **Konfigurátor:** všetky možnosti (výšky, farby, rozmery pletív…) sú na začiatku `assets/js/configurator.js` v objekte `SCHEMAS`. **Vlastný tvar:** pri betónovom plote, pletive a záhone je voľba „Vlastný tvar“ – 2D editor (trieda `PathEditor` v configurator.js, štýly `scss/_editor.scss`) s kreslením trasy, presúvaním bodov a číselnými dĺžkami úsekov. Body trasy sa pripájajú k dopytu. Ceny sa zámerne nezobrazujú – konfigurátor posiela dopyt a cenu určíte vy.
- **Lokálny beh:** `php -S 127.0.0.1:8000 -t .` v tomto priečinku (alebo Laragon virtual host). Lokálne sa e-maily neposielajú, dopyty sa ukladajú do `data/inquiries.log`.

## Referencie, „Pred a po“, lokality

- **Referencie:** do `inc/reviews.php` (konštanta `REVIEWS`) pridajte len skutočné hodnotenia so súhlasom zákazníka. Kým je zoznam prázdny, sekcia sa nezobrazí. Voliteľne vyplňte `GOOGLE_REVIEWS_URL`.
- **Pred a po:** nahrajte dvojicu fotiek do `assets/img/` (webp, rovnaký pomer strán) a pridajte ju do `BEFORE_AFTER` v `inc/before-after.php`. Sekcia sa na úvodnej stránke zobrazí sama.
- **Nové mesto:** pridajte záznam do `inc/cities.php`, vytvorte priečinok `lokality/<slug>/index.php` (skopírujte niektorý existujúci) a doplňte URL do `sitemap.xml`.
- **WhatsApp:** tlačidlo používa `PHONE_1` (odkaz wa.me). Ak na tomto čísle WhatsApp nemáte, tlačidlo vymažte v `inc/bootstrap.php` (`wa-float`) a na `kontakt/index.php`.
- **Farby:** tlačidlá majú tmavšiu zelenú `$green-btn` (kvôli čitateľnosti bieleho textu, kontrast 4,6:1). Pôvodnú mätovú vrátite zmenou tejto premennej v `scss/_variables.scss`.

## Čo ešte doplniť

- V `ochrana-udajov/index.php` doplňte obchodné meno, IČO a DIČ prevádzkovateľa.
- Web nepoužíva analytiku ani sledovacie cookies, preto neobsahuje cookie lištu. Ak neskôr pridáte Google Analytics, Meta Pixel a pod., bude potrebná cookie lišta so súhlasom.
- Pôvodný web mal sekciu „Pred a po“. Na stiahnutých fotkách boli len snímky „pred“ bez zodpovedajúcich „po“, preto som ju nepreberal. Keď budete mať dvojice fotiek, dá sa doplniť slider.
