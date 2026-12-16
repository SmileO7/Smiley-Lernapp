import { describe, expect, it } from 'vitest'
import { fuegeEin, imFormelModus, KNOEPFE, type Knopf } from './formelknoepfe'

const k = (id: string): Knopf => {
  const gefunden = KNOEPFE.find((x) => x.id === id)
  if (!gefunden) throw new Error(`Knopf ${id} fehlt`)
  return gefunden
}
const anzahlDollar = (t: string) => (t.match(/\$/g) ?? []).length

describe('KNOEPFE', () => {
  it('hat eindeutige ids, Beschriftungen und Hinweise', () => {
    const ids = KNOEPFE.map((x) => x.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const x of KNOEPFE) {
      expect(x.beschriftung.length).toBeGreaterThan(0)
      expect(x.hinweis.length).toBeGreaterThan(0)
    }
  })
})

describe('imFormelModus', () => {
  it('erkennt Text außerhalb von Formeln', () => {
    expect(imFormelModus('abc', 3)).toBe(false)
    expect(imFormelModus('$x^2$', 0)).toBe(false)
    expect(imFormelModus('$x^2$', 5)).toBe(false)
    expect(imFormelModus('Zeile\n$x$\nZeile2', 16)).toBe(false)
  })

  it('erkennt Text innerhalb einer Formel im Text', () => {
    expect(imFormelModus('$x^2$', 2)).toBe(true)
  })

  it('erkennt Text innerhalb einer Block-Formel', () => {
    expect(imFormelModus('$$a$$', 3)).toBe(true)
    expect(imFormelModus('$$a$$', 5)).toBe(false)
  })

  it('zählt den Platz zwischen zwei Dollarzeichen als innen', () => {
    expect(imFormelModus('$$', 1)).toBe(true)
  })

  it('behandelt zwei Formeln direkt hintereinander richtig', () => {
    expect(imFormelModus('$a$$b$', 6)).toBe(false)
    expect(imFormelModus('$a$$b$', 4)).toBe(true)
  })
})

describe('fuegeEin', () => {
  it('Bruch außerhalb einer Formel: setzt $ darum, Cursor im Zähler', () => {
    const r = fuegeEin('Löse ', 5, 5, k('bruch'))
    expect(r.text).toBe('Löse $\\frac{}{}$')
    expect(r.text.slice(0, r.cursorStart)).toBe('Löse $\\frac{')
    expect(r.cursorEnde).toBe(r.cursorStart)
  })

  it('Bruch innerhalb einer Formel: kein zweites $', () => {
    const r = fuegeEin('$x=$', 3, 3, k('bruch'))
    expect(r.text).toBe('$x=\\frac{}{}$')
    expect(r.text.slice(0, r.cursorStart)).toBe('$x=\\frac{')
  })

  it('Bruch mit Auswahl: Auswahl wird Zähler, Cursor im Nenner', () => {
    const r = fuegeEin('$a$', 1, 2, k('bruch'))
    expect(r.text).toBe('$\\frac{a}{}$')
    expect(r.text.slice(r.cursorStart)).toBe('}$')
  })

  it('Hochzahl innerhalb: Cursor in den Klammern', () => {
    const r = fuegeEin('$x$', 2, 2, k('hoch'))
    expect(r.text).toBe('$x^{}$')
    expect(r.text.slice(r.cursorStart)).toBe('}$')
  })

  it('Wurzel mit Auswahl außerhalb: umschließt und setzt $ darum', () => {
    const r = fuegeEin('x', 0, 1, k('wurzel'))
    expect(r.text).toBe('$\\sqrt{x}$')
    expect(r.text.slice(r.cursorStart)).toBe('}$')
  })

  it('Zeichen ± außerhalb: eigene Formel, Cursor vor dem schließenden $', () => {
    const r = fuegeEin('x', 1, 1, k('pm'))
    expect(r.text).toBe('x$\\pm$')
    expect(r.text.slice(r.cursorStart)).toBe('$')
  })

  it('Zeichen ± hinter einer Auswahl in einer Formel: Auswahl bleibt erhalten', () => {
    const r = fuegeEin('$a$', 1, 2, k('pm'))
    expect(r.text).toBe('$a\\pm$')
    expect(r.text.slice(r.cursorStart)).toBe('$')
  })

  it('"Formel im Text" mitten im Text: $$ ohne Doppel-Umschließen, Cursor dazwischen', () => {
    const r = fuegeEin('ab', 1, 1, k('formel'))
    expect(r.text).toBe('a$$b')
    expect(r.cursorStart).toBe(2)
  })

  it('"Formel als eigene Zeile" bei leerem Feld: $$$$ mit Cursor in der Mitte', () => {
    const r = fuegeEin('', 0, 0, k('block'))
    expect(r.text).toBe('$$$$')
    expect(r.cursorStart).toBe(2)
  })

  it('große Klammern: Cursor zwischen den Klammern', () => {
    const r = fuegeEin('$x$', 2, 2, k('klammer'))
    expect(r.text).toBe('$x\\left(\\right)$')
    expect(r.text.slice(0, r.cursorStart).endsWith('\\left(')).toBe(true)
    expect(r.text.slice(r.cursorStart).startsWith('\\right)')).toBe(true)
  })

  it('lässt Text vor und hinter der Einfügestelle unverändert', () => {
    const r = fuegeEin('AB', 1, 1, k('pm'))
    expect(r.text).toBe('A$\\pm$B')
  })

  it('funktioniert am Anfang, Ende und im mehrzeiligen Text', () => {
    expect(fuegeEin('', 0, 0, k('bruch')).text).toBe('$\\frac{}{}$')
    expect(fuegeEin('Zeile 1\n', 8, 8, k('bruch')).text).toBe(
      'Zeile 1\n$\\frac{}{}$',
    )
  })

  it('mehrere Knöpfe hintereinander bleiben in einer Formel', () => {
    const erst = fuegeEin('', 0, 0, k('bruch'))
    const dann = fuegeEin(erst.text, erst.cursorStart, erst.cursorEnde, k('hoch'))
    expect(dann.text).toBe('$\\frac{^{}}{}$')
    expect(anzahlDollar(dann.text)).toBe(2)
  })

  it('stürzt bei einer Auswahl über mehrere Formeln nicht ab und behält den Text', () => {
    const original = '$a$ und $b$'
    const r = fuegeEin(original, 1, 9, k('wurzel'))
    expect(r.text.replace('\\sqrt{', '').replace('}', '')).toBe(original)
  })
})
