// Buffett-Burg · Recherchehilfe, keine Anlageberatung · Werte = Belegdichte im Buffett-Archiv
import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';

const SAND = 0xefe6d6, GOLD = 0xb8902f, BORD = 0x6b1028, TINTE = 0x2a0810, STEIN = 0xd9c9a6;
const R_WORLD = 70;

// ---------- Zuordnung Kriterium -> Bild (auch Grundlage der Legende) ----------
const ABB = {
  kompetenz: ['Kompetenzkreis am Boden', 'Goldener Ring um die Burg. Größer = das Geschäft ist besser verstanden.'],
  moat: ['Breite des Burggrabens', 'Breiteres Wasser = stärkerer Schutz gegen Konkurrenz.'],
  management: ['Wappenbanner', 'Anzahl der Banner auf Türmen und Bergfried (1 bis 5): Qualität von Führung und Kapitaleinsatz.'],
  owner: ['Goldene Lichter auf der Straße', 'Cashflow: mehr und schnellere Lichter = höhere Owner Earnings.'],
  wert: ['Mauerstärke', 'Dicke der Mauer. Sie wächst über die Jahre nach einer Modellannahme zu einbehaltenen Gewinnen (Jahresregler unten).'],
  marge: ['Turmhöhe', 'Höhere Türme = mehr Puffer zwischen geschätztem Wert und Preis.'],
  market: ['Wellen im Graben', 'Ruhiges Wasser = Gelassenheit gegenüber den Launen des Marktes. Starke Wellen = abhängig von Stimmungen.'],
  lang: ['Alte Bäume', 'Zahl und Größe der Bäume rund um die Burg: wie lange das Geschäft trägt.'],
  schulden: ['Zugbrücke', 'Flach und befahrbar = wenig Schulden. Hochgezogen = viel Schulden.'],
};
const FRAGE = {
  kompetenz: 'Verstehe ich das Geschäft?', moat: 'Hält ein Vorteil die Konkurrenz fern?',
  management: 'Führt das Team verlässlich?', owner: 'Was bleibt wirklich an Gewinn?',
  wert: 'Was ist das Ganze wert?', marge: 'Wie viel Abstand zum Preis?',
  market: 'Bleibe ich bei Marktlaunen ruhig?', lang: 'Trägt es über Jahrzehnte?',
  schulden: 'Wie solide ist die Finanzierung?',
};

const $ = (id) => document.getElementById(id);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const errors = [];
window.addEventListener('error', (e) => errors.push(String(e.message)));

const data = await (await fetch('./daten/castles.json')).json();
const KRIT = data.kriterien;
const Y0 = data.jahre[0], Y1 = data.jahre[1];

// ---------- Legende ----------
$('legTab').innerHTML = KRIT.map((k) =>
  `<tr><td>${k.name}<br><span style="font-weight:400;color:#6a4a3a">→ ${ABB[k.key][0]}</span></td><td>${ABB[k.key][1]}</td></tr>`).join('');
$('legZu').onclick = () => $('legende').classList.toggle('zu');

// ---------- Szene ----------
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.setClearColor(0x000000, 0);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 500);
camera.position.set(16, 52, 72);
const controls = new OrbitControls(camera, canvas);
controls.target.set(12, 1, 2);
controls.enableDamping = true; controls.dampingFactor = 0.08;
controls.maxPolarAngle = 1.38; controls.minDistance = 16; controls.maxDistance = 150;

scene.add(new THREE.HemisphereLight(0xfff5e0, 0xb9a47a, 1.15));
const sun = new THREE.DirectionalLight(0xfff0d0, 2.0);
sun.position.set(-50, 80, 40);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -80, right: 80, top: 80, bottom: -80, near: 10, far: 220 });
sun.shadow.bias = -0.0004;
scene.add(sun);
let shadowDirty = true;

const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, metalness: 0.02, ...o });
const M = {
  stein: mat(STEIN), steinD: mat(0xc2ae84), dach: mat(BORD), gold: mat(GOLD, { metalness: 0.35, roughness: 0.5 }),
  holz: mat(0x7a5a38), wasser: mat(0x6f9fae, { roughness: 0.25, metalness: 0.1 }),
  hof: mat(0xcdbf8a), tor: mat(0x3a2418), stamm: mat(0x6b4e38), laub: mat(0x6d7a3c), laub2: mat(0x58682f),
  weg: mat(0xcdb98e, { roughness: 1 }), fahne: mat(BORD, { side: THREE.DoubleSide }), streifen: mat(GOLD, { side: THREE.DoubleSide }),
  rad: mat(0x3a2418),
  hanfBoden: mat(0x6b5a32), hanfStiel: mat(0x3f5a28),
  hanfBlatt: mat(0x6a8a38, { side: THREE.DoubleSide }), hanfBlatt2: mat(0x8a9c44, { side: THREE.DoubleSide }),
};
const BOX = new THREE.BoxGeometry(1, 1, 1);
function box(m, x, y, z, sx, sy, sz, parent) {
  const o = new THREE.Mesh(BOX, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz);
  o.castShadow = o.receiveShadow = true; parent && parent.add(o); return o;
}
function setBox(o, x, y, z, sx, sy, sz) { o.position.set(x, y, z); o.scale.set(sx, sy, sz); }

