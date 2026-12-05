# Rosarium Baumeister

Statische Übersichtsseite zu den Baumeister-Visionen des Spiral-Rosariums an 40 Orten.
Live: <https://rosary-mom.github.io/rosarium-baumeister/>  
Zusätzlich auf Vercel: <https://rosarium-baumeister-q1ae.vercel.app/>

## Inhalt

- `index.html` – Konzept, filter-/sortierbare Tabelle aller 40 Orte, Quellen
- `funde-2026-11-16.html` – Funde und Referenzen vom 16.11.2026 (Garten-Sonnenuhr, Sirnau, Mainau-Rosenwochen, Landesgartenschau Rottweil 2028)
- `orte/<slug>.html` – Baumeister-Plan v2 je Ort inkl. ARCHY-Belege
- `impressum.html` – Credits und Lizenzhinweise (Kontaktdaten Platzhalter)
- `orte/rot-an-der-rot.html#drei-d` – interaktive 3-D-Ansicht (KI-Vision)
- `orte/alfter-bei-bonn.html#drei-d` – interaktive 3-D-Ansicht Alfter bei Bonn, Variante B (Schlosspark mit Mäander, Alte Burg; KI-Vision)
- `buffett-burg/lied/` – Lied „Der Graben bleibt breit“ (Fidelio, Gesamtfassung, Stimme synthetisch; startet nicht von allein)
- `buffett-burg/wiki/` – Warren-Wiki und Büffet-Bot (clientseitige Suche über Kurzpassagen aus Buffetts Briefen, ohne Server/KI)
- `buffett-burg/` – Buffett-Burg, 3-D-Ansicht dreier Bewertungsbögen (Coca-Cola, Versicherung float, Zeitungen) mit Kulissen aus dem Schlosspark Alfter
- `assets/` – CSS, JS (Lightbox/Filter), KI-Bilder, Web-GLB

## Legende

* U.V. (unter Vorbehalt) · ** später klären · *** rechtlich derzeit nicht realisierbar

## Lizenzen / Kennzeichnung

- Wikipedia-Auszüge: **CC BY-SA** (Link und Attribution je Ort)
- KI-Bilder: als **KI-Vision** gekennzeichnet, keine Bauvorlage
- 3-D-Modell Rot an der Rot: [TRELLIS](https://github.com/microsoft/TRELLIS) (Microsoft, **MIT-Lizenz**), gekennzeichnet als **KI-Vision, Maße angenommen, kein Aufmaß**
- 3-D-Modelle Alfter bei Bonn (Variante B): eigene CPU-Berechnung, **KI-Vision, Maße angenommen, kein Aufmaß**. Quellen: Geobasis NRW (DGM1, DOM1, DOP, LoD2), [dl-de/zero-2.0](https://www.govdata.de/dl-de/zero-2-0); GSK3E NRW, dl-de/zero-2.0; IS BK50, © Geologischer Dienst NRW, [dl-de/by-2.0](https://www.govdata.de/dl-de/by-2-0); © OpenStreetMap-Mitwirkende, [ODbL](https://www.openstreetmap.org/copyright); DWD KOSTRA-DWD-2020 (GeoNutzV)
- 3-D-Viewer: [model-viewer](https://modelviewer.dev/) (Google, **Apache-2.0**). Rot an der Rot: Version 4.4.0 über das Google-CDN. Alfter bei Bonn: dieselben Dateien lokal (`assets/vendor/`), Draco-Decoder 1.5.6 lokal (`assets/3d/draco/`, Apache-2.0)
- Buffett-Burg: [three.js](https://threejs.org/) r170 (**MIT-Lizenz**), lokal in `buffett-burg/vendor/`. Werte = Belegdichte im Buffett-Archiv, keine Qualitätsnote. Recherchehilfe, keine Anlageberatung. Kulissen: KI-Vision Schlosspark Alfter (Maße angenommen); Gelände Geobasis NRW, dl-de/zero-2.0. Hanfkultur am Burggraben als Landschaftsform, ohne Aussage zu Konsum oder Gesundheit.
- Patent [DE10307771B4](https://patents.google.com/patent/DE10307771B4/de) (U. Rosenkranz): verlinkt, Text nicht geprüft (U.V.)

## Lokal ansehen

```bash
python3 -m http.server 8765
# http://127.0.0.1:8765/
```

Stand: 5.12.2026 (Europe/Berlin) · Buffett-Burg, Warren-Wiki und Lied ergänzt
