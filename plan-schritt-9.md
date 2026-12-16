# Schritt 9: Formel-Schnellknöpfe – Plan

**Ziel:** Über jedem Eingabefeld für Aufgabentext, Musterlösung und deine eigene Antwort sitzt eine Leiste mit Knöpfen für Bruch, Hochzahl, Wurzel, ± usw. Ein Klick fügt die passende Formel-Schreibweise an der Cursor-Stelle ein, sodass du nicht mehr `\frac{a}{b}` tippen musst.

**Ansatz:** Die Knöpfe fügen die bekannte LaTeX-Schreibweise in den Text ein, statt einen anderen Formel-Editor einzubauen. Vorteile: Das Datenformat bleibt gleich (Import, Anzeige und Vorschau funktionieren unverändert), und du lernst nebenbei die Schreibweise. Ein fertiger visueller Formel-Editor wäre mächtiger, aber eine schwere Zusatzbibliothek und ein anderes Eingabegefühl; das heben wir uns für später auf, falls die Knöpfe nicht reichen.

**Entwurf:** design-lern-app.md (dort als möglicher Zusatz vorgemerkt)

## Wie ein Knopf sich verhält (meine Wahl, änderbar)
- **Mit Auswahl:** Markierter Text wird umschlossen (Wurzel von `x` → `\sqrt{x}`). Beim Bruch wird die Auswahl der **Zähler**, und der Cursor landet im Nenner.
- **Ohne Auswahl:** Der Knopf fügt die Vorlage ein, und der Cursor steht in der ersten Klammer (z. B. `\frac{|}{}`).
- **Automatisch in Formel-Modus:** Steht der Cursor **außerhalb** einer Formel, setzt der Knopf `$…$` selbst darum. Innerhalb einer Formel (`$…$` oder `$$…$$`) wird nichts doppelt gesetzt.
- **Zeichen-Knöpfe** (±, ·, ≤ …): Sie werden **an der Cursor-Position (bzw. hinter einer Auswahl)** eingefügt, die Auswahl bleibt erhalten.
- **Der Cursor bleibt im Textfeld** und die Bildschirmtastatur am Handy bleibt offen (die Knöpfe nehmen dem Feld nicht den Fokus).

## Die Knöpfe (14)
Im Text und als eigene Zeile: `$…$` (Formel im Text), `$$…$$` (Formel als eigene Zeile).
Bausteine: **Bruch** `\frac{}{}`, **Hochzahl** `^{}`, **Index** `_{}`, **Wurzel** `\sqrt{}`, **große Klammern** `\left(…\right)`.
Zeichen: `±` `\pm`, `·` `\cdot`, `≤` `\leq`, `≥` `\geq`, `≠` `\neq`, `≈` `\approx`, `∞` `\infty`, `→` `\to`.

Jeder Knopf hat eine lesbare Beschriftung (z. B. „Bruch") als Tooltip und für Screenreader. Die Leiste scrollt am Handy seitlich, die Seite selbst nicht.

## Dateien
- Neu: `src/formelknoepfe.ts` + `src/formelknoepfe.test.ts` – reine Logik
- Neu: `src/FormelFeld.tsx` – Textfeld mit Leiste darüber
- Ändern: `src/AufgabenListe.tsx` (Aufgabentext und Musterlösung), `src/UebenAnsicht.tsx` (Antwortfeld), `src/index.css`

## Aufgabe 1: Logik mit Tests
**Schnittstelle (`src/formelknoepfe.ts`):**
- `type Knopf = { id: string; beschriftung: string; hinweis: string; art: 'zeichen' | 'umschliessen'; vorher: string; nachher: string; mathe: boolean; nachAuswahl?: number }`
  (`nachAuswahl`: wie viele Zeichen von `nachher` der Cursor bei vorhandener Auswahl überspringt; beim Bruch 2, damit er im Nenner landet)
- `const KNOEPFE: Knopf[]` (die 14 Knöpfe in der Reihenfolge oben)
- `imFormelModus(text: string, position: number): boolean` – ist die Cursor-Position innerhalb von `$…$` oder `$$…$$`? Gewertet wird nur der Text **vor** dem Cursor: `$` öffnet/schließt eine Formel im Text, `$$` einen Block (ein `$$` innerhalb einer Formel im Text zählt nicht als Block). Ein noch nicht geschlossenes `$` zählt als „innen" (so funktioniert es direkt nach dem Klick auf „Formel im Text").
- `fuegeEin(text: string, start: number, ende: number, knopf: Knopf): { text: string; cursorStart: number; cursorEnde: number }`

