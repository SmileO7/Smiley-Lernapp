# Plan 003: Eine Formel-Leiste pro Formular statt zwei, mitlaufend und ohne dicken Scrollbalken

> **Hinweis für den Ausführenden**: Arbeite Schritt für Schritt. Führe jede Prüfung aus und vergleiche mit dem erwarteten Ergebnis, bevor du weitermachst. Tritt eine Bedingung aus „Abbruchbedingungen" ein, hör auf und melde es, statt zu improvisieren. Trage am Ende den Status in `plans/README.md` ein.
>
> **Abweichungs-Check (zuerst)**: Kein Git-Repository. Prüfe: `grep -n "FormelFeld" src/AufgabenListe.tsx src/UebenAnsicht.tsx` → AufgabenListe zweimal verwendet (Aufgabentext, Musterlösung), UebenAnsicht einmal. `grep -n "role=\"toolbar\"" src/FormelFeld.tsx` → 1 Treffer. Weicht das ab → Abbruchbedingung.

## Status

- **Priorität**: P1
- **Aufwand**: S
- **Risiko**: MED (Fokus/Cursor-Verhalten der Formel-Knöpfe darf nicht kaputtgehen)
- **Hängt ab von**: nichts (ändert `AufgabenListe.tsx`; Plan 005 baut danach auf der neuen Datei auf)
- **Kategorie**: dx (Bedienung)
- **Geplant am**: 2026-12-16 (kein Git; Stand: 83 Tests grün, Build und Lint sauber)

## Warum das wichtig ist

Im Formular „Aufgabe anlegen" stehen zwei identische Leisten mit je 15 Knöpfen untereinander (je 59 px hoch, davon 15 px ein klobiger Scrollbalken). Das Formular wird 407 px hoch, am Handy schiebt es die Aufgabenliste aus dem Bild. Eine einzige, beim Scrollen mitlaufende Leiste pro Formular spart Platz und bleibt beim Tippen in langen Feldern erreichbar.

## Ist-Zustand

React-19-/TypeScript-App. Die reine Einfüge-Logik liegt in `src/formelknoepfe.ts` (`KNOEPFE`, `type Knopf`, `fuegeEin(text, start, ende, knopf)`) und ist getestet; **nicht ändern**.

`src/FormelFeld.tsx` (komplett, ca. 65 Zeilen) rendert pro Feld eine Leiste **und** das Textfeld:

```tsx
export default function FormelFeld({ wert, onAendern, platzhalter, beschriftung, zeilen }: {...}) {
  const feld = useRef<HTMLTextAreaElement>(null)
  const naechsteAuswahl = useRef<{ start: number; ende: number } | null>(null)
  useLayoutEffect(() => { /* Fokus + Cursor nach dem Einfügen setzen */ }, [wert])
  function einfuegen(knopf: Knopf) {
    const f = feld.current; if (!f) return
    const r = fuegeEin(f.value, f.selectionStart, f.selectionEnd, knopf)
    naechsteAuswahl.current = { start: r.cursorStart, ende: r.cursorEnde }
    onAendern(r.text)
  }
  return (
    <div className="formelfeld">
      <div className="leiste" role="toolbar" aria-label={`Formel-Schnellknöpfe für ${beschriftung}`}>
        {KNOEPFE.map((k) => (
          <button key={k.id} type="button" title={k.hinweis} aria-label={k.hinweis}
            onMouseDown={(e) => e.preventDefault()} onClick={() => einfuegen(k)}>{k.beschriftung}</button>
        ))}
      </div>
      <textarea ref={feld} value={wert} onChange={...} placeholder={platzhalter} aria-label={beschriftung} rows={zeilen} />
    </div>
  )
}
```

`src/AufgabenListe.tsx:34-89` — Unterkomponente `Eingabe` (Formular mit `<select>`, zwei `FormelFeld` für „Aufgabentext" und „Musterlösung" mit je einer Vorschau darunter, Knopfreihe). `Eingabe` wird zweimal benutzt: zum Anlegen und beim Bearbeiten einer Aufgabe (dann existieren kurz zwei Formulare).

