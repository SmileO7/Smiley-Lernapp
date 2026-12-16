import { describe, expect, it } from 'vitest'
import {
  themaAendern,
  themaHinzufuegen,
  themaLoeschen,
  type Thema,
} from './themen'

const a: Thema = { id: 'a', name: 'Analysis', beschreibung: 'Kurven' }
const b: Thema = { id: 'b', name: 'Algebra', beschreibung: '' }

describe('themaHinzufuegen', () => {
  it('fügt ein Thema mit eindeutiger id hinzu und kürzt Leerzeichen', () => {
    const neu = themaHinzufuegen([a], '  Stochastik  ', 'Wahrscheinlichkeit')
    expect(neu).toHaveLength(2)
    expect(neu[1].name).toBe('Stochastik')
    expect(neu[1].beschreibung).toBe('Wahrscheinlichkeit')
    expect(neu[1].id).not.toBe(a.id)
  })

  it('ignoriert leeren oder nur aus Leerzeichen bestehenden Namen', () => {
    const liste = [a]
    expect(themaHinzufuegen(liste, '', 'x')).toEqual([a])
    expect(themaHinzufuegen(liste, '   ', 'x')).toEqual([a])
  })

  it('verändert die ursprüngliche Liste nicht', () => {
    const liste = [a]
    themaHinzufuegen(liste, 'Neu', '')
    expect(liste).toEqual([a])
  })
})

describe('themaAendern', () => {
  it('ändert nur das Thema mit dieser id', () => {
    const neu = themaAendern([a, b], 'a', 'Analysis 2', 'Mehr')
    expect(neu[0]).toEqual({ id: 'a', name: 'Analysis 2', beschreibung: 'Mehr' })
    expect(neu[1]).toEqual(b)
  })

  it('ändert nichts bei leerem neuem Namen', () => {
    expect(themaAendern([a, b], 'a', '  ', 'x')).toEqual([a, b])
  })

  it('verändert die ursprüngliche Liste nicht', () => {
    const liste = [a, b]
    themaAendern(liste, 'a', 'Neu', '')
    expect(liste).toEqual([a, b])
  })
})

describe('themaLoeschen', () => {
  it('entfernt das Thema mit dieser id', () => {
    expect(themaLoeschen([a, b], 'a')).toEqual([b])
  })

  it('ändert nichts bei unbekannter id', () => {
    expect(themaLoeschen([a, b], 'x')).toEqual([a, b])
  })

  it('verändert die ursprüngliche Liste nicht', () => {
    const liste = [a, b]
    themaLoeschen(liste, 'a')
    expect(liste).toEqual([a, b])
  })
})
