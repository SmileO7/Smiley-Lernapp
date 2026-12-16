import { versuchSchluessel, zusammenfuehren } from './abgleich'
import type { Aufgabe } from './aufgaben'
import { cloudLaden, cloudSpeichern, type ListenName } from './cloud'
import type { Thema } from './themen'
import type { Versuch } from './ueben'

const THEMEN = 'lern-app-themen'
const AUFGABEN = 'lern-app-aufgaben'
const VERSUCHE = 'lern-app-versuche'
const SYNC_NUTZER = 'lern-app-sync-nutzer'

// Wer angemeldet ist, dessen Änderungen gehen beim Speichern zusätzlich in die Cloud.
let nutzer: string | null = null

function laden<T>(schluessel: string): T[] {
  try {
    const roh = localStorage.getItem(schluessel)
    const daten: unknown = roh ? JSON.parse(roh) : []
    return Array.isArray(daten) ? (daten as T[]) : []
  } catch {
    return []
  }
}

function speichern<T>(schluessel: string, name: ListenName, liste: T[]): void {
  localStorage.setItem(schluessel, JSON.stringify(liste))
  if (nutzer) {
    cloudSpeichern(nutzer, name, liste).catch((fehler) =>
      console.error(`Speichern in der Cloud fehlgeschlagen (${name})`, fehler),
    )
  }
}

export function themenLaden(): Thema[] {
  return laden<Thema>(THEMEN)
}

export function themenSpeichern(liste: Thema[]): void {
  speichern(THEMEN, 'themen', liste)
}

export function aufgabenLaden(): Aufgabe[] {
  return laden<Aufgabe>(AUFGABEN)
}

export function aufgabenSpeichern(liste: Aufgabe[]): void {
  speichern(AUFGABEN, 'aufgaben', liste)
}

export function versucheLaden(): Versuch[] {
  return laden<Versuch>(VERSUCHE)
}

export function versucheSpeichern(liste: Versuch[]): void {
  speichern(VERSUCHE, 'versuche', liste)
}

// Gleicht nach der Anmeldung die lokale Kopie mit der Cloud ab.
// Beim ersten Mal auf diesem Gerät werden beide Seiten zusammengeführt (nichts geht verloren),
// danach ist die Cloud maßgeblich.
export async function mitCloudAbgleichen(uid: string): Promise<void> {
  const ersterAbgleich = localStorage.getItem(SYNC_NUTZER) !== uid
  const listen: { schluessel: string; name: ListenName; id: (e: never) => string }[] = [
    { schluessel: THEMEN, name: 'themen', id: (e: Thema) => e.id },
    { schluessel: AUFGABEN, name: 'aufgaben', id: (e: Aufgabe) => e.id },
    { schluessel: VERSUCHE, name: 'versuche', id: versuchSchluessel },
  ]
  for (const { schluessel, name, id } of listen) {
    const lokal = laden<unknown>(schluessel)
    const cloud = await cloudLaden<unknown>(uid, name)
    const ergebnis =
      cloud === null
        ? lokal
        : ersterAbgleich
          ? zusammenfuehren(cloud, lokal, id as (e: unknown) => string)
          : cloud
    localStorage.setItem(schluessel, JSON.stringify(ergebnis))
    if (cloud === null || (ersterAbgleich && ergebnis.length !== cloud.length)) {
      await cloudSpeichern(uid, name, ergebnis)
    }
  }
  localStorage.setItem(SYNC_NUTZER, uid)
  nutzer = uid
}

// Beim Abmelden: Cloud-Schreiben beenden und die lokale Kopie leeren (die Daten bleiben in der Cloud).
export function nachAbmeldungLeeren(): void {
  nutzer = null
  for (const k of [THEMEN, AUFGABEN, VERSUCHE, SYNC_NUTZER]) localStorage.removeItem(k)
}
