# Plan 001: Platzhalter in den Formelfeldern erklären die Dollarzeichen

> **Hinweis für den Ausführenden**: Arbeite Schritt für Schritt. Führe jede Prüfung aus und vergleiche mit dem erwarteten Ergebnis, bevor du weitermachst. Tritt eine Bedingung aus „Abbruchbedingungen" ein, hör auf und melde es, statt zu improvisieren. Trage am Ende den Status in `plans/README.md` ein.
>
> **Abweichungs-Check (zuerst)**: Das Projekt ist kein Git-Repository. Prüfe stattdessen, ob die Texte aus „Ist-Zustand" noch so im Code stehen:
> `grep -n "Formeln: \$x^2\$" src/AufgabenListe.tsx src/UebenAnsicht.tsx` → genau 3 Treffer (AufgabenListe.tsx zweimal, UebenAnsicht.tsx einmal). Andere Anzahl = Abbruchbedingung.

## Status

- **Priorität**: P3
- **Aufwand**: S
- **Risiko**: LOW
- **Hängt ab von**: nichts
- **Kategorie**: dx (Bedienung/Verständlichkeit)
- **Geplant am**: 2026-12-16 (kein Git; Stand: 83 Tests grün, Build und Lint sauber)

## Warum das wichtig ist

Die Eingabefelder zeigen nur „Formeln: $x^2$" als Platzhalter. Wer nicht weiß, dass Dollarzeichen eine Formel einrahmen, versteht das nicht (die Nutzerin/der Nutzer hat genau das gefragt). Ein erklärender Satz senkt die Einstiegshürde, ohne Logik oder Layout zu ändern.

## Ist-Zustand

Die App ist eine React-19-/TypeScript-/Vite-Lern-App (Deutsch, Du-Form). Formeln stehen im Text zwischen `$…$` (im Satz) oder `$$…$$` (eigene Zeile) und werden mit KaTeX gerendert. Über den Feldern sitzen Knöpfe, die die Dollarzeichen automatisch setzen.

Betroffene Stellen:

- `src/AufgabenListe.tsx:58` — `platzhalter="Aufgabentext (Formeln: $x^2$)"`
- `src/AufgabenListe.tsx:70` — `platzhalter="Musterlösung (Formeln: $x^2$)"`
- `src/UebenAnsicht.tsx:78` — `platzhalter="Deine Antwort / Rechnung (Formeln: $x^2$)"`

Die Prop `platzhalter` wird in `src/FormelFeld.tsx` an `<textarea placeholder=…>` durchgereicht. `aria-label` kommt aus der Prop `beschriftung` und bleibt unverändert (Tests und Browser-Skripte finden die Felder darüber).

## Befehle

| Zweck | Befehl | Erwartet |
|---|---|---|
| Tests | `npm test` | alle grün (7 Dateien, 83 Tests) |
| Build + Typprüfung | `npm run build` | Exit 0, Zeile mit „built in" |
| Lint | `npm run lint` | Exit 0, keine Fehler |

## Umfang

**Im Umfang** (nur diese Dateien ändern):
- `src/AufgabenListe.tsx` (nur die zwei `platzhalter`-Strings)
- `src/UebenAnsicht.tsx` (nur der `platzhalter`-String)

**Nicht im Umfang** (nicht anfassen):
- `aria-label`/`beschriftung`-Werte, `src/FormelFeld.tsx`, `src/index.css`, Tests.
- Der Dev-Server auf Port 5173 gehört der Nutzerin/dem Nutzer: nicht beenden, nicht neu starten.

## Schritte

### Schritt 1: Die drei Platzhalter ersetzen

Setze genau diese Texte (Anführungszeichen bleiben doppelt, wie im Bestand):

- `AufgabenListe.tsx:58` → `platzhalter="Aufgabentext. Formeln stehen zwischen Dollarzeichen, z. B. $x^2$ (die Knöpfe setzen sie für dich)"`
- `AufgabenListe.tsx:70` → `platzhalter="Musterlösung. Formeln stehen zwischen Dollarzeichen, z. B. $x^2$ (die Knöpfe setzen sie für dich)"`
- `UebenAnsicht.tsx:78` → `platzhalter="Deine Antwort / Rechnung. Formeln stehen zwischen Dollarzeichen, z. B. $x^2$ (die Knöpfe setzen sie für dich)"`

**Prüfen**: `grep -c "Formeln stehen zwischen Dollarzeichen" src/AufgabenListe.tsx src/UebenAnsicht.tsx` → `2` und `1`; `grep -rn "Formeln: \$x^2\$" src/` → keine Treffer.

### Schritt 2: Build, Tests, Lint

**Prüfen**: `npm test`, `npm run build`, `npm run lint` → wie in der Befehlstabelle.

### Schritt 3: Sichtprüfung im Browser

1. `npm run preview -- --host 127.0.0.1 --port 4173` im Hintergrund starten (Prozess-ID merken).
2. Auf `http://127.0.0.1:4173/` in der Browser-Konsole Testdaten setzen:
   ```js
   localStorage.setItem('lern-app-themen', JSON.stringify([{id:'t1',name:'Test',beschreibung:''}]));
   localStorage.setItem('lern-app-aufgaben', JSON.stringify([{id:'a1',themaId:'t1',typ:'frage',text:'Was ist ein Extremum?',loesung:'Hoch- oder Tiefpunkt'}]));
   location.reload();
   ```
3. Thema „Test" öffnen: die beiden leeren Felder zeigen den neuen Satz. „Alle üben" starten: das Antwortfeld zeigt ihn ebenfalls. Bei 375 px Breite bricht der Text um und das Feld verbreitert die Seite nicht (`document.documentElement.scrollWidth === document.documentElement.clientWidth`).
4. Aufräumen: `localStorage.removeItem` für `lern-app-themen`, `lern-app-aufgaben`, `lern-app-versuche`; nur den **eigenen** Vorschau-Prozess über seine Prozess-ID beenden.

## Testplan

Reine Textänderung an Platzhaltern, keine Logik: keine neuen Tests nötig. Bestehende 83 Tests müssen grün bleiben.

## Fertig, wenn (alles muss gelten)

- [ ] `npm test`, `npm run build`, `npm run lint` laufen ohne Fehler
- [ ] `grep -rn "Formeln: \$x^2\$" src/` liefert nichts
- [ ] Nur `AufgabenListe.tsx` und `UebenAnsicht.tsx` wurden geändert
- [ ] Sichtprüfung bei 375 px ohne seitliches Überlaufen
- [ ] Status in `plans/README.md` aktualisiert

## Abbruchbedingungen

- Die Fundstellen stimmen nicht mit „Ist-Zustand" überein.
- Ein Test bricht wegen eines Platzhalter-Textes (dann hängt etwas am Text, das ich nicht kenne): melden, nichts umgehen.

## Hinweise zur Pflege

- Kommt später ein weiteres Formelfeld hinzu, denselben Satz verwenden.
- Plan 003 verschiebt die Formel-Knöpfe für die Aufgabenfelder in eine gemeinsame Leiste *über* beiden Feldern; „die Knöpfe setzen sie für dich" bleibt dort richtig.
