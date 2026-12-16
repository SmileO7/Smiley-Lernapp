import type { Aufgabe } from './aufgaben'
import type { Thema } from './themen'
import type { Versuch } from './ueben'

const THEMEN = 'lern-app-themen'
const AUFGABEN = 'lern-app-aufgaben'
const VERSUCHE = 'lern-app-versuche'

function laden<T>(schluessel: string): T[] {
  try {
    const roh = localStorage.getItem(schluessel)
    const daten: unknown = roh ? JSON.parse(roh) : []
    return Array.isArray(daten) ? (daten as T[]) : []
  } catch {
    return []
  }
}

export function themenLaden(): Thema[] {
  return laden<Thema>(THEMEN)
}

export function themenSpeichern(liste: Thema[]): void {
  localStorage.setItem(THEMEN, JSON.stringify(liste))
}

export function aufgabenLaden(): Aufgabe[] {
  return laden<Aufgabe>(AUFGABEN)
}

export function aufgabenSpeichern(liste: Aufgabe[]): void {
  localStorage.setItem(AUFGABEN, JSON.stringify(liste))
}

export function versucheLaden(): Versuch[] {
  return laden<Versuch>(VERSUCHE)
}

export function versucheSpeichern(liste: Versuch[]): void {
  localStorage.setItem(VERSUCHE, JSON.stringify(liste))
}