// ---------- Burgen bauen ----------
const castles = [];
const flutter = [];
const pickables = [];

function labelSprite(titel, unter, compact) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 136;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(239,230,214,.95)'; g.strokeStyle = '#b8902f'; g.lineWidth = 5;
  const r = 28; g.beginPath(); g.roundRect(6, 6, 500, 124, r); g.fill(); g.stroke();
  g.fillStyle = '#6b1028'; g.font = compact ? 'bold 34px Georgia, serif' : 'bold 52px Georgia, serif'; g.textAlign = 'center';
  g.fillText(titel, 256, 66);
  g.fillStyle = '#7a5a38'; g.font = compact ? '24px Georgia, serif' : '30px Georgia, serif'; g.fillText(unter || '', 256, 108);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
  s.scale.set(12, 3.2, 1); return s;
}

function buildCastle(b) {
  const s = b.scores, g = new THREE.Group();
  g.position.set(b.pos[0], 0, b.pos[1]);
  const H = 4;                                   // halbe Außenkante der Mauer
  const w = 0.7 + s.moat * 0.38;                 // Grabenbreite
  const C = { b, g, w, H, walls: {}, banners: [], waters: [] };

  // Hof
  box(M.hof, 0, 0.08, 0, 2 * H, 0.16, 2 * H, g);

  // Graben (4 Streifen, wellig je nach Mr. Market)
  const amp = 0.01 + (10 - s.market) * 0.018;
  const strips = [
    [0, -(H + w / 2), 2 * (H + w), w], [0, H + w / 2, 2 * (H + w), w],
    [-(H + w / 2), 0, w, 2 * H], [H + w / 2, 0, w, 2 * H],
  ];
  for (const [x, z, sx, sz] of strips) {
    const geo = new THREE.PlaneGeometry(sx, sz, Math.max(2, Math.round(sx * 2.5)), Math.max(2, Math.round(sz * 2.5)));
    geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, M.wasser); m.position.set(x, 0.3, z); m.receiveShadow = true;
    m.userData.base = geo.attributes.position.array.slice(); m.userData.cx = x; m.userData.cz = z;
    g.add(m); C.waters.push(m); m.userData.cid = b.id; pickables.push(m);
  }
  C.amp = amp;
  // Grabenrand (heller Stein)
  const rim = (x, z, sx, sz) => box(M.steinD, x, 0.2, z, sx, 0.42, sz, g);
  const o = H + w;
  rim(0, -o - 0.15, 2 * o + 0.6, 0.3); rim(0, o + 0.15, 2 * o + 0.6, 0.3);
  rim(-o - 0.15, 0, 0.3, 2 * o); rim(o + 0.15, 0, 0.3, 2 * o);

  // Mauern (Dicke wächst), Tor in der Südmauer
  const Hw = 2.3;
  const mk = () => ({ m: box(M.stein, 0, Hw / 2, 0, 1, Hw, 1, g), cap: box(M.steinD, 0, Hw + 0.12, 0, 1, 0.24, 1, g) });
  C.walls = { n: mk(), sw: mk(), se: mk(), e: mk(), w: mk() };
  // Torrahmen
  const gate = new THREE.Group(); g.add(gate);
  box(M.tor, 0, 0.9, H - 0.2, 1.5, 1.8, 0.5, gate);
  box(M.steinD, 0, 2.0, H - 0.1, 2.1, 0.4, 1.4, gate);
  box(M.steinD, -0.95, 1.1, H, 0.3, 2.2, 1.2, gate); box(M.steinD, 0.95, 1.1, H, 0.3, 2.2, 1.2, gate);

  // Türme
  const Ht = 3.2 + s.marge * 0.55;
  const towerPos = [[-H, -H], [H, -H], [-H, H], [H, H]];
  const poles = [];
  for (const [x, z] of towerPos) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, Ht, 20), M.stein);
    t.position.set(x, Ht / 2, z); t.castShadow = t.receiveShadow = true; g.add(t);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.0, 0.3, 20), M.steinD);
    cap.position.set(x, Ht + 0.1, z); cap.castShadow = true; g.add(cap);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.35, 1.7, 20), M.dach);
    roof.position.set(x, Ht + 1.1, z); roof.castShadow = true; g.add(roof);
    poles.push([x, Ht + 1.95, z]);
  }
  // Bergfried (goldenes Dach)
  const Hk = 4.6;
  box(M.stein, 0, Hk / 2, 0, 2.2, Hk, 2.2, g);
  box(M.steinD, 0, Hk + 0.12, 0, 2.5, 0.25, 2.5, g);
  const kr = new THREE.Mesh(new THREE.ConeGeometry(1.9, 1.9, 4), M.gold);
  kr.rotation.y = Math.PI / 4; kr.position.set(0, Hk + 1.2, 0); kr.castShadow = true; g.add(kr);
  poles.push([0, Hk + 2.15, 0]);

  // Banner
  const nB = clamp(Math.round(s.management / 2), 1, 5);
  const order = [4, 0, 1, 2, 3];
  for (let i = 0; i < nB; i++) {
    const [px, py, pz] = poles[order[i]];
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.5, 6), M.holz);
    pole.position.set(px, py + 0.55, pz); g.add(pole);
    const fl = new THREE.Group(); fl.position.set(px, py + 1.0, pz);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.7), M.fahne); f.position.set(0.55, 0, 0); fl.add(f);
    const st = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.12), M.streifen); st.position.set(0.55, 0.0, 0.005); fl.add(st);
    g.add(fl); flutter.push({ g: fl, ph: Math.random() * 6 });
  }

  // Zugbrücke (Schulden): hohe Punktzahl = flach, niedrige = hochgezogen
  const ang = (10 - s.schulden) / 10 * 1.05;
  const bl = w + 0.5;
  const hinge = new THREE.Group(); hinge.position.set(0, 0.22, H + 0.1); g.add(hinge);
  const plank = box(M.holz, 0, 0, bl / 2, 1.6, 0.14, bl, hinge);
  hinge.rotation.x = -ang;
  C.hinge = hinge;
  for (const sx of [-0.8, 0.8]) box(M.steinD, sx, 0.08, bl / 2, 0.1, 0.12, bl, hinge);

  // Kompetenzkreis
  const kr_r = 12.4 + s.kompetenz * 0.4;
  const ring = new THREE.Mesh(new THREE.RingGeometry(kr_r - 0.14, kr_r, 128), new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.07; g.add(ring);
  C.kreis = kr_r;

  // Bäume (Langfristigkeit)
  const nT = Math.round(s.lang * 0.9), sz = 0.8 + s.lang * 0.07;
  for (let i = 0; i < nT; i++) {
    const a = ((i + 0.5) / Math.max(nT, 1)) * Math.PI * 2 * 0.86 + 0.52 + (Math.PI * 2 * 0.07);   // Süd-Sektor freilassen
    const ang2 = a + Math.PI * 0.5 * 0 ;
    const rr = kr_r - 2.2 + (i % 2) * 1.4;
    const x = Math.sin(ang2 + Math.PI * 0.62) * rr, z = Math.cos(ang2 + Math.PI * 0.62) * rr;
    if (z > 6 && Math.abs(x) < 4.5) continue;
    const tr = new THREE.Group(); tr.position.set(x, 0, z); tr.scale.setScalar(sz);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 1.4, 8), M.stamm); st.position.y = 0.7; st.castShadow = true; tr.add(st);
    const l1 = new THREE.Mesh(new THREE.ConeGeometry(1.2, 2.0, 9), M.laub); l1.position.y = 2.1; l1.castShadow = true; tr.add(l1);
    const l2 = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.6, 9), M.laub2); l2.position.y = 3.1; l2.castShadow = true; tr.add(l2);
    g.add(tr);
  }

  // Hanffeld (Landschaftsform aus dem Alfter-Entwurf, augenzwinkernd)
  const feld = new THREE.Group();
  const ox = 9.6, oz = -2.2;
  box(M.hanfBoden, ox, 0.05, oz, 7.2, 0.1, 4.2, feld);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 6; c++) {
      const x = ox + (c - 2.5) * 1.05 + (r % 2) * 0.18;
      const z = oz + (r - 1) * 1.05;
      const sc = 0.85 + ((r * 6 + c) % 5) * 0.06;
      const h = 1.55 + ((r + c) % 4) * 0.12;
      const p = new THREE.Group(); p.position.set(x, 0, z); p.scale.setScalar(sc);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, h, 6), M.hanfStiel);
      st.position.y = h / 2; st.castShadow = true; p.add(st);
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 2 / 5;
        const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.22), i % 2 ? M.hanfBlatt : M.hanfBlatt2);
        leaf.position.set(Math.cos(a) * 0.12, h - 0.12, Math.sin(a) * 0.12);
        leaf.rotation.set(0.15, a, 0.5);
        p.add(leaf);
      }
      feld.add(p);
    }
  }
  const hanfLab = labelSprite('Hanfkultur am Burggraben', 'augenzwinkernd', true);
  hanfLab.scale.set(9.2, 2.45, 1); hanfLab.position.set(ox, 3.3, oz); feld.add(hanfLab);
  // Klick auf das Hanffeld (auch auf sein Schild) öffnet das Hanf-Panel
  feld.traverse((m) => { if (m.isMesh || m.isSprite) { m.userData.hanf = true; if (m.isSprite) pickables.push(m); } });
  g.add(feld);

  // Treffer-Fläche + Label
  const hit = new THREE.Mesh(new THREE.CircleGeometry(11, 24), new THREE.MeshBasicMaterial({ visible: false }));
  hit.rotation.x = -Math.PI / 2; hit.position.y = 0.3; g.add(hit); pickables.push(hit);
  g.traverse((m) => { if (m.isMesh) { m.userData.cid = b.id; if (m !== hit && !pickables.includes(m)) pickables.push(m); } });
  const lab = labelSprite(b.name, b.art || 'Belegdichte');
  lab.position.set(0, Ht + 5.4, 0); g.add(lab); C.label = lab;

  // Auswahl-Ring
  const sel = new THREE.Mesh(new THREE.RingGeometry(kr_r + 0.6, kr_r + 1.4, 128), new THREE.MeshBasicMaterial({ color: 0xffd878, transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
  sel.rotation.x = -Math.PI / 2; sel.position.y = 0.12; sel.visible = false; g.add(sel); C.sel = sel;

  // Apron-Punkt für Wege
  C.gate = [b.pos[0], b.pos[1] + H + w + 2.4];
  C.disc = H + w + 1.8;
  scene.add(g);
  return C;
}

// ---------- Mauer nach Jahr ----------
let year = Y1;
let selected = null, tween = null;
function wallThickness(C, y) {
  const idx = clamp(Math.round(y) - Y0, 0, C.b.wachstum.length - 1);
  return 0.3 + (C.b.scores.wert / 10) * (0.5 + 1.0 * C.b.wachstum[idx]);
}
function updateWalls() {
  for (const C of castles) {
    const t = wallThickness(C, year), H = C.H, Hw = 2.3, W = C.walls, gap = 0.8;
    C.t = t;
    const sideLen = H - gap;                      // Länge je Südabschnitt
    const set = (p, x, z, sx, sz) => { setBox(p.m, x, Hw / 2, z, sx, Hw, sz); setBox(p.cap, x, Hw + 0.12, z, sx + 0.08, 0.24, sz + 0.08); };
    set(W.n, 0, -H + t / 2, 2 * H, t);
    set(W.sw, -(gap + sideLen / 2), H - t / 2, sideLen, t);
    set(W.se, (gap + sideLen / 2), H - t / 2, sideLen, t);
    set(W.e, H - t / 2, 0, t, 2 * H - 2 * t);
    set(W.w, -H + t / 2, 0, t, 2 * H - 2 * t);
  }
  shadowDirty = true;
  if (selected) renderDetail(selected);
}

// ---------- Boden / Territorien ----------
function buildGround(list) {
  const NR = 130, NS = 260, rimN = 8, RIM = 6;
  const pos = [], col = [], idx = [];
  const pal = ['#c4d39a', '#d2d49a', '#b8cc96', '#cfd89c', '#bccb92', '#c8d0a0'].map((h) => new THREE.Color(h));
  const border = new THREE.Color('#8f7e4c'), earth = new THREE.Color('#8a6a38'), tmp = new THREE.Color();
  const rows = [];
  for (let i = 0; i <= NR; i++) rows.push({ r: (i / NR) * R_WORLD, y: 0, rim: 0 });
  for (let i = 1; i <= rimN; i++) { const t = i / rimN; rows.push({ r: R_WORLD + t * 3.2, y: -t * RIM, rim: t }); }
  const pts = list.map((c, i) => ({ x: c.b.pos[0], z: c.b.pos[1], i }));
  for (const rw of rows) {
    for (let j = 0; j <= NS; j++) {
      const a = (j / NS) * Math.PI * 2, x = Math.cos(a) * rw.r, z = Math.sin(a) * rw.r;
      let d1 = 1e9, d2 = 1e9, k = 0;
      for (const p of pts) { const d = Math.hypot(x - p.x, z - p.z); if (d < d1) { d2 = d1; d1 = d; k = p.i; } else if (d < d2) d2 = d; }
      tmp.copy(pal[k % pal.length]);
      const n = Math.sin(x * 0.21) * Math.cos(z * 0.17) * 0.04 + Math.sin(x * 0.7 + z * 0.5) * 0.015;
      tmp.offsetHSL(0, 0, n);
      const bd = 1 - clamp((d2 - d1) / 1.8, 0, 1);       // Grenzstreifen
      tmp.lerp(border, bd * 0.55);
      if (rw.rim > 0) tmp.lerp(earth, clamp(rw.rim * 1.6, 0, 1));
      pos.push(x, rw.y, z); col.push(tmp.r, tmp.g, tmp.b);
    }
  }
  const W = NS + 1;
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < NS; j++) {
    const a = i * W + j, b = a + 1, c = a + W, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }));
  m.receiveShadow = true; scene.add(m);
  // Boden-Sockel unter dem Rand, damit von der Seite keine Lücke bleibt
  const sock = new THREE.Mesh(new THREE.CylinderGeometry(R_WORLD + 3.2, R_WORLD * 0.55, 14, 96, 1, true), mat(0x7a5c34, { side: THREE.DoubleSide }));
  sock.position.y = -RIM - 7; scene.add(sock);
  // ein paar ferne Hügel am Rand (Deko)
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2 + 0.2, r = R_WORLD - 6 - (i % 3) * 3;
    const h = new THREE.Mesh(new THREE.SphereGeometry(4 + (i % 4) * 1.2, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(i % 2 ? 0xb6c28c : 0xc2c795));
    h.scale.y = 0.45; h.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); h.receiveShadow = true; h.castShadow = true; scene.add(h);
  }
}

