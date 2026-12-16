# Plan 005: Anlege-Formulare einklappen, damit die Listen oben stehen

> **Hinweis für den Ausführenden**: Arbeite Schritt für Schritt. Führe jede Prüfung aus und vergleiche mit dem erwarteten Ergebnis, bevor du weitermachst. Tritt eine Bedingung aus „Abbruchbedingungen" ein, hör auf und melde es, statt zu improvisieren. Trage am Ende den Status in `plans/README.md` ein.
>
> **Abweichungs-Check (zuerst)**: Kein Git-Repository. Prüfe: `grep -n "FormelLeiste" src/AufgabenListe.tsx` → mindestens 1 Treffer (kommt aus Plan 003; fehlt es → Abbruchbedingung). `grep -n "Thema anlegen" src/ThemenListe.tsx` → 1 Treffer; `grep -n "Aufgabe anlegen" src/AufgabenListe.tsx` → 1 Treffer.

## Status

- **Priorität**: P2
- **Aufwand**: M
- **Risiko**: MED (Formularzustand und Fokus beim Ein-/Ausklappen)
- **Hängt ab von**: `plans/003-eine-formelleiste-pro-formular.md` (beide ändern `AufgabenListe.tsx`; danach ausführen, nicht parallel)
- **Kategorie**: dx (Bedienung)
- **Geplant am**: 2026-12-16 (kein Git; Stand: 83 Tests grün, Build und Lint sauber)

## Warum das wichtig ist

Auf der Startseite belegen „Thema anlegen" (zwei Felder + Knopf) und „Aus Datei importieren" den oberen Teil, bevor überhaupt ein Thema zu sehen ist. In der Aufgabenansicht steht das Anlege-Formular (rund 400 px hoch) vor allen Aufgaben. Gelernt wird aber überwiegend, Inhalte angelegt werden seltener. Einklappbare Formulare bringen die Listen nach oben, ohne Funktionen zu entfernen.

## Ist-Zustand

React-19-/TypeScript-App, deutsche Namen, Zustand mit `useState`.

`src/ThemenListe.tsx` (Rückgabe ab Zeile 111): zuerst `<form onSubmit={anlegen} className="formular">` mit zwei Eingaben (`aria-label="Name"`, `aria-label="Beschreibung"`) und `<button type="submit">Thema anlegen</button>`; danach `<div className="formular">` mit dem Knopf „Aus Datei importieren", einem versteckten Datei-Input (`hidden`, `aria-label="Importdatei"`) und `{importMeldung && <p role="status">…}`; danach die Themenliste. Die Funktion `anlegen` (Zeile 77) setzt nach dem Speichern `setName('')` und `setBeschreibung('')`.

`src/AufgabenListe.tsx` (Rückgabe ab Zeile ~162): Knopfzeile (Zurück / Alle üben / Offene üben), `<h2>`, Fortschrittsbalken, dann `<Eingabe … knopf="Aufgabe anlegen" onAbschicken={anlegen} />`, dann die Aufgabenliste. `anlegen` (Zeile ~124) speichert die Aufgabe und leert `text` und `loesung`. Dieselbe Unterkomponente `Eingabe` wird auch beim Bearbeiten innerhalb der Liste benutzt (bleibt unverändert sichtbar).

Es gibt keine Komponententests; Oberfläche wird im Browser geprüft.

## Befehle

| Zweck | Befehl | Erwartet |
|---|---|---|
| Tests | `npm test` | alle grün (7 Dateien, 83 Tests) |
| Build + Typprüfung | `npm run build` | Exit 0, „built in" |
| Lint | `npm run lint` | Exit 0 |
| Vorschau | `npm run preview -- --host 127.0.0.1 --port 4173` (Hintergrund) | `http://127.0.0.1:4173/` antwortet |

## Umfang

**Im Umfang**: `src/ThemenListe.tsx` (Rückgabe-JSX, ein neuer `useState`, `anlegen`), `src/AufgabenListe.tsx` (Rückgabe-JSX, ein neuer `useState`), `src/index.css` (nur falls nötig anhängen).

**Nicht im Umfang**: Logikdateien, Löschen/Bearbeiten, die Bearbeiten-Formulare in den Listen, Import-Logik, `Eingabe`-Interna. Port 5173 (Dev-Server der Nutzerin/des Nutzers) nicht anfassen.

## Entscheidungen (bereits getroffen, nicht ändern)

- **Themen**: Formular nach erfolgreichem Anlegen wieder einklappen (selten, einmalig).
- **Aufgaben**: Formular nach dem Anlegen **offen lassen** (Felder werden geleert), weil man meist mehrere Aufgaben hintereinander einträgt.
- Standard beim Öffnen der Seite: beide Formulare **eingeklappt**.
- Knopf statt `<details>`, damit Verhalten und Fokus kontrolliert bleiben.

## Schritte

### Schritt 1: `ThemenListe.tsx` umbauen

