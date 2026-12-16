import type { Aufgabe } from './aufgaben'

export type Versuch = { aufgabeId: string; zeitpunkt: number; richtig: boolean }
export type Runde = { warteschlange: Aufgabe[]; bewertungen: number }

export function mischen<T>(liste: T[], zufall: () => number = Math.random): T[] {
  const kopie = [...liste]
  for (let i = kopie.length - 1; i > 0; i--) {
    const j = Math.floor(zufall() * (i + 1))
    ;[kopie[i], kopie[j]] = [kopie[j], kopie[i]]
  }
  return kopie
}

export function rundeStarten(
  aufgaben: Aufgabe[],
  zufall?: () => number,
): Runde {
  return { warteschlange: mischen(aufgaben, zufall), bewertungen: 0 }
}

export function aktuelleAufgabe(runde: Runde): Aufgabe | undefined {
  return runde.warteschlange[0]
}

export function rundeFertig(runde: Runde): boolean {
  return runde.warteschlange.length === 0
}

export function rundeBewerten(runde: Runde, richtig: boolean): Runde {
  const [erste, ...rest] = runde.warteschlange
  if (!erste) return runde
  return {
    warteschlange: richtig ? rest : [...rest, erste],
    bewertungen: runde.bewertungen + 1,
  }
}

export function versuchHinzufuegen(
  liste: Versuch[],
  aufgabeId: string,
  richtig: boolean,
  jetzt: number = Date.now(),
): Versuch[] {
  return [...liste, { aufgabeId, zeitpunkt: jetzt, richtig }]
}

export function versucheVonAufgabenLoeschen(
  liste: Versuch[],
  aufgabeIds: string[],
): Versuch[] {
  return liste.filter((v) => !aufgabeIds.includes(v.aufgabeId))
}
