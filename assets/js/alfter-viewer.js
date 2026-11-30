/* Alfter bei Bonn, Variante B: 3-D-Viewer mit Umschalter Park / Alte Burg und Knotenschaltern.
   Draco-Decoder lokal: ../assets/3d/draco/ (kein Aufruf von gstatic.com). KI-Vision, Maße angenommen. */
import { ModelViewerElement } from "../vendor/model-viewer.min.js";
ModelViewerElement.dracoDecoderLocation = new URL("../3d/draco/", import.meta.url).href;

const BASE = new URL("../3d/", import.meta.url).href;
const VIEWS = {
  park: {
    src: BASE + "alfter-v4-B-park-maeander-web-draco.glb",
    alt: "KI-Vision des Schlossparks Alfter bei Bonn auf Luftbild und Geländemodell mit einem Mäanderlauf im Park und einem weiteren Mäander westlich davon. Maße angenommen, kein Aufmaß.",
    groups: [
      { titel: "OPTION", kind: "opt", items: [
        { nodes: ["OPTION_Maeander"], label: "Mäanderlauf M1 + M2 (Kolke, Bordvoll-Sohle) **", on: true } ] },
      { titel: "Wasser und Hydraulik", items: [
        { nodes: ["wasser"], label: "Wasserflächen (Entwurf v2)", on: true },
        { nodes: ["wasser_geschwindigkeit_T5"], label: "Fließgeschwindigkeit bei Regen T = 5 a (Farbskala)", on: false },
        { nodes: ["fliesspfeile_geschwindigkeit"], label: "Fließpfeile (weiß offen, dunkel verrohrt)", on: false },
        { nodes: ["rohrleitung_trasse_gestrichelt"], label: "verrohrte Strecken DN300", ann: true, on: false },
        { nodes: ["daemme_kronenlinien"], label: "Dämme (Krone 0,5 m, 1:2)", ann: true, on: false } ] },
      { titel: "Gelände und Höhenlinien", items: [
        { nodes: ["hoehenlinien_1m", "hoehenlinien_beschriftung"], label: "Höhenlinien 1 m, beschriftet", on: false },
        { nodes: ["hoehenlinien_025m"], label: "Höhenlinien 0,25 m", on: false } ] },
      { titel: "Bestand und Entwurf", items: [
        { nodes: ["baumkronen_dom1_abgeleitet"], label: "Baumkronen (aus DOM1 abgeleitet)", on: false },
        { nodes: ["baumstaemme_aeste"], label: "Stämme und Äste", on: false },
        { nodes: ["straeucher_unterwuchs"], label: "Sträucher, Unterwuchs", on: false },
        { nodes: ["gebaeude_lod2_nrw", "gebaeude_fenster_angedeutet"], label: "Gebäude (LoD2 NRW, Fenster angedeutet)", on: true },
        { nodes: ["hanf_ringbeete"], label: "Hanf-Ringbeete (Formvariante)", ann: true, on: true },
        { nodes: ["mauer_garage"], label: "Gartenmauer", ann: true, on: true } ] }
    ],
    presets: [
      { n: "Gesamt", o: "-18deg 52deg 330m", t: "-10m 0m -55m" },
      { n: "Park (M2)", o: "-25deg 50deg 190m", t: "85m 3m -55m" },
      { n: "Mäander M1", o: "10deg 48deg 150m", t: "-90m 0m -50m" },
      { n: "Draufsicht", o: "0deg 8deg 380m", t: "-10m 0m -55m" }
    ],
    note: "Wasserspiegel auf Geländehöhe dargestellt, der Einschnitt der Läufe ist nicht modelliert. Bäume und Sträucher sind zu Beginn ausgeblendet, damit der Mäander im Park sichtbar ist; sie lassen sich zuschalten."
  },
  burg: {
    src: BASE + "alfter-v5-B-alte-burg-salomonsiegel-web-draco.glb",
    alt: "KI-Vision der Alten Burg (Hangmotte) bei Alfter bei Bonn, Variante B: Ringwall mit Graben, Rosarium-Ring ohne Wald, Burggraben-Einstau und zuschaltbares Salomonsiegel-Labyrinth. Palisade, Turm und Gebäude sind Annahmen.",
    groups: [
      { titel: "OPTION", kind: "opt", items: [
        { nodes: ["OPTION_Burggraben_Einstau_neu"], label: "Burggraben: Einstau (neu) **", on: true },
        { nodes: ["OPTION_Salomonsiegel_Labyrinth"], label: "Salomonsiegel-Labyrinth (neu) **", on: false } ] },
      { titel: "ANNAHME", kind: "ann", items: [
        { nodes: ["ANNAHME_palisade_wallkrone"], label: "Palisade auf der Wallkrone", ann: true, on: true },
        { nodes: ["ANNAHME_turm"], label: "Turm", ann: true, on: true },
        { nodes: ["ANNAHME_mahlhaus_markierung_muendliche_ueberlieferung"], label: "Mahlhaus-Markierung (Überlieferung Uwe, nicht belegt)", ann: true, on: true },
        { nodes: ["ANNAHME_mahlstein"], label: "Mahlstein, symbolisch", ann: true, on: true },
        { nodes: ["ANNAHME_rosarium_rosenbuesche_ausserhalb_denkmal"], label: "Rosarium-Ring mit Rosenbüschen (Variante B) *", ann: true, on: true } ] },
      { titel: "Gelände und Wald", items: [
        { nodes: ["wald_dom1_abgeleitet_Ringbaeume_entfernt"], label: "Wald (DOM1, Ringbäume entfernt) *", on: true },
        { nodes: ["hoehenlinien_1m"], label: "Höhenlinien 1 m", on: false },
        { nodes: ["hoehenlinien_5m"], label: "Höhenlinien 5 m", on: false } ] }
    ],
    presets: [
      { n: "Schräg", o: "150deg 55deg 230m", t: "70m -2m -66m" },
      { n: "Burggraben-Detail", o: "125deg 58deg 105m", t: "80m 1m -60m" },
      { n: "Draufsicht", o: "0deg 8deg 260m", t: "70m 0m -66m" }
    ],
    note: "Variante B: Wald im Ring entfernt, voller Rosarium-Ring. Palisade, Turm und Gebäude sind Annahmen (die Anlage ist als frühmittelalterlich eingestuft). Der Schutz des Kulturerbes vor Verlust (Denkmalschutz und UNESCO-Kulturerbe-Kriterien) stützt das Vorhaben. Das Salomonsiegel-Labyrinth (neu) lässt sich unter OPTION zuschalten."
  },
  labyrinth: {
    src: BASE + "alfter-v5-B-alte-burg-salomonsiegel-web-draco.glb",
    alt: "KI-Vision des Salomonsiegel-Labyrinths (neu) um die Hangmotte Alte Burg bei Alfter bei Bonn: 11 Umgänge nach dem Chartres-Prinzip, Steinrinne vom Burggraben-Einstau. Eigene Anlage, Maße angenommen, kein Aufmaß.",
    groups: [
      { titel: "OPTION", kind: "opt", items: [
        { nodes: ["OPTION_Salomonsiegel_Labyrinth"], label: "Salomonsiegel-Labyrinth (neu) **", on: true },
        { nodes: ["OPTION_Burggraben_Einstau_neu"], label: "Burggraben: Einstau (neu) **", on: true } ] },
      { titel: "ANNAHME", kind: "ann", items: [
        { nodes: ["ANNAHME_palisade_wallkrone"], label: "Palisade auf der Wallkrone", ann: true, on: true },
        { nodes: ["ANNAHME_turm"], label: "Turm", ann: true, on: true },
        { nodes: ["ANNAHME_mahlhaus_markierung_muendliche_ueberlieferung"], label: "Mahlhaus-Markierung (Überlieferung Uwe, nicht belegt)", ann: true, on: true },
        { nodes: ["ANNAHME_mahlstein"], label: "Mahlstein, symbolisch", ann: true, on: true },
        { nodes: ["ANNAHME_rosarium_rosenbuesche_ausserhalb_denkmal"], label: "Rosarium-Ring mit Rosenbüschen (Variante B) *", ann: true, on: true } ] },
      { titel: "Gelände und Wald", items: [
        { nodes: ["wald_dom1_abgeleitet_Ringbaeume_entfernt"], label: "Wald (DOM1, Ringbäume entfernt) *", on: false },
        { nodes: ["hoehenlinien_1m"], label: "Höhenlinien 1 m", on: false },
        { nodes: ["hoehenlinien_5m"], label: "Höhenlinien 5 m", on: false } ] }
    ],
    presets: [
      { n: "Draufsicht", o: "20deg 8deg 240m", t: "66m 2m -68m" },
      { n: "Schräg", o: "150deg 50deg 220m", t: "66m 1m -68m" },
      { n: "Steinrinne / Kaskade", o: "200deg 62deg 80m", t: "54m -3m -24m" }
    ],
    note: "Eigene Anlage nach Chartres-Prinzip (11 Umgänge, 4 Quadranten, Rosette, Lunationen) mit Steinrinne vom Burggraben-Einstau. Kein Abbild von Chartres oder des Bonner Labyrinthbrunnens. Wald ist zu Beginn ausgeblendet. Der Schutz des Kulturerbes vor Verlust (Denkmalschutz und UNESCO-Kulturerbe-Kriterien) stützt das Vorhaben."
  }
};

