/* =====================================================================
   SPIEL: Den Körper durch Ändern der Einstellungen ins Tor bringen.
   Rundenzahl, Versuche und Tor: siehe einstellungen.js, Treffer: tor.js.
   sim: { zustand, stelle, aktualisiere, bewegung, spur } aus app.js
   ===================================================================== */
function erstelleSpiel(sim) {
  const el = (id) => document.getElementById(id);
  const HAKEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>';

  /* 'aus', 'bereit' (Runde beginnt), 'unterwegs' (Versuch läuft), 'daneben', 'tor', 'verloren' oder 'ende' */
  let phase = 'aus';
  let versuch = 1, ergebnisse = [], tore = [], loesung = '', vorher = null;

  const laeuft = () => phase !== 'aus' && phase !== 'ende';
  const kontext = () => KONTEXTE[sim.zustand.kontext];

  /* Alle Einstellungen, die bei 0° treffen (ohne variable Masse) */
  function loesungen(x) {
    const k = kontext(), treffer = [];
    BAELLE.forEach((b, ball) => k.kraefte.forEach((_, i) => {
      for (let anzahl = 1; anzahl <= FOEHN_ANZAHL_MAX; anzahl++) {
        const b0 = berechneBewegung({ masse: k.masse * b.faktor, stufe: i + 1, anzahl, winkel: 0 }, k);
        if (mitTor(b0, x).treffer) treffer.push({ ball, stufe: i + 1, anzahl });
      }
    }));
    return treffer;
  }

  /* Neue Stelle: sicher erreichbar, nicht schon mit der aktuellen Einstellung getroffen, weit genug von den bisherigen Toren */
  function neuesTor() {
    const stellen = [];
    for (let x = TOR_LINKS; x <= TOR_RECHTS + 1e-9; x += 0.01) if (loesungen(x).length >= TOR_LOESUNGEN_MIN) stellen.push(x);
    const jetzt = sim.bewegung();
    const frei = stellen.filter((x) => !mitTor(jetzt.ohneTor || jetzt, x).treffer);
    for (let abstand = TOR_ABSTAND; abstand > 0; abstand -= 0.01) {
      const wahl = frei.filter((x) => tore.every((y) => Math.abs(x - y) >= abstand));
      if (wahl.length) return wahl[Math.floor(Math.random() * wahl.length)];
    }
    return frei[0] || stellen[0];
  }

  /* Die Lösung, für die man am wenigsten ändern muss */
  function loesungsText() {
    const z = sim.zustand;
    const aufwand = (l) => Math.abs(l.stufe - z.stufe) + Math.abs(l.anzahl - z.anzahl) + (l.ball === z.ball ? 0 : 1.5);
    const l = loesungen(z.tor).sort((a, b) => aufwand(a) - aufwand(b))[0];
    return `So hätte es zum Beispiel geklappt: Masse ${BAELLE[l.ball].name}, Stärke\u00a0${l.stufe}, ${kontext().texte.anzahl}\u00a0${l.anzahl}${z.winkel ? ', Winkel 0°' : ''}.`;
  }

  function neueRunde() {
    phase = 'bereit';
    versuch = 1;
    const x = neuesTor();
    tore.push(x);
    sim.stelle({ tor: x, vergleich: null });
    zeige();
  }

  function starteSpiel() {
    const { kontext, ball, masseVariabel, stufe, anzahl, winkel, vergleich, vergleichsspur, feldOffen } = sim.zustand;
    vorher = { kontext, ball, masseVariabel, stufe, anzahl, winkel, vergleich, vergleichsspur, feldOffen, tor: null };
    ergebnisse = [];
    tore = [];
    sim.stelle({ vergleichsspur: true, feldOffen: true, winkel: sim.zustand.winkelSperre ? 0 : winkel });
    neueRunde();
    el('spiel-titel').focus({ preventScroll: true });
  }

  /* Start gedrückt: Nach dem Ende einer Runde darf man weiter ausprobieren, das zählt nicht mehr. */
  function vorStart() {
    if (phase === 'daneben') versuch++;
    else if (phase !== 'bereit') return;
    phase = 'unterwegs';
    zeige();
  }

  /* Der Körper ist angekommen. */
  function nachLauf() {
    if (phase !== 'unterwegs') return;
    if (sim.bewegung().treffer) { phase = 'tor'; ergebnisse.push(true); }
    else {
      phase = versuch < SPIEL_VERSUCHE ? 'daneben' : 'verloren';
      if (phase === 'verloren') { ergebnisse.push(false); loesung = loesungsText(); }
      sim.zustand.vergleich = sim.spur();       // Spur dieses Versuchs bleibt gepunktet stehen
    }
    zeige();
    /* Start war während des Versuchs gesperrt: Tastaturfokus zurückgeben */
    if (document.activeElement === document.body) el(phase === 'daneben' ? 'start' : 'spiel-weiter').focus({ preventScroll: true });
  }

  function stelleZurueck() {
    if (vorher) sim.stelle(vorher);
    vorher = null;
  }
  function zeigeEnde() {
    phase = 'ende';
    stelleZurueck();
    el('spiel-punkte').textContent = `${ergebnisse.filter(Boolean).length} von ${ergebnisse.length} ${ergebnisse.length === 1 ? 'Punkt' : 'Punkte'}`;
    el('spiel-kaestchen').innerHTML = ergebnisse.map((r) => `<i class="${r ? 'voll' : ''}">${r ? HAKEN : ''}</i>`).join('');
    zeige();
    el('spiel-punkte').focus({ preventScroll: true });
  }
  function beende() {
    phase = 'aus';
    stelleZurueck();
    zeige();
  }

  function zeige() {
    el('spiel').hidden = phase === 'aus';
    el('spiel-runde').hidden = !laeuft();
    el('spiel-ende').hidden = phase !== 'ende';
    el('spiel-knopf').textContent = laeuft() ? 'Spiel beenden' : 'Spiel';
    if (laeuft()) {
      const fertig = phase === 'tor' || phase === 'verloren', nr = ergebnisse.length + (fertig ? 0 : 1);
      const seite = phase === 'daneben' || phase === 'verloren' ? (sim.bewegung().zuWeitLinks ? 'links' : 'rechts') : '';
      el('spiel-kopf').textContent = `Runde ${nr} von ${SPIEL_RUNDEN} · Versuch ${versuch} von ${SPIEL_VERSUCHE}`;
      el('spiel-titel').innerHTML = phase === 'tor' ? `<span class="treffer">${HAKEN}Tor!</span>` : seite ? `Leider daneben: zu weit ${seite}.` : 'Triff das Tor!';
      el('spiel-text').textContent = {
        bereit: `Ändere Masse, Stärke und ${kontext().texte.anzahl} und drücke auf Start.`,
        unterwegs: 'Der Versuch läuft.',
        daneben: 'Ändere die Einstellungen und drücke noch einmal auf Start.',
        tor: '1 Punkt für dich.',
        verloren: loesung
      }[phase];
      el('spiel-weiter').hidden = !fertig;
      el('spiel-weiter').textContent = nr < SPIEL_RUNDEN ? 'Nächste Runde' : 'Zum Ergebnis';
    }
    sim.aktualisiere();
    if (phase !== 'aus' && phase !== 'unterwegs') el('spiel').scrollIntoView({ block: 'nearest' });
  }

  el('spiel-knopf').addEventListener('click', () => {
    if (laeuft()) { beende(); el('spiel-knopf').focus({ preventScroll: true }); } else starteSpiel();
  });
  el('spiel-weiter').addEventListener('click', () => {
    if (ergebnisse.length < SPIEL_RUNDEN) { neueRunde(); el('spiel-titel').focus({ preventScroll: true }); } else zeigeEnde();
  });
  el('spiel-wiederholen').addEventListener('click', starteSpiel);
  el('spiel-schliessen').addEventListener('click', () => { beende(); el('spiel-knopf').focus({ preventScroll: true }); });

  return { laeuft, offen: () => phase !== 'aus', unterwegs: () => phase === 'unterwegs', vorStart, nachLauf, beende };
}
