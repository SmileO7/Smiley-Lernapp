import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from './firebase'

export type ListenName = 'themen' | 'aufgaben' | 'versuche'

// Jede Liste liegt als ein Dokument unter users/<Nutzer-ID>/daten/<Listenname>.
function dokument(uid: string, name: ListenName) {
  return doc(db, 'users', uid, 'daten', name)
}

// Gibt null zurück, wenn es in der Cloud noch keine Liste gibt.
export async function cloudLaden<T>(uid: string, name: ListenName): Promise<T[] | null> {
  const antwort = await getDoc(dokument(uid, name))
  if (!antwort.exists()) return null
  const liste: unknown = antwort.data().liste
  return Array.isArray(liste) ? (liste as T[]) : null
}

export async function cloudSpeichern<T>(uid: string, name: ListenName, liste: T[]): Promise<void> {
  await setDoc(dokument(uid, name), { liste })
}
