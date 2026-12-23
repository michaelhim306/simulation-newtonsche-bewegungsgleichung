/* =====================================================================
   PHYSIK   F · Δt = m · Δv
   Gerechnet wird in der Tischebene: x = Anfangsrichtung, y = quer dazu.
   ===================================================================== */

/* masse und kraefte in den Einheiten des Kontexts, stufe und anzahl ab 1, winkel in Grad.
   Damit alle Kontexte gleich groß ins Bild passen, werden die Bahnen in
   Bildeinheiten gerechnet: Längen geteilt durch massstab, Geschwindigkeiten
   geteilt durch v0. deltaT und echtesDeltaV sind die wirklichen Werte. */
function berechneBewegung({ masse, stufe, anzahl, winkel }, k = KONTEXTE.labor) {
  const rad = winkel * Math.PI / 180;
  const richtung = { x: Math.sin(rad), y: Math.cos(rad) };
  const deltaT = anzahl * k.dauer;
  const echtesDeltaV = k.kraefte[stufe - 1] * deltaT / masse;

  /* dt0 = Dauer der Einwirkung in Bildeinheiten. Im Labor liegen die Blaszonen nebeneinander
     und drehen sich mit den Föhnen mit. Quer zum Wind wirkt keine Kraft, daher hängt
     Δt nur von der Anzahl der Föhne ab. */
  const v0 = 1, dt0 = k.v0 * deltaT / k.massstab;
  const deltaV = { x: echtesDeltaV / k.v0 * richtung.x, y: echtesDeltaV / k.v0 * richtung.y };
  const ax = deltaV.x / dt0, ay = deltaV.y / dt0;
  const vEnd = { x: v0 + deltaV.x, y: deltaV.y };

  /* Labor: Rinne, gleichmäßig beschleunigt. Sonst rollt oder gleitet der Körper schon. */
  const zeitRinne = k.rinne ? 2 * (RINNE_ENDE - RINNE_START) : 0;
  const zeitBisZone = k.rinne ? zeitRinne - RINNE_ENDE : -RINNE_START;
  const zeitNachZone = zeitBisZone + dt0;

  const inZone = (t) => [v0 * t + ax * t * t / 2, ay * t * t / 2, 0];
  const austritt = inZone(dt0);
  function ort(t) {
    if (t < zeitRinne) {
      const x = RINNE_START + 0.5 * t * t / zeitRinne;
      return [x, 0, RINNE_HOEHE * (RINNE_ENDE - x) / (RINNE_ENDE - RINNE_START)];
    }
    if (t < zeitBisZone) return [t - zeitBisZone, 0, 0];
    if (t < zeitNachZone) return inZone(t - zeitBisZone);
    const dt = t - zeitNachZone;
    return [austritt[0] + vEnd.x * dt, austritt[1] + vEnd.y * dt, 0];
  }
  const rand = k.radius;
  const aufTisch = ([x, y]) => x > TISCH_LINKS + rand && x < TISCH_RECHTS - rand && y < TISCH_HINTEN - rand;
  let zeitEnde = zeitBisZone;
  while (aufTisch(ort(zeitEnde)) && zeitEnde < 60) zeitEnde += 0.002;
  return { k, v0, ax, ay, richtung, deltaT, echtesDeltaV, dt0, deltaV, vEnd, zeitRinne, zeitBisZone, zeitNachZone, zeitEnde, ort };
}

/* Geschwindigkeitsänderung bis zum Zeitpunkt t (in der Zone wächst sie an) */
function deltaVZurZeit(b, t) {
  const dt = Math.max(0, Math.min(b.dt0, t - b.zeitBisZone));
  return { x: b.ax * dt, y: b.ay * dt, anteil: dt / b.dt0 };
}

/* Ablenkwinkel in Grad: zwischen Anfangsrichtung und Bewegungsrichtung */
function ablenkwinkel(b, dv) {
  return Math.atan2(dv.y, b.v0 + dv.x) * 180 / Math.PI;
}

/* Punkte der Bahn ab der ersten Blaszone, für die Vergleichsspur */
function bahnPunkte(b) {
  const punkte = [];
  for (let i = 0; i <= 80; i++) punkte.push(b.ort(b.zeitBisZone + (b.zeitEnde - b.zeitBisZone) * i / 80));
  return punkte;
}
