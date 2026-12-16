# Plan 004: Üben-Ansicht bekommt eine klare Aufgabenkarte und große Bewertungsknöpfe

> **Hinweis für den Ausführenden**: Arbeite Schritt für Schritt. Führe jede Prüfung aus und vergleiche mit dem erwarteten Ergebnis, bevor du weitermachst. Tritt eine Bedingung aus „Abbruchbedingungen" ein, hör auf und melde es, statt zu improvisieren. Trage am Ende den Status in `plans/README.md` ein.
>
> **Abweichungs-Check (zuerst)**: Kein Git-Repository. Prüfe: `grep -n "Noch {runde.warteschlange.length} in der Runde" src/UebenAnsicht.tsx` → 1 Treffer; `grep -n 'className="positiv"' src/UebenAnsicht.tsx` → 1 Treffer (kommt aus Plan 002; fehlt es, ist Plan 002 nicht ausgeführt → Abbruchbedingung).

## Status

- **Priorität**: P2
- **Aufwand**: M
- **Risiko**: LOW (nur Markup und Stile; Logik und Texte bleiben)
- **Hängt ab von**: `plans/002-knopfrollen-loeschen-rot-richtig-gruen.md`, `plans/003-eine-formelleiste-pro-formular.md` (nur wegen sauberer Reihenfolge der CSS-/Datei-Änderungen)
- **Kategorie**: dx (Bedienung)
- **Geplant am**: 2026-12-16 (kein Git; Stand: 83 Tests grün, Build und Lint sauber)

## Warum das wichtig ist

Die Üben-Ansicht ist der Kern der App, wirkt aber unfertig: Die Aufgabe steht klein und ohne Abstand direkt über der Formel-Leiste, „Beenden" und „Noch 3 in der Runde" sitzen schief nebeneinander, das Etikett „Rechnung" ist winzig, und nach dem Aufdecken stehen „Deine Antwort" und „Musterlösung" nur als kleine Beschriftungen. Eine klare Karte mit großem Aufgabentext und gleich großen Bewertungsknöpfen macht das Üben ruhiger und am Handy treffsicherer.

## Ist-Zustand

React-19-/TypeScript-App mit einem Stylesheet `src/index.css` und deutschen Klassennamen. `src/UebenAnsicht.tsx` (Rückgabe der laufenden Aufgabe, Zeilen 55-109):

```tsx
return (
  <section>
    <div className="knoepfe">
      <button type="button" onClick={onFertig}>Beenden</button>
      <span>Noch {runde.warteschlange.length} in der Runde</span>
    </div>

    <small>{aufgabe.typ === 'frage' ? 'Frage' : 'Rechnung'}</small>
    <MathText text={aufgabe.text} />

    {!aufgedeckt ? (
      <form className="formular" onSubmit={…}>
        <FormelFeld … beschriftung="Deine Antwort" zeilen={5} />
        {antwort.trim() && (<div className="vorschau"><MathText text={antwort} /></div>)}
        <button type="submit">Lösung aufdecken</button>
      </form>
    ) : (
      <div>
        <small>Deine Antwort</small>
        <div className="vorschau">{antwort.trim() ? <MathText text={antwort} /> : <em>(leer)</em>}</div>
        <small>Musterlösung</small>
        <div className="vorschau"><MathText text={aufgabe.loesung} /></div>
        <div className="knoepfe">
          <button type="button" className="positiv" onClick={() => bewerten(true)}>Richtig</button>
          <button type="button" onClick={() => bewerten(false)}>Nochmal</button>
        </div>
      </div>
    )}
  </section>
)
```

Der „Geschafft!"-Bildschirm (Zeilen 40-53) bleibt unverändert. `src/index.css` kennt bereits `.knoepfe` (flex, gap 0.5rem), `.vorschau` (gestrichelter Rahmen) und `.mathtext`.

Wichtig: Knopf- und Feldtexte (`Beenden`, `Lösung aufdecken`, `Richtig`, `Nochmal`, `aria-label`s) bleiben exakt gleich, weil Browser-Prüfskripte und die Nutzerin/der Nutzer sie darüber finden. Die `zuletztBewertet`-Absicherung gegen Doppelklicks nicht anfassen.

## Befehle

| Zweck | Befehl | Erwartet |
|---|---|---|
| Tests | `npm test` | alle grün (7 Dateien, 83 Tests) |
| Build + Typprüfung | `npm run build` | Exit 0, „built in" |
| Lint | `npm run lint` | Exit 0 |
| Vorschau | `npm run preview -- --host 127.0.0.1 --port 4173` (Hintergrund) | `http://127.0.0.1:4173/` antwortet |

## Umfang

**Im Umfang**: `src/UebenAnsicht.tsx` (nur der JSX-Teil der laufenden Aufgabe, Zeilen 55-109), `src/index.css` (nur anhängen).

**Nicht im Umfang**: Logik (`bewerten`, `zuletztBewertet`, Runden), der „Geschafft!"-Block, `FormelFeld`, `ueben.ts`, andere Ansichten. Port 5173 (Dev-Server der Nutzerin/des Nutzers) nicht anfassen.

## Schritte

### Schritt 1: Markup umbauen

Nur Struktur und Klassen ändern, Texte und Handler bleiben:

