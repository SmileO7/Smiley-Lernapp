import { describe, expect, it } from 'vitest'
import type { Aufgabe } from './aufgaben'
import {
  aktuelleAufgabe,
  mischen,
  rundeBewerten,
  rundeFertig,
  rundeStarten,
  versuchHinzufuegen,
  versucheVonAufgabenLoeschen,
  type Versuch,
} from './ueben'

const mk = (id: string): Aufgabe => ({
  id,
  themaId: 't',
  typ: 'frage',
  text: id,
  loesung: id,
})
const A = mk('A')
const B = mk('B')
const C = mk('C')
const ids = (l: Aufgabe[]) => l.map((a) => a.id)

describe('mischen', () => {
  it('behält alle Elemente, ändert das Original nicht', () => {
    const original = [1, 2, 3, 4, 5]
    const neu = mischen(original)
    expect([...neu].sort()).toEqual([1, 2, 3, 4, 5])
    expect(original).toEqual([1, 2, 3, 4, 5])
  })

  it('ist mit festem Zufall vorhersagbar', () => {
    expect(mischen([1, 2, 3], () => 0)).toEqual([2, 3, 1])
  })
})

describe('rundeStarten', () => {
  it('enthält alle Aufgaben, 0 Bewertungen', () => {
    const r = rundeStarten([A, B, C])
    expect(ids(r.warteschlange).sort()).toEqual(['A', 'B', 'C'])
    expect(r.bewertungen).toBe(0)
    expect(rundeFertig(r)).toBe(false)
  })

  it('ist mit leerer Liste sofort fertig', () => {
    const r = rundeStarten([])
    expect(rundeFertig(r)).toBe(true)
    expect(aktuelleAufgabe(r)).toBeUndefined()
  })
})

describe('rundeBewerten', () => {
  const start = { warteschlange: [A, B, C], bewertungen: 0 }

  it('nimmt die Aufgabe bei "richtig" heraus', () => {
    const r = rundeBewerten(start, true)
    expect(ids(r.warteschlange)).toEqual(['B', 'C'])
    expect(r.bewertungen).toBe(1)
  })

  it('hängt die Aufgabe bei "nochmal" hinten wieder an', () => {
    const r = rundeBewerten(start, false)
    expect(ids(r.warteschlange)).toEqual(['B', 'C', 'A'])
    expect(r.bewertungen).toBe(1)
  })

  it('verändert die ursprüngliche Runde nicht', () => {
    rundeBewerten(start, false)
    expect(ids(start.warteschlange)).toEqual(['A', 'B', 'C'])
    expect(start.bewertungen).toBe(0)
  })

  it('endet nach 3 Bewertungen bei A nochmal, B richtig, A richtig', () => {
    let r = { warteschlange: [A, B], bewertungen: 0 }
    r = rundeBewerten(r, false)
    r = rundeBewerten(r, true)
    expect(rundeFertig(r)).toBe(false)
    r = rundeBewerten(r, true)
    expect(rundeFertig(r)).toBe(true)
    expect(r.bewertungen).toBe(3)
  })

  it('ändert eine fertige Runde nicht', () => {
    const fertig = { warteschlange: [], bewertungen: 4 }
    expect(rundeBewerten(fertig, true)).toEqual(fertig)
  })
})

describe('versuchHinzufuegen', () => {
  it('fügt einen Versuch mit dem übergebenen Zeitpunkt hinzu', () => {
    const liste: Versuch[] = []
    const neu = versuchHinzufuegen(liste, 'A', true, 1000)
    expect(neu).toEqual([{ aufgabeId: 'A', zeitpunkt: 1000, richtig: true }])
    expect(liste).toEqual([])
  })
})

describe('versucheVonAufgabenLoeschen', () => {
  it('entfernt nur Versuche der genannten Aufgaben', () => {
    const liste: Versuch[] = [
      { aufgabeId: 'A', zeitpunkt: 1, richtig: true },
      { aufgabeId: 'B', zeitpunkt: 2, richtig: false },
      { aufgabeId: 'C', zeitpunkt: 3, richtig: true },
    ]
    expect(versucheVonAufgabenLoeschen(liste, ['A', 'C'])).toEqual([liste[1]])
    expect(liste).toHaveLength(3)
  })
})
