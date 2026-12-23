/* =====================================================================
   KAMERA
   Querformat: feste Kamera, der ganze Tisch ist sichtbar.
   Hochformat: Die Kamera folgt dem Ball und zeigt am Ende das Ergebnis.
   ===================================================================== */

const FORMAT_QUER = { breite: 900, hoehe: 520 };
const FORMAT_HOCH = { breite: 520, hoehe: 540 };

/* Mittelpunkt auf dem Tisch (Meter) und Maßstab (Pixel pro Meter) */
function kameraZiel(b, e, hochformat) {
  if (!hochformat) {
    return {
      x: (TISCH_LINKS + TISCH_RECHTS) / 2,
      y: (TISCH_VORNE + TISCH_HINTEN) / 2 - 0.03,
      massstab: 865 / (TISCH_RECHTS - TISCH_LINKS) * (0.86 + 0.05 * e.draufsicht)
    };
  }
  const nah = FORMAT_HOCH.breite / KAMERA_FOLGE_BREITE;
  if (e.zeit >= b.zeitEnde) return ergebnisAnsicht(b, e, nah);

  /* dem Ball folgen, aber nicht über den linken und rechten Tischrand hinaus */
  const [x, y] = b.ort(e.zeit);
  const halb = KAMERA_FOLGE_BREITE / 2 - 0.04;
  return { x: Math.max(TISCH_LINKS + halb, Math.min(TISCH_RECHTS - halb, x)), y: y + 0.02, massstab: nah };
}

/* Ausschnitt mit Föhnen, Pfeilen, Endpunkt und Vergleichsspur */
function ergebnisAnsicht(b, e, nah) {
  const austritt = b.ort(Math.min(b.zeitNachZone, b.zeitEnde)), ende = b.ort(b.zeitEnde);
  const l = pfeilLaenge(b, e.draufsicht);
  const punkte = [
    [b.k.antrieb === 'bein' ? -0.2 : -0.08, -0.2], [b.k.antrieb === 'foehn' ? e.anzahl * BLASZONE_BREITE : 0.08, -0.2], ende,
    [austritt[0] + b.v0 * l, austritt[1]],
    [austritt[0] + b.vEnd.x * l, austritt[1] + b.vEnd.y * l]
  ];
  if (e.vergleichsspur && e.vergleich) punkte.push(...e.vergleich);
  const xs = punkte.map((p) => p[0]), ys = punkte.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  return {
    x: (x0 + x1) / 2,
    y: (y0 + y1) / 2,
    massstab: Math.min(nah, FORMAT_HOCH.breite * 0.88 / (x1 - x0), FORMAT_HOCH.hoehe * 0.8 / (y1 - y0))
  };
}

/* Kamera ein Stück weiter zum Ziel bewegen; true, wenn sie angekommen ist */
function bewegeKamera(kamera, ziel, dt) {
  const k = Math.min(1, dt * KAMERA_TEMPO);
  let fertig = true;
  for (const wert of ['x', 'y', 'massstab']) {
    const rest = ziel[wert] - kamera[wert];
    const genau = Math.abs(rest) < (wert === 'massstab' ? 0.5 : 0.001);
    kamera[wert] = genau ? ziel[wert] : kamera[wert] + rest * k;
    if (!genau) fertig = false;
  }
  return fertig;
}
