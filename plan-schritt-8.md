# Schritt 8: Fortschritt sichtbar machen – Plan

**Ziel:** Du siehst auf einen Blick, was bei dir schon sitzt und was nicht: pro Aufgabe ein Status, pro Thema eine Fortschrittsanzeige. Außerdem kannst du gezielt nur das üben, was noch nicht sitzt.

**Ansatz:** Die App speichert schon jede Bewertung als „Versuch" (Aufgabe, Zeitpunkt, richtig oder nicht). Daraus **berechnet** eine kleine, getestete Funktion den Status. Es kommt keine neue Datenhaltung dazu, also auch nichts, was später mit Firebase migriert werden müsste.

**Entwurf:** design-lern-app.md (dort unter „Offen für später" vorgemerkt)

## Wann gilt eine Aufgabe als „sitzt"? (meine Wahl, änderbar)
Ein Status pro Aufgabe, berechnet aus ihren Versuchen in zeitlicher Reihenfolge:
- **Neu:** noch nie geübt.
- **Sitzt:** die **letzten zwei** Versuche waren beide „Richtig".
- **Noch nicht sicher:** alles dazwischen (z. B. erst einmal richtig, oder zuletzt „Nochmal").

Warum zwei in Folge? Der Üben-Modus wiederholt eine „Nochmal"-Aufgabe in derselben Runde, bis sie richtig war. Ein einzelnes „Richtig" am Ende würde fast jede Aufgabe sofort als „sitzt" zeigen. Erst wenn du sie in einer späteren Runde nochmal richtig hast, ist sie wirklich gefestigt. Die Zahl 2 steht als eine Konstante (`SICHER_AB`) an einer Stelle und lässt sich leicht ändern.

## Was du siehst
- **Themenliste:** unter jedem Thema ein Balken und der Text, z. B. „12 von 20 sitzen". Themen ohne Aufgaben zeigen keinen Balken.
- **Aufgabenliste im Thema:** oben eine Zeile „12 von 20 sitzen · 5 noch nicht sicher · 3 neu" mit Balken. Jede Aufgabe hat ein Etikett **Neu**, **Noch nicht sicher** oder **Sitzt** (immer als Text, nicht nur als Farbe).
- **Üben:** zwei Knöpfe, „Alle üben" und „Offene üben (n)". „Offene" nimmt nur Aufgaben, die nicht „sitzt" sind, und ist ausgegraut, wenn alles sitzt.
- Nach einer Runde zeigt die Aufgabenliste sofort den neuen Stand.

## Dateien
- Neu: `src/fortschritt.ts` + `src/fortschritt.test.ts`
- Ändern: `src/AufgabenListe.tsx`, `src/ThemenListe.tsx`, `src/index.css`
- Unverändert: Datenformat, Speicher, `ueben.ts`, `UebenAnsicht.tsx` (bekommt wie bisher einfach eine Liste von Aufgaben)

## Aufgabe 1: Logik mit Tests
**Schnittstelle (`src/fortschritt.ts`):**
- `type Status = 'neu' | 'unsicher' | 'sitzt'`
- `const SICHER_AB = 2`
- `aufgabenStatus(aufgabeId: string, versuche: Versuch[]): Status`
- `type Fortschritt = { gesamt: number; neu: number; unsicher: number; sitzt: number }`
- `fortschritt(aufgaben: Aufgabe[], versuche: Versuch[]): Fortschritt`
- `offeneAufgaben(aufgaben: Aufgabe[], versuche: Versuch[]): Aufgabe[]` (alle, die nicht „sitzt" sind, in der ursprünglichen Reihenfolge)

Die Versuche werden nach `zeitpunkt` sortiert ausgewertet (gleicher Zeitpunkt: Reihenfolge der Liste bleibt). Die Eingabelisten werden nicht verändert.

Tests (zuerst rot):
- Keine Versuche → `neu`.
- `[richtig]` → `unsicher`; `[nochmal, richtig]` → `unsicher`; `[richtig, richtig]` → `sitzt`; `[nochmal, richtig, richtig]` → `sitzt`; `[richtig, richtig, nochmal]` → `unsicher`.
- Versuche anderer Aufgaben zählen nicht mit; Versuche in falscher Reihenfolge (nach `zeitpunkt` unsortiert) ergeben dasselbe wie sortierte.
- `fortschritt`: Zahlen stimmen, `neu + unsicher + sitzt === gesamt`; leere Aufgabenliste ergibt überall 0; Versuche zu unbekannten Aufgaben-IDs werden ignoriert.
- `offeneAufgaben`: enthält `neu` und `unsicher`, nicht `sitzt`; Reihenfolge bleibt; Eingabe unverändert; leer, wenn alles sitzt.

- [ ] **1.** Tests schreiben, `npm test` → rot.
- [ ] **2.** Implementieren, `npm test` → grün.

## Aufgabe 2: Aufgabenliste
- [ ] **3.** `AufgabenListe.tsx`: Versuche beim Öffnen laden (`versucheLaden`). Über der Liste die Fortschrittszeile mit `<progress>` und Text. Etikett pro Aufgabe. Knöpfe „Alle üben" / „Offene üben (n)". Beim Beenden oder Abschließen einer Runde die Versuche neu laden, damit der Stand sofort stimmt. „Offene üben" übergibt `offeneAufgaben(…)` an `UebenAnsicht`.

## Aufgabe 3: Themenliste
- [ ] **4.** `ThemenListe.tsx`: Aufgaben und Versuche laden und pro Thema `fortschritt(…)` berechnen. Pro Thema `<progress>` und „x von y sitzen" (nur bei mindestens einer Aufgabe).
- [ ] **5.** `index.css`: kleine Stile für Balken und Etiketten (Handy-tauglich, Text bleibt immer sichtbar, Etiketten nicht nur durch Farbe unterscheidbar).

## Aufgabe 4: Prüfen
- [ ] **6.** `npm test`, `npm run build`, `npm run lint`: keine Fehler.
- [ ] **7.** Im Browser über den gebauten Stand (dein Dev-Server liefert manchmal Altstände aus), mit Testdaten und von mir vorbereiteten Versuchen:
  - Frisch importiertes Thema: alles „Neu", „0 von 20 sitzen", „Offene üben (20)".
  - Eine Aufgabe zweimal in Folge „Richtig": Etikett wechselt auf „Sitzt", Zähler wird 1 von 20, „Offene üben (19)".
  - Eine echte Übungsrunde mit „Nochmal": Stand nach „Zurück zu den Aufgaben" stimmt.
  - „Offene üben": Die Runde enthält nur die offenen Aufgaben (Anzahl wie im Knopf).
  - Wenn alles sitzt: „Offene üben" ist ausgegraut.
  - Themenliste zeigt dieselben Zahlen wie die Aufgabenliste. Ein Thema ohne Aufgaben zeigt keinen Balken.
  - Handy-Breite ohne Überlauf, Konsole ohne Fehler.
- [ ] **8.** Testdaten im Browser wieder entfernen. Deinen Browser auf Port 5173 fasse ich nicht an. Deine bisherigen Bewertungen dort bleiben erhalten und zählen sofort mit.

## Worauf ich achte (Randfälle)
- Aufgabe wird nach dem Üben bearbeitet (Text geändert): ihr Verlauf bleibt erhalten (meine Wahl, einfach).
- Aufgabe gelöscht: ihre Versuche sind mit weg und tauchen nirgends mehr auf.
- Keine Division durch null bei Themen ohne Aufgaben.
- Etiketten und Zahlen sind für Screenreader lesbar (Text statt nur Farbe, `<progress>` mit Beschriftung).
- **Nicht** in diesem Schritt: Verlauf über die Zeit (Diagramme), Wiederholungs-Rhythmus nach Datum, Statistik über mehrere Themen, Sync.
- Nichts wird committet, solange du es nicht willst.
