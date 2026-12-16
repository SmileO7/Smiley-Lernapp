import type { Aufgabe } from './aufgaben'
import type { Versuch } from './ueben'

export type Status = 'neu' | 'unsicher' | 'sitzt'
export type Fortschritt = {
  gesamt: number
  neu: number
  unsicher: number
  sitzt: number
}

// So viele "Richtig" in Folge (zuletzt), bis eine Aufgabe als "sitzt" gilt.
export const SICHER_AB = 2

export function aufgabenStatus(aufgabeId: string, versuche: Versuch[]): Status {
  const eigene = versuche
    .filter((v) => v.aufgabeId === aufgabeId)
    .sort((a, b) => a.zeitpunkt - b.zeitpunkt)
  if (eigene.length === 0) return 'neu'
  const zuletzt = eigene.slice(-SICHER_AB)
  const sitzt = zuletzt.length === SICHER_AB && zuletzt.every((v) => v.richtig)
  return sitzt ? 'sitzt' : 'unsicher'
}

export function fortschritt(
  aufgaben: Aufgabe[],
  versuche: Versuch[],
): Fortschritt {
  const ergebnis: Fortschritt = { gesamt: aufgaben.length, neu: 0, unsicher: 0, sitzt: 0 }
  for (const a of aufgaben) {
    ergebnis[aufgabenStatus(a.id, versuche)]++
  }
  return ergebnis
}

export function offeneAufgaben(
  aufgaben: Aufgabe[],
  versuche: Versuch[],
): Aufgabe[] {
  return aufgaben.filter((a) => aufgabenStatus(a.id, versuche) !== 'sitzt')
}
