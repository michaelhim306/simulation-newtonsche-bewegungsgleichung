/* =====================================================================
   QUIZ: Ablauf und Anzeige. Die Fragen stehen in quizfragen.js.
   sim: { zustand, stelle, starte, aktualisiere } aus app.js
   ===================================================================== */
function erstelleQuiz(sim) {
  const el = (id) => document.getElementById(id);
  const HAKEN = '<svg viewBox="0 0 24 24" role="img" aria-label="richtig"><path d="M4 13l5 5L20 6"/></svg>';
  const KREUZ = '<svg viewBox="0 0 24 24" role="img" aria-label="falsch"><path d="M5 5l14 14M19 5L5 19"/></svg>';

  let phase = 'aus';          // 'aus', 'offen' (Antwort fehlt), 'geprueft' oder 'ende'
  let nr = 0, gewaehlt = -1, ergebnisse = [], vorher = null, geprueftUm = 0;

  const laeuft = () => phase === 'offen' || phase === 'geprueft';
  const richtig = (antwort) => antwort.startsWith('*');

  /* Angaben einer Frage → Einstellungen der Simulation */
  const einstellung = (a) => ({
    ball: a.masse ? BAELLE.findIndex((b) => b.name === a.masse) : STANDARD_BALL,
    stufe: a.staerke || STANDARD_STUFE,
    anzahl: a.anzahl || STANDARD_ANZAHL,
    winkel: 0
  });

  function zeigeFrage() {
    const f = QUIZ_FRAGEN[nr];
    phase = 'offen';
    gewaehlt = -1;
    sim.stelle({ ...einstellung(f.vergleich), kontext: f.kontext });
    const spur = sim.spur();
    sim.stelle({ ...einstellung(f.jetzt), vergleich: spur, vergleichsspur: true });

    el('quiz-antworten').innerHTML = '';
    f.antworten.forEach((antwort, i) => {
      const k = document.createElement('button');
      k.type = 'button';
      k.innerHTML = '<span></span>';
      k.firstChild.textContent = antwort.replace('*', '');
      k.addEventListener('click', () => { gewaehlt = i; zeige(); });
      el('quiz-antworten').append(k);
    });
    zeige();
    el('quiz-frage').focus({ preventScroll: true });
  }

  function pruefe() {
    const f = QUIZ_FRAGEN[nr], treffer = richtig(f.antworten[gewaehlt]);
    phase = 'geprueft';
    geprueftUm = performance.now();
    ergebnisse.push(treffer);
    [...el('quiz-antworten').children].forEach((k, i) => {
      k.disabled = true;
      if (richtig(f.antworten[i])) { k.className = 'richtig'; k.insertAdjacentHTML('beforeend', HAKEN); }
      else if (i === gewaehlt) { k.className = 'falsch'; k.insertAdjacentHTML('beforeend', KREUZ); }
    });
    el('quiz-rueckmeldung').textContent = (treffer ? 'Richtig! ' : 'Leider falsch. ') + f.erklaerung;
    zeige();
    if (sim.zustand.zeit === 0) sim.starte();
  }

  /* Die Einstellungen von vor dem Quiz kommen zurück. Ein im Quiz geöffnetes Bedienfeld bleibt offen. */
  function stelleZurueck() {
    if (vorher) sim.stelle({ ...vorher, feldOffen: vorher.feldOffen || sim.zustand.feldOffen });
    vorher = null;
  }

  function starteQuiz() {
    const { kontext, ball, masseVariabel, stufe, anzahl, winkel, vergleich, vergleichsspur, feldOffen } = sim.zustand;
    vorher = { kontext, ball, masseVariabel, stufe, anzahl, winkel, vergleich, vergleichsspur, feldOffen };
    sim.zustand.feldOffen = STANDARD_QUIZ_BEDIENFELD_OFFEN;
    nr = 0;
    ergebnisse = [];
    zeigeFrage();
  }

  function zeigeEnde() {
    phase = 'ende';
    stelleZurueck();
    const punkte = ergebnisse.filter(Boolean).length;
    el('quiz-punkte').textContent = `${punkte} von ${ergebnisse.length} ${ergebnisse.length === 1 ? 'Punkt' : 'Punkte'}`;
    el('quiz-kaestchen').innerHTML = ergebnisse.map((r) => `<i class="${r ? 'voll' : ''}">${r ? HAKEN : ''}</i>`).join('');
    zeige();
    el('quiz-punkte').focus({ preventScroll: true });
  }

  function beende() {
    phase = 'aus';
    stelleZurueck();
    zeige();
  }

  function zeige() {
    el('quiz').hidden = phase === 'aus';
    el('quiz-fragen').hidden = !laeuft();
    el('quiz-ende').hidden = phase !== 'ende';
    el('quiz-knopf').textContent = laeuft() ? 'Quiz beenden' : 'Quiz';
    if (laeuft()) {
      const f = QUIZ_FRAGEN[nr];
      el('quiz-kopf').textContent = `Frage ${nr + 1} von ${QUIZ_FRAGEN.length}`;
      el('quiz-frage').textContent = f.frage;
      if (phase === 'offen') {
        [...el('quiz-antworten').children].forEach((k, i) => k.setAttribute('aria-pressed', i === gewaehlt));
        el('quiz-rueckmeldung').textContent = '';
      } else [...el('quiz-antworten').children].forEach((k) => k.removeAttribute('aria-pressed'));
      el('quiz-weiter').disabled = phase === 'offen' && gewaehlt < 0;
      el('quiz-weiter').textContent = phase === 'offen' ? 'Antwort prüfen' : nr + 1 < QUIZ_FRAGEN.length ? 'Nächste Frage' : 'Zum Ergebnis';
    }
    sim.aktualisiere();
    /* auf kleinen Bildschirmen: die Frage bzw. die Erklärung ins Bild holen */
    if (phase !== 'aus') el(phase === 'geprueft' ? 'quiz-fuss' : 'quiz').scrollIntoView({ block: 'nearest' });
  }

  el('quiz-knopf').addEventListener('click', () => {
    if (laeuft()) { beende(); el('quiz-knopf').focus({ preventScroll: true }); } else starteQuiz();
  });
  el('quiz-weiter').addEventListener('click', () => {
    if (phase === 'geprueft' && performance.now() - geprueftUm < 400) return;   // Doppelklick soll nichts überspringen
    if (phase === 'offen') pruefe();
    else if (++nr < QUIZ_FRAGEN.length) zeigeFrage();
    else zeigeEnde();
  });
  el('quiz-wiederholen').addEventListener('click', starteQuiz);
  el('quiz-schliessen').addEventListener('click', () => { beende(); el('quiz-knopf').focus({ preventScroll: true }); });

  return { laeuft, offen: () => phase !== 'aus', antwortOffen: () => phase === 'offen', beende };
}