const mv = document.getElementById("mv");
const status = document.getElementById("mv-status");
const tabs = Array.from(document.querySelectorAll("[data-view]")).filter(b => b.getAttribute("role") === "tab");
const panelHost = document.getElementById("switch-host");
const presetHost = document.getElementById("preset-row");
const noteEl = document.getElementById("view-note");
const state = {};          // view -> node-Name -> sichtbar
let current = null;

for (const [key, v] of Object.entries(VIEWS)) {
  state[key] = {};
  v.groups.forEach(g => g.items.forEach(it => it.nodes.forEach(n => (state[key][n] = it.on))));
}

function sceneOf(el) {
  const s = Object.getOwnPropertySymbols(el).find(x => x.description === "scene");
  return s ? el[s] : null;
}
function applyVisibility() {
  const sc = sceneOf(mv);
  if (!sc || !current) return;
  for (const [name, on] of Object.entries(state[current])) {
    const o = sc.getObjectByName(name);
    if (o) o.visible = on;
  }
  if (typeof sc.queueRender === "function") sc.queueRender();
  mv.dispatchEvent(new CustomEvent("alfter-visibility", { detail: { view: current, state: { ...state[current] } } }));
}
function buildPanel(key) {
  panelHost.textContent = "";
  const wrap = document.createElement("div");
  wrap.className = "switch-panel";
  wrap.setAttribute("role", "group");
  wrap.setAttribute("aria-label", "Knoten ein- und ausblenden");
  VIEWS[key].groups.forEach(g => {
    const fs = document.createElement("fieldset");
    const lg = document.createElement("legend");
    lg.textContent = g.titel === "OPTION" ? "OPTION (zuschaltbar)" : g.titel === "ANNAHME" ? "ANNAHME-Knoten" : g.titel;
    if (g.kind) lg.className = g.kind;
    fs.appendChild(lg);
    g.items.forEach(it => {
      const lab = document.createElement("label");
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = state[key][it.nodes[0]];
      cb.dataset.nodes = it.nodes.join(" ");
      cb.addEventListener("change", () => {
        it.nodes.forEach(n => (state[key][n] = cb.checked));
        applyVisibility();
      });
      const sp = document.createElement("span");
      sp.textContent = it.label;
      if (g.kind === "opt" || g.kind === "ann" || it.ann) {
        const t = document.createElement("span");
        t.className = "tag " + (g.kind === "opt" ? "opt" : "ann");
        t.textContent = g.kind === "opt" ? "OPTION" : "Annahme";
        sp.appendChild(t);
      }
      lab.append(cb, sp);
      fs.appendChild(lab);
    });
    wrap.appendChild(fs);
  });
  panelHost.appendChild(wrap);
}
function buildPresets(key) {
  presetHost.textContent = "";
  const l = document.createElement("span");
  l.className = "lbl";
  l.textContent = "Blickpunkt:";
  presetHost.appendChild(l);
  VIEWS[key].presets.forEach(p => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = p.n;
    b.addEventListener("click", () => {
      mv.cameraTarget = p.t;
      mv.cameraOrbit = p.o;
    });
    presetHost.appendChild(b);
  });
}
function show(key) {
  if (current === key) return;
  current = key;
  const v = VIEWS[key];
  tabs.forEach(t => t.setAttribute("aria-selected", String(t.dataset.view === key)));
  buildPanel(key);
  buildPresets(key);
  noteEl.textContent = v.note;
  status.hidden = false;
  mv.alt = v.alt;
  mv.src = v.src;
  mv.cameraTarget = v.presets[0].t;
  mv.cameraOrbit = v.presets[0].o;
}
mv.addEventListener("load", () => { status.hidden = true; applyVisibility(); mv.dataset.loaded = current; });
mv.addEventListener("error", () => { status.hidden = false; status.textContent = "Das 3D-Modell konnte nicht geladen werden. Es gibt die Bilder weiter unten."; });
tabs.forEach(t => t.addEventListener("click", () => show(t.dataset.view)));
const start = (location.hash === "#burg") ? "burg" : (location.hash === "#labyrinth" || location.hash === "#salomonsiegel" ? "labyrinth" : "park");
show(start);
