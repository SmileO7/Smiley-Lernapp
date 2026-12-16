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

const TAG = 24 * 60 * 60 * 1000
// Pause bis zur nächsten Wiederholung, je nach Anzahl "Richtig" in Folge (ab 5 immer 30 Tage).
const PAUSE_TAGE = [0, 1, 3, 7, 14, 30]

// Neue Aufgaben und Aufgaben, deren Pause seit dem letzten Versuch vorbei ist.
export function faelligeAufgaben(
  aufgaben: Aufgabe[],
  versuche: Versuch[],
  jetzt: number = Date.now(),
): Aufgabe[] {
  return aufgaben.filter((a) => {
    const eigene = versuche
      .filter((v) => v.aufgabeId === a.id)
      .sort((x, y) => x.zeitpunkt - y.zeitpunkt)
    if (eigene.length === 0) return true
    let inFolge = 0
    for (let i = eigene.length - 1; i >= 0 && eigene[i].richtig; i--) inFolge++
    const pause = PAUSE_TAGE[Math.min(inFolge, PAUSE_TAGE.length - 1)] * TAG
    return jetzt >= eigene[eigene.length - 1].zeitpunkt + pause
  })
}
