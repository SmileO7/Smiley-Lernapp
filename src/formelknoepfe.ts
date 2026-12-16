export type Knopf = {
  id: string
  beschriftung: string
  hinweis: string
  // 'zeichen' wird an der Cursor-Position (hinter einer Auswahl) eingefügt,
  // 'umschliessen' setzt vorher/nachher um die Auswahl.
  art: 'zeichen' | 'umschliessen'
  vorher: string
  nachher: string
  // Gehört der Knopf in eine Formel? Dann wird $…$ ergänzt, falls man außerhalb steht.
  mathe: boolean
  // Bei vorhandener Auswahl: so viele Zeichen von "nachher" überspringt der Cursor.
  nachAuswahl?: number
}

const zeichen = (id: string, beschriftung: string, hinweis: string, tex: string): Knopf => ({
  id,
  beschriftung,
  hinweis,
  art: 'zeichen',
  vorher: tex,
  nachher: '',
  mathe: true,
})

export const KNOEPFE: Knopf[] = [
  {
    id: 'formel',
    beschriftung: 'Formel',
    hinweis: 'Formel im Text',
    art: 'umschliessen',
    vorher: '$',
    nachher: '$',
    mathe: false,
  },
  {
    id: 'block',
    beschriftung: 'Formel groß',
    hinweis: 'Formel als eigene Zeile',
    art: 'umschliessen',
    vorher: '$$',
    nachher: '$$',
    mathe: false,
  },
  {
    id: 'bruch',
    beschriftung: 'a/b',
    hinweis: 'Bruch',
    art: 'umschliessen',
    vorher: '\\frac{',
    nachher: '}{}',
    mathe: true,
    nachAuswahl: 2,
  },
  {
    id: 'hoch',
    beschriftung: 'xⁿ',
    hinweis: 'Hochzahl',
    art: 'umschliessen',
    vorher: '^{',
    nachher: '}',
    mathe: true,
  },
  {
    id: 'index',
    beschriftung: 'xₙ',
    hinweis: 'Index',
    art: 'umschliessen',
    vorher: '_{',
    nachher: '}',
    mathe: true,
  },
  {
    id: 'wurzel',
    beschriftung: '√',
    hinweis: 'Wurzel',
    art: 'umschliessen',
    vorher: '\\sqrt{',
    nachher: '}',
    mathe: true,
  },
  {
    id: 'klammer',
    beschriftung: '( )',
    hinweis: 'Große Klammern',
    art: 'umschliessen',
    vorher: '\\left(',
    nachher: '\\right)',
    mathe: true,
  },
  zeichen('pm', '±', 'Plus-Minus', '\\pm'),
  zeichen('cdot', '·', 'Malpunkt', '\\cdot'),
  zeichen('leq', '≤', 'Kleiner oder gleich', '\\leq'),
  zeichen('geq', '≥', 'Größer oder gleich', '\\geq'),
  zeichen('neq', '≠', 'Ungleich', '\\neq'),
  zeichen('approx', '≈', 'Ungefähr', '\\approx'),
  zeichen('unendlich', '∞', 'Unendlich', '\\infty'),
  zeichen('pfeil', '→', 'Pfeil (gegen)', '\\to'),
]

// Steht die Position innerhalb von $…$ oder $$…$$? Gewertet wird nur der Text davor.
export function imFormelModus(text: string, position: number): boolean {
  const davor = text.slice(0, position)
  let modus: 'aussen' | 'text' | 'block' = 'aussen'
  let i = 0
  while (i < davor.length) {
    if (davor[i] !== '$') {
      i++
    } else if (modus !== 'text' && davor.startsWith('$$', i)) {
      modus = modus === 'block' ? 'aussen' : 'block'
      i += 2
    } else {
      // einzelnes $: öffnet/schließt eine Formel im Text (in einem Block ohne Wirkung)
      if (modus === 'text') modus = 'aussen'
      else if (modus === 'aussen') modus = 'text'
      i += 1
    }
  }
  return modus !== 'aussen'
}

export function fuegeEin(
  text: string,
  start: number,
  ende: number,
  knopf: Knopf,
): { text: string; cursorStart: number; cursorEnde: number } {
  if (knopf.art === 'zeichen') {
    const umschlag = knopf.mathe && !imFormelModus(text, ende) ? '$' : ''
    const einsatz = umschlag + knopf.vorher + umschlag
    const cursor = ende + umschlag.length + knopf.vorher.length
    return {
      text: text.slice(0, ende) + einsatz + text.slice(ende),
      cursorStart: cursor,
      cursorEnde: cursor,
    }
  }

  const auswahl = text.slice(start, ende)
  const umschlag = knopf.mathe && !imFormelModus(text, start) ? '$' : ''
  const einsatz = umschlag + knopf.vorher + auswahl + knopf.nachher + umschlag
  const basis = start + umschlag.length + knopf.vorher.length
  const cursor = auswahl ? basis + auswahl.length + (knopf.nachAuswahl ?? 0) : basis
  return {
    text: text.slice(0, start) + einsatz + text.slice(ende),
    cursorStart: cursor,
    cursorEnde: cursor,
  }
}
