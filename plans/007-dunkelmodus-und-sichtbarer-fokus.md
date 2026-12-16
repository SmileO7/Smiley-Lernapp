# Plan 007: Dunkelmodus und deutlich sichtbarer Fokus-Rahmen

> **Hinweis für den Ausführenden**: Arbeite Schritt für Schritt. Führe jede Prüfung aus und vergleiche mit dem erwarteten Ergebnis, bevor du weitermachst. Tritt eine Bedingung aus „Abbruchbedingungen" ein, hör auf und melde es, statt zu improvisieren. Trage am Ende den Status in `plans/README.md` ein.
>
> **Abweichungs-Check (zuerst)**: Kein Git-Repository. Prüfe: `grep -n "^:root" src/index.css` → 1 Treffer und `grep -n "var(--akzent)" src/index.css` → mindestens 1 Treffer (kommt aus Plan 006). Fehlt das → Abbruchbedingung.

## Status

- **Priorität**: P3
- **Aufwand**: S
- **Risiko**: LOW
- **Hängt ab von**: `plans/006-gestaltungssystem-farben-karten-knoepfe.md` (benötigt die Farbvariablen)
- **Kategorie**: dx (Barrierefreiheit/Gestaltung)
- **Geplant am**: 2026-12-16 (kein Git; Stand: 83 Tests grün, Build und Lint sauber)

## Warum das wichtig ist

Die App ignoriert die Dunkelmodus-Einstellung des Geräts und blendet abends mit weißem Hintergrund. Außerdem fehlt ein klar sichtbarer Fokus-Rahmen an Eingabefeldern und Knöpfen; wer mit Tastatur arbeitet oder zwischen Feldern wechselt, sieht nicht, wo er gerade ist. Beides ist mit wenigen CSS-Zeilen lösbar, sobald die Farben (Plan 006) in Variablen liegen.

## Ist-Zustand

Nach Plan 006 definiert `src/index.css` im `:root`-Block die Variablen `--text`, `--hintergrund`, `--flaeche`, `--rand`, `--gedaempft`, `--akzent`, `--auf-akzent`, `--gefahr`, `--ok`, `--auf-ok`, `--warn`; alle Regeln benutzen sie statt fester Hex-Werte. Es gibt kein `color-scheme`, keine `@media (prefers-color-scheme)`-Regel und keine `:focus-visible`-Regel. Formeln werden mit KaTeX gerendert (`katex/dist/katex.min.css`); KaTeX erbt die Textfarbe vom umgebenden Element. Das ist der einzige Ort, an dem Stile liegen (`src/index.css`).

## Befehle

| Zweck | Befehl | Erwartet |
|---|---|---|
| Tests | `npm test` | alle grün (7 Dateien, 83 Tests) |
| Build + Typprüfung | `npm run build` | Exit 0, „built in" |
| Lint | `npm run lint` | Exit 0 |
| Vorschau | `npm run preview -- --host 127.0.0.1 --port 4173` (Hintergrund) | `http://127.0.0.1:4173/` antwortet |

## Umfang

**Im Umfang**: `src/index.css`.

**Nicht im Umfang**: TSX-Dateien, ein Umschalter für den Modus (es folgt nur die Systemeinstellung), KaTeX-eigene Stile, neue Abhängigkeiten. Port 5173 (Dev-Server der Nutzerin/des Nutzers) nicht anfassen.

## Schritte

### Schritt 1: Farbschema deklarieren

Im `:root`-Block ergänzen: `color-scheme: light dark;` (damit Browserelemente wie Scrollbalken und Fortschrittsbalken passend gezeichnet werden).

### Schritt 2: Dunkle Werte

Direkt nach dem `:root`-Block anhängen:

```css
@media (prefers-color-scheme: dark) {
  :root {
    --text: #e8eaed;
    --hintergrund: #121418;
    --flaeche: #1e2128;
    --rand: #3a3f4a;
    --gedaempft: #a0a6b0;
    --akzent: #7aa2ff;
    --auf-akzent: #0b1020;
    --gefahr: #ff6b81;
    --ok: #5fd07a;
    --auf-ok: #08140b;
    --warn: #f0a43c;
  }
}
```

Jede Variable aus dem hellen Block muss hier einen Gegenwert haben (siehe Prüfung).

**Prüfen**: Die Liste der Variablen im `:root`-Block und im `@media`-Block stimmt überein:
`grep -o "\-\-[a-z-]*:" src/index.css | sort | uniq -c` → jede Variable kommt genau **zweimal** vor (hell und dunkel).

### Schritt 3: Fokus-Rahmen

Anhängen:

```css
:focus-visible {
  outline: 3px solid var(--akzent);
  outline-offset: 2px;
}
```

Falls vorhandene Regeln `outline: none` setzen: `grep -n "outline" src/index.css` prüfen; solche Zeilen entfernen, damit der Rahmen nicht überschrieben wird. (Erwartet: keine vorhanden.)

