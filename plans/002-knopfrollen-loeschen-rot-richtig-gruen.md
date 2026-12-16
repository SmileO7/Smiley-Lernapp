# Plan 002: Gefährliche und positive Knöpfe sind erkennbar (Löschen rot, Richtig grün)

> **Hinweis für den Ausführenden**: Arbeite Schritt für Schritt. Führe jede Prüfung aus und vergleiche mit dem erwarteten Ergebnis, bevor du weitermachst. Tritt eine Bedingung aus „Abbruchbedingungen" ein, hör auf und melde es, statt zu improvisieren. Trage am Ende den Status in `plans/README.md` ein.
>
> **Abweichungs-Check (zuerst)**: Kein Git-Repository. Prüfe, ob der Ist-Zustand stimmt:
> `grep -n "Löschen" src/ThemenListe.tsx src/AufgabenListe.tsx` → je genau 1 Knopf-Treffer; `grep -n "Richtig" src/UebenAnsicht.tsx` → ein Knopf. Weicht das ab → Abbruchbedingung.

## Status

- **Priorität**: P1
- **Aufwand**: S
- **Risiko**: LOW
- **Hängt ab von**: nichts
- **Kategorie**: dx (Bedienung, Fehlbedienung vermeiden)
- **Geplant am**: 2026-12-16 (kein Git; Stand: 83 Tests grün, Build und Lint sauber)

## Warum das wichtig ist

„Löschen" sieht aus wie „Ändern" und steht direkt daneben. Am Handy trifft man schnell den falschen Knopf. Gelöscht werden Themen samt allen Aufgaben und Lernständen; es gibt nur einen Bestätigungsdialog als Sicherung. Im Üben-Modus sehen „Richtig" und „Nochmal" ebenfalls gleich aus. Farbe und Abstand machen die Rollen auf einen Blick erkennbar.

## Ist-Zustand

React-19-/TypeScript-App, ein einziges Stylesheet `src/index.css`, deutsche Klassennamen. Alle Knöpfe sind graue Browser-Standardknöpfe (`input, button { font: inherit; padding: 0.6rem; min-height: 2.75rem; }`, `index.css:36-41`). Knopfgruppen liegen in `<div className="knoepfe">` (`index.css:31-34`: `display: flex; gap: 0.5rem;`).

Betroffene Stellen:

- `src/ThemenListe.tsx:188` — `<button type="button" onClick={() => loeschen(t)}>Löschen</button>` in `<div className="knoepfe">` neben „Ändern" (Zeile 185).
- `src/AufgabenListe.tsx:245` — `<button type="button" onClick={() => loeschen(a)}>Löschen</button>`, ebenfalls neben „Ändern".
- `src/UebenAnsicht.tsx:100` — `<button type="button" onClick={() => bewerten(true)}>Richtig</button>`; daneben „Nochmal" (Zeile 103).

Die Knopftexte bleiben unverändert (Browser-Skripte und Nutzer suchen darüber).

## Befehle

| Zweck | Befehl | Erwartet |
|---|---|---|
| Tests | `npm test` | alle grün (7 Dateien, 83 Tests) |
| Build + Typprüfung | `npm run build` | Exit 0, „built in" |
| Lint | `npm run lint` | Exit 0 |
| Vorschau | `npm run preview -- --host 127.0.0.1 --port 4173` (Hintergrund) | `http://127.0.0.1:4173/` antwortet |

## Umfang

**Im Umfang**: `src/index.css` (nur anhängen), `src/ThemenListe.tsx`, `src/AufgabenListe.tsx`, `src/UebenAnsicht.tsx` (jeweils nur das `className`-Attribut an den genannten Knöpfen).

**Nicht im Umfang**: Knopftexte, Handler, Logikdateien, bestehende CSS-Regeln ändern, weitere Knöpfe einfärben. Port 5173 (Dev-Server der Nutzerin/des Nutzers) nicht anfassen.

## Schritte

### Schritt 1: Zwei Klassen am Ende von `src/index.css` anhängen

