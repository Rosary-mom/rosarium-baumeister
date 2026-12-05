# Buffett-Burg

**Recherchehilfe, keine Anlageberatung.** Der Wert jeder Burg ist die **Belegdichte** im Buffett-Archiv (Zahl und Stärke der Fundstellen), keine Qualitätsnote. Die Mauer-Wachstumsreihe ist eine Modellannahme.

3D-Simulation: Jeder Bewertungsbogen des Buffett-Kompasses wird zu einer Burg. Drei echte Burgen (Coca-Cola, Versicherung float, Zeitungen) stehen auf einer Landschaft kleiner Territorien. Kulissen sind Terraforming-Ansichten aus dem Schlosspark Alfter bei Bonn (KI-Vision, Maße angenommen). An jedem Burggraben wächst eine kleine Hanfkultur als Landschaftsform, augenzwinkernd – keine Aussage zu Konsum oder Gesundheit.

## Öffnen
```bash
cd buffett-burg
python3 -m http.server 8765      # dann http://127.0.0.1:8765/
```
Ein lokaler Server ist nötig (ES-Module und `fetch` laufen nicht über `file://`). three.js r170 (MIT) liegt lokal in `vendor/`.

Live im Rosarium Baumeister: `buffett-burg/` auf der veröffentlichten Seite.

## Warren-Wiki & Büffet-Bot
`wiki/` ist eine statische Seite (Wiki zu den 9 Kriterien und 3 Burgen, Lernpfad, Chat-Feld mit BM25-Suche im Browser). Index: `wiki/daten/passagen.json` (Kurzpassagen mit Jahr, Seite, Quelle), Inhalte: `wiki/daten/wiki.json`. Kein Server, keine KI-API, keine Kosten. Recherchehilfe, keine Anlageberatung.

## Dateien
| Datei | Zweck |
| --- | --- |
| `index.html`, `app.js` | statischer Viewer (three.js), lädt `daten/castles.json` |
| `daten/castles.json` | drei Burgen aus den Bewertungsbögen (Coca-Cola, Versicherung float, Zeitungen) |
| `assets/kulissen/` | Alfter-Kulissen als WebP (eigene KI-Vision, bereits auf der Rosarium-Seite) |
| `vendor/` | three.module.min.js, OrbitControls.js, Lizenz |

## Zuordnung
| Kriterium (Quelle) | Bild in der Burg |
| --- | --- |
| Circle of Competence | goldener Kompetenzkreis am Boden |
| Moat | Breite des Burggrabens |
| Management & Kapitalallokation | Zahl der Wappenbanner (1 bis 5) |
| Owner Earnings | goldene Lichter auf der Straße zum Marktplatz |
| Innerer Wert | Mauerstärke (Wachstumsreihe = Modellannahme, Jahresregler 1990–2022) |
| Sicherheitsmarge | Turmhöhe |
| Mr. Market | Wellen im Graben (ruhig = hoher Wert) |
| Langfristigkeit | Zahl und Größe der alten Bäume |
| Schulden | Zugbrücke: flach = wenig Schulden, hochgezogen = viel |

Skala 0 bis 10. Niedrig heißt „wenige Fundstellen“, nicht „schlechtes Unternehmen“. Coca-Cola ist ein Unternehmen; Versicherung float und Zeitungen sind Themen.

## Kulissen Alfter
Vier eigene KI-Vision-Ansichten aus `assets/img/orte/alfter-bei-bonn/` (bereits veröffentlicht, Maße angenommen, keine Bauvorlage). Gelände: Geobasis NRW, dl-de/zero-2.0. Keine Commons- oder Google-Earth-Fotos.

| Burg | Standard-Kulisse |
| --- | --- |
| Coca-Cola | Alte Burg Alfter |
| Versicherung float | Burggraben Alfter |
| Zeitungen | Schlosspark mit Mäander |
| zusätzlich wählbar | Salomonsiegel-Labyrinth |

## Lied
„Der Graben bleibt breit“ (Fidelio). Datei `lied/der-graben-bleibt-breit.mp3` (128 kbps, etwa 3:56 min). In der Burg-Ansicht ein dezenten Play/Pause-Knopf und „Klagelied“ (Sprung auf 2:50). Im Warren-Wiki ein Player mit aufklappbarem Text. Die Stimme ist synthetisch. Das Lied startet nicht von allein.

## Hinweise
* Recherchehilfe, keine Anlageberatung. Keine Kauf-, Verkaufs- oder Halteempfehlung.
* Die Wachstumsreihe der Mauer ist eine Modellannahme, keine echten einbehaltenen Gewinne.
* Hanfkultur am Burggraben: Landschaftsform aus dem Alfter-Entwurf. Keine Aussage zu Konsum oder Gesundheit.

Stand: 5.12.2026 (Europe/Berlin).
