/* =====================================================================
   TOR: Treffer und Zeichnung
   Das Tor steht an der hinteren Kante, parallel zu ihr und gerade nach
   vorne offen. x = Mitte des Tors. Maße: siehe einstellungen.js.
   ===================================================================== */

/* Bewegung b bis zum Tor. Der Körper trifft, wenn er zwischen den Pfosten hindurchkommt.
   Im Tor gleitet er an der Seitenwand bis nach hinten, außen bleibt er liegen. */
function mitTor(b, x) {
  const halb = TOR_BREITE / 2, r = b.k.radius;
  const fertig = (zeitEnde, treffer, ort = b.ort) => ({ ...b, ohneTor: b, zeitEnde, treffer, ort, zuWeitLinks: !treffer && ort(zeitEnde)[0] < x });
  for (let t = b.zeitBisZone; t <= b.zeitEnde; t += 0.002) {
    const p = b.ort(t), quer = Math.abs(p[0] - x);
    if (p[1] < TOR_VORNE - r || quer > halb + r) continue;
    if (Math.hypot(quer - halb, Math.min(0, p[1] - TOR_VORNE)) < r) return fertig(t, false);     // Pfosten oder Seitenwand von außen
    if (p[1] < TOR_VORNE) continue;
    const ort = (zeit) => {
      const q = b.ort(zeit);
      return zeit < t ? q : [Math.max(x - halb + r, Math.min(x + halb - r, q[0])), q[1], q[2]];
    };
    let ende = t;
    while (b.ort(ende)[1] < TOR_VORNE + TOR_TIEFE - r - 0.01) ende += 0.002;
    return fertig(ende, true, ort);
  }
  return fertig(b.zeitEnde, false);
}

/* vorne = false: alles hinter dem Körper, vorne = true: Pfosten davor */
function zeichneTor(b, x, vorne, { flaeche, linie, pfad }) {
  const l = x - TOR_BREITE / 2, r = x + TOR_BREITE / 2, v = TOR_VORNE, h = TOR_VORNE + TOR_TIEFE, L = FARBE_LINIE;
  if (b.k.tor === 'karton') {
    const z = 0.075;
    if (vorne) return;
    flaeche([[l, v], [r, v], [r, h], [l, h]], '#EEEEEE', L, 2);
    flaeche([[l, h, 0], [r, h, 0], [r, h, z], [l, h, z]], '#B3B3B3', L, 2.5);
    flaeche([[l, v, 0], [l, h, 0], [l, h, z], [l, v, z]], '#CBCBCB', L, 2.5);
    flaeche([[r, v, 0], [r, h, 0], [r, h, z], [r, v, z]], '#CBCBCB', L, 2.5);
  }
  if (b.k.tor === 'netz') {
    const z = 0.1, n = 10, zh = z * 0.8, m = v + TOR_TIEFE * 0.35;
    const stange = (pp) => { pfad(linie(pp), 'none', L, 8.5); pfad(linie(pp), 'none', '#FFFFFF', 4.5); };
    if (vorne) { stange([[l, v, 0], [l, v, z], [r, v, z], [r, v, 0]]); return; }
    const netz = (pp) => pfad(linie(pp), 'none', '#6F7F69', 1.1);
    flaeche([[l, h, 0], [r, h, 0], [r, m, z], [l, m, z]], '#FFFFFF', 'none', 0, 'opacity="0.35"');
    for (let i = 0; i <= n; i++) { const q = l + (r - l) * i / n; netz([[q, h, 0], [q, m, z], [q, v, z]]); }
    for (let i = 0; i <= 5; i++) { const u = i / 5, y = h + (m - h) * u; netz([[l, v, z * u], [l, y, z * u], [r, y, z * u], [r, v, z * u]]); }
    for (const s of [l, r]) { pfad(linie([[s, v, 0], [s, h, 0], [s, m, z], [s, v, z]]), 'none', L, 2); for (let i = 1; i < 4; i++) { const y = v + (h - v) * i / 4; netz([[s, y, 0], [s, Math.min(y, m), z]]); } }
    pfad(linie([[l, h, 0], [r, h, 0]]), 'none', L, 2);
    pfad(linie([[l, m, z], [r, m, z]]), 'none', L, 2);
  }
  if (b.k.tor === 'holz') {
    const z = 0.04, d = 0.022, oben = '#C99B6B', seite = '#94683D';
    if (vorne) return;
    const balken = (x0, y0, x1, y1) => {
      flaeche([[x0, y0, 0], [x1, y0, 0], [x1, y0, z], [x0, y0, z]], seite, L, 2.5);
      if (x1 < x + 0.001) flaeche([[x1, y0, 0], [x1, y1, 0], [x1, y1, z], [x1, y0, z]], seite, L, 2.5);
      if (x0 > x) flaeche([[x0, y0, 0], [x0, y1, 0], [x0, y1, z], [x0, y0, z]], seite, L, 2.5);
      flaeche([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], oben, L, 2.5);
    };
    flaeche([[l, v], [r, v], [r, h], [l, h]], '#BFDCEB', 'none', 0);
    balken(l - d, h - 0.012, r + d, h + 0.003);
    balken(l - d, v, l, h - 0.012);
    balken(r, v, r + d, h - 0.012);
  }
}