// ---------- Wege, Lichter, Karren ----------
function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
function conflicts(path, discs) {
  let n = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const [a, b] = [path[i], path[i + 1]], L = dist(a, b), steps = Math.max(1, Math.ceil(L));
    for (let s = 0; s <= steps; s++) {
      const x = a[0] + (b[0] - a[0]) * s / steps, z = a[1] + (b[1] - a[1]) * s / steps;
      for (const d of discs) if (Math.hypot(x - d.x, z - d.z) < d.r) { n++; break; }
    }
  }
  return n;
}
function plen(p) { let l = 0; for (let i = 0; i < p.length - 1; i++) l += dist(p[i], p[i + 1]); return l; }
function route(pa, pb, discs) {
  const cands = [[pa, pb], [pa, [pa[0], pb[1]], pb], [pa, [pb[0], pa[1]], pb]];
  for (let zm = -50; zm <= 50; zm += 6) cands.push([pa, [pa[0], zm], [pb[0], zm], pb]);
  for (let xm = -70; xm <= 70; xm += 6) cands.push([pa, [xm, pa[1]], [xm, pb[1]], pb]);
  let best = null, bs = 1e18;
  for (const c of cands) { const sc = conflicts(c, discs) * 1000 + plen(c); if (sc < bs) { bs = sc; best = c; } }
  return best;
}
function rounded(path, r0 = 4) {
  const out = [path[0]];
  for (let i = 1; i < path.length - 1; i++) {
    const A = path[i - 1], P = path[i], B = path[i + 1];
    const la = dist(A, P), lb = dist(P, B), r = Math.min(r0, la / 2.2, lb / 2.2);
    if (r < 0.2 || la < 0.01 || lb < 0.01) { out.push(P); continue; }
    const q1 = [P[0] + (A[0] - P[0]) / la * r, P[1] + (A[1] - P[1]) / la * r];
    const q2 = [P[0] + (B[0] - P[0]) / lb * r, P[1] + (B[1] - P[1]) / lb * r];
    for (let k = 0; k <= 8; k++) {
      const t = k / 8, u = 1 - t;
      out.push([u * u * q1[0] + 2 * u * t * P[0] + t * t * q2[0], u * u * q1[1] + 2 * u * t * P[1] + t * t * q2[1]]);
    }
  }
  out.push(path[path.length - 1]); return out;
}
const roads = [];
const pulseObjs = [];
function glowTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,230,150,1)'); gr.addColorStop(0.35, 'rgba(255,200,90,.55)'); gr.addColorStop(1, 'rgba(255,200,90,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
}
const GLOW = glowTex();
function sampleAt(R, u) {
  const d = clamp(u, 0, 1) * R.len;
  let lo = 0, hi = R.cum.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (R.cum[m] <= d) lo = m; else hi = m; }
  const t = (d - R.cum[lo]) / Math.max(1e-6, R.cum[hi] - R.cum[lo]);
  const a = R.pts[lo], b = R.pts[hi];
  return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, dx: b[0] - a[0], dz: b[1] - a[1] };
}
function buildRoads(list) {
  const discs = list.map((c) => ({ x: c.b.pos[0], z: c.b.pos[1], r: c.disc }));
  discs.push({ x: 0, z: 0, r: 0 });  // Platzhalter, Marktplatz zählt nicht
  discs.pop();
  const nodes = [{ hub: true, p: [0, 0] }, ...list.map((c) => ({ c, p: c.gate }))];
  // Prim ab Marktplatz
  const inT = new Set([0]), edges = [];
  while (inT.size < nodes.length) {
    let best = null;
    for (const i of inT) for (let j = 0; j < nodes.length; j++) {
      if (inT.has(j)) continue;
      const d = dist(nodes[i].p, nodes[j].p) * (i === 0 ? 0.8 : 1);
      if (!best || d < best.d) best = { i, j, d };
    }
    inT.add(best.j); edges.push(best);
  }
  const roadMat = M.weg;
  for (const e of edges) {
    const child = nodes[e.j], parent = nodes[e.i];
    // Weg vom Kind (Burgtor, Brückenende) zum Elternteil (Tor oder Marktplatz)
    const bridgeEnd = [child.c.b.pos[0], child.c.b.pos[1] + child.c.H + child.c.w + 0.4];
    const path = route(child.p, parent.p, discs);
    const full = [bridgeEnd, ...path];
    if (!parent.hub) full.push([parent.c.b.pos[0], parent.c.b.pos[1] + parent.c.H + parent.c.w + 0.4]);
    const pts = rounded(full);
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + dist(pts[i - 1], pts[i]));
    const R = { pts, cum, len: cum[cum.length - 1], child: child.c };
    roads.push(R);
    // Band
    const wd = 0.65, pos = [], ix = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
      pos.push(pts[i][0] - tz * wd, 0.06, pts[i][1] + tx * wd, pts[i][0] + tz * wd, 0.06, pts[i][1] - tx * wd);
      if (i < pts.length - 1) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(ix); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, roadMat); m.receiveShadow = true; m.position.y = 0; scene.add(m);
    // Lichter: Cashflow Kind -> Elternteil, Anzahl/Tempo nach Owner Earnings
    const oe = child.c.b.scores.owner, n = 1 + Math.round(oe / 10 * 5), v = 3 + oe * 0.9;
    for (let i = 0; i < n; i++) {
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffe08a }));
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      glow.scale.set(1.5, 1.5, 1);
      const grp = new THREE.Group(); grp.add(core, glow); scene.add(grp);
      pulseObjs.push({ R, grp, u: i / n, v: v / R.len, dir: 1, kind: 'licht' });
    }
    // Karren (Logistik, Platzhalter-Daten): Elternteil -> Kind
    for (let i = 0; i < 2; i++) {
      const cart = new THREE.Group();
      box(M.dach, 0, 0.55, 0, 1.1, 0.45, 0.65, cart); box(M.stein, 0, 0.95, 0, 0.9, 0.35, 0.55, cart);
      for (const [x, z] of [[-0.35, -0.38], [0.35, -0.38], [-0.35, 0.38], [0.35, 0.38]]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 10), M.rad); w.rotation.x = Math.PI / 2; w.position.set(x, 0.24, z); w.castShadow = true; cart.add(w);
      }
      scene.add(cart);
      pulseObjs.push({ R, grp: cart, u: (i + 0.5) / 2, v: 2.4 / R.len, dir: -1, kind: 'karren' });
    }
  }
}

