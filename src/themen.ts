export type Thema = { id: string; name: string; beschreibung: string }

export function themaHinzufuegen(
  liste: Thema[],
  name: string,
  beschreibung: string,
): Thema[] {
  const sauber = name.trim()
  if (!sauber) return liste
  return [
    ...liste,
    { id: crypto.randomUUID(), name: sauber, beschreibung: beschreibung.trim() },
  ]
}

export function themaAendern(
  liste: Thema[],
  id: string,
  name: string,
  beschreibung: string,
): Thema[] {
  const sauber = name.trim()
  if (!sauber) return liste
  return liste.map((t) =>
    t.id === id ? { ...t, name: sauber, beschreibung: beschreibung.trim() } : t,
  )
}

export function themaLoeschen(liste: Thema[], id: string): Thema[] {
  return liste.filter((t) => t.id !== id)
}
