/* =====================================================================
   SZENE
   Zeichnet den Tisch räumlich als SVG. Die Kamera schwenkt stufenlos
   zwischen schräger Ansicht (0) und exakter Draufsicht (1).
   ===================================================================== */

/* Zahl mit Komma, gerundet auf höchstens so viele Nachkommastellen */
function zahl(v, stellen = 2) {
  return String(Number(v.toFixed(stellen))).replace('.', ',');
}

/* Meter auf dem Tisch pro 1 m/s. Sehr lange Pfeile werden alle gemeinsam
   verkleinert, damit sie ins Bild passen. */
function pfeilLaenge(b, draufsicht) {
  const fest = b.ort(Math.min(b.zeitNachZone, b.zeitEnde));
  const platzY = TISCH_HINTEN + 0.03 + 0.13 * (1 - draufsicht) - fest[1], platzX = TISCH_RECHTS - 0.02 - fest[0];
  return Math.max(0.03, Math.min(PFEIL_LAENGE, platzY / b.vEnd.y, platzX / Math.max(b.vEnd.x, b.v0)));
}

/* Gestrecktes Schussbein, von der Schuhspitze nach hinten: [a, q, Höhe, Radius, Material ab hier] in Schuhlängen */
const BEIN_FORM = [
  [-0.74, 0, 0.24, 0.15, 'stutzen'], [-1.0, -0.02, 0.36, 0.16, 'stutzen'], [-1.4, -0.06, 0.52, 0.225, 'stutzen'],
  [-1.62, -0.09, 0.6, 0.22, 'streifen'], [-1.7, -0.1, 0.63, 0.215, 'stutzen'], [-1.78, -0.11, 0.66, 0.2, 'haut'],
  [-1.98, -0.15, 0.76, 0.205, 'haut'], [-2.2, -0.23, 0.82, 0.265, 'streifen'], [-2.27, -0.255, 0.835, 0.27, 'hose'], [-2.8, -0.46, 0.94, 0.315, 'hose']
];

function mischeFarbe(a, b, k) {
  const teile = (f) => [1, 3, 5].map((i) => parseInt(f.slice(i, i + 2), 16));
  const p = teile(a), q = teile(b);
  return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join('');
}

/* leicht = hell, schwer = dunkel (jede Verdopplung ist ein gleich großer Schritt) */
function koerperFarbe(kontext, faktor) {
  const { farbeLeicht, farbeSchwer } = KONTEXTE[kontext];
  const k = Math.log(faktor) / Math.log(MASSE_VARIABEL_MAX / MASSE_VARIABEL_MIN);
  return mischeFarbe(farbeLeicht, farbeSchwer, Math.max(0, Math.min(1, k)));
}

/* b = Ergebnis von berechneBewegung, e = Einstellungen und Einblendungen,
   kamera und format: siehe kamera.js */
