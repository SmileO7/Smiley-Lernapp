import { describe, expect, it } from 'vitest'
import {
  aufgabeAendern,
  aufgabeHinzufuegen,
  aufgabeLoeschen,
  aufgabenVonThemaLoeschen,
  type Aufgabe,
} from './aufgaben'

const a: Aufgabe = { id: 'a', themaId: 't1', typ: 'frage', text: 'A?', loesung: 'a' }
const b: Aufgabe = { id: 'b', themaId: 't2', typ: 'rechnung', text: 'B?', loesung: 'b' }

describe('aufgabeHinzufuegen', () => {
  it('fügt eine Aufgabe mit eindeutiger id hinzu und kürzt Leerzeichen', () => {
    const neu = aufgabeHinzufuegen([a], 't1', 'rechnung', '  Nullstellen?  ', ' $x=0$ ')
    expect(neu).toHaveLength(2)
    expect(neu[1]).toMatchObject({
      themaId: 't1',
      typ: 'rechnung',
      text: 'Nullstellen?',
      loesung: '$x=0$',
    })
    expect(neu[1].id).not.toBe(a.id)
  })

  it('ignoriert leeren Aufgabentext', () => {
    expect(aufgabeHinzufuegen([a], 't1', 'frage', '  ', 'x')).toEqual([a])
  })

  it('ignoriert leere Musterlösung', () => {
    expect(aufgabeHinzufuegen([a], 't1', 'frage', 'x', '')).toEqual([a])
  })

  it('verändert die ursprüngliche Liste nicht', () => {
    const liste = [a]
    aufgabeHinzufuegen(liste, 't1', 'frage', 'x', 'y')
    expect(liste).toEqual([a])
  })
})

describe('aufgabeAendern', () => {
  it('ändert nur die Aufgabe mit dieser id', () => {
    const neu = aufgabeAendern([a, b], 'a', 'rechnung', 'Neu?', 'neu')
    expect(neu[0]).toEqual({
      id: 'a',
      themaId: 't1',
      typ: 'rechnung',
      text: 'Neu?',
      loesung: 'neu',
    })
    expect(neu[1]).toEqual(b)
  })

  it('ändert nichts bei leeren Eingaben', () => {
    expect(aufgabeAendern([a, b], 'a', 'frage', ' ', 'x')).toEqual([a, b])
    expect(aufgabeAendern([a, b], 'a', 'frage', 'x', ' ')).toEqual([a, b])
  })

  it('verändert die ursprüngliche Liste nicht', () => {
    const liste = [a, b]
    aufgabeAendern(liste, 'a', 'frage', 'Neu', 'neu')
    expect(liste).toEqual([a, b])
  })
})

describe('aufgabeLoeschen', () => {
  it('entfernt die Aufgabe mit dieser id', () => {
    expect(aufgabeLoeschen([a, b], 'a')).toEqual([b])
  })

  it('ändert nichts bei unbekannter id', () => {
    expect(aufgabeLoeschen([a, b], 'x')).toEqual([a, b])
  })

  it('verändert die ursprüngliche Liste nicht', () => {
    const liste = [a, b]
    aufgabeLoeschen(liste, 'a')
    expect(liste).toEqual([a, b])
  })
})

describe('aufgabenVonThemaLoeschen', () => {
  it('entfernt nur Aufgaben dieses Themas', () => {
    expect(aufgabenVonThemaLoeschen([a, b], 't1')).toEqual([b])
  })

  it('verändert die ursprüngliche Liste nicht', () => {
    const liste = [a, b]
    aufgabenVonThemaLoeschen(liste, 't1')
    expect(liste).toEqual([a, b])
  })
})
