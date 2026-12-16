import { describe, expect, it } from 'vitest'
import type { Aufgabe } from './aufgaben'
import {
  aufgabenStatus,
  faelligeAufgaben,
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

describe('faelligeAufgaben', () => {
  const TAG = 24 * 60 * 60 * 1000
  const START = 1_000_000_000_000
  // Serie von Antworten, der letzte Versuch liegt bei START
  const serie = (id: string, ...ergebnisse: boolean[]): Versuch[] =>
    ergebnisse.map((richtig, i) => ({
      aufgabeId: id,
      zeitpunkt: START - (ergebnisse.length - 1 - i) * 1000,
      richtig,
    }))
  const ids = (liste: Aufgabe[]) => liste.map((a) => a.id)

  it('neue Aufgaben sind sofort fällig', () => {
    expect(ids(faelligeAufgaben([A], [], START))).toEqual(['A'])
  })

  it('nach einem "Nochmal" ist die Aufgabe sofort wieder fällig', () => {
    expect(ids(faelligeAufgaben([A], serie('A', true, true, false), START))).toEqual(['A'])
  })

  it('nach 1 Richtig in Folge ist sie nach 1 Tag wieder dran', () => {
    const v = serie('A', true)
    expect(faelligeAufgaben([A], v, START + TAG - 1)).toEqual([])
    expect(ids(faelligeAufgaben([A], v, START + TAG))).toEqual(['A'])
  })

  it('nach 2 Richtig in Folge nach 3 Tagen', () => {
    const v = serie('A', false, true, true)
    expect(faelligeAufgaben([A], v, START + 3 * TAG - 1)).toEqual([])
    expect(ids(faelligeAufgaben([A], v, START + 3 * TAG))).toEqual(['A'])
  })

  it('nach 3 und 4 Richtig in Folge nach 7 und 14 Tagen', () => {
    const drei = serie('A', true, true, true)
    expect(faelligeAufgaben([A], drei, START + 7 * TAG - 1)).toEqual([])
    expect(ids(faelligeAufgaben([A], drei, START + 7 * TAG))).toEqual(['A'])
    const vier = serie('A', true, true, true, true)
    expect(faelligeAufgaben([A], vier, START + 14 * TAG - 1)).toEqual([])
    expect(ids(faelligeAufgaben([A], vier, START + 14 * TAG))).toEqual(['A'])
  })

  it('ab 5 Richtig in Folge bleibt die Pause bei 30 Tagen', () => {
    const v = serie('A', true, true, true, true, true, true, true)
    expect(faelligeAufgaben([A], v, START + 30 * TAG - 1)).toEqual([])
    expect(ids(faelligeAufgaben([A], v, START + 30 * TAG))).toEqual(['A'])
  })

  it('zählt nur die Richtig-Serie am Ende, ältere Fehler stören nicht', () => {
    const v = serie('A', false, false, true, true)
    expect(faelligeAufgaben([A], v, START + 2 * TAG)).toEqual([])
  })

  it('behält die Reihenfolge und ignoriert Versuche anderer Aufgaben', () => {
    const v = [...serie('B', true), ...serie('C', false)]
    expect(ids(faelligeAufgaben([A, B, C], v, START + 1000))).toEqual(['A', 'C'])
  })
})
