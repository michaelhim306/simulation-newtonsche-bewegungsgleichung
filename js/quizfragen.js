/* =====================================================================
   QUIZFRAGEN
   Jede Frage stellt die Simulation selbst ein.

   antworten     die richtige Antwort beginnt mit einem Stern (*)
   kontext       'labor', 'fussball' oder 'eisstock'
   jetzt         Einstellung, um die es in der Frage geht
   vergleich     Einstellung der gepunkteten Vergleichsspur
   erklaerung    erscheint nach der Antwort

   Mögliche Angaben bei jetzt und vergleich:
     masse       'einfach', 'doppelt' oder 'vierfach'
     staerke     1 bis 4
     anzahl      1 bis 4, Anzahl der Föhne bzw. Dauer der Berührung
   Was fehlt, steht auf dem Standard aus einstellungen.js. Der Winkel ist immer 0°.
   ===================================================================== */
const QUIZ_FRAGEN = [
  {
    frage: 'Die Stärke des Föhns verdoppelt sich. Wie verändert sich die Zusatzgeschwindigkeit?',
    antworten: ['Sie halbiert sich.', 'Sie bleibt gleich.', '*Sie verdoppelt sich.'],
    kontext: 'labor', vergleich: { staerke: 2 }, jetzt: { staerke: 4 },
    erklaerung: 'Eine doppelt so große Kraft führt zu einer doppelt so großen Zusatzgeschwindigkeit.'
  },
  {
    frage: 'Die Anzahl der Föhne halbiert sich. Wie verändert sich die Zusatzgeschwindigkeit?',
    antworten: ['*Sie halbiert sich.', 'Sie bleibt gleich.', 'Sie verdoppelt sich.'],
    kontext: 'labor', vergleich: { anzahl: 2 }, jetzt: { anzahl: 1 },
    erklaerung: 'Eine halb so große Zeitdauer führt zu einer halb so großen Zusatzgeschwindigkeit.'
  },
  {
    frage: 'Die Masse des Balls verdoppelt sich. Wie verändert sich die Zusatzgeschwindigkeit?',
    antworten: ['*Sie halbiert sich.', 'Sie bleibt gleich.', 'Sie verdoppelt sich.'],
    kontext: 'labor', vergleich: { masse: 'einfach' }, jetzt: { masse: 'doppelt' },
    erklaerung: 'Eine doppelt so große Masse führt zu einer halb so großen Zusatzgeschwindigkeit.'
  },
  {
    frage: 'Die Anzahl der Föhne verdoppelt sich. Wie verändert sich die Zusatzgeschwindigkeit?',
    antworten: ['Sie halbiert sich.', 'Sie bleibt gleich.', '*Sie verdoppelt sich.'],
    kontext: 'labor', vergleich: { anzahl: 1 }, jetzt: { anzahl: 2 },
    erklaerung: 'Eine doppelt so große Zeitdauer führt zu einer doppelt so großen Zusatzgeschwindigkeit.'
  },
  {
    frage: 'Die Masse des Balls halbiert sich. Wie verändert sich die Zusatzgeschwindigkeit?',
    antworten: ['Sie halbiert sich.', 'Sie bleibt gleich.', '*Sie verdoppelt sich.'],
    kontext: 'labor', vergleich: { masse: 'doppelt' }, jetzt: { masse: 'einfach' },
    erklaerung: 'Eine halb so große Masse führt zu einer doppelt so großen Zusatzgeschwindigkeit.'
  },
  {
    frage: 'Die Stärke des Föhns halbiert sich. Wie verändert sich die Zusatzgeschwindigkeit?',
    antworten: ['*Sie halbiert sich.', 'Sie bleibt gleich.', 'Sie verdoppelt sich.'],
    kontext: 'labor', vergleich: { staerke: 4 }, jetzt: { staerke: 2 },
    erklaerung: 'Eine halb so große Kraft führt zu einer halb so großen Zusatzgeschwindigkeit.'
  },
  {
    frage: 'Die Stärke des Schusses verdreifacht sich. Wo landet der Ball aus Sicht der spielenden Person?',
    antworten: ['*Weiter links.', 'An derselben Stelle.', 'Weiter rechts.'],
    kontext: 'fussball', vergleich: { staerke: 1 }, jetzt: { staerke: 3 },
    erklaerung: 'Eine größere Kraft führt zu einer größeren Zusatzgeschwindigkeit und damit einer größeren Ablenkung.'
  },
  {
    frage: 'Die Dauer der Berührung halbiert sich. Wo landet der Ball aus Sicht der spielenden Person?',
    antworten: ['Weiter links.', 'An derselben Stelle.', '*Weiter rechts.'],
    kontext: 'fussball', vergleich: { anzahl: 4 }, jetzt: { anzahl: 2 },
    erklaerung: 'Eine kürzere Zeitdauer führt zu einer kleineren Zusatzgeschwindigkeit und damit einer kleineren Ablenkung.'
  },
  {
    frage: 'Die Masse des Balls vervierfacht sich. Wo landet der Ball aus Sicht der spielenden Person?',
    antworten: ['Weiter links.', 'An derselben Stelle.', '*Weiter rechts.'],
    kontext: 'fussball', vergleich: { masse: 'einfach' }, jetzt: { masse: 'vierfach' },
    erklaerung: 'Eine größere Masse führt zu einer kleineren Zusatzgeschwindigkeit und damit einer kleineren Ablenkung.'
  },
  {
    frage: 'Die Stärke des Schusses nimmt auf ein Viertel ab. Wo landet der Ball aus Sicht der spielenden Person?',
    antworten: ['Weiter links.', 'An derselben Stelle.', '*Weiter rechts.'],
    kontext: 'fussball', vergleich: { staerke: 4 }, jetzt: { staerke: 1 },
    erklaerung: 'Eine kleinere Kraft führt zu einer kleineren Zusatzgeschwindigkeit und damit einer kleineren Ablenkung.'
  },
  {
    frage: 'Die Masse des Eisstocks vervierfacht sich. Wie verändert sich die Zusatzgeschwindigkeit?',
    antworten: ['*Sie nimmt auf ein Viertel ab.', 'Sie halbiert sich.', 'Sie vervierfacht sich.'],
    kontext: 'eisstock', vergleich: { masse: 'einfach' }, jetzt: { masse: 'vierfach' },
    erklaerung: 'Eine vier Mal so große Masse führt zu einem Viertel der Zusatzgeschwindigkeit.'
  },
  {
    frage: 'Die Stärke des Stoßes verdreifacht sich. Wie verändert sich die Zusatzgeschwindigkeit?',
    antworten: ['Sie nimmt auf ein Drittel ab.', 'Sie halbiert sich.', '*Sie verdreifacht sich.'],
    kontext: 'eisstock', vergleich: { staerke: 1 }, jetzt: { staerke: 3 },
    erklaerung: 'Eine drei Mal so große Kraft führt zu einer drei Mal so großen Zusatzgeschwindigkeit.'
  },
  {
    frage: 'Die Dauer der Berührung nimmt auf ein Drittel ab. Wie verändert sich die Zusatzgeschwindigkeit?',
    antworten: ['*Sie nimmt auf ein Drittel ab.', 'Sie halbiert sich.', 'Sie verdreifacht sich.'],
    kontext: 'eisstock', vergleich: { anzahl: 3 }, jetzt: { anzahl: 1 },
    erklaerung: 'Ein Drittel der Zeitdauer führt zu einem Drittel der Zusatzgeschwindigkeit.'
  },
  {
    frage: 'Die Stärke der Föhne und die Anzahl der Föhne verdoppeln sich. Wie verändert sich die Zusatzgeschwindigkeit?',
    antworten: ['Sie nimmt auf ein Viertel ab.', 'Sie bleibt gleich.', '*Sie vervierfacht sich.'],
    kontext: 'labor', vergleich: { staerke: 1, anzahl: 1 }, jetzt: { staerke: 2, anzahl: 2 },
    erklaerung: 'Eine doppelt so große Kraft führt zu einer doppelt so großen Zusatzgeschwindigkeit, eine doppelt so große Zeitdauer führt ebenfalls zu einer doppelt so großen Zusatzgeschwindigkeit. Damit ist die resultierende Zusatzgeschwindigkeit vier Mal so groß.'
  },
  {
    frage: 'Die Masse des Balls und die Stärke der Föhne verdoppeln sich. Wie verändert sich die Zusatzgeschwindigkeit?',
    antworten: ['Sie nimmt auf ein Viertel ab.', '*Sie bleibt gleich.', 'Sie vervierfacht sich.'],
    kontext: 'labor', vergleich: { masse: 'einfach', staerke: 1 }, jetzt: { masse: 'doppelt', staerke: 2 },
    erklaerung: 'Eine doppelt so große Masse führt zu einer halb so großen Zusatzgeschwindigkeit, eine doppelt so große Kraft jedoch zu einer doppelt so großen Zusatzgeschwindigkeit. Damit bleibt die resultierende Zusatzgeschwindigkeit gleich.'
  }
];
