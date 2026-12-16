import { describe, expect, it } from 'vitest'
import type { Aufgabe } from './aufgaben'
import {
  aufgabenStatus,
  fortschritt,
  offeneAufgaben,
} from './fortschritt'
import type { Versuch } from './ueben'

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

// Versuche für eine Aufgabe aus einer Folge wie [true, false, true], Zeitpunkte aufsteigend
const folge = (id: string, ...ergebnisse: boolean[]): Versuch[] =>
  ergebnisse.map((richtig, i) => ({ aufgabeId: id, zeitpunkt: i + 1, richtig }))

describe('aufgabenStatus', () => {
  it('ist "neu" ohne Versuche', () => {
    expect(aufgabenStatus('A', [])).toBe('neu')
  })

  it('ist "unsicher" nach einem einzelnen Richtig', () => {
    expect(aufgabenStatus('A', folge('A', true))).toBe('unsicher')
  })

  it('ist "unsicher" bei nochmal, dann richtig', () => {
    expect(aufgabenStatus('A', folge('A', false, true))).toBe('unsicher')
  })

  it('ist "sitzt" bei zweimal richtig in Folge', () => {
    expect(aufgabenStatus('A', folge('A', true, true))).toBe('sitzt')
  })

  it('ist "sitzt" bei nochmal, richtig, richtig', () => {
    expect(aufgabenStatus('A', folge('A', false, true, true))).toBe('sitzt')
  })

  it('ist "unsicher", wenn nach zweimal richtig wieder nochmal kommt', () => {
    expect(aufgabenStatus('A', folge('A', true, true, false))).toBe('unsicher')
  })

  it('ist "unsicher" bei zuletzt nur nochmal', () => {
    expect(aufgabenStatus('A', folge('A', false))).toBe('unsicher')
  })

  it('ignoriert Versuche anderer Aufgaben', () => {
    const versuche = [...folge('B', true, true), ...folge('A', true)]
    expect(aufgabenStatus('A', versuche)).toBe('unsicher')
    expect(aufgabenStatus('C', versuche)).toBe('neu')
  })

  it('wertet nach Zeitpunkt aus, auch bei unsortierter Liste', () => {
    const versuche: Versuch[] = [
      { aufgabeId: 'A', zeitpunkt: 3, richtig: true },
      { aufgabeId: 'A', zeitpunkt: 1, richtig: true },
      { aufgabeId: 'A', zeitpunkt: 2, richtig: false },
    ]
    // sortiert: true, false, true -> letzte zwei nicht beide richtig
    expect(aufgabenStatus('A', versuche)).toBe('unsicher')
    const versuche2: Versuch[] = [
      { aufgabeId: 'A', zeitpunkt: 3, richtig: true },
      { aufgabeId: 'A', zeitpunkt: 2, richtig: true },
      { aufgabeId: 'A', zeitpunkt: 1, richtig: false },
    ]
    // sortiert: false, true, true -> sitzt
    expect(aufgabenStatus('A', versuche2)).toBe('sitzt')
  })

  it('verändert die übergebene Liste nicht', () => {
    const versuche: Versuch[] = [
      { aufgabeId: 'A', zeitpunkt: 2, richtig: true },
      { aufgabeId: 'A', zeitpunkt: 1, richtig: true },
    ]
    const kopie = structuredClone(versuche)
    aufgabenStatus('A', versuche)
    expect(versuche).toEqual(kopie)
  })
})

describe('fortschritt', () => {
  it('zählt neu, unsicher und sitzt', () => {
    const versuche = [...folge('A', true, true), ...folge('B', false)]
    expect(fortschritt([A, B, C], versuche)).toEqual({
      gesamt: 3,
      neu: 1,
      unsicher: 1,
      sitzt: 1,
    })
  })

  it('ist bei leerer Aufgabenliste überall 0', () => {
    expect(fortschritt([], folge('A', true, true))).toEqual({
      gesamt: 0,
      neu: 0,
      unsicher: 0,
      sitzt: 0,
    })
  })

  it('ignoriert Versuche zu unbekannten Aufgaben', () => {
    const r = fortschritt([A], folge('X', true, true))
    expect(r).toEqual({ gesamt: 1, neu: 1, unsicher: 0, sitzt: 0 })
  })

  it('ergibt in der Summe immer gesamt', () => {
    const versuche = [
      ...folge('A', true, true),
      ...folge('B', true),
      ...folge('C', false, false),
    ]
    const r = fortschritt([A, B, C, mk('D')], versuche)
    expect(r.neu + r.unsicher + r.sitzt).toBe(r.gesamt)
  })
})

describe('offeneAufgaben', () => {
  it('enthält neue und unsichere, nicht aber sitzende, in der alten Reihenfolge', () => {
    const versuche = [...folge('B', true, true), ...folge('C', false)]
    const eingabe = [A, B, C]
    const offen = offeneAufgaben(eingabe, versuche)
    expect(offen.map((a) => a.id)).toEqual(['A', 'C'])
    expect(eingabe.map((a) => a.id)).toEqual(['A', 'B', 'C'])
  })

  it('ist leer, wenn alles sitzt', () => {
    const versuche = [...folge('A', true, true), ...folge('B', true, true)]
    expect(offeneAufgaben([A, B], versuche)).toEqual([])
  })
})
