# Schritt 4: Üben-Modus – Plan

**Ziel:** In einem Thema startet man eine Übungsrunde. Die App zeigt eine Aufgabe nach der anderen: Du tippst deine Antwort oder Rechnung, deckst die Musterlösung auf, vergleichst und bewertest dich selbst mit „Richtig" oder „Nochmal". Jede Bewertung wird gespeichert.

**Ansatz:** Die Logik der Runde ist eine kleine, getestete Warteschlange (keine Oberfläche, kein Browser nötig). Die Oberfläche ist eine Ansicht, die diese Warteschlange anzeigt und füttert. Formeln werden wie in Schritt 3 mit `MathText` dargestellt.

**Entwurf:** design-lern-app.md

## So läuft eine Runde (meine Wahl, änderbar)
1. Im Thema gibt es oben den Knopf **„Üben"** (ausgegraut, solange das Thema keine Aufgaben hat).
2. Alle Aufgaben des Themas kommen in **zufälliger Reihenfolge** in eine Warteschlange.
3. Pro Aufgabe: Aufgabentext sehen → eigene Antwort/Rechnung ins Textfeld tippen (mit Formel-Vorschau) → **„Lösung aufdecken"**.
4. Danach siehst du Musterlösung **und** deine Antwort untereinander und bewertest dich: **„Richtig"** oder **„Nochmal"**.
5. „Nochmal" hängt die Aufgabe **hinten wieder an die Warteschlange an**, „Richtig" nimmt sie raus. Die Runde ist zu Ende, wenn die Warteschlange leer ist.
6. Jederzeit kann man mit **„Beenden"** abbrechen (dabei wird nichts Zusätzliches gespeichert).
7. Am Ende: „Geschafft!" mit Anzahl der Aufgaben und der Bewertungen insgesamt, und ein Knopf zurück zu den Aufgaben.

Deine getippte Antwort wird **nicht** gespeichert, nur ob du richtig oder „Nochmal" gesagt hast.

## Datenform
Versuch: `{ aufgabeId: string, zeitpunkt: number, richtig: boolean }` (`zeitpunkt` in Millisekunden, wie `Date.now()`)

