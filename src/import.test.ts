import { describe, expect, it } from 'vitest'
import { inhalteLesen } from './import'

const gueltig = JSON.stringify({
  themen: [
    {
      name: '  Analysis ',
      beschreibung: 'Kurven',
      aufgaben: [
        { typ: 'frage', text: ' Was ist $f(0)$? ', loesung: ' $0$ ' },
        { typ: 'rechnung', text: 'Nullstellen', loesung: '$x=0$' },
      ],
    },
    {
      name: 'Leer',
      aufgaben: [{ typ: 'frage', text: 'A', loesung: 'B' }],
    },
  ],
})

describe('inhalteLesen', () => {
  it('liest Themen und Aufgaben mit eindeutigen ids und passender themaId', () => {
    const r = inhalteLesen(gueltig)
    expect(r.themen).toHaveLength(2)
    expect(r.aufgaben).toHaveLength(3)
    const alleIds = [...r.themen, ...r.aufgaben].map((x) => x.id)
    expect(new Set(alleIds).size).toBe(5)
    expect(r.aufgaben[0].themaId).toBe(r.themen[0].id)
    expect(r.aufgaben[1].themaId).toBe(r.themen[0].id)
    expect(r.aufgaben[2].themaId).toBe(r.themen[1].id)
  })

  it('kürzt Leerzeichen am Rand und setzt fehlende Beschreibung auf leer', () => {
    const r = inhalteLesen(gueltig)
    expect(r.themen[0].name).toBe('Analysis')
    expect(r.themen[1].beschreibung).toBe('')
    expect(r.aufgaben[0]).toMatchObject({
      typ: 'frage',
      text: 'Was ist $f(0)$?',
      loesung: '$0$',
    })
  })

  it('erlaubt ein Thema ohne Aufgaben', () => {
    const r = inhalteLesen(JSON.stringify({ themen: [{ name: 'Nur Name' }] }))
    expect(r.themen).toHaveLength(1)
    expect(r.aufgaben).toEqual([])
  })

  it('meldet kaputtes JSON', () => {
    expect(() => inhalteLesen('das ist kein json')).toThrow(/keine gültige/i)
  })

  it('meldet fehlendes "themen"', () => {
    expect(() => inhalteLesen('{}')).toThrow(/themen/i)
    expect(() => inhalteLesen('[]')).toThrow(/themen/i)
  })

  it('meldet ein Thema ohne Namen mit Position', () => {
    const t = JSON.stringify({ themen: [{ name: 'A' }, { name: '  ' }] })
    expect(() => inhalteLesen(t)).toThrow(/Thema 2/)
  })

  it('meldet unbekannten Typ mit Position', () => {
    const t = JSON.stringify({
      themen: [{ name: 'A', aufgaben: [{ typ: 'quiz', text: 'x', loesung: 'y' }] }],
    })
    expect(() => inhalteLesen(t)).toThrow(/Thema 1, Aufgabe 1.*Typ/)
  })

  it('meldet leeren Aufgabentext und leere Musterlösung mit Position', () => {
    const ohneText = JSON.stringify({
      themen: [{ name: 'A', aufgaben: [{ typ: 'frage', text: ' ', loesung: 'y' }] }],
    })
    expect(() => inhalteLesen(ohneText)).toThrow(/Thema 1, Aufgabe 1.*Aufgabentext/)
    const ohneLoesung = JSON.stringify({
      themen: [
        {
          name: 'A',
          aufgaben: [
            { typ: 'frage', text: 'x', loesung: 'y' },
            { typ: 'frage', text: 'x' },
          ],
        },
      ],
    })
    expect(() => inhalteLesen(ohneLoesung)).toThrow(/Thema 1, Aufgabe 2.*Musterlösung/)
  })

  it('übernimmt bei einem Fehler in der letzten Aufgabe nichts (alles oder nichts)', () => {
    const t = JSON.stringify({
      themen: [
        { name: 'Gut', aufgaben: [{ typ: 'frage', text: 'a', loesung: 'b' }] },
        { name: 'Schlecht', aufgaben: [{ typ: 'frage', text: 'a', loesung: '' }] },
      ],
    })
    expect(() => inhalteLesen(t)).toThrow()
  })
})