- Neuer Zustand: `const [neuOffen, setNeuOffen] = useState(false)`.
- Den bisherigen `<form className="formular">` und den Import-Block ersetzen durch:
  ```tsx
  <div className="knoepfe">
    <button type="button" aria-expanded={neuOffen} onClick={() => setNeuOffen((o) => !o)}>
      {neuOffen ? 'Abbrechen' : '+ Neues Thema'}
    </button>
    <button type="button" onClick={() => dateiFeld.current?.click()}>Aus Datei importieren</button>
    <input ref={dateiFeld} type="file" accept=".json,application/json" onChange={importieren} hidden aria-label="Importdatei" />
  </div>
  {importMeldung && <p role="status">{importMeldung}</p>}
  {neuOffen && (
    <form onSubmit={anlegen} className="formular">
      <input autoFocus value={name} … aria-label="Name" />
      <input value={beschreibung} … aria-label="Beschreibung" />
      <button type="submit">Thema anlegen</button>
    </form>
  )}
  ```
  (Inhalte der Inputs wie im Bestand übernehmen.)
- In `anlegen` nach `setBeschreibung('')` ergänzen: `setNeuOffen(false)`.

**Prüfen**: `npm run build` und `npm run lint` → Exit 0.

### Schritt 2: `AufgabenListe.tsx` umbauen

- Neuer Zustand: `const [neuOffen, setNeuOffen] = useState(false)`.
- Vor dem bisherigen `<Eingabe … knopf="Aufgabe anlegen" …/>` einen Knopf einfügen und `Eingabe` bedingt rendern:
  ```tsx
  <div className="knoepfe">
    <button type="button" aria-expanded={neuOffen} onClick={() => setNeuOffen((o) => !o)}>
      {neuOffen ? 'Formular einklappen' : '+ Neue Aufgabe'}
    </button>
  </div>
  {neuOffen && <Eingabe … /* bisherige Props unverändert */ />}
  ```
- `anlegen` bleibt unverändert (kein Einklappen).

**Prüfen**: `npm run build` und `npm run lint` → Exit 0.

### Schritt 3: Tests, Build, Lint, Browser

1. `npm test`, `npm run build`, `npm run lint` → fehlerfrei.
2. Vorschau starten (Prozess-ID merken), Browser leeren (`localStorage.clear()` nur für die Schlüssel `lern-app-*`), Testdaten:
   ```js
   localStorage.setItem('lern-app-themen', JSON.stringify([{id:'t1',name:'Test',beschreibung:'x'}]));
   localStorage.setItem('lern-app-aufgaben', JSON.stringify([{id:'a1',themaId:'t1',typ:'frage',text:'Frage 1',loesung:'Antwort 1'}]));
   location.reload();
   ```
3. Startseite: kein Eingabefeld sichtbar; das Thema „Test" steht direkt unter der Knopfzeile (`document.querySelector('.liste').getBoundingClientRect().top < 160`). „+ Neues Thema" klicken: Formular erscheint, Feld „Name" hat den Fokus (`document.activeElement.getAttribute('aria-label') === 'Name'`). Thema anlegen: Formular klappt zu, neues Thema in der Liste. „Aus Datei importieren" funktioniert weiter (`inhalte/kurvendiskussion.json` hochladen: Meldung „1 Thema mit 20 Aufgaben importiert.").
4. Thema öffnen: Liste der Aufgaben beginnt oben; „+ Neue Aufgabe" klappt das Formular mit **einer** Formel-Leiste auf; Aufgabe anlegen: Felder leer, Formular **bleibt offen**, neue Aufgabe in der Liste.
5. „Ändern" an einer Aufgabe öffnet weiterhin das Bearbeiten-Formular in der Liste, unabhängig vom Einklappen.
6. Bei 375 px: kein seitliches Überlaufen.
7. Aufräumen (Schlüssel `lern-app-themen`, `lern-app-aufgaben`, `lern-app-versuche` entfernen; nur eigenen Server über die Prozess-ID beenden).

## Testplan

Keine neue Logik; Nachweis über die 83 bestehenden Tests plus Browser-Prüfung aus Schritt 3 (Öffnen, Anlegen, Offenbleiben, Import, Bearbeiten).

## Fertig, wenn (alles muss gelten)

- [ ] `npm test`, `npm run build`, `npm run lint` fehlerfrei
- [ ] Beide Formulare starten eingeklappt; Verhalten wie in „Entscheidungen" und Schritt 3
- [ ] Import und Bearbeiten funktionieren weiter
- [ ] Nur `ThemenListe.tsx`, `AufgabenListe.tsx` (und höchstens `index.css`) geändert
- [ ] Status in `plans/README.md` aktualisiert

## Abbruchbedingungen

- `FormelLeiste` fehlt in `AufgabenListe.tsx` (Plan 003 nicht ausgeführt).
- Beim Ausklappen verliert der Formelknopf-Mechanismus den Fokus oder die Aufgabe lässt sich nicht mehr anlegen: Änderung zurücknehmen und melden.
- Der Import-Datei-Input funktioniert nicht mehr (er muss weiter im DOM stehen, `hidden`, nicht bedingt gerendert).

## Hinweise zur Pflege

- Der Datei-Input steht absichtlich **außerhalb** der bedingt gerenderten Formulare, damit der Import immer geht.
- Reviewer: prüfen, dass nach dem Anlegen einer Aufgabe der Cursor wieder im Aufgabentext sinnvoll steht (nicht verlangt; wäre ein Folgeplan).
