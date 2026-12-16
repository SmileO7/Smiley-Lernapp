import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./cloud', () => ({ cloudLaden: vi.fn(), cloudSpeichern: vi.fn() }))

import { cloudLaden, cloudSpeichern } from './cloud'
import {
  mitCloudAbgleichen,
  nachAbmeldungLeeren,
  offlineWeitermachen,
  themenLaden,
  themenSpeichern,
} from './speicher'

const geladen = vi.mocked(cloudLaden)
const gespeichert = vi.mocked(cloudSpeichern)

const t = (id: string, name = id) => ({ id, name, beschreibung: '' })

beforeEach(() => {
  const daten = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => daten.get(k) ?? null,
    setItem: (k: string, v: string) => void daten.set(k, v),
    removeItem: (k: string) => void daten.delete(k),
  })
  nachAbmeldungLeeren()
  geladen.mockReset()
  gespeichert.mockReset()
  gespeichert.mockResolvedValue(undefined)
})

describe('offlineWeitermachen', () => {
  it('ist nur nach einem früheren Abgleich dieses Nutzers möglich', async () => {
    expect(offlineWeitermachen('u1')).toBe(false)
    geladen.mockResolvedValue(null)
    await mitCloudAbgleichen('u1')
    nachAbmeldungLeeren()
    expect(offlineWeitermachen('u1')).toBe(false) // Abmelden leert alles
  })

  it('klappt, wenn dieses Gerät schon abgeglichen hat', async () => {
    geladen.mockResolvedValue(null)
    await mitCloudAbgleichen('u1')
    expect(offlineWeitermachen('u1')).toBe(true)
    expect(offlineWeitermachen('anderer')).toBe(false)
  })

  it('speichert danach nur lokal und merkt sich, dass noch nicht gesichert ist', async () => {
    geladen.mockResolvedValue(null)
    await mitCloudAbgleichen('u1')
    gespeichert.mockClear()
    offlineWeitermachen('u1')
    themenSpeichern([t('a')])
    expect(gespeichert).not.toHaveBeenCalled()
    expect(themenLaden()).toEqual([t('a')])
  })
})

describe('mitCloudAbgleichen nach Offline-Änderungen', () => {
  it('führt zusammen statt die lokalen Änderungen zu überschreiben, und sichert sie dann', async () => {
    geladen.mockResolvedValue(null)
    await mitCloudAbgleichen('u1') // erster Abgleich
    offlineWeitermachen('u1')
    themenSpeichern([t('neu-offline')])

    geladen.mockImplementation(async (_uid, name) => (name === 'themen' ? [t('aus-cloud')] : []))
    gespeichert.mockClear()
    await mitCloudAbgleichen('u1')

    expect(themenLaden().map((x) => x.id)).toEqual(['neu-offline', 'aus-cloud'])
    expect(gespeichert).toHaveBeenCalledWith('u1', 'themen', expect.any(Array))
  })

  it('eine offline geänderte Version eines Eintrags gewinnt gegen die alte aus der Cloud', async () => {
    geladen.mockResolvedValue(null)
    await mitCloudAbgleichen('u1')
    offlineWeitermachen('u1')
    themenSpeichern([t('a', 'offline umbenannt')])
    geladen.mockImplementation(async (_uid, name) => (name === 'themen' ? [t('a', 'alt')] : []))
    await mitCloudAbgleichen('u1')
    expect(themenLaden()).toEqual([t('a', 'offline umbenannt')])
  })

  it('danach gewinnt wieder die Cloud', async () => {
    geladen.mockResolvedValue(null)
    await mitCloudAbgleichen('u1')
    offlineWeitermachen('u1')
    themenSpeichern([t('offline')])
    geladen.mockImplementation(async (_uid, name) => (name === 'themen' ? [t('cloud')] : []))
    await mitCloudAbgleichen('u1') // sichert die Offline-Änderungen

    geladen.mockImplementation(async (_uid, name) => (name === 'themen' ? [t('nur-cloud')] : []))
    await mitCloudAbgleichen('u1')
    expect(themenLaden().map((x) => x.id)).toEqual(['nur-cloud'])
  })

  it('ein fehlgeschlagenes Cloud-Speichern gilt als noch nicht gesichert', async () => {
    geladen.mockResolvedValue(null)
    await mitCloudAbgleichen('u1')
    gespeichert.mockRejectedValue(new Error('offline'))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    themenSpeichern([t('lokal')])
    await new Promise((r) => setTimeout(r, 0))

    gespeichert.mockResolvedValue(undefined)
    geladen.mockImplementation(async (_uid, name) => (name === 'themen' ? [t('cloud')] : []))
    await mitCloudAbgleichen('u1')
    expect(themenLaden().map((x) => x.id)).toEqual(['lokal', 'cloud'])
  })
})