## Dateien
- Neu: `src/ueben.ts` + `src/ueben.test.ts` – Logik
- Neu: `src/UebenAnsicht.tsx` – Oberfläche der Runde
- Ändern: `src/speicher.ts` (Versuche laden/speichern), `src/AufgabenListe.tsx` (Knopf „Üben", Aufgabe löschen löscht ihre Versuche), `src/ThemenListe.tsx` (Thema löschen löscht auch Versuche seiner Aufgaben), `src/index.css`

## Aufgabe 1: Logik mit Tests
**Schnittstelle (`src/ueben.ts`)**, alles gibt neue Werte zurück und verändert die Eingaben nicht:
- `type Versuch = { aufgabeId: string; zeitpunkt: number; richtig: boolean }`
- `type Runde = { warteschlange: Aufgabe[]; bewertungen: number }`
- `mischen<T>(liste: T[], zufall: () => number = Math.random): T[]` (Fisher-Yates)
- `rundeStarten(aufgaben: Aufgabe[], zufall?: () => number): Runde`
- `aktuelleAufgabe(runde: Runde): Aufgabe | undefined`
- `rundeBewerten(runde: Runde, richtig: boolean): Runde` – nimmt die erste Aufgabe heraus, hängt sie bei `richtig === false` hinten wieder an, zählt `bewertungen` um 1 hoch. Bei leerer Warteschlange: Runde unverändert.
- `rundeFertig(runde: Runde): boolean`
- `versuchHinzufuegen(liste: Versuch[], aufgabeId: string, richtig: boolean, jetzt: number = Date.now()): Versuch[]`
- `versucheVonAufgabenLoeschen(liste: Versuch[], aufgabeIds: string[]): Versuch[]`

Tests (zuerst rot):
- `mischen`: gleiche Elemente, Länge bleibt, Original unverändert, bei festem `zufall` (z. B. `() => 0`) vorhersagbares Ergebnis.
- `rundeStarten`: enthält alle Aufgaben, `bewertungen` ist 0; mit leerer Liste sofort `rundeFertig`.
- `rundeBewerten(…, true)`: erste Aufgabe ist weg, Rest in gleicher Reihenfolge, `bewertungen` +1.
- `rundeBewerten(…, false)`: Aufgabe steht jetzt am Ende, Länge gleich.
- Eine Runde mit 2 Aufgaben (A „Nochmal", dann B „Richtig", dann A „Richtig") endet nach 3 Bewertungen.
- `rundeBewerten` auf fertiger Runde ändert nichts.
- `versuchHinzufuegen`: neuer Eintrag mit übergebenem `jetzt`, Original unverändert.
- `versucheVonAufgabenLoeschen`: nur Versuche der genannten Aufgaben sind weg.

- [ ] **1.** Tests schreiben, `npm test` → rot.
- [ ] **2.** Funktionen implementieren, `npm test` → grün.

## Aufgabe 2: Speichern
- [ ] **3.** In `src/speicher.ts`: `versucheLaden(): Versuch[]` und `versucheSpeichern(liste: Versuch[]): void` (Schlüssel `lern-app-versuche`, kaputt/fehlend → `[]`, mit dem vorhandenen Hilfs-`laden`).

## Aufgabe 3: Oberfläche
- [ ] **4.** `UebenAnsicht.tsx` mit den Eigenschaften `aufgaben: Aufgabe[]` und `onFertig: () => void`. Zeigt Aufgabentyp, Aufgabentext (`MathText`), Textfeld für die eigene Antwort (mit Live-Vorschau, nur wenn etwas getippt ist), „Lösung aufdecken". Nach dem Aufdecken: Musterlösung und eigene Antwort (beide `MathText`), „Richtig" / „Nochmal". Jede Bewertung ruft `versuchHinzufuegen` auf und speichert. Oben eine Zeile „Noch X in der Runde" und der Knopf „Beenden". Am Ende der Abschlussbildschirm. Das Antwortfeld wird bei jeder neuen Aufgabe geleert.
- [ ] **5.** `AufgabenListe.tsx`: Knopf „Üben" neben „Zurück" (ausgegraut ohne Aufgaben); beim Klick zeigt die Liste stattdessen `UebenAnsicht` mit den Aufgaben **dieses Themas**; `onFertig` kehrt zur Liste zurück. Beim Löschen einer Aufgabe auch ihre Versuche löschen.
- [ ] **6.** `ThemenListe.tsx`: Beim Löschen eines Themas auch die Versuche aller seiner Aufgaben löschen (die Aufgaben-IDs vor dem Löschen aus dem Speicher lesen).

## Aufgabe 4: Prüfen
- [ ] **7.** `npm test`, `npm run build`, `npm run lint`: keine Fehler.
- [ ] **8.** Im Browser (Testdaten mit 3 Aufgaben, danach wieder entfernen): Runde starten, Antwort tippen, aufdecken, einmal „Nochmal" (Aufgabe kommt später wieder), alles „Richtig" → Abschlussbildschirm. Neu laden: Versuche sind im Speicher (`lern-app-versuche`). „Beenden" mittendrin geht zurück zur Liste. Thema ohne Aufgaben: „Üben" ist ausgegraut. Aufgabe löschen und Thema löschen räumen ihre Versuche mit auf. Handy-Breite: nichts läuft über, alle Knöpfe gut tippbar. Keine Fehler in der Konsole.

## Worauf ich achte (Randfälle)
- Leeres Antwortfeld ist erlaubt (man darf auch „im Kopf" rechnen und trotzdem aufdecken).
- Nach „Richtig" auf der letzten Aufgabe kein Absturz, sondern Abschlussbildschirm.
- Doppelklick auf „Richtig"/„Nochmal" bewertet nicht zwei Aufgaben auf einmal (nach der Bewertung ist wieder die „Aufdecken"-Ansicht der nächsten Aufgabe).
- Eine Aufgabe, die du mit „Nochmal" bewertest, hat eine neue leere Antwort, nicht deine alte.
- **Nicht** in diesem Schritt: Fortschrittsanzeige über die Zeit, Wiederholungs-Rhythmus, Prüfung durch die App, Login/Sync (Schritt 5).
- Nichts wird committet, solange du es nicht willst.
