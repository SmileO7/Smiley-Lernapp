import type { Versuch } from './ueben'

// Führt Cloud- und lokale Liste zusammen: erst alle Cloud-Einträge,
// danach die Einträge, die es nur lokal gibt. Bei gleichem Schlüssel gewinnt die Cloud.
export function zusammenfuehren<T>(
  cloud: T[],
  lokal: T[],
  schluessel: (eintrag: T) => string,
): T[] {
  const vorhanden = new Set(cloud.map(schluessel))
  return [...cloud, ...lokal.filter((e) => !vorhanden.has(schluessel(e)))]
}

export function versuchSchluessel(v: Versuch): string {
  return `${v.aufgabeId}|${v.zeitpunkt}`
}
