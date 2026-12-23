/* =====================================================================
   EINSTELLUNGEN
   Alle Werte, die man später ändern möchte, stehen in dieser Datei.
   Knöpfe, Regler und Kästchen passen sich automatisch an.
   ===================================================================== */

/* ---------- Bälle im Labor (Gramm) ----------
   doppelt, vierfach und variabel gelten im selben Verhältnis auch für Fußball und Eisstock. */
const MASSE_EINFACH = 2.5;
const BAELLE = [
  { name: 'einfach', faktor: 1 },
  { name: 'doppelt', faktor: 2 },
  { name: 'vierfach', faktor: 4 }
];
const MASSE_VARIABEL_MIN = 2.5;
const MASSE_VARIABEL_MAX = 20;
const MASSE_VARIABEL_SCHRITT = 2.5;

/* ---------- Föhne ----------
   Anzahl der Stufen und Winkel gelten in allen Kontexten. */
const FOEHN_KRAEFTE = [5, 10, 15, 20];   // Millinewton, ein Eintrag pro Stufe
const FOEHN_ANZAHL_MAX = 4;
const FOEHN_WINKEL_MAX = 45;             // Grad nach links und rechts (kleiner als 90)
const FOEHN_WINKEL_SCHRITT = 1;          // Grad

/* ---------- Bewegung im Labor ---------- */
const ANFANGSGESCHWINDIGKEIT = 1;        // Meter pro Sekunde
const BLASZONE_BREITE = 0.1;             // Meter pro Föhn
const ZEITLUPE = 0.5;                    // 1 = Echtzeit, 0.5 = halbe Geschwindigkeit

/* ---------- Einstellungen beim Öffnen ---------- */
const STANDARD_KONTEXT = 'labor';        // 'labor', 'fussball' oder 'eisstock'
const STANDARD_BALL = 0;                 // Platz in BAELLE (0 = einfach) oder 'variabel'
const STANDARD_MASSE_VARIABEL = 7.5;     // Gramm
const STANDARD_STUFE = 2;
const STANDARD_ANZAHL = 1;
const STANDARD_WINKEL = 0;               // Grad, positiv = nach rechts
const STANDARD_PFEILE = false;
const STANDARD_BESCHRIFTUNG = false;
const STANDARD_EINHEITEN = false;
const STANDARD_ABLENKWINKEL = false;
const STANDARD_STROBOSKOP = false;
const STANDARD_VERGLEICHSSPUR = false;
const STANDARD_BERECHNUNGEN = false;
const STANDARD_DRAUFSICHT = false;
const STANDARD_BEDIENFELD_OFFEN = true;
const STANDARD_QUIZ_BEDIENFELD_OFFEN = false;   // Bedienfeld beim Start des Quizzes
const STANDARD_QUIZ_SPERRE = false;      // true = Start ist im Quiz bis zur Antwort gesperrt
const STANDARD_WINKEL_SPERRE = false;    // true = der Winkel ist im Spiel auf 0° gesperrt

/* ---------- Spiel ---------- */
const SPIEL_RUNDEN = 5;
const SPIEL_VERSUCHE = 5;                // pro Runde
const TOR_BREITE = 0.24;                 // Meter auf dem Tisch
const TOR_TIEFE = 0.095;
const TOR_VORNE = 0.66;                  // Abstand der Öffnung von der Anfangsrichtung des Balls
const TOR_LINKS = 0.3;                   // Bereich, in dem die Mitte des Tors liegen kann
const TOR_RECHTS = 0.95;
const TOR_ABSTAND = 0.1;                 // so weit liegen die Tore der Runden mindestens auseinander
const TOR_LOESUNGEN_MIN = 2;             // so viele Lösungen bei 0° hat jedes Tor mindestens

/* ---------- Darstellung ---------- */
const STROBOSKOP_ABSTAND = 0.1;          // Sekunden zwischen zwei Bildern (Labor)
const PFEIL_LAENGE = 0.26;               // Länge des Pfeils v_A auf dem Tisch
const BALL_RADIUS = 0.028;               // Meter

/* Kamera im Hochformat */
const KAMERA_FOLGE_BREITE = 0.98;        // sichtbare Tischbreite in Meter, während sie dem Ball folgt
const KAMERA_TEMPO = 8;                  // größer = folgt schneller

const FARBE_ANFANGSGESCHWINDIGKEIT = '#1F5FD0';
const FARBE_ZUSATZGESCHWINDIGKEIT = '#0B8A4B';
const FARBE_ENDGESCHWINDIGKEIT = '#D0202E';
const FARBE_FOEHN = '#A684D6';
const FARBE_BALL_LEICHT = '#F9961E';     // bei der kleinsten Masse
const FARBE_BALL_SCHWER = '#4A2410';     // bei der größten Masse
const FARBE_VERGLEICHSSPUR = '#5E5E5E';
const FARBE_ABLENKWINKEL = '#1C1B1A';
const FARBE_LINIE = '#1C1B1A';
const FARBE_TISCH = '#FFFFFF';
const FARBE_TISCHKANTE = '#CFCFCF';
/* Farben der Bedienelemente: css/style.css, ganz oben */