function zeichneSzene(b, e, kamera, format) {
  const teile = [];
  const LINIE = FARBE_LINIE, WEISS = '#FFFFFF', R = b.k.radius;

  /* ----- Kamera ----- */
  const neigung = (46 + 44 * e.draufsicht) * Math.PI / 180;
  const fluchtung = (1 - e.draufsicht) / 2.3;
  const massstab = kamera.massstab;
  const sin = Math.sin(neigung), cos = Math.cos(neigung);
  function bild(x, y, z) {
    const u = x - kamera.x, w = y - kamera.y;
    const tiefe = 1 + fluchtung * (w * cos - z * sin);
    return [format.breite / 2 + massstab * u / tiefe, format.hoehe / 2 - massstab * (w * sin + z * cos) / tiefe, tiefe];
  }

  /* ----- Zeichenhilfen ----- */
  const f1 = (v) => v.toFixed(1);
  const punkt = (p) => { const q = bild(p[0], p[1], p[2] || 0); return f1(q[0]) + ' ' + f1(q[1]); };
  const linie = (pp) => 'M' + pp.map(punkt).join('L');
  function pfad(d, fuellung, rand, breite, extra) {
    teile.push(`<path d="${d}" fill="${fuellung || 'none'}" stroke="${rand || 'none'}" stroke-width="${breite || 0}" ${extra || ''}/>`);
  }
  const flaeche = (pp, fuellung, rand, breite, extra) => pfad(linie(pp) + 'Z', fuellung, rand, breite, extra);
  function kreis(x, y, r, fuellung, rand, breite, extra) {
    teile.push(`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${fuellung}" stroke="${rand || 'none'}" stroke-width="${breite || 0}" ${extra || ''}/>`);
  }

  /* ----- Tisch ----- */
  const L = TISCH_LINKS, Re = TISCH_RECHTS, V = TISCH_VORNE, H = TISCH_HINTEN;
  flaeche([[L, V, -0.06], [Re, V, -0.06], [Re, V], [L, V]], b.k.farbeKante, LINIE, 2.5);
  flaeche([[L, V], [Re, V], [Re, H], [L, H]], b.k.farbeBoden, LINIE, 2.5);

  /* Platz der Beschriftung von v_A entlang des Pfeils: Beim Stoß nach links rückt sie nach rechts */
  const schildOrt = b.k.platzAnfang + (b.k.antrieb === 'foehn' ? 0 : 0.7 * Math.max(0, -b.richtung.x));
  zeichneBoden();

  /* ----- Rinne (hintere Wand und Boden, vordere Wand folgt nach dem Ball) ----- */
  const rw = 0.04, rh = 0.028, rx = RINNE_START - 0.04;
  const wand = (y) => [[rx, y, 0], [RINNE_ENDE, y, 0], [RINNE_ENDE, y, rh], [rx, y, RINNE_HOEHE + rh]];
  if (b.k.rinne) flaeche(wand(rw), '#B3B3B3', LINIE, 2);
  if (b.k.rinne) flaeche([[rx, -rw, RINNE_HOEHE], [RINNE_ENDE, -rw, 0], [RINNE_ENDE, rw, 0], [rx, rw, RINNE_HOEHE]], '#EEEEEE', LINIE, 2);

  /* ----- Vergleichsspur ----- */
  if (e.vergleichsspur && e.vergleich) {
    pfad(linie(e.vergleich.map((p) => [p[0], p[1], R])), 'none', FARBE_VERGLEICHSSPUR, 3, 'stroke-dasharray="3 8" data-teil="vergleich"');
  }

  /* ----- Ball und Stroboskop ----- */
  const farbe = koerperFarbe(e.kontext, e.faktor);
  function zeichneBall(p, blass, zeit) {
    if (b.k.koerper !== 'ball') { zeichneKoerper(p, blass, zeit); return; }
    const c = bild(p[0], p[1], p[2] + R), r = massstab * R / c[2];
    if (blass) {
      kreis(c[0], c[1], r, mischeFarbe(farbe, WEISS, 0.5), mischeFarbe(LINIE, WEISS, 0.45), 1.5, 'data-teil="stroboskop"');
      return;
    }
    const schatten = [];
    for (let i = 0; i < 20; i++) {
      const w = i * Math.PI / 10;
      schatten.push([p[0] + 0.012 + R * 0.95 * Math.cos(w), p[1] - 0.004 + R * 0.8 * Math.sin(w), p[2]]);
    }
    flaeche(schatten, LINIE, 'none', 0, 'opacity="0.2"');
    kreis(c[0], c[1], r, farbe, LINIE, 2.2, 'data-teil="ball"');
    kreis(c[0] - r * 0.32, c[1] - r * 0.35, r * 0.24, WEISS, 'none', 0, 'opacity="0.75"');
  }
  const t = Math.min(e.zeit, b.zeitEnde);
  if (e.stroboskop) {
    const blitz = b.k.stroboskop * b.k.v0 / b.k.massstab;    // Sekunden → Bildeinheiten
    /* so ausgerichtet, dass genau beim Eintritt in die Blaszone ein Bild entsteht */
    for (let q = b.zeitBisZone % blitz; q < t - 0.3 * blitz; q += blitz) zeichneBall(b.ort(q), true, q);
  }
  const jetzt = b.ort(t);
  if (e.tor != null) zeichneTor(b, e.tor, false, { flaeche, linie, pfad });
  zeichneBall(jetzt, false, t);
  if (e.tor != null) zeichneTor(b, e.tor, true, { flaeche, linie, pfad });
  if (b.k.rinne) flaeche(wand(-rw), '#CBCBCB', LINIE, 2);

  /* ----- Föhne und Pfeile ----- */
  if (b.k.antrieb === 'foehn') for (let i = e.anzahl - 1; i >= 0; i--) zeichneFoehn((i + 0.5) * BLASZONE_BREITE);
  /* Bein und zweiter Stock holen aus (stärker = weiter) und treffen genau bei der Berührung */
  const ausholen = (0.05 + 0.025 * e.stufe) * Math.max(0, Math.min(1, (b.zeitBisZone - t) / 0.2));
  if (b.k.antrieb === 'bein') zeichneBein(ausholen);
  if (b.k.antrieb === 'eisstock') {
    const l = 2 * R + ausholen;
    teile.push('<g data-teil="stoss">' + eisstockBild(bild, -b.richtung.x * l, -b.richtung.y * l, R, FARBE_FOEHN) + '</g>');
  }
  if (e.ablenkwinkel && t > b.zeitBisZone) zeichneAblenkwinkel();
  if (e.pfeile && t > 0 && t >= b.zeitRinne) zeichnePfeile();
  if (e.ablenkwinkel && t > b.zeitBisZone) beschrifteAblenkwinkel();

  return teile.join('');

  function zeichneBoden() {
    const auf = (pp, f, extra) => flaeche(pp, f, 'none', 0, extra);
    if (b.k.boden === 'spielfeld') {
      /* gemähte Streifen und Linien, im Spiel wandert der Strafraumbogen mit dem Tor */
      const n = 8, s = (Re - L) / n;
      for (let i = 0; i < n; i += 2) auf([[L + i * s, V], [L + (i + 1) * s, V], [L + (i + 1) * s, H], [L + i * s, H]], '#C2DCB5');
      const w = 0.014, m = e.tor ?? 0.62;
      /* Halbkreis, am linken und rechten Rand des Spielfelds abgeschnitten */
      const kreisbogen = (r) => {
        const rand = (x) => Math.acos(Math.max(-1, Math.min(1, (x - m) / r))), von = rand(Re), bis = rand(L);
        return Array.from({ length: 41 }, (_, i) => von + (bis - von) * i / 40).map((a) => [m + r * Math.cos(a), H - 0.1 - r * Math.sin(a)]);
      };
      auf([[L, H - 0.1 - w], [Re, H - 0.1 - w], [Re, H - 0.1 + w], [L, H - 0.1 + w]], WEISS);
      auf([...kreisbogen(0.34 + w), ...kreisbogen(0.34 - w).reverse()], WEISS);
      if (e.tor == null) auf([[m - w, H - 0.1], [m + w, H - 0.1], [m + w, H], [m - w, H]], WEISS);
      flaeche([[L, V], [Re, V], [Re, H], [L, H]], 'none', LINIE, 2.5);
    }
    if (b.k.boden === 'eis') {
      /* Kratzer im Eis und Zielfeld */
      [[-0.5, 0.42, 0.3], [-0.3, -0.25, 0.22], [0.25, 0.6, 0.35], [0.7, -0.2, 0.25], [-0.62, 0.62, 0.2], [0.55, 0.12, 0.2]].forEach(([x, y, l]) => pfad(linie([[x, y], [x + l, y + 0.05]]), 'none', WEISS, 4));
      const lin = (pp) => pfad(linie(pp), 'none', '#8FB3C8', 3);
      if (e.tor == null) {
        lin([[0.46, 0.06], [1.02, 0.06], [1.02, 0.66], [0.46, 0.66], [0.46, 0.06]]);
        lin([[0.74, 0.31], [0.74, 0.41]]); lin([[0.69, 0.36], [0.79, 0.36]]);
      }
      flaeche([[L, V], [Re, V], [Re, H], [L, H]], 'none', LINIE, 2.5);
    }
  }

  function zeichneKoerper(p, blass, zeit) {
    teile.push(`<g data-teil="${blass ? 'stroboskop' : 'koerper'}"${blass ? ' opacity="0.42"' : ''}>`);
    if (!blass) flaeche(Array.from({ length: 20 }, (_, i) => [p[0] + 0.012 + R * Math.cos(i * Math.PI / 10), p[1] - 0.006 + R * 0.9 * Math.sin(i * Math.PI / 10)]), LINIE, 'none', 0, 'opacity="0.2"');
    if (b.k.koerper === 'eisstock') teile.push(eisstockBild(bild, p[0], p[1], R, farbe));
    else {
      /* Der Ball rollt: erst in Anfangsrichtung, nach dem Schuss in Endrichtung */
      const c = bild(p[0], p[1], R), vor = Math.min(p[0], b.ort(Math.min(zeit, b.zeitBisZone))[0]) / R;
      const weg = zeit > b.zeitNachZone ? (zeit - b.zeitNachZone) * Math.hypot(b.vEnd.x, b.vEnd.y) / R : 0;
      const l = Math.hypot(b.vEnd.x, b.vEnd.y), achse = [-b.vEnd.y / l, b.vEnd.x / l, 0];
      teile.push(fussballBild(c[0], c[1], massstab * R / c[2], neigung, farbe, (q) => drehe(drehe(drehe(q, [1, 0, 0], 0.25), [0, 1, 0], vor), achse, weg)));
    }
    teile.push('</g>');
  }

  function zeichneBein(zurueck) {
    /* a = Schussrichtung ab der Schuhspitze, q = quer dazu, z = Höhe (in Schuhlängen) */
    const S = 0.115;
    const ort = (a, q, z) => { const l = a * S - R - zurueck; return [b.richtung.x * l + b.richtung.y * q * S, b.richtung.y * l - b.richtung.x * q * S, z * S]; };
    const dunkel = mischeFarbe(FARBE_FOEHN, LINIE, 0.38), SCHUH = '#3E3E3E';
    const rund = (a, q, z, r) => linie(Array.from({ length: 20 }, (_, i) => ort(a + r * Math.cos(i * Math.PI / 10), q + r * Math.sin(i * Math.PI / 10), z))) + 'Z';
    teile.push('<g data-teil="bein">');
    /* Schatten */
    flaeche(Array.from({ length: 24 }, (_, i) => { const w = i * Math.PI / 12, q = ort(-0.5 + 0.56 * Math.cos(w), 0.24 * Math.sin(w), 0); return [q[0] + 0.014, q[1] - 0.01]; }), LINIE, 'none', 0, 'opacity="0.18"');
    /* Schuh in Schichten: weiße Sohle, dunkles Obermaterial */
    const umriss = [[0, 0.02], [-0.03, 0.12], [-0.12, 0.19], [-0.3, 0.2], [-0.5, 0.15], [-0.68, 0.14], [-0.85, 0.16], [-0.97, 0.1], [-1, 0], [-0.97, -0.1], [-0.85, -0.16], [-0.68, -0.15], [-0.5, -0.17], [-0.3, -0.2], [-0.12, -0.17], [-0.03, -0.08]];
    const schicht = (z, k) => linie(umriss.map((p) => ort(-0.55 + (p[0] + 0.55) * k - (1 - k) * 0.25, p[1] * k, z))) + 'Z';
    const lagen = [[0, 1], [0.05, 1], [0.1, 1], [0.16, 0.96], [0.22, 0.88], [0.28, 0.76]];
    lagen.forEach(([z, k]) => pfad(schicht(z, k), LINIE, LINIE, 4.5));
    lagen.forEach(([z, k], i) => pfad(schicht(z, k), i < 2 ? WEISS : SCHUH));
    for (let i = 0; i < 3; i++) pfad(linie([ort(-0.34 - i * 0.11, -0.1, 0.27), ort(-0.34 - i * 0.11, 0.1, 0.27)]), 'none', WEISS, 2.6);
    /* Bein in einem Zug vom Knöchel bis zur Hose: [a, q, z, Radius, Material ab hier] */
    const HAUT = '#D9A98A';
    const punkte = BEIN_FORM, scheiben = [];
    for (let i = 0; i < punkte.length - 1; i++) {
      const p = punkte[i], n = punkte[i + 1], stufen = 14;
      for (let k = 0; k < stufen; k++) {
        const u = k / stufen, w = u * u * (3 - 2 * u);
        scheiben.push([rund(...[0, 1, 2].map((j) => p[j] + (n[j] - p[j]) * u), p[3] + (n[3] - p[3]) * w), p[4]]);
      }
    }
    const farben = { stutzen: FARBE_FOEHN, streifen: WEISS, haut: HAUT, hose: dunkel };
    /* Teil für Teil, damit jede Materialgrenze eine Linie bekommt */
    let ab = 0;
    while (ab < scheiben.length) {
      let bis = ab;
      while (bis < scheiben.length && scheiben[bis][1] === scheiben[ab][1]) bis++;
      const stueck = scheiben.slice(ab, bis), f = farben[scheiben[ab][1]];
      stueck.forEach(([d]) => pfad(d, LINIE, LINIE, 4.5));
      stueck.forEach(([d]) => pfad(d, f));
      ab = bis;
    }
    teile.push('</g>');
  }

  function zeichneFoehn(mitteX) {
    const k = Math.min(1, BLASZONE_BREITE / 0.1);    // schmale Zonen: kleinere Föhne
    const D = 0.095;                                  // Abstand der Düse von der Bahn
    const oben = 0.05 * k;
    /* a = Achse des Föhns (negativ = nach hinten), q = quer dazu */
    const ort = (a, q, z) => {
      const la = -D + (a + D) * k, lq = q * k;
      return [mitteX + b.richtung.x * la + b.richtung.y * lq, b.richtung.y * la - b.richtung.x * lq, z];
    };
    const umriss = (form, z) => linie(form.map((p) => ort(p[0], p[1], z))) + 'Z';
    const obenauf = (form, fuellung, rand, breite) => pfad(umriss(form, oben), fuellung, rand, breite);
    const rund = (a, q, r) => Array.from({ length: 20 }, (_, i) => [a + r * Math.cos(i * Math.PI / 10), q + r * Math.sin(i * Math.PI / 10)]);

    const seite = [[-D, 0.036], [-D - 0.012, 0.034], [-D - 0.034, 0.021], [-D - 0.05, 0.023], [-D - 0.075, 0.032], [-D - 0.1, 0.036]];
    const ende = [];
    for (let i = 1; i < 12; i++) { const w = i * Math.PI / 12; ende.push([-D - 0.1 - 0.038 * Math.sin(w), 0.036 * Math.cos(w)]); }
    const rumpf = [...seite, ...ende, ...seite.slice().reverse().map((p) => [p[0], -p[1]])];

    const gw = 65 * Math.PI / 180, gx = -Math.sin(gw), gy = -Math.cos(gw);
    const g = (u, v) => [-D - 0.112 + gx * u - gy * v, -0.012 + gy * u + gx * v];
    const griff = [g(0, 0.015), g(0.105, 0.013)];
    for (let i = 1; i < 8; i++) { const w = i * Math.PI / 8; griff.push(g(0.105 + 0.013 * Math.sin(w), 0.013 * Math.cos(w))); }
    griff.push(g(0.105, -0.013), g(0, -0.015));

    const dunkel = mischeFarbe(FARBE_FOEHN, LINIE, 0.38), hell = mischeFarbe(FARBE_FOEHN, WEISS, 0.5);
    teile.push('<g data-teil="foehn">');

    /* Kabel bis zur Tischkante */
    const k0 = ort(...g(0.118, 0), 0.02), k1 = ort(...g(0.16, 0), 0);
    if (k0[1] > V + 0.02) {
      pfad('M' + punkt(k0) + 'C' + [k1, [k0[0] - 0.03, V + 0.03], [k0[0] - 0.03, V]].map(punkt).join(' '), 'none', LINIE, 4);
    }
    /* Schatten */
    flaeche(rumpf.map((p) => { const q = ort(p[0], p[1], 0); return [q[0] + 0.014, q[1] - 0.01, 0]; }), LINIE, 'none', 0, 'opacity="0.18"');
    /* Körper: übereinanderliegende Schichten ergeben die Höhe */
    const schichten = [0, 0.25, 0.5, 0.75, 1].map((s) => s * oben);
    [griff, rumpf].forEach((form) => {
      schichten.forEach((z) => pfad(umriss(form, z), dunkel, LINIE, 4.5));
      schichten.forEach((z) => pfad(umriss(form, z), dunkel));
      obenauf(form, FARBE_FOEHN, LINIE, 2);
    });
    obenauf([[-D, -0.036], [-D, 0.036], [-D - 0.012, 0.034], [-D - 0.012, -0.034]], LINIE);
    obenauf([[-D - 0.058, 0.018], [-D - 0.092, 0.026], [-D - 0.092, 0.019], [-D - 0.058, 0.012]], hell);
    /* Lüftungsgitter */
    const ga = -D - 0.107, gq = 0.003;
    obenauf(rund(ga, gq, 0.019), LINIE);
    obenauf(rund(ga, gq, 0.0145), hell);
    for (let i = 0; i < 3; i++) {
      const x = 0.0145 * Math.cos(i * Math.PI / 3), y = 0.0145 * Math.sin(i * Math.PI / 3);
      pfad(linie([ort(ga + x, gq + y, oben), ort(ga - x, gq - y, oben)]), 'none', LINIE, 1.6);
    }
    /* Stufenlichter am Griff: weiß = eingeschaltet */
    const stufen = FOEHN_KRAEFTE.length, abstand = 0.06 / Math.max(3, stufen - 1);
    for (let i = 0; i < stufen; i++) {
      const p = g(0.036 + i * abstand, 0);
      obenauf(rund(p[0], p[1], Math.min(0.0066, abstand * 0.4)), i < e.stufe ? WEISS : dunkel, LINIE, 1.3);
    }
    teile.push('</g>');
  }

  /* Ausgangspunkt und Länge der Pfeile: Sie wandern mit dem Ball und bleiben
     am Ende der Blaszone stehen. Der Ablenkwinkel sitzt am selben Punkt. */
  function pfeilLage() {
    const fest = b.ort(Math.min(b.zeitNachZone, b.zeitEnde));
    const start = t < b.zeitNachZone ? jetzt : fest;
    const dv = deltaVZurZeit(b, t);
    const laenge = pfeilLaenge(b, e.draufsicht);
    return { A: [start[0], start[1]], dv, laenge };
  }

  /* Winkelbogen zwischen Anfangsrichtung (gestrichelt) und Endrichtung */
  function zeichneAblenkwinkel() {
    const { A, dv, laenge } = pfeilLage();
    const w = ablenkwinkel(b, dv) * Math.PI / 180;
    const strahl = (richtung, l) => [A[0] + l * Math.cos(richtung), A[1] + l * Math.sin(richtung), R];
    /* Schenkel enden spätestens am Tischrand */
    const bisRand = (richtung) => {
      let l = Math.max(laenge, 0.15) + 0.16;
      while (l > 0.05) { const p = strahl(richtung, l); if (p[0] < Re && p[0] > L && p[1] < H) break; l -= 0.01; }
      return l;
    };
    const radius = Math.max(0.09, laenge * 0.6), bogen = [];
    for (let i = 0; i <= 24; i++) bogen.push(strahl(w * i / 24, radius));
    teile.push('<g data-teil="ablenkwinkel">');
    flaeche([strahl(0, 0), ...bogen], FARBE_ABLENKWINKEL, 'none', 0, 'opacity="0.14"');
    [0, w].forEach((richtung) => pfad(linie([strahl(0, 0), strahl(richtung, bisRand(richtung))]), 'none', FARBE_ABLENKWINKEL, 2, 'stroke-dasharray="9 7"'));
    pfad(linie(bogen), 'none', FARBE_ABLENKWINKEL, 2.5);
    teile.push('</g>');
  }

  /* Der Wert steht unter der Anfangsrichtung, dort kommt die Bahn nie vorbei */
  function beschrifteAblenkwinkel() {
    const { A, dv, laenge } = pfeilLage();
    const text = 'Ablenkwinkel: ' + zahl(ablenkwinkel(b, dv), 1) + '°';
    const p = bild(A[0] + b.v0 * laenge, A[1], R);
    const platz = format.breite - 10 - text.length * 11;
    /* kein Platz neben der Beschriftung von v_A: eine Zeile tiefer ausweichen */
    const mitteA = bild(A[0] + b.v0 * laenge * schildOrt, A[1], R)[0];
    const endeA = mitteA + 25 + (e.einheiten ? `= ${zahl(b.k.v0)} m/s`.length * 11.5 / 2 : 0);
    const eng = e.pfeile && e.beschriftung && (p[0] + 35 > platz || p[0] + 25 < endeA);
    teile.push(`<text data-teil="winkelwert" class="schild" x="${f1(Math.min(p[0] + 35, platz))}" y="${f1(p[1] + (eng ? 66 : 36))}" fill="${FARBE_ABLENKWINKEL}" style="font-size:21px">${text}</text>`);
  }

  /* v_A, Δv und v_E */
  function zeichnePfeile() {
    const { A, dv, laenge } = pfeilLage();
    const K = [A[0] + b.v0 * laenge, A[1]];
    const E = [K[0] + dv.x * laenge, K[1] + dv.y * laenge];

    teile.push('<g data-teil="pfeile">');
    pfeil(A, K, FARBE_ANFANGSGESCHWINDIGKEIT);
    if (dv.anteil > 0) { pfeil(K, E, FARBE_ZUSATZGESCHWINDIGKEIT); pfeil(A, E, FARBE_ENDGESCHWINDIGKEIT); }
    if (e.beschriftung) {
      const ecken = [A, K, E].map((p) => bild(p[0], p[1], R));
      const mitte = [0, 1].map((i) => (ecken[0][i] + ecken[1][i] + ecken[2][i]) / 3);
      schild(0, 1, 'v', 'A', FARBE_ANFANGSGESCHWINDIGKEIT, zahl(b.k.v0));
      if (dv.anteil >= 0.6) {
        schild(1, 2, 'Δv', '', FARBE_ZUSATZGESCHWINDIGKEIT, zahl(b.k.v0 * Math.hypot(dv.x, dv.y), 3));
        schild(0, 2, 'v', 'E', FARBE_ENDGESCHWINDIGKEIT, zahl(b.k.v0 * Math.hypot(b.v0 + dv.x, dv.y)));
      }
      function schild(i, j, text, index, f, betrag) {
        const p = ecken[i], q = ecken[j], ort = j === 1 ? schildOrt : 0.5;
        const mx = p[0] + (q[0] - p[0]) * ort, my = p[1] + (q[1] - p[1]) * ort;
        let nx = p[1] - q[1], ny = q[0] - p[0];
        const l = Math.hypot(nx, ny) || 1;
        nx /= l; ny /= l;
        if ((mx - mitte[0]) * nx + (my - mitte[1]) * ny < 0) { nx = -nx; ny = -ny; }
        const x0 = index ? -8 : 0;
        /* Wert mit Einheit rechts vom Formelzeichen, das Schild rückt dafür vom Pfeil weg */
        const wert = e.einheiten ? `= ${betrag} m/s` : '';
        const wertBreite = wert.length * 11.5;
        const sx = Math.min(mx + nx * 30 + wertBreite * (nx - 1) / 2, format.breite - 30 - wertBreite);
        teile.push(`<g data-teil="schild" transform="translate(${f1(sx)} ${f1(my + ny * 28)})"><text class="schild" y="8" text-anchor="middle" fill="${f}">${text}<tspan dy="6" font-size="16">${index}</tspan></text>${wert && `<text class="schild" x="22" y="8" fill="${f}" style="font-size:21px">${wert}</text>`}<path d="M${x0} -10h14m-4 -3.5l4 3.5l-4 3.5" fill="none" stroke="${f}" stroke-width="2"/></g>`);
      }
    }
    teile.push('</g>');
  }

  function pfeil(a, c, f) {
    const dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy);
    if (l < 0.006) return;
    const x = dx / l, y = dy / l, kopf = Math.min(0.042, l * 0.6), w = 0.0062, s = Math.min(0.02, kopf * 0.5);
    const p = (u, v) => [a[0] + x * u - y * v, a[1] + y * u + x * v, R];
    const form = [p(0, w), p(l - kopf, w), p(l - kopf, s), p(l, 0), p(l - kopf, -s), p(l - kopf, -w), p(0, -w)];
    flaeche(form, f, WEISS, 5);
    flaeche(form, f, f, 1);
  }
}
