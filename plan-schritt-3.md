# Schritt 3: Aufgaben anlegen, mit Formel-Anzeige – Plan

**Ziel:** Man öffnet ein Thema und legt darin Aufgaben an, ändert und löscht sie. Frage und Musterlösung dürfen Formeln enthalten, die sauber dargestellt werden. Beim Tippen sieht man eine Live-Vorschau.

**Ansatz:** Formeln schreibt man in der üblichen LaTeX-Schreibweise zwischen Dollarzeichen: `$x^2$` mitten im Text, `$$\frac{a}{b}$$` als eigene Zeile. Eine kleine getestete Funktion zerlegt den Text in normale Stücke und Formel-Stücke, KaTeX zeichnet nur die Formel-Stücke. Die Navigation ist bewusst einfach: Klick auf ein Thema zeigt dessen Aufgaben, „Zurück" geht zur Themenliste (keine Router-Bibliothek, die brauchen wir nicht).

**Technik:** `katex` (npm), Stylesheet `katex/dist/katex.min.css`, Aufruf `katex.renderToString(tex, { throwOnError: false, displayMode })`. Mit `throwOnError: false` bricht ein Tippfehler in einer Formel die Seite nicht, sondern zeigt die Formel rot als Text.

**Entwurf:** design-lern-app.md

## Datenform
Aufgabe: `{ id: string, themaId: string, typ: 'frage' | 'rechnung', text: string, loesung: string }`

## Dateien
- Neu: `src/formeltext.ts` + `src/formeltext.test.ts` – Text in Stücke zerlegen
- Neu: `src/aufgaben.ts` + `src/aufgaben.test.ts` – Liste ändern
- Neu: `src/MathText.tsx` – Text mit Formeln anzeigen
- Neu: `src/AufgabenListe.tsx` – Aufgaben eines Themas
- Ändern: `src/speicher.ts` (Aufgaben laden/speichern), `src/ThemenListe.tsx` (Thema öffnen, beim Löschen eines Themas auch dessen Aufgaben löschen), `src/App.tsx` (welches Thema ist offen), `src/index.css`

## Aufgabe 1: Text in Stücke zerlegen (mit Tests)
**Schnittstelle (`src/formeltext.ts`):**
- `type Stueck = { art: 'text' | 'formel' | 'block'; inhalt: string }`
- `teileText(text: string): Stueck[]`

Tests (zuerst rot):
- `"Löse $x^2=4$ nach x"` → `[text "Löse ", formel "x^2=4", text " nach x"]`
- `"$$\frac{a}{b}$$"` → `[block "\frac{a}{b}"]`
- Text ohne Dollarzeichen → ein `text`-Stück; leerer Text → `[]`
- Ein einzelnes, nicht geschlossenes `$` bleibt normaler Text (`"Das kostet 5$"` → ein `text`-Stück).
- Mehrere Formeln im Text, auch `$$` und `$` gemischt, bleiben in der richtigen Reihenfolge.

- [ ] **1.** `katex` installieren (`npm install katex`, Typen mit `npm install -D @types/katex`).
- [ ] **2.** Tests schreiben, `npm test` → rot. Dann `teileText` implementieren, `npm test` → grün.

## Aufgabe 2: Aufgaben-Logik (mit Tests)
**Schnittstelle (`src/aufgaben.ts`)**, alles gibt eine neue Liste zurück und verändert die alte nicht:
- `type Aufgabe` (siehe Datenform)
- `aufgabeHinzufuegen(liste, themaId: string, typ: Aufgabe['typ'], text: string, loesung: string): Aufgabe[]`
- `aufgabeAendern(liste, id: string, typ, text, loesung): Aufgabe[]`
- `aufgabeLoeschen(liste, id: string): Aufgabe[]`
- `aufgabenVonThemaLoeschen(liste, themaId: string): Aufgabe[]`

