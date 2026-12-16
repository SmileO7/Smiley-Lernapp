# Schritt 2: Themen anlegen, ändern, löschen – Plan

**Ziel:** Auf der Startseite kann man Themen anlegen, umbenennen und löschen. Sie bleiben nach dem Neuladen erhalten (vorerst nur im Browser, der Sync mit Supabase kommt in Schritt 5).

**Ansatz:** Die Logik (Themenliste ändern) kommt als kleine, getestete Funktionen in eine eigene Datei. Die Speicherung im Browser steckt in einer zweiten Datei, damit wir sie in Schritt 5 leicht gegen Supabase tauschen können. Die Oberfläche ist eine einfache Liste mit Formular.

**Technik:** React, TypeScript, Vitest (Test-Werkzeug für Vite, wird jetzt hinzugefügt, weil es erstmals Logik zum Testen gibt).

**Entwurf:** design-lern-app.md

## Datenform (aus dem Entwurf)
Thema: `{ id: string, name: string, beschreibung: string }`

## Dateien
- Neu: `src/themen.ts` – reine Funktionen, kein Browser nötig
- Neu: `src/themen.test.ts` – Tests dazu
- Neu: `src/speicher.ts` – Laden/Speichern im Browser (localStorage)
- Neu: `src/ThemenListe.tsx` – die Oberfläche
- Ändern: `src/App.tsx` (zeigt `ThemenListe`), `package.json` (Test-Befehl)

## Aufgabe 1: Logik mit Tests
**Schnittstelle (`src/themen.ts`):**
- `type Thema = { id: string; name: string; beschreibung: string }`
- `themaHinzufuegen(liste: Thema[], name: string, beschreibung: string): Thema[]`
- `themaAendern(liste: Thema[], id: string, name: string, beschreibung: string): Thema[]`
- `themaLoeschen(liste: Thema[], id: string): Thema[]`

Alle drei geben eine **neue** Liste zurück und verändern die alte nicht.

- [ ] **1.** Vitest installieren (`npm install -D vitest`), Skript `"test": "vitest run"` in `package.json`.
- [ ] **2.** Tests in `themen.test.ts` schreiben (laufen zuerst rot):
  - Hinzufügen: Liste wird um ein Thema länger, es hat eine eindeutige `id`, der Name ist ohne Leerzeichen am Rand gespeichert.
  - Hinzufügen mit leerem oder nur aus Leerzeichen bestehendem Namen: Liste bleibt unverändert.
  - Ändern: Name und Beschreibung ändern sich nur beim Thema mit dieser `id`, andere bleiben gleich. Leerer neuer Name ändert nichts.
  - Löschen: Thema mit dieser `id` ist weg, andere bleiben. Unbekannte `id` ändert nichts.
  - Die ursprüngliche Liste ist nach jedem Aufruf unverändert.
- [ ] **3.** `npm test` ausführen. Erwartet: Tests schlagen fehl („nicht definiert").
- [ ] **4.** Funktionen implementieren (`id` per `crypto.randomUUID()`). `npm test`. Erwartet: alles grün.

## Aufgabe 2: Speichern im Browser
**Schnittstelle (`src/speicher.ts`):**
- `themenLaden(): Thema[]`
- `themenSpeichern(liste: Thema[]): void`

Speicherschlüssel: `lern-app-themen`. Ist nichts gespeichert oder der Inhalt kaputt, kommt `[]` zurück (kein Absturz).

- [ ] **5.** Beide Funktionen schreiben. Kein eigener Test, weil sie nur localStorage umhüllen; geprüft wird in Aufgabe 3 im Browser.

## Aufgabe 3: Oberfläche
**`src/ThemenListe.tsx`:**
- Formular oben: Feld „Name", Feld „Beschreibung", Knopf „Thema anlegen".
- Darunter die Liste. Jedes Thema hat „Umbenennen/Ändern" (Name und Beschreibung direkt bearbeiten) und „Löschen".
- Löschen fragt vorher mit einer Bestätigung nach.
- Ist die Liste leer, steht dort ein kurzer Hinweis („Noch keine Themen").
- Jede Änderung wird sofort gespeichert; beim Start wird geladen.
- Bedienbar mit Tastatur (Enter schickt das Formular ab) und auf dem Handy nutzbar (große Knöpfe, volle Breite).

- [ ] **6.** Komponente schreiben, in `App.tsx` unter der Überschrift einbinden.
- [ ] **7.** `npm run build` und `npm run lint`. Erwartet: keine Fehler.
- [ ] **8.** Dev-Server starten und im Browser durchspielen: Thema anlegen, ändern, löschen, Seite neu laden (bleibt erhalten?), leerer Name wird abgelehnt, Handy-Breite sieht ordentlich aus, keine Fehler in der Konsole. Danach Server beenden.

## Worauf ich achte (Randfälle)
- Leerer Name oder nur Leerzeichen wird nicht angelegt.
- Sehr langer Name bricht das Layout nicht (Text umbricht).
- Kaputte Daten im Speicher führen nicht zu einer weißen Seite.
- Formelanzeige, Aufgaben und Üben-Modus sind **nicht** Teil dieses Schritts.
- Nichts wird committet, solange du es nicht willst.