```css
.gefahr {
  color: #b00020;
  background: #fff;
  border: 1px solid #b00020;
  border-radius: 0.25rem;
  margin-left: auto; /* schiebt „Löschen" nach rechts, weg von „Ändern" */
}

.positiv {
  color: #fff;
  background: #1b6e2e;
  border: 1px solid #1b6e2e;
  border-radius: 0.25rem;
}
```

(Hex-Farben bleiben vorerst fest; ein späterer Plan stellt sie auf Variablen um. Kontrast: `#b00020` auf Weiß ≈ 7:1, Weiß auf `#1b6e2e` ≈ 6,5:1, beides über 4,5:1.)

**Prüfen**: `grep -n "^\.gefahr\|^\.positiv" src/index.css` → 2 Treffer.

### Schritt 2: Klassen an die Knöpfe hängen

- `ThemenListe.tsx:188`: `<button type="button" className="gefahr" onClick={() => loeschen(t)}>`
- `AufgabenListe.tsx:245`: `<button type="button" className="gefahr" onClick={() => loeschen(a)}>`
- `UebenAnsicht.tsx:100`: `<button type="button" className="positiv" onClick={() => bewerten(true)}>`

**Prüfen**: `grep -rn 'className="gefahr"' src/` → 2 Treffer; `grep -rn 'className="positiv"' src/` → 1 Treffer.

### Schritt 3: Build, Tests, Lint

**Prüfen**: `npm test`, `npm run build`, `npm run lint` → wie in der Befehlstabelle.

### Schritt 4: Sichtprüfung im Browser

1. Vorschau-Server starten (Prozess-ID merken), Testdaten setzen:
   ```js
   localStorage.setItem('lern-app-themen', JSON.stringify([{id:'t1',name:'Test',beschreibung:'x'}]));
   localStorage.setItem('lern-app-aufgaben', JSON.stringify([{id:'a1',themaId:'t1',typ:'frage',text:'Frage 1',loesung:'Antwort 1'},{id:'a2',themaId:'t1',typ:'frage',text:'Frage 2',loesung:'Antwort 2'}]));
   location.reload();
   ```
2. Startseite: „Löschen" ist rot umrandet und rechtsbündig; „Ändern" bleibt links. Prüfe: `getComputedStyle([...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Löschen')).color` → `rgb(176, 0, 32)`.
3. Thema öffnen: dasselbe an den Aufgaben. „Alle üben" → Antwort aufdecken: „Richtig" grün mit weißer Schrift, „Nochmal" unverändert.
4. Bei 375 px: Seite verbreitert sich nicht; beide Knöpfe in der Reihe mindestens 44 px hoch (`getBoundingClientRect().height >= 44`).
5. Aufräumen (Schlüssel `lern-app-themen`, `lern-app-aufgaben`, `lern-app-versuche` entfernen; nur den eigenen Server über die Prozess-ID beenden).

## Testplan

Reine Gestaltung, keine Logikänderung: keine neuen Tests. Die 83 bestehenden Tests müssen grün bleiben.

## Fertig, wenn (alles muss gelten)

- [ ] `npm test`, `npm run build`, `npm run lint` fehlerfrei
- [ ] `grep -rn 'className="gefahr"' src/` → 2, `className="positiv"` → 1
- [ ] Nur die vier genannten Dateien geändert; in `index.css` nur angehängt
- [ ] Sichtprüfung wie in Schritt 4 bestanden
- [ ] Status in `plans/README.md` aktualisiert

## Abbruchbedingungen

- Die drei Knöpfe stehen nicht an den genannten Stellen.
- `margin-left: auto` bricht ein Layout (z. B. „Löschen" rutscht bei 375 px aus der Reihe oder verbreitert die Seite): entferne nur diese eine Zeile aus `.gefahr`, prüfe erneut und melde den Befund. Nichts weiter umbauen.

## Hinweise zur Pflege

- Plan 006 ersetzt die festen Hex-Werte durch CSS-Variablen; Plan 007 ergänzt den Dunkelmodus (dann muss `.gefahr` einen Hintergrund aus einer Variable bekommen statt `#fff`).
- Weitere zerstörerische Aktionen künftig mit `className="gefahr"` kennzeichnen.
