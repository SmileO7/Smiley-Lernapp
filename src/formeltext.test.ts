import { describe, expect, it } from 'vitest'
import { teileText } from './formeltext'

describe('teileText', () => {
  it('trennt eine Formel mitten im Text ab', () => {
    expect(teileText('Löse $x^2=4$ nach x')).toEqual([
      { art: 'text', inhalt: 'Löse ' },
      { art: 'formel', inhalt: 'x^2=4' },
      { art: 'text', inhalt: ' nach x' },
    ])
  })

  it('erkennt eine Block-Formel mit zwei Dollarzeichen', () => {
    expect(teileText('$$\\frac{a}{b}$$')).toEqual([
      { art: 'block', inhalt: '\\frac{a}{b}' },
    ])
  })

  it('gibt Text ohne Dollarzeichen als ein Stück zurück', () => {
    expect(teileText('Nur Text')).toEqual([{ art: 'text', inhalt: 'Nur Text' }])
  })

  it('gibt bei leerem Text eine leere Liste zurück', () => {
    expect(teileText('')).toEqual([])
  })

  it('lässt ein einzelnes, nicht geschlossenes Dollarzeichen als Text', () => {
    expect(teileText('Das kostet 5$')).toEqual([
      { art: 'text', inhalt: 'Das kostet 5$' },
    ])
  })

  it('behält mehrere gemischte Formeln in der richtigen Reihenfolge', () => {
    expect(teileText('a $b$ c $$d$$ e $f$')).toEqual([
      { art: 'text', inhalt: 'a ' },
      { art: 'formel', inhalt: 'b' },
      { art: 'text', inhalt: ' c ' },
      { art: 'block', inhalt: 'd' },
      { art: 'text', inhalt: ' e ' },
      { art: 'formel', inhalt: 'f' },
    ])
  })
})
