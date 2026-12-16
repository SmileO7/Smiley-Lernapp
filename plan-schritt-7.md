# Schritt 7: Thema „Kurvendiskussion" mit Aufgaben füllen – Plan

**Ziel:** Du hast ein fertiges Thema „Kurvendiskussion" mit etwa 20 Aufgaben (Fragen und Rechnungen, jeweils mit Musterlösung) in der App und kannst sofort damit üben.

**Ansatz:** Die Inhalte schreibe ich als **Datei** (`inhalte/kurvendiskussion.json`), und die App bekommt einen Knopf **„Aus Datei importieren"**. So musst du nichts von Hand tippen, und du kannst später beliebig neue Themen von mir (oder selbst) als Datei einspielen. Alle Formeln und Rechnungen prüfe ich vor dem Einspielen maschinell nach.

**Entwurf:** design-lern-app.md (Schritt 5/6 sind zurückgestellt, Sync später mit Firebase)

## Inhalt (meine Annahmen, bitte korrigiere sie, wenn sie nicht passen)
- **Niveau:** Oberstufe, ganzrationale Funktionen (Polynome) bis Grad 4. Keine e-Funktionen, keine Trigonometrie.
- **Aufbau, rund 20 Aufgaben:**
  - **Grundwissen als Fragen (ca. 7):** Was ist eine Nullstelle? Notwendige und hinreichende Bedingung für Extremstellen. Bedingung für Wendestellen. Achsen- und Punktsymmetrie erkennen. Verhalten für x gegen ±∞. Was sagen f′ und f″ über Monotonie und Krümmung? Was ist ein Sattelpunkt?
  - **Rechnungen Schritt für Schritt (ca. 13)** an drei Beispielfunktionen, je Funktion die typischen Schritte einer Kurvendiskussion: `f(x)=x^3-3x`, `g(x)=x^4-4x^2`, `h(x)=\tfrac14x^3-\tfrac32x^2+\tfrac94x` (Symmetrie, Nullstellen, Ableitungen, Extrempunkte mit Art und y-Wert, Wendepunkt, Verhalten im Unendlichen, ggf. Monotonie).
- Jede Musterlösung zeigt den Rechenweg, nicht nur das Ergebnis.

## Datenformat der Datei
```json
{ "themen": [ { "name": "…", "beschreibung": "…",
  "aufgaben": [ { "typ": "frage" | "rechnung", "text": "…", "loesung": "…" } ] } ] }
```
In JSON müssen Rückstriche in Formeln verdoppelt werden (`\\frac`). Ich teste die fertige Datei deshalb mit dem echten Import.

## Dateien
- Neu: `src/import.ts` + `src/import.test.ts` – Datei einlesen und prüfen
- Neu: `inhalte/kurvendiskussion.json` – die Inhalte
- Ändern: `src/ThemenListe.tsx` (Knopf „Aus Datei importieren", Meldung), `src/index.css` (nur falls nötig)

## Aufgabe 1: Import-Logik (mit Tests)
**Schnittstelle (`src/import.ts`):**
- `inhalteLesen(text: string): { themen: Thema[]; aufgaben: Aufgabe[] }`
  - vergibt neue `id`s (`crypto.randomUUID()`), setzt bei jeder Aufgabe die passende `themaId`, kürzt Leerzeichen am Rand
  - wirft bei Fehlern einen `Error` mit **deutscher Meldung**, die sagt, wo es hakt (z. B. „Thema 1, Aufgabe 3: Musterlösung fehlt")
  - **Alles oder nichts:** bei einem Fehler wird nichts übernommen

Tests (zuerst rot):
- Gültige Datei mit 2 Themen und insgesamt 3 Aufgaben ergibt 2 Themen, 3 Aufgaben, alle `id`s eindeutig, jede Aufgabe verweist auf ihr Thema.
- Leerzeichen am Rand werden gekürzt; ein Thema ohne `aufgaben` oder mit leerer Liste ist erlaubt.
- Kaputtes JSON → Fehlermeldung „keine gültige Datei".
- Fehlendes `themen`, Thema ohne Namen, unbekannter `typ`, leerer Aufgabentext, leere Musterlösung → Fehler mit Position in der Meldung.
- Eine Datei mit einem Fehler in der letzten Aufgabe liefert **keine** Teilergebnisse (Fehler statt halber Import).

- [ ] **1.** Tests schreiben, `npm test` → rot; implementieren, `npm test` → grün.

## Aufgabe 2: Knopf in der Themenliste
- [ ] **2.** In `ThemenListe.tsx`: Knopf „Aus Datei importieren" (verstecktes Datei-Feld für `.json`). Nach Auswahl: Datei lesen, `inhalteLesen`, neue Themen und Aufgaben an die bestehenden anhängen und speichern (Schlüssel wie bisher über `speicher.ts`), Liste neu anzeigen. Meldung darunter, z. B. „1 Thema mit 20 Aufgaben importiert" oder die Fehlermeldung. Das Datei-Feld wird danach zurückgesetzt, damit dieselbe Datei erneut gewählt werden kann.
- **Meine Wahl:** Importiert man dieselbe Datei zweimal, entsteht das Thema zweimal (du kannst das doppelte löschen). Einfach statt Zusammenführen.

## Aufgabe 3: Inhalte schreiben und prüfen
- [ ] **3.** `inhalte/kurvendiskussion.json` schreiben (siehe oben). Formeln in LaTeX mit `$…$` und `$$…$$`.
- [ ] **4.** **Mathematik nachprüfen:** Alle Ableitungen, Nullstellen, Extrem- und Wendepunkte maschinell gegenrechnen (mit Python/SymPy, falls vorhanden, sonst mit einem Skript in Node) und mit den Musterlösungen vergleichen. Abweichungen korrigiere ich, bevor irgendetwas importiert wird.
- [ ] **5.** Datei mit `inhalteLesen`-Logik prüfen (läuft ohne Fehler, erwartete Anzahl Themen/Aufgaben).

## Aufgabe 4: Prüfen
- [ ] **6.** `npm test`, `npm run build`, `npm run lint`: keine Fehler.
- [ ] **7.** Im Browser (über den gebauten Stand, weil dein Dev-Server manchmal alte Zwischenstände ausliefert): Datei importieren, Meldung sehen, Thema öffnen. **Keine roten KaTeX-Fehler** auf der Seite (ich suche per Skript nach Fehlerelementen). Eine Übungsrunde komplett spielen. Falsche Datei (z. B. eine Textdatei) importieren: verständliche Fehlermeldung, nichts verändert. Handy-Breite ohne Überlauf, Konsole ohne Fehler.
- [ ] **8.** Meine Testdaten im Browser wieder entfernen. **Dein** Browser auf Port 5173 hat eigene Daten; die fasse ich nicht an. Den Import machst du dort selbst mit einem Klick.

## Worauf ich achte (Randfälle)
- Sehr große Datei oder Binärdatei: Fehlermeldung statt Absturz.
- Umlaute und Sonderzeichen (ä, ö, ü, ², ±) bleiben erhalten (Datei ist UTF-8).
- Formeln mit Rückstrichen (`\frac`, `\pm`, `\sqrt`) kommen nach dem Import richtig an.
- Bestehende Themen und Aufgaben bleiben beim Import unangetastet.
- **Nicht** in diesem Schritt: Export, Zusammenführen doppelter Themen, Sync (Firebase kommt später), Veröffentlichen.
- Nichts wird committet, solange du es nicht willst.