// ---------- Marktplatz ----------
function buildHub() {
  const g = new THREE.Group();
  const plat = new THREE.Mesh(new THREE.CylinderGeometry(5, 5.3, 0.3, 40), M.hof); plat.position.y = 0.15; plat.receiveShadow = true; g.add(plat);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(5, 0.14, 8, 64), M.gold); ring.rotation.x = Math.PI / 2; ring.position.y = 0.32; g.add(ring);
  const bas = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.9, 0.6, 24), M.steinD); bas.position.y = 0.55; bas.castShadow = true; g.add(bas);
  const wat = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.1, 24), M.wasser); wat.position.y = 0.88; g.add(wat);
  const sau = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.6, 12), M.stein); sau.position.y = 1.4; sau.castShadow = true; g.add(sau);
  const kn = new THREE.Mesh(new THREE.SphereGeometry(0.38, 14, 10), M.gold); kn.position.y = 2.35; g.add(kn);
  // Marktstände
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4, st = new THREE.Group(); st.position.set(Math.cos(a) * 3.7, 0, Math.sin(a) * 3.7); st.rotation.y = -a;
    box(M.holz, 0, 0.5, 0, 1.2, 0.8, 0.7, st);
    const dach = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 1.0), i % 2 ? M.dach : M.streifen); dach.position.y = 1.5; dach.rotation.z = 0.12; dach.castShadow = true; st.add(dach);
    for (const x of [-0.65, 0.65]) box(M.holz, x, 0.8, 0.4, 0.07, 1.4, 0.07, st);
    g.add(st);
  }
  const lab = labelSprite('Marktplatz', 'Knotenpunkt der Wege'); lab.position.set(0, 5.6, 0); g.add(lab);
  scene.add(g);
}

