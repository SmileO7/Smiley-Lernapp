import { useRef, useState } from 'react'
import { aufgabenVonThemaLoeschen, type Aufgabe } from './aufgaben'
import { fortschritt, type Fortschritt } from './fortschritt'
import { inhalteLesen } from './import'
import {
  aufgabenLaden,
  aufgabenSpeichern,
  themenLaden,
  themenSpeichern,
  versucheLaden,
  versucheSpeichern,
} from './speicher'
import { versucheVonAufgabenLoeschen, type Versuch } from './ueben'
import {
  themaAendern,
  themaHinzufuegen,
  themaLoeschen,
  type Thema,
} from './themen'

function ThemaFortschritt({ stand }: { stand: Fortschritt }) {
  if (stand.gesamt === 0) return null
  return (
    <div className="fortschritt">
      <progress value={stand.sitzt} max={stand.gesamt} aria-label="Fortschritt" />
      <p>
        {stand.sitzt} von {stand.gesamt} sitzen
      </p>
    </div>
  )
}

export default function ThemenListe({
  onOeffnen,
}: {
  onOeffnen: (t: Thema) => void
}) {
  const [themen, setThemen] = useState<Thema[]>(themenLaden)
  const [aufgaben, setAufgaben] = useState<Aufgabe[]>(aufgabenLaden)
  const [versuche, setVersuche] = useState<Versuch[]>(versucheLaden)
  const [name, setName] = useState('')
  const [beschreibung, setBeschreibung] = useState('')
  const [bearbeiteId, setBearbeiteId] = useState<string | null>(null)
  const [bName, setBName] = useState('')
  const [bBeschreibung, setBBeschreibung] = useState('')
  const [importMeldung, setImportMeldung] = useState('')
  const [neuOffen, setNeuOffen] = useState(false)
  const dateiFeld = useRef<HTMLInputElement>(null)

  async function importieren(e: React.ChangeEvent<HTMLInputElement>) {
    const eingabe = e.target
    const datei = eingabe.files?.[0]
    if (!datei) return
    try {
      const { themen: neueThemen, aufgaben: neueAufgaben } = inhalteLesen(
        await datei.text(),
      )
      aktualisieren([...themen, ...neueThemen])
      const alleAufgaben = [...aufgabenLaden(), ...neueAufgaben]
      aufgabenSpeichern(alleAufgaben)
      setAufgaben(alleAufgaben)
      setImportMeldung(
        `${neueThemen.length} ${neueThemen.length === 1 ? 'Thema' : 'Themen'} mit ${neueAufgaben.length} ${neueAufgaben.length === 1 ? 'Aufgabe' : 'Aufgaben'} importiert.`,
      )
    } catch (fehler) {
      setImportMeldung(
        fehler instanceof Error ? `Import fehlgeschlagen: ${fehler.message}` : 'Import fehlgeschlagen.',
      )
    }
    eingabe.value = ''
  }

  function aktualisieren(neu: Thema[]) {
    setThemen(neu)
    themenSpeichern(neu)
  }

  function anlegen(e: React.FormEvent) {
    e.preventDefault()
    const neu = themaHinzufuegen(themen, name, beschreibung)
    if (neu === themen) return // leerer Name: nichts angelegt, Formular bleibt offen
    aktualisieren(neu)
    setName('')
    setBeschreibung('')
    setNeuOffen(false)
  }

  function bearbeitenStarten(t: Thema) {
    setBearbeiteId(t.id)
    setBName(t.name)
    setBBeschreibung(t.beschreibung)
  }

  function bearbeitenSpeichern(e: React.FormEvent) {
    e.preventDefault()
    if (!bearbeiteId) return
    aktualisieren(themaAendern(themen, bearbeiteId, bName, bBeschreibung))
    setBearbeiteId(null)
  }

  function loeschen(t: Thema) {
    if (window.confirm(`Thema „${t.name}“ wirklich löschen?`)) {
      aktualisieren(themaLoeschen(themen, t.id))
      const alleAufgaben = aufgabenLaden()
      const ids = alleAufgaben.filter((a) => a.themaId === t.id).map((a) => a.id)
      const uebrigeAufgaben = aufgabenVonThemaLoeschen(alleAufgaben, t.id)
      const uebrigeVersuche = versucheVonAufgabenLoeschen(versucheLaden(), ids)
      aufgabenSpeichern(uebrigeAufgaben)
      versucheSpeichern(uebrigeVersuche)
      setAufgaben(uebrigeAufgaben)
      setVersuche(uebrigeVersuche)
    }
  }

  return (
    <section>
      <div className="knoepfe">
        <button
          type="button"
          aria-expanded={neuOffen}
          onClick={() => setNeuOffen((o) => !o)}
        >
          {neuOffen ? 'Abbrechen' : '+ Neues Thema'}
        </button>
        <button type="button" onClick={() => dateiFeld.current?.click()}>
          Aus Datei importieren
        </button>
        <input
          ref={dateiFeld}
          type="file"
          accept=".json,application/json"
          onChange={importieren}
          hidden
          aria-label="Importdatei"
        />
      </div>
      {importMeldung && <p role="status">{importMeldung}</p>}

      {neuOffen && (
        <form onSubmit={anlegen} className="formular">
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name"
            aria-label="Name"
          />
          <input
            value={beschreibung}
            onChange={(e) => setBeschreibung(e.target.value)}
            placeholder="Beschreibung"
            aria-label="Beschreibung"
          />
          <button type="submit">Thema anlegen</button>
        </form>
      )}

      {themen.length === 0 ? (
        <p>Noch keine Themen</p>
      ) : (
        <ul className="liste">
          {themen.map((t) =>
            t.id === bearbeiteId ? (
              <li key={t.id}>
                <form onSubmit={bearbeitenSpeichern} className="formular">
                  <input
                    value={bName}
                    onChange={(e) => setBName(e.target.value)}
                    aria-label="Name ändern"
                  />
                  <input
                    value={bBeschreibung}
                    onChange={(e) => setBBeschreibung(e.target.value)}
                    aria-label="Beschreibung ändern"
                  />
                  <button type="submit">Speichern</button>
                  <button type="button" onClick={() => setBearbeiteId(null)}>
                    Abbrechen
                  </button>
                </form>
              </li>
            ) : (
              <li key={t.id}>
                <button
                  type="button"
                  className="themaname"
                  onClick={() => onOeffnen(t)}
                >
                  {t.name}
                </button>
                {t.beschreibung && <p>{t.beschreibung}</p>}
                <ThemaFortschritt
                  stand={fortschritt(
                    aufgaben.filter((a) => a.themaId === t.id),
                    versuche,
                  )}
                />
                <div className="knoepfe">
                  <button type="button" onClick={() => bearbeitenStarten(t)}>
                    Ändern
                  </button>
                  <button
                    type="button"
                    className="gefahr"
                    onClick={() => loeschen(t)}
                  >
                    Löschen
                  </button>
                </div>
              </li>
            ),
          )}
        </ul>
      )}
    </section>
  )
}
