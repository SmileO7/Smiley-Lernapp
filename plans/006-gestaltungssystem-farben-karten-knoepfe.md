# Plan 006: Kleines Gestaltungssystem (Farbvariablen, Karten, Knopfstile, Überschriften)

> **Hinweis für den Ausführenden**: Arbeite Schritt für Schritt. Führe jede Prüfung aus und vergleiche mit dem erwarteten Ergebnis, bevor du weitermachst. Tritt eine Bedingung aus „Abbruchbedingungen" ein, hör auf und melde es, statt zu improvisieren. Trage am Ende den Status in `plans/README.md` ein.
>
> **Abweichungs-Check (zuerst)**: Kein Git-Repository. Prüfe: `grep -c "" src/index.css` (Zeilenzahl; nach den Plänen 002-004 deutlich über 130) und `grep -n "^\.gefahr\|^\.positiv\|^\.aufgabenkarte\|^\.leiste" src/index.css` → alle vier vorhanden. Fehlt eine → Abbruchbedingung (frühere Pläne nicht ausgeführt).

## Status

- **Priorität**: P3
- **Aufwand**: M
- **Risiko**: LOW-MED (betrifft jede Seite optisch; Logik bleibt unberührt)
- **Hängt ab von**: Pläne 002, 003, 004, 005 (sie fügen die Klassen hinzu, die hier auf Variablen umgestellt werden)
- **Kategorie**: dx (Gestaltung)
- **Geplant am**: 2026-12-16 (kein Git; Stand: 83 Tests grün, Build und Lint sauber)

## Warum das wichtig ist

Die App sieht aus wie eine unbearbeitete Browser-Seite: graue Standardknöpfe, keine Farbhierarchie, fest eingestellte Hex-Farben verstreut im Stylesheet. Das macht jede weitere Anpassung (und den Dunkelmodus in Plan 007) mühsam. Ein kleiner Satz CSS-Variablen plus einheitliche Knopf-, Karten- und Feldstile gibt der App ein ruhiges, zusammenhängendes Aussehen und schafft die Grundlage für Dunkelmodus.

## Ist-Zustand

Ein einziges Stylesheet `src/index.css` (importiert in `src/main.tsx` nach `katex/dist/katex.min.css`). Es enthält Regeln für `body` (max-width 40rem, mittig), `.formular`, `.liste`/`.liste li` (Karten mit `border: 1px solid #ccc`), `.knoepfe`, `input, button`, `textarea, select`, `.themaname`, `.vorschau` (`#aaa` gestrichelt), `.mathtext`, `.fortschritt`, `.kopfzeile`, `.etikett` (+ `-neu #555`, `-unsicher #a15c00`, `-sitzt #1b6e2e`), `.formelfeld`, `.leiste`, und aus früheren Plänen `.gefahr` (`#b00020`), `.positiv` (`#1b6e2e`), `.uebenkopf`, `.gedaempft`, `.aufgabenkarte`, `.typ`, `.aufgabentext`, `.abschnitt`, `.knoepfe-gross`. Knöpfe sind unbehandelte Browser-Knöpfe. Überschriften (`h1` in `src/App.tsx`, `h2` in `AufgabenListe.tsx`, `h3.abschnitt`) haben Browser-Standardgrößen. Das Thema in der Liste ist ein Knopf mit `className="themaname"` (öffnet das Thema).

Konvention: deutsche Klassennamen, ein Stylesheet, keine CSS-Bibliothek. Beibehalten.

## Befehle

| Zweck | Befehl | Erwartet |
|---|---|---|
| Tests | `npm test` | alle grün (7 Dateien, 83 Tests) |
| Build + Typprüfung | `npm run build` | Exit 0, „built in" |
| Lint | `npm run lint` | Exit 0 |
| Vorschau | `npm run preview -- --host 127.0.0.1 --port 4173` (Hintergrund) | `http://127.0.0.1:4173/` antwortet |

## Umfang

**Im Umfang**: `src/index.css` (umbauen), und nur wenn unbedingt nötig einzelne `className`-Ergänzungen.

**Nicht im Umfang**: TSX-Logik, Texte, Struktur, Dunkelmodus (Plan 007), Fokus-Rahmen (Plan 007), KaTeX-Stile, neue Abhängigkeiten, Schriftarten laden. Port 5173 (Dev-Server der Nutzerin/des Nutzers) nicht anfassen.

## Schritte

### Schritt 1: Variablen am Anfang von `index.css` definieren

```css
:root {
  --text: #1a1a1a;
  --hintergrund: #ffffff;
  --flaeche: #f3f4f6;
  --rand: #c8ccd2;
  --gedaempft: #555555;
  --akzent: #2457d6;
  --auf-akzent: #ffffff;
  --gefahr: #b00020;
  --ok: #1b6e2e;
  --auf-ok: #ffffff;
  --warn: #a15c00;
}
```

Kontrast (alle ≥ 4,5:1 laut Rechnung): Text auf Hintergrund ≈ 17:1; `--gedaempft` auf Weiß ≈ 7,5:1; Weiß auf `--akzent` ≈ 6,4:1; Weiß auf `--ok` ≈ 6,5:1; `--gefahr` auf Weiß ≈ 7:1; `--warn` auf Weiß ≈ 5,6:1.

### Schritt 2: Alle festen Farben durch Variablen ersetzen