// ---------- Aufbau ----------
for (const b of data.burgen) castles.push(buildCastle(b));
buildGround(castles);
buildRoads(castles);
buildHub();
updateWalls();

// Liste unten
const byId = Object.fromEntries(castles.map((c) => [c.b.id, c]));
$('liste').innerHTML = castles.map((c) => `<button data-id="${c.b.id}">${c.b.name}</button>`).join('');
$('liste').addEventListener('click', (e) => { const id = e.target.dataset && e.target.dataset.id; if (id) select(id); });

const KULISSEN = data.kulissen || [];
const KUL_KURZ = { 'alte-burg': 'Alte Burg', burggraben: 'Burggraben', maeander: 'Mäander', labyrinth: 'Labyrinth' };
let aktuelleKulisse = data.kulisse_start || (KULISSEN[0] && KULISSEN[0].id);
function setKulisse(id) {
  const k = KULISSEN.find((x) => x.id === id) || KULISSEN[0];
  if (!k) return;
  aktuelleKulisse = k.id;
  document.body.style.backgroundImage = `url(${k.datei})`;
  document.body.style.backgroundSize = 'cover';
  document.body.style.backgroundPosition = 'center 35%';
  for (const bt of document.querySelectorAll('#kulisseBtns button')) bt.classList.toggle('sel', bt.dataset.kul === k.id);
}
if ($('kulisseBtns')) {
  $('kulisseBtns').innerHTML = KULISSEN.map((k) => `<button data-kul="${k.id}">${KUL_KURZ[k.id] || k.name}</button>`).join('');
  $('kulisseBtns').addEventListener('click', (e) => { const id = e.target.dataset && e.target.dataset.kul; if (id) setKulisse(id); });
  setKulisse(aktuelleKulisse);
}

