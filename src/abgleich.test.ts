import { describe, expect, it } from 'vitest'
import { versuchSchluessel, zusammenfuehren } from './abgleich'

type Eintrag = { id: string; name: string }

describe('zusammenfuehren', () => {
  const schluessel = (e: Eintrag) => e.id

  it('nimmt beide Listen, wenn sie sich nicht überschneiden', () => {
    const cloud = [{ id: 'a', name: 'Cloud' }]
    const lokal = [{ id: 'b', name: 'Lokal' }]
    expect(zusammenfuehren(cloud, lokal, schluessel)).toEqual([
      { id: 'a', name: 'Cloud' },
      { id: 'b', name: 'Lokal' },
    ])
  })

  it('bei gleichem Schlüssel gewinnt die Cloud-Version', () => {
    const cloud = [{ id: 'a', name: 'neu' }]
    const lokal = [{ id: 'a', name: 'alt' }]
    expect(zusammenfuehren(cloud, lokal, schluessel)).toEqual([{ id: 'a', name: 'neu' }])
  })

  it('behält die Reihenfolge: erst Cloud, dann nur-lokale Einträge', () => {
    const cloud = [{ id: 'b', name: '1' }, { id: 'a', name: '2' }]
    const lokal = [{ id: 'c', name: '3' }, { id: 'a', name: 'x' }]
    expect(zusammenfuehren(cloud, lokal, schluessel).map((e) => e.id)).toEqual(['b', 'a', 'c'])
  })

  it('funktioniert mit leeren Listen', () => {
    expect(zusammenfuehren([], [], schluessel)).toEqual([])
    expect(zusammenfuehren([], [{ id: 'a', name: 'x' }], schluessel)).toHaveLength(1)
    expect(zusammenfuehren([{ id: 'a', name: 'x' }], [], schluessel)).toHaveLength(1)
  })

  it('verändert die Eingabelisten nicht', () => {
    const cloud = [{ id: 'a', name: 'x' }]
    const lokal = [{ id: 'b', name: 'y' }]
    zusammenfuehren(cloud, lokal, schluessel)
    expect(cloud).toHaveLength(1)
    expect(lokal).toHaveLength(1)
  })
})

describe('versuchSchluessel', () => {
  it('unterscheidet Versuche nach Aufgabe und Zeitpunkt', () => {
    const a = { aufgabeId: 'x', zeitpunkt: 1, richtig: true }
    expect(versuchSchluessel(a)).toBe(versuchSchluessel({ ...a, richtig: false }))
    expect(versuchSchluessel(a)).not.toBe(versuchSchluessel({ ...a, zeitpunkt: 2 }))
    expect(versuchSchluessel(a)).not.toBe(versuchSchluessel({ ...a, aufgabeId: 'y' }))
  })
})