### Schritt 4: Tests, Build, Lint

`npm test`, `npm run build`, `npm run lint` → fehlerfrei.

### Schritt 5: Browser-Prüfung

1. Vorschau starten (Prozess-ID merken), Testdaten setzen:
   ```js
   localStorage.setItem('lern-app-themen', JSON.stringify([{id:'t1',name:'Test',beschreibung:'x'}]));
   localStorage.setItem('lern-app-aufgaben', JSON.stringify([{id:'a1',themaId:'t1',typ:'rechnung',text:'Leite $x^4-4x^2$ ab.',loesung:'$4x^3-8x$'}]));
   localStorage.setItem('lern-app-versuche', JSON.stringify([{aufgabeId:'a1',zeitpunkt:1,richtig:false}]));
   location.reload();
   ```
2. Dunkelmodus erzwingen (Browser-Entwicklerwerkzeuge → „prefers-color-scheme: dark emulieren", oder das Browser-Werkzeug mit `colorScheme: "dark"`). Prüfen auf Startseite, Aufgabenansicht, Üben (Frage und Aufgedeckt):
   - Hintergrund dunkel: `getComputedStyle(document.body).backgroundColor` → `rgb(18, 20, 24)`; Textfarbe hell.
   - Formeln hell (kein schwarzer Text auf dunklem Grund): `getComputedStyle(document.querySelector('.katex')).color` stimmt mit der Textfarbe überein.
   - Kontrast prüfen mit dieser Konsolenfunktion; alle Paare ≥ 4.5:
     ```js
     const lum = (c) => { const [r,g,b] = c.match(/\d+/g).slice(0,3).map(Number).map(v => { v/=255; return v<=0.03928 ? v/12.92 : ((v+0.055)/1.055)**2.4 }); return 0.2126*r+0.7152*g+0.0722*b };
     const kontrast = (a,b) => { const [x,y] = [lum(a),lum(b)].sort((p,q)=>q-p); return (x+0.05)/(y+0.05) };
     ```
     Prüfpaare: Text/Hintergrund (body), Text in `.etikett-sitzt` und `.etikett-unsicher` gegen die Kartenfläche, „Löschen"-Schrift gegen seinen Hintergrund, Schrift des Hauptknopfs gegen seinen Hintergrund, `.gedaempft` gegen Hintergrund.
   - Hellmodus (Emulation zurück auf hell oder aus): Aussehen wie nach Plan 006, keine Regression.
3. Fokus: mit Tab durch Startseite und Aufgabenformular wandern; jeder Knopf und jedes Feld zeigt einen 3 px dicken Rahmen in `--akzent` (`getComputedStyle(document.activeElement).outlineStyle` → `solid`, `outlineWidth` → `3px`). Das gilt auch für die Formel-Knöpfe und das Textfeld nach einem Klick.
4. Bei 375 px: kein seitliches Überlaufen; Konsole ohne Fehler.
5. Aufräumen: Emulation zurücksetzen; Schlüssel `lern-app-themen`, `lern-app-aufgaben`, `lern-app-versuche` entfernen; nur den eigenen Server über die Prozess-ID beenden.

## Testplan

Reine Gestaltung; keine neuen Tests. Bestehende 83 Tests müssen grün bleiben. Nachweis: Variablen-Gleichstand (Schritt 2), Kontrastprüfung und Fokus-Prüfung im Browser (Schritt 5).

## Fertig, wenn (alles muss gelten)

- [ ] `npm test`, `npm run build`, `npm run lint` fehlerfrei
- [ ] Jede Farbvariable existiert im hellen und im dunklen Block (zweimal im `grep`)
- [ ] Im Dunkelmodus: Formeln lesbar, alle Kontrastpaare ≥ 4,5:1
- [ ] Fokus-Rahmen sichtbar an Knöpfen, Feldern und Formel-Knöpfen
- [ ] Hellmodus unverändert zu Plan 006
- [ ] Nur `src/index.css` geändert
- [ ] Status in `plans/README.md` aktualisiert

## Abbruchbedingungen

- Variablen aus Plan 006 fehlen (`--akzent` o. ä.).
- Ein Kontrastpaar liegt trotz Anpassung eines Wertes unter 4,5:1: nur den betreffenden dunklen Wert zweimal anpassen, danach melden, nicht weitere Regeln umbauen.
- Formeln bleiben im Dunkelmodus dunkel: melden (kein Eingriff in KaTeX-CSS).

## Hinweise zur Pflege

- Neue Farbvariablen brauchen immer beide Werte (hell/dunkel); die `grep`-Probe aus Schritt 2 fängt das ab.
- Ein manueller Umschalter (Hell/Dunkel/System) wäre ein eigener Plan, wenn gewünscht.
- Reviewer: die Dunkelmodus-Ansicht der Üben-Seite mit langer Formel prüfen; `.vorschau` und `.aufgabenkarte` müssen dort ausreichend Kontrast zum Hintergrund haben.