// ---------- Auswahl ----------

function renderDetail(id) {
  const C = byId[id], b = C.b, d = $('detail');
  const wallPct = Math.round(C.t / 1.8 * 100);
  let info = '';
  if (b.belege) {
    const n = Object.values(b.belege).reduce((a, x) => a + x.stellen, 0);
    info = `Fundstellen im Bewertungsbogen: ${n}${b.belegjahre ? ' (Jahre ' + b.belegjahre[0] + '–' + b.belegjahre[1] + ')' : ''}. Der Wert ist die Belegdichte (Zahl und Stärke der Fundstellen), keine Qualitätsnote.`;
  } else info = '';
  const kul = (data.kulissen || []).find((x) => x.id === b.kulisse);
  const kulTxt = kul ? `Kulisse: ${kul.name} (KI-Vision Alfter, Maße angenommen).` : '';
  d.innerHTML = `<h2>${b.name}<button class="toggle" id="detZu" style="all:unset;cursor:pointer;color:#b8902f;font-size:12px;border:1px solid #b8902f;border-radius:6px;padding:1px 7px">schließen</button></h2>
   <div class="art">${b.art} · Werte = Belegdichte, keine Qualitätsnote</div>
   ${KRIT.map((k) => `<div class="zeile"><span class="n">${k.name}</span><span class="bar"><i style="width:${b.scores[k.key] * 10}%"></i></span><span class="w">${b.scores[k.key].toFixed(1)}</span><small>${FRAGE[k.key]} → ${ABB[k.key][0]}</small></div>`).join('')}
   <div class="hinweis">Mauerstärke ${year}: ${wallPct} % des Maximums (Modellannahme zu einbehaltenen Gewinnen).<br>${info}${kulTxt ? '<br>' + kulTxt : ''}<br>Recherchehilfe, keine Anlageberatung.<br><a href="wiki/#burg-${b.id}">Fundstellen im Warren-Wiki</a> · <a href="wiki/#belegdichte">Was ist Belegdichte?</a> · <a href="wiki/#bot">Büffet-Bot</a></div>`;
  d.style.display = 'block';
  $('detZu').onclick = () => select(null);
}
function select(id) {
  for (const c of castles) c.sel.visible = false;
  for (const bt of $('liste').querySelectorAll('button')) bt.classList.toggle('sel', bt.dataset.id === id);
  selected = id;
  if (!id) { $('detail').style.display = 'none'; return; }
  const C = byId[id]; C.sel.visible = true; renderDetail(id);
  if (C.b.kulisse) setKulisse(C.b.kulisse);
  const from = { t: camera.position.clone(), g: controls.target.clone() };
  const gt = new THREE.Vector3(C.b.pos[0], 7, C.b.pos[1] + 2);
  const ct = new THREE.Vector3(C.b.pos[0] + 8, 26, C.b.pos[1] + 46);
  tween = { t0: performance.now(), dur: 1100, from, gt, ct };
}
let down = null;
canvas.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
canvas.addEventListener('pointerup', (e) => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
  const r = canvas.getBoundingClientRect(), ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  const rc = new THREE.Raycaster(); rc.setFromCamera(ndc, camera);
  const hits = rc.intersectObjects(pickables, false);
  // Hanffeld hat Vorrang vor der unsichtbaren Treffer-Fläche der Burg (visible: false)
  const hi = hits.findIndex((h) => h.object.userData.hanf);
  if (hi >= 0 && hits.slice(0, hi).every((h) => h.object.material && h.object.material.visible === false)) { openHanf(); return; }
  const hit = hits[0];
  select(hit ? hit.object.userData.cid : null);
});
canvas.addEventListener('pointermove', (e) => {
  const r = canvas.getBoundingClientRect(), ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  const rc = new THREE.Raycaster(); rc.setFromCamera(ndc, camera);
  canvas.style.cursor = rc.intersectObjects(pickables, false)[0] ? 'pointer' : 'default';
});

