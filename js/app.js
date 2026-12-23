/* =====================================================================
   APP: Bedienung, Zustand und Animation
   ===================================================================== */
{
  const el = (id) => document.getElementById(id);
  /* gleiche Bedingung wie in css/style.css */
  const hochformat = matchMedia('(max-width: 860px) and (orientation: portrait), (max-width: 620px)');
  const kamera = {};
  const wenigBewegung = matchMedia('(prefers-reduced-motion: reduce)');

  const zustand = {
    kontext: STANDARD_KONTEXT,
    ball: STANDARD_BALL,
    masseVariabel: STANDARD_MASSE_VARIABEL,
    stufe: STANDARD_STUFE,
    anzahl: STANDARD_ANZAHL,
    winkel: STANDARD_WINKEL,
    pfeile: STANDARD_PFEILE,
    beschriftung: STANDARD_BESCHRIFTUNG,
    einheiten: STANDARD_EINHEITEN,
    ablenkwinkel: STANDARD_ABLENKWINKEL,
    stroboskop: STANDARD_STROBOSKOP,
    vergleichsspur: STANDARD_VERGLEICHSSPUR,
    berechnungen: STANDARD_BERECHNUNGEN,
    draufsicht: STANDARD_DRAUFSICHT ? 1 : 0,      // aktueller Stand des Kameraschwenks
    draufsichtZiel: STANDARD_DRAUFSICHT ? 1 : 0,
    feldOffen: STANDARD_BEDIENFELD_OFFEN,
    quizSperre: STANDARD_QUIZ_SPERRE,
    winkelSperre: STANDARD_WINKEL_SPERRE,
    tor: null,                                     // Mitte des Tors, nur im Spiel
    zeit: 0,
    laeuft: false,
    vergleich: null                                // Punkte der gemerkten Bahn
  };
  const faktor = () => zustand.ball === 'variabel' ? zustand.masseVariabel / MASSE_EINFACH : BAELLE[zustand.ball].faktor;
  const kontext = () => KONTEXTE[zustand.kontext];
  const masse = () => kontext().masse * faktor();
  let bewegung;
  let bildNr = 0;

  /* ---------- Bedienelemente aus den Einstellungen aufbauen ---------- */
  const aktualisierer = [];
  function knopf(ziel, inhalt, istAktiv, beiKlick) {
    const k = document.createElement('button');
    k.type = 'button';
    k.innerHTML = inhalt;
    k.addEventListener('click', beiKlick);
    ziel.append(k);
    aktualisierer.push(() => k.setAttribute('aria-pressed', istAktiv()));
    return k;
  }
  /* Knöpfe für die Masse: Bild und Farbe richten sich nach dem Kontext */
  const maxFaktor = MASSE_VARIABEL_MAX / MASSE_VARIABEL_MIN;
  function massenKnopf(name, wert, faktor, faktor2) {
    const k = knopf(el('baelle'), '<i></i><span>' + name + '</span>', () => zustand.ball === wert, () => stelle({ ball: wert }));
    k.setAttribute('aria-label', name);
    let gezeichnet;
    aktualisierer.push(() => { if (gezeichnet !== zustand.kontext) { gezeichnet = zustand.kontext; k.firstChild.innerHTML = koerperIcon(gezeichnet, faktor, faktor2); } });
  }
  BAELLE.forEach((b, i) => massenKnopf(b.name, i, b.faktor));
  massenKnopf('variabel', 'variabel', 1, maxFaktor);
  Object.keys(KONTEXTE).forEach((name) => knopf(el('kontexte'), '<i>' + koerperIcon(name, 1) + '</i><span>' + KONTEXTE[name].name + '</span>', () => zustand.kontext === name, () => stelle({ kontext: name, vergleich: null, stufe: Math.min(zustand.stufe, KONTEXTE[name].kraefte.length) })));
  /* Knöpfe für die meisten vorkommenden Stufen, überzählige werden je Kontext ausgeblendet */
  const stufenMax = Math.max(...Object.values(KONTEXTE).map((k) => k.kraefte.length));
  for (let s = 1; s <= stufenMax; s++) {
    const k = knopf(el('stufen'), String(s), () => zustand.stufe === s, () => stelle({ stufe: s }));
    aktualisierer.push(() => { k.hidden = s > kontext().kraefte.length; });
  }
  for (let n = 1; n <= FOEHN_ANZAHL_MAX; n++) knopf(el('anzahl'), String(n), () => zustand.anzahl === n, () => stelle({ anzahl: n }));

  for (const wert of [false, true]) knopf(el('quiz-sperre'), wert ? 'ein' : 'aus', () => zustand.quizSperre === wert, () => { zustand.quizSperre = wert; aktualisiere(); });
  for (const wert of [false, true]) {
    knopf(el('winkel-sperre'), wert ? 'ein' : 'aus', () => zustand.winkelSperre === wert, () => {
      zustand.winkelSperre = wert;
      if (wert && spiel.laeuft() && zustand.winkel) stelle({ winkel: 0 }); else aktualisiere();
    });
  }

  Object.assign(el('masse-regler'), { min: MASSE_VARIABEL_MIN, max: MASSE_VARIABEL_MAX, step: MASSE_VARIABEL_SCHRITT, value: zustand.masseVariabel });
  Object.assign(el('winkel-regler'), { min: -FOEHN_WINKEL_MAX, max: FOEHN_WINKEL_MAX, step: FOEHN_WINKEL_SCHRITT, value: zustand.winkel });
  el('winkel-links').textContent = FOEHN_WINKEL_MAX + '° links';
  el('winkel-rechts').textContent = FOEHN_WINKEL_MAX + '° rechts';

  const kaestchen = (id, n) => { el(id).innerHTML = '<i></i>'.repeat(n); };
  kaestchen('kasten-kraft', stufenMax);
  kaestchen('kasten-zeit', FOEHN_ANZAHL_MAX);
  kaestchen('kasten-masse', Math.round(MASSE_VARIABEL_MAX / MASSE_VARIABEL_SCHRITT));
  document.documentElement.style.setProperty('--foehn', FARBE_FOEHN);
  document.documentElement.style.setProperty('--zusatz', FARBE_ZUSATZGESCHWINDIGKEIT);

  /* ---------- Eingaben ---------- */
  /* Neue Einstellung: Der Ball kommt zurück an den Start. */
  function stelle(neu) {
    Object.assign(zustand, neu, { zeit: 0, laeuft: false });
    rechne();
    aktualisiere();
  }
  function schalte(name) { zustand[name] = !zustand[name]; aktualisiere(); }

  el('masse-regler').addEventListener('input', (ev) => stelle({ masseVariabel: Number(ev.target.value) }));
  el('winkel-regler').addEventListener('input', (ev) => stelle({ winkel: Number(ev.target.value) }));
  document.querySelectorAll('[data-schalter]').forEach((k) => k.addEventListener('click', () => schalte(k.dataset.schalter)));

  el('menue').addEventListener('click', () => {
    schalte('feldOffen');
    /* Am Handy kann das Bedienfeld unter der Szene oder der Quizfrage liegen: beim Öffnen hinscrollen */
    if (zustand.feldOffen && el('feld').getBoundingClientRect().top > 1) el('feld').scrollIntoView({ behavior: wenigBewegung.matches ? 'auto' : 'smooth' });
  });

  function starte() {
    if (wenigBewegung.matches) { zustand.zeit = bewegung.zeitEnde; setzeKamera(); spiel.nachLauf(); return; }
    zustand.zeit = 0;
    zustand.laeuft = true;
    zeige();
    animiere();
  }
  el('start').addEventListener('click', () => { spiel.vorStart(); starte(); });
  el('zurueck').addEventListener('click', () => { zustand.zeit = 0; zustand.laeuft = false; aktualisiere(); });

  el('vergleich-setzen').addEventListener('click', () => {
    zustand.vergleich = bahnPunkte(bewegung);
    zustand.vergleichsspur = true;
    aktualisiere();
  });

  const setzeAnsicht = (ziel) => {
    zustand.draufsichtZiel = ziel;
    if (wenigBewegung.matches) { zustand.draufsicht = ziel; setzeKamera(); } else animiere();
  };
  el('schraeg').addEventListener('click', () => setzeAnsicht(0));
  el('draufsicht').addEventListener('click', () => setzeAnsicht(1));

  /* ---------- Quiz und Spiel ---------- */
  const sim = { zustand, stelle, starte, aktualisiere, bewegung: () => bewegung, spur: () => bahnPunkte(bewegung) };
  const quiz = erstelleQuiz(sim), spiel = erstelleSpiel(sim);
  /* Eine noch offene Ergebniskarte schließen, bevor das andere beginnt */
  el('quiz-knopf').addEventListener('click', () => { if (spiel.offen()) spiel.beende(); }, true);
  el('spiel-knopf').addEventListener('click', () => { if (quiz.offen()) quiz.beende(); }, true);

  const abschnitte = ['baelle', 'stufen', 'anzahl', 'winkel-regler', 'kontexte', 'winkel-sperre'].map((id) => [id, el(id).closest('section')]);
  function sperre() {
    const imQuiz = quiz.laeuft(), imSpiel = spiel.laeuft(), unterwegs = spiel.unterwegs();
    abschnitte.forEach(([id, s]) => {
      /* Quiz: von der Frage eingestellt. Spiel: Kontext fest, Winkel nach Wunsch */
      const gesperrt = imQuiz ? id !== 'winkel-sperre' : imSpiel && (id === 'kontexte' || (id === 'winkel-regler' && zustand.winkelSperre));
      s.classList.toggle('gesperrt', gesperrt);
      s.classList.toggle('wartet', unterwegs && !gesperrt);       // während eines Versuchs kurz ohne Funktion
      s.querySelectorAll('button, input').forEach((k) => { k.disabled = gesperrt || unterwegs; });
    });
    el('schalter-vergleichsspur').disabled = imQuiz;
    if (imQuiz || imSpiel) { el('vergleich-setzen').disabled = true; el('vergleich-hinweis').hidden = true; }
    el('start').disabled = unterwegs || (zustand.quizSperre && quiz.antwortOffen());
    el('zurueck').disabled = unterwegs;
    el('quiz-knopf').hidden = imSpiel;
    el('spiel-knopf').hidden = imQuiz;
    document.body.classList.toggle('karte-an', quiz.offen() || spiel.offen());
    document.body.classList.toggle('karte-laeuft', imQuiz || imSpiel);
    document.body.classList.toggle('spiel-laeuft', imSpiel);
  }

  /* ---------- Animation ---------- */
  /* Im Hochformat folgt die Kamera dem Ball. In Quiz und Spiel ist die ganze Szene zu sehen. */
  const folgeKamera = () => hochformat.matches && !quiz.laeuft() && !spiel.laeuft();

  /* Läuft, solange sich Ball, Ansicht oder Kamera bewegen. */
  function animiere() {
    if (bildNr) return;
    let vorher = performance.now();
    const schritt = (jetzt) => {
      const dt = Math.max(0, Math.min(0.05, (jetzt - vorher) / 1000));
      vorher = jetzt;
      let angekommen = false;
      if (zustand.laeuft) {
        zustand.zeit += dt * bewegung.k.zeitlupe * bewegung.k.v0 / bewegung.k.massstab;
        if (zustand.zeit >= bewegung.zeitEnde) { zustand.zeit = bewegung.zeitEnde; zustand.laeuft = false; angekommen = true; }
      }
      const rest = zustand.draufsichtZiel - zustand.draufsicht;
      zustand.draufsicht = Math.abs(rest) < 0.01 ? zustand.draufsichtZiel : zustand.draufsicht + rest * Math.min(1, dt * 7);
      const ziel = kameraZiel(bewegung, zustand, folgeKamera());
      if (!folgeKamera()) Object.assign(kamera, ziel);
      const kameraFertig = bewegeKamera(kamera, ziel, dt);
      zeige();
      bildNr = zustand.laeuft || !kameraFertig || zustand.draufsicht !== zustand.draufsichtZiel ? requestAnimationFrame(schritt) : 0;
      if (angekommen) spiel.nachLauf();
    };
    bildNr = requestAnimationFrame(schritt);
  }

  /* Kamera ohne Bewegung ans Ziel setzen */
  function setzeKamera() {
    Object.assign(kamera, kameraZiel(bewegung, zustand, folgeKamera()));
    zeige();
  }
  /* Nach einer Änderung: im Hochformat gleitet die Kamera, sonst steht sie fest */
  function aktualisiere() {
    if (folgeKamera() && !wenigBewegung.matches) { zeige(); animiere(); } else setzeKamera();
  }
  hochformat.addEventListener('change', setzeKamera);

  /* ---------- Anzeige ---------- */
  function rechne() {
    bewegung = berechneBewegung({ masse: masse(), stufe: zustand.stufe, anzahl: zustand.anzahl, winkel: zustand.winkel }, kontext());
    if (zustand.tor !== null) bewegung = mitTor(bewegung, zustand.tor);
  }

  /* Texte nur bei Änderung schreiben: Wird der Text eines Knopfs während des
     Drückens ausgetauscht, kann der Browser den Klick verlieren. */
  function setzeText(id, text) { if (el(id).textContent !== text) el(id).textContent = text; }

  function zeige() {
    const z = zustand, m = masse();
    const format = folgeKamera() ? FORMAT_HOCH : FORMAT_QUER;
    el('szene').setAttribute('viewBox', `0 0 ${format.breite} ${format.hoehe}`);
    el('szene').innerHTML = zeichneSzene(bewegung, { ...z, faktor: faktor() }, kamera, format);
    aktualisierer.forEach((f) => f());

    const k = kontext();
    for (const id in k.texte) if (id !== 'szene') setzeText('text-' + id, k.texte[id]);
    el('szene').setAttribute('aria-label', k.texte.szene);
    setzeText('masse-wert', zahl(m) + ' ' + k.masseEinheit);
    el('masse-wert').hidden = !z.einheiten && z.ball !== 'variabel';
    el('masse-regler').hidden = z.ball !== 'variabel';
    setzeText('winkel-wert', z.winkel === 0 ? '0° gerade' : Math.abs(z.winkel) + '° nach ' + (z.winkel > 0 ? 'rechts' : 'links'));
    el('winkel-regler').value = z.winkel;
    el('winkel-regler').setAttribute('aria-valuetext', el('winkel-wert').textContent);
    el('masse-regler').setAttribute('aria-valuetext', zahl(m) + ' ' + k.masseWort);

    document.querySelectorAll('[data-schalter]').forEach((k) => k.setAttribute('aria-pressed', z[k.dataset.schalter]));
    el('schalter-beschriftung').disabled = !z.pfeile;
    el('schraeg').setAttribute('aria-pressed', z.draufsichtZiel === 0);
    el('draufsicht').setAttribute('aria-pressed', z.draufsichtZiel === 1);
    setzeText('start', z.laeuft ? 'Neu starten' : 'Start');

    /* Die aktuelle Spur gibt es erst, wenn der Ball durchgelaufen ist. */
    const fertig = z.zeit >= bewegung.zeitEnde;
    el('vergleich-setzen').disabled = !fertig;
    el('vergleich-hinweis').hidden = !(z.vergleichsspur && !z.vergleich);
    sperre();

    document.body.classList.toggle('feld-zu', !z.feldOffen);
    el('menue').setAttribute('aria-expanded', z.feldOffen);
    el('menue').setAttribute('aria-label', z.feldOffen ? 'Einstellungen schließen' : 'Einstellungen öffnen');

    el('berechnungen').hidden = !z.berechnungen;
    const fuelle = (id, n, farbe) => [...el(id).children].forEach((k, i) => { k.style.background = i < n ? farbe : ''; });
    fuelle('kasten-kraft', z.stufe, FARBE_FOEHN);
    [...el('kasten-kraft').children].forEach((i, nr) => { i.hidden = nr >= k.kraefte.length; });
    fuelle('kasten-zeit', z.anzahl, '#B3B3B3');
    fuelle('kasten-masse', Math.round(faktor()), k.farbeKaestchen || koerperFarbe(z.kontext, faktor()));
    const mitEinheit = {
      'stufe-wert': zahl(k.kraefte[z.stufe - 1]) + ' ' + k.kraftEinheit,
      'wert-kraft': zahl(k.kraefte[z.stufe - 1]) + ' ' + k.kraftEinheit,
      'anzahl-wert': k.dauerAnzeigen ? zahl(bewegung.deltaT) + ' s' : '',
      'wert-zeit': zahl(bewegung.deltaT) + ' s',
      'wert-masse': zahl(m) + ' ' + k.masseEinheit,
      'wert-zusatz': zahl(bewegung.echtesDeltaV, 3) + ' m/s'
    };
    for (const id in mitEinheit) { setzeText(id, mitEinheit[id]); el(id).hidden = !z.einheiten; }
    el('balken').style.width = bewegung.echtesDeltaV / (Math.max(...k.kraefte) * FOEHN_ANZAHL_MAX * k.dauer / k.masse) * 100 + '%';
  }

  rechne();
  setzeKamera();
}