Tests (zuerst rot):
- `imFormelModus`: außerhalb (`"abc"`, vor dem ersten `$`, hinter der schließenden Formel), innerhalb (`"$x^2$"` bei Position 2, Block `"$$a$$"` bei 3), direkt zwischen `$$` aus dem Knopf (`"$$"` bei Position 1 → innen), `"$a$$b$"` zwei Formeln hintereinander → hinter der letzten außen.
- **Bruch außerhalb** (`"Löse "`, Cursor 5) → `Löse $\frac{}{}$`, Cursor direkt hinter `\frac{`.
- **Bruch innerhalb** (`"$x=$"`, Cursor 3) → `$x=\frac{}{}$`, kein zweites `$`; Bruch **mit Auswahl** (`"$a$"`, 1–2) → `$\frac{a}{}$` mit Cursor im Nenner.
- **Hochzahl** innerhalb → `$x^{}$` mit Cursor in den Klammern.
- **Wurzel mit Auswahl** außerhalb (`"x"`, 0–1) → `$\sqrt{x}$`, Cursor hinter dem `x`.
- **Zeichen ±** außerhalb → `x$\pm$` (Cursor vor dem schließenden `$`); mit Auswahl in Formel (`"$a$"`, 1–2) → `$a\pm$` ohne die Auswahl zu verlieren.
- **„Formel im Text"** bei leerem Feld und in der Mitte (`"ab"`, Cursor 1 → `a$$b`, Cursor zwischen den `$`) – ohne Doppel-Umschließen; **Block** bei leerem Text → `$$$$`, Cursor 2.
- **Große Klammern** → `\left(` und `\right)` mit Cursor dazwischen.
- Text vor und hinter der Einfügestelle bleibt unverändert.

- [ ] **1.** Tests schreiben, `npm test` → rot.
- [ ] **2.** Implementieren, `npm test` → grün.

## Aufgabe 2: Textfeld mit Leiste
**`src/FormelFeld.tsx`** mit den Eigenschaften `wert: string`, `onAendern: (neu: string) => void`, `platzhalter: string`, `beschriftung: string`, `zeilen: number`. Es zeigt die Leiste (`role="toolbar"`, `aria-label="Formel-Schnellknöpfe"`) und darunter das Textfeld. Ein Klick liest Start und Ende der Auswahl aus dem Feld, ruft `fuegeEin`, gibt den neuen Text über `onAendern` zurück und setzt danach Fokus und Cursor/Auswahl wieder (nach dem erneuten Rendern). Die Knöpfe verhindern den Fokuswechsel beim Drücken (`onMouseDown` mit `preventDefault`), sind `type="button"` (lösen das Formular nicht aus) und mindestens 40 Pixel hoch.

- [ ] **3.** `FormelFeld.tsx` und Stile (`.leiste`, Knöpfe, seitliches Scrollen, keine Seitenverbreiterung) schreiben.
- [ ] **4.** In `AufgabenListe.tsx` beide Textfelder (Aufgabentext, Musterlösung) und in `UebenAnsicht.tsx` das Antwortfeld durch `FormelFeld` ersetzen. Die Vorschau darunter bleibt wie sie ist.

## Aufgabe 3: Prüfen
- [ ] **5.** `npm test`, `npm run build`, `npm run lint`: keine Fehler.
- [ ] **6.** Im Browser (gebauter Stand über eigenen Vorschau-Server, dein Dev-Server liefert manchmal Altstände), mit echten Klicks:
  - Bruch, Hochzahl, Wurzel, ± außerhalb und innerhalb einer Formel; mit und ohne markiertem Text; Cursor-Position nach dem Klick stimmt; Feld behält den Fokus (`document.activeElement`).
  - Die Vorschau unter dem Feld zeigt die eingefügte Formel sofort sauber (kein roter Fehler).
  - Aufgabe anlegen mit den Knöpfen → in der Liste korrekt dargestellt; im Üben-Modus das Antwortfeld mit Leiste nutzen, Lösung aufdecken, die eigene Antwort wird mit Formeln angezeigt.
  - Handy-Breite: Leiste scrollt seitlich, Seite verbreitert sich nicht, Knöpfe gut tippbar; Konsole ohne Fehler.
- [ ] **7.** Testdaten im Browser wieder entfernen, nur meinen eigenen Server beenden.

## Worauf ich achte (Randfälle)
- Cursor am Textanfang und Textende, leeres Feld, mehrzeiliger Text (Zeilenumbrüche vor dem Cursor).
- Mehrere Knöpfe hintereinander (z. B. Bruch, im Zähler Hochzahl) bleiben in einer Formel, ohne zusätzliche `$`.
- Eine Auswahl, die über mehrere Formeln geht, wird nicht „repariert", sondern einfach umschlossen (kein Absturz).
- Beim schnellen Doppelklick entsteht höchstens ein Einfügen pro Klick, nichts geht verloren.
- Der Fokus-Trick für die Bildschirmtastatur ist **nur in der Browser-Emulation** prüfbar. Auf einem echten Handy kann ich ihn nicht testen, solange die App dort nicht läuft (Sync/Veröffentlichen sind zurückgestellt). Du kannst es später bei dir ausprobieren; wenn die Tastatur beim Tippen auf einen Knopf zuklappt, baue ich nach.
- **Nicht** in diesem Schritt: Auto-Vervollständigung, Tastenkürzel, visueller Formel-Editor, Symbole für die Handschrift, mehr als diese 14 Knöpfe.
- Nichts wird committet, solange du es nicht willst.
