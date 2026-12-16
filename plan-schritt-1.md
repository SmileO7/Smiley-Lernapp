# Schritt 1: Projekt aufsetzen – Plan

**Ziel:** Eine leere React-App läuft lokal im Browser und zeigt die Überschrift „Lern-App".

**Ansatz:** Mit dem offiziellen Vite-Werkzeug ein React+TypeScript-Projekt erzeugen, die Demo-Inhalte entfernen, prüfen. Noch keine Tests-Bibliothek, kein Supabase, keine Formeln (kommen in späteren Schritten, wenn es etwas zu testen gibt).

**Technik:** Node v24, npm 12 (beide installiert), Vite (Vorlage `react-ts`).

**Entwurf:** design-lern-app.md

## Vorher
Ein echter Projektordner wird gebraucht (der Ordner dieser Sitzung wird gelöscht, wenn die Sitzung weg ist). Du wählst ihn aus, ich lege darin den Unterordner `lern-app` an.

## Aufgabe 1: Gerüst erzeugen und aufräumen

- [ ] **1.** Im gewählten Ordner ausführen: `npm create vite@latest lern-app -- --template react-ts` (bei Rückfragen: kein Rolldown-Experiment, „Install and start now" = Nein).
- [ ] **2.** In `lern-app`: `npm install`. Erwartet: endet ohne Fehler.
- [ ] **3.** `src/App.tsx` ersetzen durch eine Komponente `App`, die nur `<h1>Lern-App</h1>` rendert. Demo-Dateien `src/App.css` und `src/assets/` löschen, den Import in `App.tsx` und Reste in `src/index.css` entfernen, sodass nichts Kaputtes übrig bleibt.
- [ ] **4.** `npm run build` ausführen. Erwartet: Build erfolgreich, keine TypeScript-Fehler.
- [ ] **5.** `npm run dev` starten, die lokale Adresse (meist `http://localhost:5173`) im Browser öffnen. Erwartet: Seite zeigt „Lern-App", keine Fehler in der Browser-Konsole. Auch in schmaler Handy-Ansicht prüfen.
- [ ] **6.** Dev-Server wieder beenden. Ergebnis kurz berichten.

## Worauf ich achte
- Die Seite hat im `index.html` den Titel „Lern-App" und `<meta name="viewport">` (für das Handy).
- Nichts wird committet, solange du es nicht willst.