// ---------- Jahr / Abspielen ----------
function setYear(y) { year = clamp(Math.round(y), Y0, Y1); $('jahr').textContent = year; $('jahrReg').value = year; updateWalls(); }
$('jahrReg').addEventListener('input', (e) => { playing = false; $('play').textContent = '▶ Jahre abspielen'; setYear(+e.target.value); });
let playing = false, playT0 = 0;
$('play').onclick = () => {
  playing = !playing; $('play').textContent = playing ? '❚❚ Pause' : '▶ Jahre abspielen';
  if (playing) { if (year >= Y1) setYear(Y0); playT0 = performance.now() - (year - Y0) / (Y1 - Y0) * 14000; }
};
let showRoads = true;
$('pulsChk').addEventListener('change', (e) => { showRoads = e.target.checked; for (const p of pulseObjs) p.grp.visible = showRoads; });

// ---------- Schleife ----------
function resize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();
const clock = new THREE.Clock();
let frames = 0;
function frame() {
  const dt = Math.min(clock.getDelta(), 0.1), t = clock.elapsedTime;
  if (playing) {
    const y = Y0 + (performance.now() - playT0) / 14000 * (Y1 - Y0);
    if (y >= Y1) { setYear(Y1); playing = false; $('play').textContent = '▶ Jahre abspielen'; } else if (Math.round(y) !== year) setYear(y);
  }
  if (tween) {
    const k = clamp((performance.now() - tween.t0) / tween.dur, 0, 1), e = k * k * (3 - 2 * k);
    camera.position.lerpVectors(tween.from.t, tween.ct, e); controls.target.lerpVectors(tween.from.g, tween.gt, e);
    if (k >= 1) tween = null;
  }
  // Wasser
  for (const C of castles) for (const m of C.waters) {
    const a = m.geometry.attributes.position, base = m.userData.base;
    for (let i = 0; i < a.count; i++) {
      const x = base[i * 3] + m.userData.cx, z = base[i * 3 + 2] + m.userData.cz;
      a.array[i * 3 + 1] = Math.sin(x * 1.3 + t * 1.8) * C.amp * 0.55 + Math.cos(z * 1.7 - t * 1.4 + x * 0.4) * C.amp * 0.45;
    }
    a.needsUpdate = true;
  }
  for (const f of flutter) f.g.rotation.y = Math.sin(t * 2.2 + f.ph) * 0.35;
  for (const C of castles) if (C.sel.visible) C.sel.material.opacity = 0.55 + 0.4 * Math.sin(t * 3);
  // Lichter und Karren
  if (showRoads) for (const p of pulseObjs) {
    p.u += p.v * dt; if (p.u > 1) p.u -= 1;
    const uu = p.dir > 0 ? p.u : 1 - p.u, s = sampleAt(p.R, uu);
    if (p.kind === 'licht') { p.grp.position.set(s.x, 0.55, s.z); const pulse = 1 + 0.25 * Math.sin(t * 6 + p.R.len); p.grp.children[1].scale.set(1.5 * pulse, 1.5 * pulse, 1); }
    else { p.grp.position.set(s.x, 0.04, s.z); p.grp.rotation.y = Math.atan2(-s.dz, s.dx) * (p.dir > 0 ? 1 : 1) + (p.dir > 0 ? 0 : Math.PI); }
  }
  if (shadowDirty || frames < 3) { renderer.shadowMap.needsUpdate = true; shadowDirty = false; }
  controls.update(); renderer.render(scene, camera); frames++;
  requestAnimationFrame(frame);
}
frame();
{ const q = new URLSearchParams(location.search).get('burg'); if (q && byId[q]) setTimeout(() => select(q), 600); }
window.__app = { select, setYear, errors, castles: castles.length, get frames() { return frames; }, ready: true };

// ---------- Hanf-Panel (Weg 1: eigene Seite panel/hanf.html im Overlay) ----------
const hanfOverlay = $('hanfOverlay'), hanfZu = $('hanfZu');
let hanfVorher = null;
function openHanf() {
  if (!hanfOverlay.hidden) return;
  hanfVorher = document.activeElement;
  hanfOverlay.hidden = false; hanfZu.focus();
}
function closeHanf() {
  if (hanfOverlay.hidden) return;
  hanfOverlay.hidden = true;
  if (hanfVorher && hanfVorher.focus) hanfVorher.focus();
}
hanfZu.onclick = closeHanf;
hanfOverlay.addEventListener('click', (e) => { if (e.target === hanfOverlay) closeHanf(); });
window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeHanf(); });