`src/UebenAnsicht.tsx:75-81` — ein einzelnes `FormelFeld` („Deine Antwort"). **Bleibt unverändert** und behält seine eigene Leiste (Standardverhalten).

`src/index.css:111-129` — `.formelfeld` (Spalte) und `.leiste` (flex, `overflow-x: auto`), `.leiste button` (min 2.5rem).

Wichtig, damit das Verhalten gleich bleibt: Die Knöpfe haben `onMouseDown={(e) => e.preventDefault()}`, damit das Textfeld den Fokus (und am Handy die Tastatur) nicht verliert. Das muss auch in der geteilten Leiste so sein.

## Befehle

| Zweck | Befehl | Erwartet |
|---|---|---|
| Tests | `npm test` | alle grün (7 Dateien, 83 Tests) |
| Build + Typprüfung | `npm run build` | Exit 0, „built in" |
| Lint | `npm run lint` | Exit 0 |
| Vorschau | `npm run preview -- --host 127.0.0.1 --port 4173` (Hintergrund) | `http://127.0.0.1:4173/` antwortet |

## Umfang

**Im Umfang**: `src/FormelFeld.tsx`, `src/AufgabenListe.tsx` (nur `Eingabe` und der Import), `src/index.css`.

**Nicht im Umfang**: `src/formelknoepfe.ts` und seine Tests, `src/UebenAnsicht.tsx` (verwendet `FormelFeld` unverändert weiter), Vorschau-Blöcke, weitere Formularlogik. Port 5173 (Dev-Server der Nutzerin/des Nutzers) nicht anfassen.

## Schritte

### Schritt 1: `FormelFeld.tsx` aufteilen

Zielform (Signaturen sind verbindlich, Rumpf übernimmt bestehenden Code):

```tsx
import { useImperativeHandle, useLayoutEffect, useRef, type Ref } from 'react'
import { fuegeEin, KNOEPFE, type Knopf } from './formelknoepfe'

export type FormelFeldHandle = { einfuegen: (knopf: Knopf) => void }

// Nur die Knopfreihe (role="toolbar"); ruft onKnopf(knopf) auf.
export function FormelLeiste({ onKnopf, beschriftung }: {
  onKnopf: (knopf: Knopf) => void
  beschriftung: string
}) { /* <div className="leiste" role="toolbar" aria-label={`Formel-Schnellknöpfe für ${beschriftung}`}> … gleiche Knöpfe wie bisher … */ }

export default function FormelFeld({ wert, onAendern, platzhalter, beschriftung, zeilen,
  leiste = true, onFokus, ref }: {
  wert: string; onAendern: (neu: string) => void; platzhalter: string
  beschriftung: string; zeilen: number
  leiste?: boolean            // true = eigene Leiste über dem Feld (bisheriges Verhalten)
  onFokus?: () => void        // wird beim Fokus des Textfelds aufgerufen
  ref?: Ref<FormelFeldHandle> // React-19-Ref als Prop
}) { /* useImperativeHandle(ref, () => ({ einfuegen })); <textarea onFocus={onFokus} …/>;
         die Leiste nur rendern, wenn leiste === true */ }
```

Die Einfüge-Logik (`einfuegen`, `naechsteAuswahl`, `useLayoutEffect`) bleibt in `FormelFeld`; `einfuegen` darf auch aufgerufen werden, wenn das Textfeld gerade keinen Fokus hat (`selectionStart/End` sind dann trotzdem lesbar, danach setzt der `useLayoutEffect` den Fokus zurück ins Feld).

**Prüfen**: `npm run build` → Exit 0 (`UebenAnsicht.tsx` kompiliert unverändert, da `leiste` standardmäßig `true` ist).

### Schritt 2: `Eingabe` in `AufgabenListe.tsx` umbauen

- Import: `import FormelFeld, { FormelLeiste, type FormelFeldHandle } from './FormelFeld'`; `useRef` aus `react` ergänzen.
- In `Eingabe` (Hooks oben im Funktionsrumpf):
  ```tsx
  const textFeld = useRef<FormelFeldHandle>(null)
  const loesungFeld = useRef<FormelFeldHandle>(null)
  const aktiv = useRef<'text' | 'loesung'>('text') // Standard: Aufgabentext
  ```
- Direkt nach dem `<select>` **eine** `<FormelLeiste beschriftung="Aufgabentext und Musterlösung" onKnopf={(k) => (aktiv.current === 'text' ? textFeld : loesungFeld).current?.einfuegen(k)} />` einfügen.
- Beide `FormelFeld` bekommen `leiste={false}`, `ref={textFeld}` bzw. `ref={loesungFeld}` und `onFokus={() => { aktiv.current = 'text' }}` bzw. `'loesung'`.
- Rest (Vorschauen, Knopfreihe, Props von `Eingabe`) unverändert.

**Prüfen**: `npm run build` und `npm run lint` → Exit 0.

### Schritt 3: Stile in `src/index.css`

Die Regel `.leiste` ersetzen durch (Rest von `.leiste button` und `.formelfeld` unverändert):

```css
.leiste {
  display: flex;
  gap: 0.25rem;
  overflow-x: auto;
  padding-bottom: 0.25rem;
  scrollbar-width: thin;   /* schmalerer Scrollbalken */
  position: sticky;        /* bleibt beim Scrollen im Formular oben sichtbar */
  top: 0;
  z-index: 1;
  background: Canvas;      /* Systemfarbe: folgt später automatisch dem Dunkelmodus */
}
```

**Prüfen**: `grep -n "position: sticky" src/index.css` → 1 Treffer.

### Schritt 4: Tests, Build, Lint, Browser

1. `npm test`, `npm run build`, `npm run lint` → fehlerfrei.
2. Vorschau starten (Prozess-ID merken). Testdaten wie folgt setzen und neu laden:
   ```js
   localStorage.setItem('lern-app-themen', JSON.stringify([{id:'t1',name:'Test',beschreibung:''}]));
   localStorage.setItem('lern-app-aufgaben', JSON.stringify([{id:'a1',themaId:'t1',typ:'frage',text:'Frage',loesung:'Antwort'}]));
   location.reload();
   ```
   Thema „Test" öffnen und prüfen (mit echten Klicks, nicht nur per Skript):
   - Im Anlege-Formular genau **ein** `[role=toolbar]`; Leistenhöhe deutlich unter 59 px Scrollbalkenanteil (`l.offsetHeight - l.clientHeight` < 15).
   - Noch **nichts** fokussiert → Klick auf „Bruch": Aufgabentext enthält `\frac{}{}` (innerhalb `$…$`), Musterlösung bleibt leer.
   - In „Musterlösung" klicken, „Hochzahl" klicken: nur die Musterlösung ändert sich; `document.activeElement` ist das Musterlösungs-Textfeld; Cursor steht in den Klammern von `^{}`.
   - „Ändern" bei der Aufgabe: das Bearbeitungsformular hat seine **eigene** Leiste (zwei Leisten auf der Seite sind dann richtig), jede wirkt nur in ihrem Formular.
   - Üben-Modus („Alle üben"): das Antwortfeld hat weiterhin seine eigene Leiste, Knöpfe wirken wie vorher.
   - Bei 375 px: Seite verbreitert sich nicht; die Leiste scrollt seitlich.
3. Aufräumen (Schlüssel `lern-app-themen`, `lern-app-aufgaben`, `lern-app-versuche` entfernen; nur den eigenen Server über die Prozess-ID beenden).

## Testplan

Die Einfüge-Logik ist bereits durch `src/formelknoepfe.test.ts` abgedeckt und bleibt unverändert. Die Änderung betrifft nur Verkabelung (Refs) und Stile; es gibt im Projekt keine Komponententests (Muster: reine Logik wird mit Vitest getestet, Oberfläche im Browser). Deshalb ist die Browser-Prüfung in Schritt 4 der Nachweis.

## Fertig, wenn (alles muss gelten)

- [ ] `npm test`, `npm run build`, `npm run lint` fehlerfrei (weiterhin 83 Tests)
- [ ] Im Anlege-Formular genau eine Leiste; Verhalten der Knöpfe wie in Schritt 4 beschrieben
- [ ] `UebenAnsicht.tsx` und `formelknoepfe.ts` unverändert
- [ ] Bei 375 px kein seitliches Überlaufen
- [ ] Status in `plans/README.md` aktualisiert

## Abbruchbedingungen

- React meldet, dass `ref` als Prop nicht funktioniert (dann `forwardRef` statt Prop-Ref nur nach Rückfrage; sonst melden).
- Nach dem Klick auf einen Knopf verliert das Textfeld den Fokus oder der Cursor springt ans Ende: nicht weiter umbauen, melden (der `onMouseDown`-Trick muss in `FormelLeiste` erhalten bleiben).
- Die Vorgabe lässt sich nur umsetzen, wenn `formelknoepfe.ts` oder `UebenAnsicht.tsx` geändert werden: melden.

## Hinweise zur Pflege

- Wird ein drittes Formelfeld in `Eingabe` ergänzt, muss `aktiv` um einen Fall erweitert werden.
- Plan 005 packt `Eingabe` hinter einen Ein-/Ausklapp-Knopf; die Leiste sitzt innerhalb des Formulars und klappt mit.
- Reviewer: auf Fokusverhalten am echten Handy achten (Tastatur bleibt offen?). Das ließ sich bisher nur im Emulator prüfen.
