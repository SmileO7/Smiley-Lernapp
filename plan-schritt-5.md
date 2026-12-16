> **Überholt:** Dieser Plan (Supabase) wurde nicht umgesetzt. Login und Sync laufen mit Firebase, siehe `design-lern-app.md`.

# Schritt 5: Login und Sync mit Supabase – Plan

**Ziel:** Man meldet sich mit E-Mail und Passwort an. Themen, Aufgaben und Bewertungen liegen in einer Datenbank bei Supabase statt im Browser. Am PC und am Handy siehst du denselben Stand.

**Ansatz:** Supabase ist die einzige Quelle der Wahrheit (der Browser speichert nichts mehr selbst, außer der Anmeldung). Die Datei `speicher.ts` wird zur **Datenschicht mit einzelnen Befehlen** (ein Thema speichern, eine Aufgabe löschen …) statt „ganze Liste speichern". Das ist robuster, wenn zwei Geräte gleichzeitig benutzt werden: Gerät A kann nichts überschreiben, was Gerät B neu angelegt hat. Die Oberfläche zeigt sofort die Änderung und speichert im Hintergrund; schlägt das Speichern fehl, erscheint eine Fehlermeldung und die Liste wird neu vom Server geladen.

**Technik:** `@supabase/supabase-js` (v2), Anmeldung mit E-Mail + Passwort (`signUp`, `signInWithPassword`, `signOut`, `onAuthStateChange`), Datenbank mit Zugriffsregeln (*Row Level Security*, kurz RLS: Jede Zeile gehört einem Nutzer, und die Datenbank erlaubt nur dem Besitzer Zugriff). Schlüssel kommen aus `.env.local` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`). Der „publishable key" ist dafür gedacht, im Browser zu stehen; geschützt sind die Daten durch RLS.

**Entwurf:** design-lern-app.md

## Dein Teil (kann ich nicht für dich machen, Konto und Passwort gehören dir)
1. Kostenloses Konto und ein neues Projekt auf supabase.com anlegen.
2. Den SQL-Text aus `supabase/schema.sql` im „SQL Editor" ausführen (legt die drei Tabellen und die Zugriffsregeln an).
3. In den Projekt-Einstellungen die „Project URL" und den „publishable key" in die Datei `.env.local` eintragen (ich lege `.env.example` als Vorlage an).
4. Dich in der App einmal registrieren. Danach in Supabase unter Authentication die Option „Allow new users to sign up" ausschalten, damit niemand sonst ein Konto anlegen kann (wichtig, sobald die App in Schritt 6 öffentlich im Netz steht).

Wir gehen diese Punkte später **einzeln** zusammen durch.

## Datenbank (`supabase/schema.sql`, wird vom Nutzer ausgeführt)
Drei Tabellen, alle mit `user_id uuid not null default auth.uid() references auth.users(id) on delete cascade`, RLS eingeschaltet, eine Regel „nur der Besitzer darf alles" (`using`/`with check ((select auth.uid()) = user_id)`) und `grant select, insert, update, delete … to authenticated`:
- `themen`: `id uuid primary key`, `name text not null`, `beschreibung text not null default ''`, `erstellt_am timestamptz not null default now()`
- `aufgaben`: `id uuid primary key`, `thema_id uuid not null references themen(id) on delete cascade`, `typ text not null check (typ in ('frage','rechnung'))`, `text text not null`, `loesung text not null`, `erstellt_am timestamptz not null default now()`
- `versuche`: `id uuid primary key default gen_random_uuid()`, `aufgabe_id uuid not null references aufgaben(id) on delete cascade`, `zeitpunkt bigint not null`, `richtig boolean not null`

**Wichtig:** Durch `on delete cascade` löscht die Datenbank beim Löschen eines Themas selbst die Aufgaben und deren Versuche. Der Aufräum-Code aus Schritt 3 und 4 wird dadurch überflüssig (siehe unten).

## Dateien
- Neu: `supabase/schema.sql`, `.env.example`
- Neu: `src/supabase.ts` – Client; fehlen die zwei Werte, zeigt die App eine verständliche Meldung statt zu crashen
- Neu: `src/zeilen.ts` + `src/zeilen.test.ts` – Umwandlung zwischen App-Objekten und Datenbankzeilen
- Neu: `src/Anmeldung.tsx` – Formular „Anmelden / Registrieren"
- Ändern: `src/speicher.ts` (komplett neu, async), `src/App.tsx` (Anmeldestatus, „Abmelden"), `src/ThemenListe.tsx`, `src/AufgabenListe.tsx`, `src/UebenAnsicht.tsx`, `src/ueben.ts` (+ Tests), `src/aufgaben.ts` (+ Tests), `src/themen.ts` bleibt
- `.gitignore`: prüfen, dass `.env.local` nicht eingecheckt würde (Vite-Vorlage ignoriert `*.local`)

## Aufgabe 1: Umwandlung Objekt ↔ Zeile (mit Tests)
Die Datenbank nutzt `thema_id`, `aufgabe_id`; die App `themaId`, `aufgabeId`.

**Schnittstelle (`src/zeilen.ts`):**
- `aufgabeZuZeile(a: Aufgabe): { id; thema_id; typ; text; loesung }` und `zeileZuAufgabe(z): Aufgabe`
- `versuchZuZeile(v: Versuch): { aufgabe_id; zeitpunkt; richtig }` (kein `id`, das vergibt die Datenbank)
- `themaZuZeile`/`zeileZuThema` (praktisch identisch, aber einheitlich)

Tests (zuerst rot): Hin- und Rückumwandlung ergibt wieder das Original; `user_id` und `erstellt_am` aus der Datenbank werden beim Zurückwandeln weggelassen.

- [ ] **1.** `npm install @supabase/supabase-js`.
- [ ] **2.** Tests schreiben → rot → implementieren → grün.

## Aufgabe 2: Datenschicht
**Schnittstelle (`src/speicher.ts`, alles `async`, Fehler werden als `Error` geworfen):**
- `themenLaden(): Promise<Thema[]>` (sortiert nach `erstellt_am`)
- `themaSpeichern(t: Thema): Promise<void>` (upsert), `themaEntfernen(id: string): Promise<void>`
- `aufgabenLaden(themaId: string): Promise<Aufgabe[]>` (sortiert nach `erstellt_am`)
- `aufgabeSpeichern(a: Aufgabe): Promise<void>`, `aufgabeEntfernen(id: string): Promise<void>`
- `versuchSpeichern(v: Versuch): Promise<void>` (insert)

Die Datenschicht selbst wird **nicht** per Unit-Test geprüft (sie ist nur eine dünne Hülle um Supabase), sondern im Browser gegen das echte Projekt (Aufgabe 5).

- [ ] **3.** `src/supabase.ts` (Client aus `import.meta.env`) und neue `speicher.ts` schreiben.
- [ ] **4.** `neuerVersuch(aufgabeId: string, richtig: boolean, jetzt: number = Date.now()): Versuch` in `ueben.ts` (ersetzt `versuchHinzufuegen`). Nicht mehr gebrauchte Funktionen samt Tests entfernen: `aufgabenVonThemaLoeschen`, `versucheVonAufgabenLoeschen`, `versuchHinzufuegen`. Tests anpassen, `npm test` → grün.

## Aufgabe 3: Oberfläche
- [ ] **5.** `Anmeldung.tsx`: Felder E-Mail und Passwort, Knöpfe „Anmelden" und „Registrieren", Fehlermeldungen von Supabase auf Deutsch kurz anzeigen (z. B. „Anmeldung fehlgeschlagen: …"); wenn nach dem Registrieren noch eine Bestätigungs-Mail nötig ist (`session` ist leer), Hinweis „Bitte bestätige deine E-Mail".
- [ ] **6.** `App.tsx`: Beim Start `getSession()` lesen und mit `onAuthStateChange` dranbleiben. Während des Ladens „Lädt …", ohne Anmeldung die Anmeldeseite, sonst die App mit einem Knopf „Abmelden".
- [ ] **7.** `ThemenListe.tsx`, `AufgabenListe.tsx`, `UebenAnsicht.tsx` auf die async Datenschicht umstellen: beim Öffnen laden („Lädt …"), nach jeder Änderung speichern (bei neu angelegtem Eintrag das letzte Element der neuen Liste, bei geändertem das mit der `id`), bei Fehler Meldung zeigen und neu laden. Die manuellen Aufräumschritte beim Löschen entfallen (macht die Datenbank).

## Aufgabe 4: Prüfen ohne Supabase
- [ ] **8.** `npm test`, `npm run build`, `npm run lint`: keine Fehler.
- [ ] **9.** Ohne eingetragene Schlüssel: App zeigt die Meldung „Supabase ist noch nicht eingerichtet" statt einer weißen Seite.

## Aufgabe 5: Prüfen mit deinem Supabase-Projekt (nach deinem Teil)
- [ ] **10.** Registrieren, abmelden, anmelden. Falsches Passwort zeigt eine Fehlermeldung.
- [ ] **11.** Thema, Aufgabe mit Formel, Übungsrunde anlegen. Seite neu laden: alles ist noch da.
- [ ] **12.** Sync: in einem zweiten Browserfenster (oder am Handy) anmelden: derselbe Stand. Dort etwas ändern, hier neu laden: sichtbar.
- [ ] **13.** Thema löschen: Aufgaben und Versuche sind in Supabase (Table Editor) mit weg.
- [ ] **14.** Abgemeldet sieht man keine Daten. Zugriffsregel: ein zweites Konto sieht die Daten des ersten nicht (nur wenn du magst; sonst prüfe ich es nur über die Regeln im SQL).

## Worauf ich achte (Randfälle)
- Ohne Internet oder bei Supabase-Fehler: verständliche Meldung, kein Absturz und keine verschwundene Liste.
- Schnelles Doppelklicken beim Anlegen erzeugt kein doppeltes Thema (der Eintrag bekommt seine `id` einmal, ein zweiter Speichern-Aufruf mit derselben `id` ist ein Upsert).
- Das Passwort wird nie gespeichert, geloggt oder von mir eingetippt. Du tippst es selbst.
- Der Browser-Speicher (`lern-app-…`) wird nicht mehr benutzt. **Bereits im Browser gespeicherte Themen werden nicht automatisch übernommen** (Standard: kein Import, weil das nur Testdaten waren). Falls du echte Inhalte drin hast, sag es mir, dann baue ich einen einmaligen Import.
- Die App funktioniert nur noch **mit Internet**.
- **Nicht** in diesem Schritt: Veröffentlichen im Netz (Schritt 6), Inhalte für Kurvendiskussion (Schritt 7), Offline-Betrieb, Teilen mit anderen.
- Nichts wird committet, solange du es nicht willst.