/* ---------- Aufbau auf dem Tisch (Meter) ----------
   Ursprung: Der Ball erreicht bei x = 0, y = 0 die erste Blaszone. */
const TISCH_LINKS = -0.72;
const TISCH_RECHTS = 1.12;
const TISCH_VORNE = -0.36;
const TISCH_HINTEN = 0.76;
const RINNE_START = -0.62;
const RINNE_ENDE = -0.2;
const RINNE_HOEHE = 0.051;

/* ---------- Kontexte ----------
   Bedienfeld, Berechnung und Szene gibt es nur ein Mal. Alles, was sich beim
   Umschalten ändert, steht hier. Neue Kontexte brauchen nur einen neuen Eintrag.

   masse         Masse von „einfach“
   kraefte       ein Eintrag pro Stufe
   dauer         Sekunden pro Föhn bzw. pro Stufe der Berührung
   v0            Anfangsgeschwindigkeit in Meter pro Sekunde
   massstab      so viele Meter entspricht 1 Meter auf dem Labortisch
   radius        Größe des Körpers im Bild (Meter auf dem Labortisch)
   Einheiten so wählen, dass sie zusammenpassen:
   mN · s = g · m/s   oder   N · s = kg · m/s */
const KONTEXTE = {
  labor: {
    name: 'Labor',
    masse: MASSE_EINFACH, masseEinheit: 'g', masseWort: 'Gramm',
    kraefte: FOEHN_KRAEFTE, kraftEinheit: 'mN',
    dauer: BLASZONE_BREITE / ANFANGSGESCHWINDIGKEIT, dauerAnzeigen: false,
    v0: ANFANGSGESCHWINDIGKEIT, massstab: 1, zeitlupe: ZEITLUPE, stroboskop: STROBOSKOP_ABSTAND,
    koerper: 'ball', antrieb: 'foehn', boden: 'tisch', tor: 'karton', rinne: true,
    radius: BALL_RADIUS, platzAnfang: 0.5,
    farbeLeicht: FARBE_BALL_LEICHT, farbeSchwer: FARBE_BALL_SCHWER,
    farbeBoden: FARBE_TISCH, farbeKante: FARBE_TISCHKANTE,
    texte: {
      masse: 'Masse des Balls', stufe: 'Stärke der Föhne', anzahl: 'Anzahl der Föhne', winkel: 'Winkel der Föhne',
      zeit: 'Zeit im Wind', szene: 'Tisch mit Rinne, Ball und Föhnen'
    }
  },
  fussball: {
    name: 'Fußball',
    masse: 0.4, masseEinheit: 'kg', masseWort: 'Kilogramm',
    kraefte: [40, 80, 120, 160], kraftEinheit: 'N',
    dauer: 0.01, dauerAnzeigen: true,
    v0: 4, massstab: 3, zeitlupe: 0.4, stroboskop: 0.075,
    koerper: 'fussball', antrieb: 'bein', boden: 'spielfeld', tor: 'netz', rinne: false,
    radius: 0.037, platzAnfang: 0.72,
    farbeLeicht: '#FFFFFF', farbeSchwer: '#7A7A7A', farbeKaestchen: '#8F8F8F',
    farbeBoden: '#CFE5C4', farbeKante: '#A9C79B',
    texte: {
      masse: 'Masse des Balls', stufe: 'Stärke des Schusses', anzahl: 'Dauer der Berührung', winkel: 'Winkel des Schusses',
      zeit: 'Dauer der Berührung', szene: 'Spielfeld mit rollendem Fußball und Bein'
    }
  },
  eisstock: {
    name: 'Eisstock',
    masse: 4, masseEinheit: 'kg', masseWort: 'Kilogramm',
    kraefte: [200, 400, 600, 800], kraftEinheit: 'N',
    dauer: 0.01, dauerAnzeigen: true,
    v0: 2, massstab: 3, zeitlupe: 0.75, stroboskop: 0.15,
    koerper: 'eisstock', antrieb: 'eisstock', boden: 'eis', tor: 'holz', rinne: false,
    radius: 0.046, platzAnfang: 0.72,
    farbeLeicht: FARBE_BALL_LEICHT, farbeSchwer: FARBE_BALL_SCHWER,
    farbeBoden: '#E4F0F7', farbeKante: '#B9CFDC',
    texte: {
      masse: 'Masse des Eisstocks', stufe: 'Stärke des Stoßes', anzahl: 'Dauer der Berührung', winkel: 'Winkel des Stoßes',
      zeit: 'Dauer der Berührung', szene: 'Eisfläche mit gleitendem Eisstock und zweitem Eisstock'
    }
  }
};
