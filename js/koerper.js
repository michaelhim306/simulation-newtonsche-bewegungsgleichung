/* =====================================================================
   KÖRPER
   Zeichnungen von Ball, Fußball und Eisstock, für Szene und Knöpfe
   ===================================================================== */

/* Ecken eines Ikosaeders: dort sitzen die schwarzen Fünfecke des Fußballs */
const IKO = (() => {
  const g = (1 + Math.sqrt(5)) / 2, l = Math.hypot(1, g), e = [];
  for (const a of [-1, 1]) for (const c of [-g, g]) e.push([0, a, c], [a, c, 0], [c, 0, a]);
  return e.map((p) => p.map((v) => v / l));
})();
const drehe = (p, achse, w) => {
  const [x, y, z] = achse, c = Math.cos(w), s = Math.sin(w), d = (p[0] * x + p[1] * y + p[2] * z) * (1 - c);
  return [p[0] * c + (y * p[2] - z * p[1]) * s + x * d, p[1] * c + (z * p[0] - x * p[2]) * s + y * d, p[2] * c + (x * p[1] - y * p[0]) * s + z * d];
};

/* drehung: Funktion Punkt → gedrehter Punkt (der Ball rollt) */
function fussballBild(cx, cy, r, neigung, farbe, drehung) {
  const sin = Math.sin(neigung), cos = Math.cos(neigung), ecken = IKO.map(drehung);
  const vorn = (n) => n[2] * sin - n[1] * cos;
  const ort = (n) => {
    let u = n[0], v = n[1] * sin + n[2] * cos;
    if (vorn(n) < 0) { const h = Math.hypot(u, v) || 1; u /= h; v /= h; }
    return (cx + r * u).toFixed(1) + ' ' + (cy - r * v).toFixed(1);
  };
  const ecke = (a, b) => { const p = a.map((v, i) => (2 * v + b[i]) / 3), h = Math.hypot(...p); return p.map((v) => v / h); };
  const L = FARBE_LINIE, d = Math.max(1, r * 0.09);
  let aus = `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${farbe}"/>`;
  ecken.forEach((a, i) => {
    const nachbarn = ecken.filter((b, j) => j !== i && a[0] * b[0] + a[1] * b[1] + a[2] * b[2] > 0.3);
    /* Nachbarn im Kreis sortieren */
    const h = nachbarn[0], q = [a[1] * h[2] - a[2] * h[1], a[2] * h[0] - a[0] * h[2], a[0] * h[1] - a[1] * h[0]];
    const p0 = [q[1] * a[2] - q[2] * a[1], q[2] * a[0] - q[0] * a[2], q[0] * a[1] - q[1] * a[0]];
    const sk = (m, n) => m[0] * n[0] + m[1] * n[1] + m[2] * n[2];
    nachbarn.sort((m, n) => Math.atan2(sk(m, q), sk(m, p0)) - Math.atan2(sk(n, q), sk(n, p0)));
    const fuenf = nachbarn.map((b) => ecke(a, b));
    if (fuenf.some((p) => vorn(p) > 0)) aus += `<path d="M${fuenf.map(ort).join('L')}Z" fill="${L}" stroke="${L}" stroke-width="${(d * 0.5).toFixed(1)}"/>`;
    ecken.forEach((b, j) => {
      if (j < i || !nachbarn.includes(b)) return;
      const p = ecke(a, b), s = ecke(b, a);
      if (vorn(p) > 0 && vorn(s) > 0) aus += `<path d="M${ort(p)}L${ort(s)}" fill="none" stroke="${L}" stroke-width="${d.toFixed(1)}"/>`;
    });
  });
  return aus + `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${L}" stroke-width="${Math.min(2.2, r * 0.16).toFixed(1)}"/>`;
}

/* bild: Projektion (x, y, z) → Bildpunkt, R = Radius der Laufplatte */
function eisstockBild(bild, x, y, R, farbe, strich = 2) {
  const L = FARBE_LINIE, f1 = (v) => v.toFixed(1);
  const ring = (r, z) => 'M' + Array.from({ length: 24 }, (_, i) => { const w = i * Math.PI / 12, p = bild(x + r * Math.cos(w), y + r * Math.sin(w), z); return f1(p[0]) + ' ' + f1(p[1]); }).join('L') + 'Z';
  let aus = '';
  const scheibe = (r0, z0, r1, z1, seite, oben) => {
    const deckel = ring(r1, z1), koerper = ring(r0, z0) + ring((r0 + r1) / 2, (z0 + z1) / 2) + deckel;
    aus += `<path d="${koerper}" fill="${L}" stroke="${L}" stroke-width="${strich * 2}"/><path d="${koerper}" fill="${seite}"/><path d="${deckel}" fill="${oben}" stroke="${L}" stroke-width="${strich * 0.7}"/>`;
  };
  scheibe(R, 0, R, R * 0.16, '#4A4A4A', '#6A6A6A');                                      // Laufplatte
  scheibe(R * 0.93, R * 0.18, R * 0.93, R * 0.42, mischeFarbe(farbe, L, 0.25), farbe);   // Stockkörper
  scheibe(R * 0.5, R * 0.44, R * 0.3, R * 0.62, '#9A9A9A', '#C9C9C9');                    // Halterung
  /* Stiel und Griff: leicht geneigt, als dicke Linien */
  const stiel = (von, bis, r, f) => {
    const [p, q, rand] = [von, bis, null].map((z) => z === null ? bild(x + r, y, R * von) : bild(x - R * 0.16 * (z - 0.6), y, R * z));
    const dicke = 2 * Math.abs(rand[0] - bild(x, y, R * von)[0]), d = `M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}`;
    aus += `<path d="${d}" fill="none" stroke="${L}" stroke-width="${f1(dicke + strich * 2)}"/><path d="${d}" fill="none" stroke="${f}" stroke-width="${f1(dicke)}"/>`;
  };
  stiel(0.62, 1.7, R * 0.12, '#D9D9D9');
  stiel(1.7, 2.3, R * 0.16, '#5A5A5A');
  return aus;
}

/* Bild für die Knöpfe. faktor2: rechte Hälfte in anderer Farbe (variabel) */
let halbNr = 0;
function koerperIcon(kontext, faktor, faktor2) {
  const zeichne = (f) => {
    const farbe = koerperFarbe(kontext, f), art = KONTEXTE[kontext].koerper;
    if (art === 'fussball') return fussballBild(14, 14, 12, 1.1, farbe, (p) => drehe(p, [1, 0, 0], 0.25));
    if (art === 'eisstock') return eisstockBild((x, y, z) => [14 + 12 * x, 20 - 12 * (y * 0.5 + z * 0.72)], 0, 0, 1, farbe, 0.8);
    return `<circle cx="14" cy="14" r="12" fill="${farbe}" stroke="currentColor" stroke-width="2"/><circle cx="10" cy="10" r="3" fill="#FFFFFF" opacity="0.75"/>`;
  };
  let inhalt = zeichne(faktor);
  if (faktor2) {
    const id = 'halb' + (++halbNr);
    inhalt += `<clipPath id="${id}"><path d="M14 -4h20v36h-20Z"/></clipPath><g clip-path="url(#${id})">${zeichne(faktor2)}</g>`;
    if (KONTEXTE[kontext].koerper === 'ball') inhalt += '<path d="M14 2v24" stroke="currentColor" stroke-width="2"/>';
  }
  return `<svg viewBox="-1 -1 30 30" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${inhalt}</svg>`;
}
