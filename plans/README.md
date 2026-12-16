# Pläne zur Überarbeitung der Oberfläche

Erstellt am 2026-12-16 mit dem Skill „improve" (Auftrag: „Bitte überarbeite die UI"). Reihenfolge einhalten, sofern bei „Hängt ab von" nichts anderes steht. Jeder Ausführende: Plan komplett lesen, Abbruchbedingungen beachten, am Ende die eigene Zeile aktualisieren.

Das Projekt ist **kein Git-Repository**; die Pläne prüfen deshalb per `grep` am Anfang, ob der Ist-Zustand noch stimmt.

## Reihenfolge und Status

| Plan | Titel | Priorität | Aufwand | Hängt ab von | Status |
|------|-------|-----------|---------|--------------|--------|
| 001 | Platzhalter erklären die Dollarzeichen | P3 | S | — | DONE |
| 002 | Löschen rot, Richtig grün (Knopfrollen) | P1 | S | — | DONE |
| 003 | Eine Formel-Leiste pro Formular | P1 | S | — | DONE |
| 004 | Üben-Ansicht mit Aufgabenkarte | P2 | M | 002, 003 | DONE (Abweichung: `.knoepfe-gross` mit `flex-basis` statt `flex: 1` und `margin-top: 1rem`, sonst 2 px Breitenunterschied und kein Abstand zur Musterlösung) |
| 005 | Anlege-Formulare einklappen | P2 | M | 003 | DONE (Abweichung: Thema-Formular klappt nur bei erfolgreichem Anlegen zu, nicht bei leerem Namen) |
| 006 | Gestaltungssystem (Farben, Karten, Knöpfe) | P3 | M | 002, 003, 004, 005 | DONE (Zusatzregel `.liste li .leiste`, damit die Leiste im Bearbeiten-Formular zur Kartenfarbe passt) |
| 007 | Dunkelmodus und sichtbarer Fokus | P3 | S | 006 | DONE (Zusatzregel `.leiste button:focus-visible` mit Innen-Rahmen, weil die scrollende Leiste den Außenrahmen abschnitt) |

Statuswerte: TODO | IN PROGRESS | DONE | BLOCKED (mit einem Satz Grund) | REJECTED (mit einem Satz Begründung)

## Hinweise zur Abhängigkeit

- 004 braucht 002, weil dort die Klasse `positiv` für „Richtig" eingeführt wird, die 004 im Markup voraussetzt.
- 003 und 005 ändern beide `src/AufgabenListe.tsx`: nacheinander ausführen, nie parallel.
- 006 stellt die in 002 und 004 eingeführten Farben auf Variablen um und setzt deshalb alle vier vorherigen Pläne voraus.
- 007 überschreibt die Variablen aus 006 für den Dunkelmodus.
- 001 und 002 sind unabhängig und in wenigen Minuten erledigt.

## Gemeinsame Regeln für alle Pläne

- Befehle: `npm test` (erwartet 7 Dateien, 83 Tests grün), `npm run build`, `npm run lint`.
- Browser-Prüfung nur über den **gebauten** Stand: `npm run preview -- --host 127.0.0.1 --port 4173`.
- Der Dev-Server auf Port 5173 gehört der Nutzerin/dem Nutzer: nicht beenden, nicht neu starten, deren Browserdaten dort nicht anfassen.
- Testdaten im Browser nach der Prüfung wieder entfernen (`lern-app-themen`, `lern-app-aufgaben`, `lern-app-versuche`); den eigenen Vorschau-Server nur über seine Prozess-ID beenden.
- Nichts committen oder pushen; es gibt kein Repository.
- Knopf- und Feldtexte (`Beenden`, `Lösung aufdecken`, `Richtig`, `Nochmal`, `aria-label`s) nicht ändern, weil Prüfskripte und Nutzer sie darüber finden.

## Geprüft und verworfen

- **Handy-Breite / Überlauf**: Seite bleibt bei 375 px schmal; wurde in früheren Schritten bereits geprüft und behoben.
- **Knopfgröße**: Knöpfe sind schon mindestens 44 px (Formel-Leiste 40 px) hoch; kein Handlungsbedarf.

## Nicht geprüft

- Dunkelmodus und die Handy-Ansicht der Üben-Seite wurden im Browser nicht neu angesehen, nur im Code gelesen (Plan 007 prüft den Dunkelmodus ausdrücklich).
- Verhalten der Handy-Tastatur auf einem echten Gerät (nur im Emulator getestet).