- `body`: `color: var(--text); background: var(--hintergrund); line-height: 1.5;`
- `#ccc`/`#aaa` (Rahmen) → `var(--rand)`; `#555` → `var(--gedaempft)`; `#a15c00` → `var(--warn)`; `#1b6e2e` in `.etikett-sitzt` → `var(--ok)`; `.gefahr`: `color: var(--gefahr)`, `border: 1px solid var(--gefahr)`, `background: var(--hintergrund)` (statt `#fff`); `.positiv`: `background: var(--ok)`, `border-color: var(--ok)`, `color: var(--auf-ok)`.
- `.leiste`: `background: Canvas` → `background: var(--hintergrund)`.

**Prüfen**: `grep -nE "#[0-9a-fA-F]{3,8}\b" src/index.css` → Treffer nur innerhalb des `:root`-Blocks aus Schritt 1.

### Schritt 3: Grundstile für Elemente

Anhängen (bestehende Regeln für `input, button` und `textarea, select` bleiben und werden ergänzt, nicht doppelt definiert):

```css
h1 { font-size: 1.6rem; margin: 0.5rem 0 1rem; }
h2 { font-size: 1.25rem; margin: 1rem 0 0.5rem; }

button {
  color: inherit;
  background: var(--flaeche);
  border: 1px solid var(--rand);
  border-radius: 0.5rem;
  cursor: pointer;
}
button:hover:not(:disabled) { filter: brightness(0.96); }
button:disabled { opacity: 0.5; cursor: not-allowed; }

button[type="submit"] {
  color: var(--auf-akzent);
  background: var(--akzent);
  border-color: var(--akzent);
}

input, textarea, select {
  color: inherit;
  background: var(--hintergrund);
  border: 1px solid var(--rand);
  border-radius: 0.5rem;
}

.liste li { background: var(--flaeche); }
.fortschritt progress { accent-color: var(--akzent); }

.themaname {
  background: none;
  border: none;
  padding: 0;
  font-size: 1.1rem;
  color: var(--akzent);
}
.themaname:hover:not(:disabled) { text-decoration: underline; filter: none; }
```

Achtung Reihenfolge: `.gefahr`, `.positiv` und `.leiste button` stehen **nach** den allgemeinen `button`-Regeln und müssen sie überstimmen. Falls nicht: die allgemeinen `button`-Regeln vor sie verschieben. `.vorschau` bleibt mit `--rand`-Rahmen auf `--hintergrund`.

### Schritt 4: Tests, Build, Lint, Browser

1. `npm test`, `npm run build`, `npm run lint` → fehlerfrei.
2. Vorschau starten (Prozess-ID merken), Testdaten setzen (`lern-app-themen`, `lern-app-aufgaben`, `lern-app-versuche` mit je einem Thema, zwei Aufgaben und einem richtigen Versuch) und prüfen, jeweils Startseite, Aufgabenansicht, Üben (Frage und Aufgedeckt-Zustand):
   - Hauptknöpfe (`type="submit"`: „Thema anlegen", „Aufgabe anlegen", „Lösung aufdecken", „Speichern") sind blau mit weißer Schrift; „Löschen" rot, „Richtig" grün, „Alle üben/Zurück/Ändern" hell abgesetzt.
   - Der Themenname sieht aus wie ein Link und öffnet das Thema.
   - Karten haben `--flaeche`-Hintergrund; Formeln (KaTeX) bleiben gut lesbar, keine abgeschnittenen Formeln.
   - Formel-Leiste-Knöpfe sehen aus wie vorher (klein, 2,5 rem), `getComputedStyle(…).backgroundColor` stimmt mit `--flaeche`.
   - Bei 375 px kein seitliches Überlaufen; alle Knöpfe ≥ 40 px hoch.
   - Konsole ohne Fehler.
3. Aufräumen (Schlüssel entfernen; nur eigenen Server beenden).

## Testplan

Reine Gestaltung; keine neuen Tests. Bestehende 83 Tests müssen grün bleiben. Nachweis ist die Browser-Prüfung plus die grep-Probe aus Schritt 2 (keine verstreuten Hex-Farben mehr).

## Fertig, wenn (alles muss gelten)

- [ ] `npm test`, `npm run build`, `npm run lint` fehlerfrei
- [ ] `grep -nE "#[0-9a-fA-F]{3,8}\b" src/index.css` zeigt nur Zeilen im `:root`-Block
- [ ] Sichtprüfung bestanden (Startseite, Aufgabenansicht, Üben, 375 px)
- [ ] Nur `src/index.css` geändert (höchstens vereinzelte `className`-Ergänzungen, im Bericht genannt)
- [ ] Status in `plans/README.md` aktualisiert

## Abbruchbedingungen

- Eine der Klassen aus „Ist-Zustand" fehlt (frühere Pläne nicht ausgeführt).
- Formeln werden durch die neuen Stile abgeschnitten oder unlesbar: Änderung der betroffenen Regel zurücknehmen, melden.
- Es erscheinen CSS-Konflikte, die sich nur durch Änderungen an TSX-Dateien lösen lassen: melden.

## Hinweise zur Pflege

- Neue Farben immer als Variable in `:root` anlegen, nie als festen Hex-Wert in einer Regel. Plan 007 überschreibt dieselben Variablen für den Dunkelmodus; jede neue Variable braucht dort einen Gegenwert.
- Reviewer: auf Konflikte zwischen allgemeinen `button`-Regeln und Klassen wie `.gefahr`/`.positiv` achten (Reihenfolge und Spezifität).
