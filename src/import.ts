import type { Aufgabe } from './aufgaben'
import type { Thema } from './themen'

type Objekt = Record<string, unknown>

function istObjekt(x: unknown): x is Objekt {
  return typeof x === 'object' && x !== null && !Array.isArray(x)
}

function textFeld(obj: Objekt, name: string): string {
  const wert = obj[name]
  return typeof wert === 'string' ? wert.trim() : ''
}

export function inhalteLesen(text: string): { themen: Thema[]; aufgaben: Aufgabe[] } {
  let daten: unknown
  try {
    daten = JSON.parse(text)
  } catch {
    throw new Error('Das ist keine gültige Datei (kein lesbares JSON).')
  }
  if (!istObjekt(daten) || !Array.isArray(daten.themen)) {
    throw new Error('Die Datei braucht eine Liste "themen".')
  }

  const themen: Thema[] = []
  const aufgaben: Aufgabe[] = []

  daten.themen.forEach((roh, ti) => {
    const tNr = ti + 1
    if (!istObjekt(roh) || !textFeld(roh, 'name')) {
      throw new Error(`Thema ${tNr}: Name fehlt.`)
    }
    const thema: Thema = {
      id: crypto.randomUUID(),
      name: textFeld(roh, 'name'),
      beschreibung: textFeld(roh, 'beschreibung'),
    }
    themen.push(thema)

    const liste = roh.aufgaben ?? []
    if (!Array.isArray(liste)) {
      throw new Error(`Thema ${tNr}: "aufgaben" muss eine Liste sein.`)
    }
    liste.forEach((a, ai) => {
      const wo = `Thema ${tNr}, Aufgabe ${ai + 1}`
      if (!istObjekt(a)) throw new Error(`${wo}: kein gültiger Eintrag.`)
      const typ = a.typ
      if (typ !== 'frage' && typ !== 'rechnung') {
        throw new Error(`${wo}: Typ muss "frage" oder "rechnung" sein.`)
      }
      const aufgabentext = textFeld(a, 'text')
      if (!aufgabentext) throw new Error(`${wo}: Aufgabentext fehlt.`)
      const loesung = textFeld(a, 'loesung')
      if (!loesung) throw new Error(`${wo}: Musterlösung fehlt.`)
      aufgaben.push({
        id: crypto.randomUUID(),
        themaId: thema.id,
        typ,
        text: aufgabentext,
        loesung,
      })
    })
  })

  return { themen, aufgaben }
}
