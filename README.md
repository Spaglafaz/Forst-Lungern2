# Forst Lungern AG – Website (Next.js + GSAP)

Umsetzung des Entwurfs `Forst Lungern Website.dc.html` als Next.js-Projekt (App Router, TypeScript).

## Starten

```bash
npm install
npm run dev      # Entwicklung: http://localhost:3000
npm run build    # statischer Export nach out/
npm start        # out/ lokal ansehen
npm run images   # WebP-Varianten der Fotos neu erzeugen (nach neuen Fotos in public/assets/photos)
```

## Veröffentlichung (GitHub Pages)

Die Seite wird als statischer Export gebaut (`output: 'export'`). Jeder Push auf `main` baut und veröffentlicht sie über
`.github/workflows/deploy.yml` automatisch auf der eigenen Domain https://www.forst-lungern.ch (DNS bei unserem Hoster zeigt auf
GitHub Pages). Deshalb ist `NEXT_PUBLIC_BASE_PATH` leer. Ohne eigene Domain müsste er auf `/<repo-name>` stehen.

- Bilder: GitHub Pages kann keine Bilder optimieren. `lib/imageLoader.ts` wählt deshalb die vorab erzeugten WebP-Varianten
  (640/1280/1920 px) aus `public/assets/photos/<breite>/`.
- `scripts/flatten-rsc.mjs` legt nach dem Build flache Kopien der Next-Prefetch-Dateien an (Next 16 exportiert sie verschachtelt).

## Seiten

| URL | Inhalt |
| --- | --- |
| `/` | Startseite |
| `/ueber-uns` | Über uns, Geschichte, Team, Ausbildung, Werte |
| `/leistungen` | Übersicht der 5 Bereiche |
| `/leistungen/[slug]` | Detailseite je Leistung (statisch generiert) |
| `/holzprodukte` | Sortiment mit Bestellformular (Mengen, Preisberechnung, Lieferung/Abholung) und Preisliste als PDF |
| `/maschinen` | Maschinenpark |
| `/jobs` | Stellen, Lehre, Schnupperlehre |
| `/kontakt` | Kontakt + Formular (Vorbelegung im Browser über `?anliegen=…&nachricht=…`) |
| `/impressum`, `/datenschutz` | Rechtliches |

## Aufbau

- `lib/data.ts` – alle Inhalte (Leistungen, Produkte, Maschinen, Meilensteine, Heros, Kontaktdaten). Holzprodukte: `FIREWOOD`, `FIREWOOD_LENGTHS`, `PRODUCTS`, `DELIVERY`, `MWST_RATE` – Preise gemäss Preisliste; die PDF liegt in `public/assets/docs/` (`PRICE_LIST_PDF`).
- `app/fonts/` – Schriften Oswald und Alegreya als Dateien (kein Download von Google beim Build, Lizenz in `LIZENZ.md`).
- `app/tokens.css` – Design-Tokens aus dem Designsystem (Farben, Typo, Abstände, Effekte).
- `app/globals.css` – Komponenten-Styles und CSS-Mikroanimationen.
- `components/ds/` – Designsystem-Komponenten (Button, ArrowRule, SectionHeading, PhotoCard, PolaroidStack …).
- `components/site/` – Navigation, Mobile-Menü, Footer, Hero, Kontaktformular.
- `components/motion/` – GSAP-Setup:
  - `MotionShell.tsx`: ScrollSmoother, Seitenübergang (Vorhang mit Rissrand), Intro.
  - `animatePage.ts`: baut pro Seite alle Scroll-Animationen über `data-*`-Attribute auf.
  - `TLink.tsx`: interner Link mit Seitenübergang.

- `components/aktion/` – Christbaumverkauf (saisonal): Balken, Schneefall, Baum am Seilkran, Infobereich mit Terminen. Texte und Termine in
  `lib/data.ts` → `CHRISTBAUM`; blendet sich nach dem letzten Termin im Browser selbst aus.
  Musik-Knopf (`ChristbaumMusik.tsx`, gemeinsame Steuerung in `musik.ts`): ein altes Koffer-Grammophon (`Grammophon.tsx`) steht auf dem Christbaum-Schild und fährt mit, dazu ein Knopf unten links; der erste Klick irgendwo auf der Seite startet einmal pro Besuch die Musik (läuft in Schleife mit Überblendung, bis man sie stoppt) aus
  `public/assets/aktion/christbaum-musik.m4a` (aus dem Social-Media-Video). Hinweis auf die Holzprodukte im Infobereich.
  Nächstes Jahr: die Termine in `CHRISTBAUM` anpassen und das Teilen-Bild (siehe unten) erneuern.
- `public/assets/teilen/` – Bilder für das Vorschaukästchen beim Teilen des Links (1200×630 px, unter 300 KB): `christbaum.jpg` bis zum letzten
  Termin, danach `standard.jpg`. Auswahl beim Build in `app/layout.tsx`.

### Animations-Attribute

| Attribut | Wirkung |
| --- | --- |
| `data-hero` | Ken-Burns, Zeilen-Reveal der Headline, Parallaxe beim Wegscrollen |
| `data-reveal` (`left`, `right`, `scale`, `fade`) | Einblenden beim Scrollen, automatisch gestaffelt |
| `data-split` | Überschrift steigt zeilenweise aus einer Maske |
| `data-words` | Wort-für-Wort-Einblendung |
| `data-rule` | ArrowRule «zeichnet» sich (Punkt → Linie → Spitze) |
| `data-count` / `data-suffix` | Zahl zählt hoch |
| `data-zoom` (`up`, `left`, `right`) | Bild-Vorhang-Reveal + Zoom + leichte Parallaxe |
| `data-parallax="0.1"` | Parallaxe |
| `data-pop="<Winkel>"` | Polaroid ploppt mit Drehung auf den Endwinkel |
| `data-tilt` | 3D-Neigung + Lichtreflex auf Karten (nur Maus) |
| `data-timeline`, `data-checklist`, `data-step-num`, `data-badge-pop` | Zeitstrahl, Listen, Schritt-Nummern, Icon-Badges |

Bei «Bewegung reduzieren» (prefers-reduced-motion) werden alle Animationen und das Smooth-Scrolling abgeschaltet.

## Offene Punkte

- **Formularversand**: läuft über FormSubmit (`FORM_ENDPOINT` in `lib/data.ts`) an armin.imfeld@forst-lungern.ch. Die erste Anfrage löst eine Bestätigungs-Mail aus, die einmal mit «Activate» bestätigt werden muss. Danach die E-Mail-Adresse im Endpunkt durch die zugeschickte Zufallszeichenfolge ersetzen (schützt vor Spam).
- **Holzprodukte-Bestellung**: wird wie das Kontaktformular über FormSubmit an Armin Imfeld gesendet; alternativ öffnet der Link «mit eigenem E-Mail-Programm» eine fertige E-Mail. Bei neuer Preisliste PDF ersetzen und Preise in `lib/data.ts` nachführen.
- **Fotos fehlen noch** für Produkte, drei Maschinen (Unitrac, MB Trac, Kramer) und das Kartenbild – dort stehen Platzhalter (`ImageSlot`).
- **Logo**: `logo-white.png` / `logo-dark.png` wurden automatisch aus `logo.png` freigestellt. Eine Vektor-Version (SVG) wäre besser.
- Datenschutztext ist ein Entwurf.
