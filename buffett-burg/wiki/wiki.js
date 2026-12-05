// Warren-Wiki & Büffet-Bot · rein clientseitig (BM25), keine Server-/KI-Aufrufe
(async function () {
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const errors = []; window.addEventListener('error', (e) => errors.push(String(e.message)));
  const [P, W, C] = await Promise.all([
    fetch('daten/passagen.json').then((r) => r.json()),
    fetch('daten/wiki.json').then((r) => r.json()),
    fetch('../daten/castles.json').then((r) => r.json()),
  ]);
  const KR = Object.fromEntries(W.kriterien.map((k) => [k.key, k]));
  const BU = Object.fromEntries(W.burgen.map((b) => [b.id, b]));
  $('anzahl').textContent = P.length;
  const COLL = 'https://12mv2.com/wp-content/uploads/2023/05/web_v31.pdf';

  // ---------- Suche (BM25) ----------
  const fold = (s) => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
  const STOP = new Set('the a an of and or to in is are was were be it that this for on with as by at from we our you i he she they what who why how when which do does did ist sind war der die das den dem des ein eine einen einem und oder zu in im am an auf mit von vom fuer als bei aus wie was wer wen wem warum wann welche welcher welches nach nur noch schon auch ich du er sie es wir ihr haben hat hast hatte kann koennen man mir mich dich uns the not no but if so than then there their them his her its has have had will would can could should may might must über ueber ein einer'.split(' '));
  const stem = (w) => w.replace(/(ies)$/, 'y').replace(/(ing|ed|es|s|en|er|e|n)$/, (m) => (w.length > m.length + 3 ? '' : m));
  const tok = (s) => fold(s).split(/[^a-z0-9]+/).filter((w) => w && w.length > 1 && !STOP.has(w)).map(stem);
  // Glossar Deutsch -> Englisch (Suchbegriffe), zusätzlich Kriterium/Burg-Absicht
  const GL = [
    [/burggraben|graben|wettbewerbsvorteil|moat|schutzwall/, 'moat economic castle competitive advantage franchise', 'moat', /moat|economic castle|competitive advantage/i],
    [/kompetenz|circle|verstehe|verstehen|kenne|kenntnis/, 'circle competence understand business', 'kompetenz', /circle of competence|understand/i],
    [/management|manager|fuehrung|kapitalallokation|kapitalverteilung|vorstand|ceo/, 'management managers capital allocation integrity', 'management', /capital allocation|managers?\b|integrity/i],
    [/owner|eigentuemergewinn|eigentuemer|cash ?flow/, 'owner earnings retained earnings cash', 'owner', /owner earnings|retained earnings|owner-earnings/i],
    [/innerer wert|inneren wert|intrinsic|buchwert|bewertung|wert/, 'intrinsic value book value', 'wert', /intrinsic value|book value/i],
    [/sicherheitsmarge|margin|sicherheitspuffer/, 'margin safety', 'marge', /margin of safety/i],
    [/mr\.? ?market/, 'mr market quotations', 'market', /mr\. market|market quotations/i],
    [/marktlaune|schwankung|volatil|marktstimmung|gier|angst|boerse/, 'market fluctuations quotations fearful greedy volatility', 'market', /fluctuations|fearful|greedy|volatility/i],
    [/langfrist|haltedauer|halten|jahrzehnt|ewig|dauer/, 'forever holding period long term permanent', 'lang', /forever|holding period|permanent|long-term/i],
    [/schulden|verschuldung|kredit|fremdkapital|leverage|geliehen/, 'debt borrowed money leverage borrowing', 'schulden', /borrowed money|debt|leverage|borrowing/i],
    [/float|versicherung|praemie|schaden/, 'float insurance underwriting premiums', 'burg:versicherung-float', /\bfloat\b/i],
    [/coca|coke|cola/, 'coca cola coke', 'burg:coca-cola', /coca-cola|\bcoke\b/i],
    [/zeitung|presse|newspaper|buffalo|washington post/, 'newspaper buffalo news washington post', 'burg:zeitungen', /newspaper|buffalo|washington post/i],
    [/gewinn|ertrag|earnings/, 'earnings', null, null],
  ];
  const docs = P.map((p) => {
    const tags = [].concat(p.k.map((k) => KR[k].name + ' ' + KR[k].de), p.b.map((b) => BU[b].name)).join(' ');
    const text = p.t + ' ' + (p.de || '');
    const toks = tok(text);
    const tf = new Map(); toks.forEach((t) => tf.set(t, (tf.get(t) || 0) + 1));
    return { tf, len: toks.length };
  });
  const N = docs.length, avg = docs.reduce((a, d) => a + d.len, 0) / N;
  const df = new Map(); docs.forEach((d) => d.tf.forEach((_, t) => df.set(t, (df.get(t) || 0) + 1)));
  const idf = (t) => Math.log(1 + (N - (df.get(t) || 0) + 0.5) / ((df.get(t) || 0) + 0.5));
  function search(q) {
    const f = fold(q);
    let extra = '', crit = new Set(), burg = new Set();
    const keys = [];
    for (const [re, en, tag, kp] of GL) if (re.test(f)) { extra += ' ' + en; if (kp) keys.push(kp); if (tag) (tag.startsWith('burg:') ? burg.add(tag.slice(5)) : crit.add(tag)); }
    const qt = Array.from(new Set(tok(q + ' ' + extra)));
    const scores = docs.map((d, i) => {
      let s = 0;
      for (const t of qt) { const f1 = d.tf.get(t); if (!f1) continue; s += idf(t) * (f1 * 2.2) / (f1 + 1.2 * (0.25 + 0.75 * d.len / avg)); }
      if (s > 0) {
        const p = P[i];
        if (p.g) s *= 1.8;
        if (keys.length && keys.some((kp) => kp.test(p.t))) s *= 1.8;
        if (p.k.some((k) => crit.has(k))) s *= 1.35;
        if (p.b.some((b) => burg.has(b))) s *= 1.25;
        if (/^[A-Z"]/.test(p.t) === false) s *= 0.85;
      }
      return [s, i];
    }).filter((x) => x[0] > 0).sort((a, b) => b[0] - a[0]);
    const out = [], pages = new Set();
    for (const [s, i] of scores) { if (pages.has(P[i].s)) continue; pages.add(P[i].s); out.push(i); if (out.length >= 3) break; }
    return { hits: out, crit: Array.from(crit), burg: Array.from(burg) };
  }

  // ---------- Darstellung ----------
  function fund(p) {
    const d = el('div', 'fund');
    const bq = el('blockquote', null, '„' + p.t + '“'); d.appendChild(bq);
    if (p.de) d.appendChild(el('div', 'de', 'Sinngemäß: ' + p.de));
    const m = el('div', 'meta');
    if (p.g) { const g = el('span', 'chip g', 'geprüft'); m.appendChild(g); }
    p.k.slice(0, 2).forEach((k) => { const c = el('a', 'chip', KR[k].name); c.href = '#krit-' + k; m.appendChild(c); });
    m.appendChild(document.createTextNode(' ' + p.d + (p.d.indexOf(String(p.j)) < 0 ? ' (' + p.j + ')' : '') + ', S. ' + p.s + ' der Sammlung · '));
    if (p.u) { const a = el('a', null, 'Originalbrief'); a.href = p.u; a.target = '_blank'; a.rel = 'noopener'; m.appendChild(a); m.appendChild(document.createTextNode(' · ')); }
    const a2 = el('a', null, 'Sammlung (PDF)'); a2.href = COLL + '#page=' + p.s; a2.target = '_blank'; a2.rel = 'noopener'; m.appendChild(a2);
    d.appendChild(m); return d;
  }
  const chat = $('chat');
  function msg(cls) { const m = el('div', 'msg ' + cls); chat.appendChild(m); return m; }
  function scrollEnd() { chat.scrollTop = chat.scrollHeight; }
  function critLink(k) { const a = el('a', null, KR[k].name); a.href = '#krit-' + k; a.onclick = () => openCard('krit-' + k); return a; }
  function openCard(id) { const d = $(id); if (d) d.open = true; }

  function antwort(q) {
    const m = msg('bot');
    const f = fold(q);
    if (/kauf|verkauf|verkaufe|kaufe|buy|sell|prognose|kursziel|empfehl|soll ich|lohnt sich|investier/.test(f) && !/kriter|pruef/.test(f)) {
      m.appendChild(el('p', null, 'Dazu gebe ich bewusst keine Empfehlung und keine Prognose, ich bin nur eine Recherchehilfe. Wenn du magst, zeige ich dir, wie Buffett Geschäfte beschreibt: Probiere eine der neun Kriterien-Fragen, zum Beispiel „Wie prüfe ich ein Unternehmen mit den neun Kompass-Kriterien?“.'));
      scrollEnd(); return;
    }
    if (/neun|9 |kriterien|kompass|checkliste|pruefe|pruefen/.test(f) && /kriter|kompass|neun|checkliste|pruef/.test(f)) {
      m.appendChild(el('p', null, 'Gern! Mit dem Buffett-Kompass stellst du neun Fragen, je eine pro Kriterium. Jede Frage hat in der Burg ein Bild, und zu jedem Kriterium findest du unten im Wiki Fundstellen:'));
      const ul = el('ul'); W.kriterien.forEach((k, i) => { const li = el('li'); li.appendChild(critLink(k.key)); li.appendChild(document.createTextNode(': ' + k.frage)); ul.appendChild(li); }); m.appendChild(ul);
      const best = P.filter((p) => p.g && p.k.length).slice(0, 0);
      const ex = P.find((p) => p.g && p.k.includes('moat'));
      if (ex) { m.appendChild(el('p', null, 'Ein Beispiel zum Einstieg (Kriterium Burggraben):')); m.appendChild(fund(ex)); }
      m.appendChild(el('p', 'hinweis', 'Die Fragen sind eine Denkhilfe zum Verstehen, kein Urteil über ein Unternehmen.'));
      scrollEnd(); return;
    }
    const r = search(q);
    if (!r.hits.length) {
      m.appendChild(el('p', null, 'Dazu habe ich im Index keine passende Fundstelle gefunden. Versuch es mit einem Stichwort wie Burggraben, Float, Mr. Market, Sicherheitsmarge, Schulden, Coca-Cola oder Zeitungen, oder frag auf Englisch (zum Beispiel „moat“).'));
      scrollEnd(); return;
    }
    const first = P[r.hits[0]];
    const ks = r.crit.length ? r.crit : first.k;
    const p1 = el('p');
    if (ks.length) { p1.appendChild(document.createTextNode('Das berührt vor allem das Kriterium ')); p1.appendChild(critLink(ks[0])); p1.appendChild(document.createTextNode(' („' + KR[ks[0]].frage + '“). ')); }
    if (r.burg.length) { const b = el('a', null, BU[r.burg[0]].name); b.href = '#burg-' + r.burg[0]; b.onclick = () => openCard('burg-' + r.burg[0]); p1.appendChild(document.createTextNode('Dazu passt die Burg ')); p1.appendChild(b); p1.appendChild(document.createTextNode('. ')); }
    p1.appendChild(document.createTextNode('Hier die besten Fundstellen:'));
    m.appendChild(p1);
    r.hits.forEach((i) => m.appendChild(fund(P[i])));
    m.appendChild(el('p', 'hinweis', 'Kurzauszüge im englischen Original. Recherchehilfe, keine Anlageberatung.'));
    scrollEnd();
  }
  function frage(q) {
    q = q.trim(); if (!q) return;
    const u = msg('user'); u.textContent = q;
    antwort(q);
  }
  window.__bot = { frage, errors, get n() { return P.length; }, search };
  $('form').addEventListener('submit', (e) => { e.preventDefault(); const i = $('frage'); frage(i.value); i.value = ''; });
  W.startfragen.forEach((q) => { const b = el('button', null, q); b.type = 'button'; b.onclick = () => { location.hash = '#bot'; frage(q); }; $('start').appendChild(b); });
  function askBtn(text, q) { const b = el('button', 'mehr', text); b.type = 'button'; b.onclick = () => { location.hash = '#bot'; frage(q); }; return b; }

  // ---------- Kriterien ----------
  const Bs = C.burgen;
  function werte(keyList, highlight) {
    const g = el('div', 'werte');
    keyList.forEach(([label, v]) => { g.appendChild(el('span', null, label)); const b = el('span', 'bar'); const i = el('i'); i.style.width = v * 10 + '%'; b.appendChild(i); g.appendChild(b); g.appendChild(el('span', null, v.toFixed(1))); });
    return g;
  }
  W.kriterien.forEach((k, n) => {
    const d = el('details', 'karte'); d.id = 'krit-' + k.key;
    const s = el('summary', null, (n + 1) + '. ' + k.name); s.appendChild(el('small', null, k.de)); d.appendChild(s);
    d.appendChild(el('p', null, k.text));
    d.appendChild(el('p', 'wer', 'Leitfrage: ' + k.frage));
    d.appendChild(el('p', 'wer', 'Bild in der Burg: ' + k.bild));
    d.appendChild(el('p', 'wer', 'Belegdichte der drei Burgen:'));
    d.appendChild(werte(Bs.map((b) => [b.name, b.scores[k.key]])));
    const list = P.filter((p) => p.k.includes(k.key)).sort((a, b) => (b.g - a.g) || (a.j - b.j));
    const box = el('div'); d.appendChild(box);
    let shown = 0;
    const more = el('button', 'mehr', 'Fundstellen zeigen');
    more.type = 'button'; more.onclick = () => { list.slice(shown, shown + 4).forEach((p) => box.appendChild(fund(p))); shown += 4; more.textContent = 'Weitere Fundstellen (' + Math.max(0, list.length - shown) + ' übrig)'; if (shown >= list.length) more.remove(); };
    d.appendChild(more); d.appendChild(document.createTextNode(' ')); d.appendChild(askBtn('Den Bot dazu fragen', k.frage + ' ' + k.name));
    $('kritListe').appendChild(d);
  });

  // ---------- Burgen ----------
  Bs.forEach((b) => {
    const meta = BU[b.id];
    const d = el('details', 'karte'); d.id = 'burg-' + b.id;
    const s = el('summary', null, meta.name); s.appendChild(el('small', null, meta.art)); d.appendChild(s);
    d.appendChild(el('p', null, meta.text));
    const n = Object.values(b.belege).reduce((a, x) => a + x.stellen, 0);
    d.appendChild(el('p', 'wer', 'Fundstellen im Bewertungsbogen: ' + n + (b.belegjahre ? ' (Jahre ' + b.belegjahre[0] + '–' + b.belegjahre[1] + ')' : '') + '. Werte = Belegdichte, keine Qualitätsnote.'));
    d.appendChild(werte(C.kriterien.map((k) => [k.name, b.scores[k.key]])));
    const list = P.filter((p) => p.b.includes(b.id) && p.k.length).sort((a, b2) => (b2.g - a.g) || (a.j - b2.j));
    const box = el('div'); d.appendChild(box); let shown = 0;
    const more = el('button', 'mehr', 'Fundstellen zeigen');
    more.type = 'button'; more.onclick = () => { list.slice(shown, shown + 4).forEach((p) => box.appendChild(fund(p))); shown += 4; more.textContent = 'Weitere Fundstellen (' + Math.max(0, list.length - shown) + ' übrig)'; if (shown >= list.length) more.remove(); };
    d.appendChild(more); d.appendChild(document.createTextNode(' '));
    const a = el('a', 'chip', 'Burg ansehen'); a.href = '../?burg=' + b.id; d.appendChild(a);
    d.appendChild(askBtn('Den Bot dazu fragen', meta.name));
    $('burgListe').appendChild(d);
  });

  // ---------- Lernpfad ----------
  W.lernpfad.forEach((l) => {
    const li = el('li'); li.appendChild(el('b', null, l.titel));
    li.appendChild(el('span', 'ziel', 'Lernziel: ' + l.ziel));
    li.appendChild(el('span', 'ziel', 'Leitfrage: ' + l.frage));
    li.appendChild(askBtn('Leitfrage dem Bot stellen', l.frage));
    $('lernListe').appendChild(li);
  });
  // Sprung zu Ankern öffnet Karte
  function hashOpen() { const id = location.hash.slice(1); if (id && $(id) && $(id).tagName === 'DETAILS') $(id).open = true; }
  window.addEventListener('hashchange', hashOpen); hashOpen();
  window.__bot.ready = true;
})();