Regeln (meine Wahl): Aufgabentext **und** Musterlösung sind Pflicht (nach Entfernen von Leerzeichen am Rand nicht leer), sonst bleibt die Liste unverändert. Texte werden am Rand gekürzt, `id` per `crypto.randomUUID()`.

- [ ] **3.** Tests: hinzufügen (Normalfall, leerer Text, leere Lösung), ändern (nur diese `id`, leere Eingaben ändern nichts), löschen (bekannte/unbekannte `id`), `aufgabenVonThemaLoeschen` (nur Aufgaben dieses Themas weg), Originalliste bleibt unverändert. Rot → implementieren → grün.

## Aufgabe 3: Speichern
- [ ] **4.** In `src/speicher.ts`: `aufgabenLaden(): Aufgabe[]` und `aufgabenSpeichern(liste: Aufgabe[]): void` (Schlüssel `lern-app-aufgaben`, kaputte oder fehlende Daten → `[]`, wie bei den Themen).

## Aufgabe 4: Oberfläche
- [ ] **5.** `MathText.tsx`: `MathText({ text }: { text: string })` zeigt `teileText(text)` an. Normaler Text bleibt normaler React-Text (Zeilenumbrüche bleiben sichtbar), nur Formeln gehen als KaTeX-HTML hinein. `import 'katex/dist/katex.min.css'` in `main.tsx`.
- [ ] **6.** `AufgabenListe.tsx` (Eigenschaften: `thema: Thema`, `onZurueck: () => void`): Überschrift mit Themenname, Knopf „Zurück", Formular (Auswahl Frage/Rechnung, Feld Aufgabentext, Feld Musterlösung, Live-Vorschau beider Felder mit `MathText`, Knopf „Aufgabe anlegen"), darunter die Liste der Aufgaben dieses Themas mit Typ, Text, Musterlösung, „Ändern" und „Löschen" (mit Nachfrage). Bei leerer Liste: „Noch keine Aufgaben".
- [ ] **7.** `ThemenListe.tsx`: Themenname wird zum Knopf, der das Thema öffnet (neue Eigenschaft `onOeffnen: (t: Thema) => void`). Beim Löschen eines Themas werden auch seine Aufgaben gelöscht und gespeichert. `App.tsx` merkt sich das offene Thema und zeigt entweder `ThemenListe` oder `AufgabenListe`.

## Aufgabe 5: Prüfen
- [ ] **8.** `npm test`, `npm run build`, `npm run lint`: keine Fehler.
- [ ] **9.** Im Browser: Thema öffnen, Aufgabe mit `$f(x)=x^3-3x$` und einem `$$\frac{a}{b}$$` anlegen, Vorschau und gespeicherte Anzeige prüfen, ändern, löschen, neu laden, Zurück. Eine Formel mit Tippfehler (`$\frac{1$`) bricht die Seite nicht. Thema löschen löscht seine Aufgaben. Handy-Breite: lange Formeln scrollen in ihrer Zeile statt die Seite zu verbreitern. Keine Fehler in der Konsole.

## Worauf ich achte (Randfälle)
- Fehlerhafte Formel: rot als Text, kein Absturz.
- Ein einzelnes `$` im Text (z. B. Preis) bleibt Text.
- Aufgaben eines gelöschten Themas bleiben nicht als Leichen im Speicher.
- Kein Dollarzeichen mit Backslash zum Maskieren (`\$`), das wäre ein Extra „für später".
- **Nicht** in diesem Schritt: Üben-Modus (Schritt 4), Login/Sync (Schritt 5).
- Nichts wird committet, solange du es nicht willst.

## Mein Hinweis zur Bedienung
Formeln per LaTeX auf dem Handy zu tippen ist etwas fummelig (`\frac{a}{b}`, `^`). Für den Anfang ist es der einfachste Weg. Wenn es dich nervt, können wir später Schnell-Knöpfe für `^`, Bruch und Wurzel einbauen.
