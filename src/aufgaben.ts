export type Aufgabe = {
  id: string
  themaId: string
  typ: 'frage' | 'rechnung'
  text: string
  loesung: string
}

export function aufgabeHinzufuegen(
  liste: Aufgabe[],
  themaId: string,
  typ: Aufgabe['typ'],
  text: string,
  loesung: string,
): Aufgabe[] {
  const t = text.trim()
  const l = loesung.trim()
  if (!t || !l) return liste
  return [...liste, { id: crypto.randomUUID(), themaId, typ, text: t, loesung: l }]
}

export function aufgabeAendern(
  liste: Aufgabe[],
  id: string,
  typ: Aufgabe['typ'],
  text: string,
  loesung: string,
): Aufgabe[] {
  const t = text.trim()
  const l = loesung.trim()
  if (!t || !l) return liste
  return liste.map((a) => (a.id === id ? { ...a, typ, text: t, loesung: l } : a))
}

export function aufgabeLoeschen(liste: Aufgabe[], id: string): Aufgabe[] {
  return liste.filter((a) => a.id !== id)
}

export function aufgabenVonThemaLoeschen(
  liste: Aufgabe[],
  themaId: string,
): Aufgabe[] {
  return liste.filter((a) => a.themaId !== themaId)
}