```tsx
<section>
  <div className="uebenkopf">
    <button type="button" onClick={onFertig}>Beenden</button>
    <span className="gedaempft">Noch {runde.warteschlange.length} in der Runde</span>
  </div>

  <article className="aufgabenkarte">
    <span className="typ">{aufgabe.typ === 'frage' ? 'Frage' : 'Rechnung'}</span>
    <div className="aufgabentext"><MathText text={aufgabe.text} /></div>
  </article>

  {!aufgedeckt ? ( …Formular wie bisher… ) : (
    <div>
      <h3 className="abschnitt">Deine Antwort</h3>
      <div className="vorschau">…wie bisher…</div>
      <h3 className="abschnitt">Musterlösung</h3>
      <div className="vorschau"><MathText text={aufgabe.loesung} /></div>
      <div className="knoepfe knoepfe-gross">
        <button type="button" className="positiv" onClick={() => bewerten(true)}>Richtig</button>
        <button type="button" onClick={() => bewerten(false)}>Nochmal</button>
      </div>
    </div>
  )}
</section>
```

`<small>Deine Antwort</small>` und `<small>Musterlösung</small>` werden zu `<h3 className="abschnitt">…</h3>`.

**Prüfen**: `npm run build` → Exit 0; `grep -n "knoepfe-gross\|uebenkopf\|aufgabenkarte" src/UebenAnsicht.tsx` → je mindestens 1 Treffer.

### Schritt 2: Stile an `src/index.css` anhängen

```css
.uebenkopf {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.gedaempft {
  color: #555;
}

.aufgabenkarte {
  border: 1px solid #ccc;
  border-radius: 0.5rem;
  padding: 1rem;
  margin-bottom: 1rem;
}

.typ {
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #555;
}

.aufgabentext {
  font-size: 1.2rem;
  margin-top: 0.25rem;
}

.abschnitt {
  font-size: 0.9rem;
  margin: 1rem 0 0.25rem;
  color: #555;
}

.knoepfe-gross button {
  flex: 1;
  min-height: 3.25rem;
}
```

(Feste Hex-Farben vorerst, ein späterer Plan stellt auf Variablen um.)

**Prüfen**: `grep -c "^\.uebenkopf\|^\.aufgabenkarte\|^\.knoepfe-gross" src/index.css` → `3`.

### Schritt 3: Tests, Build, Lint, Browser

1. `npm test`, `npm run build`, `npm run lint` → fehlerfrei.
2. Vorschau starten (Prozess-ID merken). Testdaten:
   ```js
   localStorage.setItem('lern-app-themen', JSON.stringify([{id:'t1',name:'Test',beschreibung:''}]));
   localStorage.setItem('lern-app-aufgaben', JSON.stringify([{id:'a1',themaId:'t1',typ:'rechnung',text:'Leite $x^4-4x^2$ ab.',loesung:'$4x^3-8x$'},{id:'a2',themaId:'t1',typ:'frage',text:'Was ist ein Extremum?',loesung:'Hoch- oder Tiefpunkt'}]));
   location.reload();
   ```
3. Thema öffnen → „Alle üben". Prüfen: Aufgabe steht in einer umrandeten Karte, Text sichtbar größer (`getComputedStyle(document.querySelector('.aufgabentext')).fontSize` → `19.2px` bei Standardschrift); „Beenden" links, „Noch 2 in der Runde" rechts in einer Zeile.
4. Etwas tippen, „Lösung aufdecken": „Deine Antwort" und „Musterlösung" erscheinen als Überschriften; „Richtig" (grün) und „Nochmal" sind **gleich breit** (`Math.abs(a.offsetWidth - b.offsetWidth) <= 1`) und mindestens 52 px hoch.
5. Beide Aufgaben bewerten: „Geschafft!" erscheint unverändert. Ein schneller Doppelklick auf „Richtig" erzeugt weiterhin nur **einen** Versuch (`JSON.parse(localStorage.getItem('lern-app-versuche')).length`).
6. Bei 375 px: Seite verbreitert sich nicht (`scrollWidth === clientWidth`).
7. Aufräumen (Schlüssel entfernen, nur eigenen Server über die Prozess-ID beenden).

## Testplan

Reine Darstellung, keine neue Logik; die Logik in `src/ueben.ts` ist getestet und unverändert. Nachweis: bestehende 83 Tests grün plus die Browser-Prüfung aus Schritt 3 (inklusive Doppelklick-Schutz, weil das Markup um die Knöpfe geändert wurde).

## Fertig, wenn (alles muss gelten)

- [ ] `npm test`, `npm run build`, `npm run lint` fehlerfrei
- [ ] Knopf- und Feldtexte unverändert (`grep -n "Beenden\|Lösung aufdecken\|Richtig\|Nochmal" src/UebenAnsicht.tsx` zeigt sie wie zuvor)
- [ ] Browser-Prüfung aus Schritt 3 bestanden, inklusive einem einzigen Versuch bei Doppelklick
- [ ] Nur `UebenAnsicht.tsx` und `index.css` geändert
- [ ] Status in `plans/README.md` aktualisiert

## Abbruchbedingungen

- `className="positiv"` fehlt in `UebenAnsicht.tsx` (Plan 002 nicht ausgeführt).
- Der Doppelklick-Test erzeugt zwei Versuche: Änderung zurücknehmen und melden, nicht an `zuletztBewertet` herumbauen.
- Eine Änderung an `ueben.ts` oder `FormelFeld.tsx` scheint nötig.

## Hinweise zur Pflege

- Plan 006 ersetzt die festen Farben (`#555`, `#ccc`) in diesen Regeln durch Variablen.
- Reviewer: Auf dem Handy prüfen, dass nach dem Aufdecken der „Richtig"-Knopf ohne Scrollen erreichbar ist (lange Musterlösungen!). Falls nicht, wäre ein klebender Knopfbalken am unteren Rand ein Folgeplan.
