import { useRef, useState } from 'react'
import {
  aufgabeAendern,
  aufgabeHinzufuegen,
  aufgabeLoeschen,
  type Aufgabe,
} from './aufgaben'
import {
  aufgabenStatus,
  fortschritt,
  faelligeAufgaben,
  type Status,
} from './fortschritt'
import FormelFeld, { FormelLeiste, type FormelFeldHandle } from './FormelFeld'
import MathText from './MathText'
import {
  aufgabenLaden,
  aufgabenSpeichern,
  versucheLaden,
  versucheSpeichern,
} from './speicher'
import type { Thema } from './themen'
import UebenAnsicht from './UebenAnsicht'
import { versucheVonAufgabenLoeschen, type Versuch } from './ueben'

type Typ = Aufgabe['typ']

const STATUS_TEXT: Record<Status, string> = {
  neu: 'Neu',
  unsicher: 'Noch nicht sicher',
  sitzt: 'Sitzt',
}

function Eingabe(props: {
  typ: Typ
  text: string
  loesung: string
  onTyp: (t: Typ) => void
  onText: (s: string) => void
  onLoesung: (s: string) => void
  knopf: string
  onAbbrechen?: () => void
  onAbschicken: (e: React.FormEvent) => void
}) {
  const textFeld = useRef<FormelFeldHandle>(null)
  const loesungFeld = useRef<FormelFeldHandle>(null)
  // Welches Feld zuletzt den Fokus hatte; Standard: Aufgabentext
  const aktiv = useRef<'text' | 'loesung'>('text')

  return (
    <form onSubmit={props.onAbschicken} className="formular">
      <select
        value={props.typ}
        onChange={(e) => props.onTyp(e.target.value as Typ)}
        aria-label="Typ"
      >
        <option value="frage">Frage</option>
        <option value="rechnung">Rechnung</option>
      </select>
      <FormelLeiste
        beschriftung="Aufgabentext und Musterlösung"
        onKnopf={(k) =>
          (aktiv.current === 'text' ? textFeld : loesungFeld).current?.einfuegen(k)
        }
      />
      <FormelFeld
        ref={textFeld}
        leiste={false}
        onFokus={() => {
          aktiv.current = 'text'
        }}
        wert={props.text}
        onAendern={props.onText}
        platzhalter="Aufgabentext. Formeln stehen zwischen Dollarzeichen, z. B. $x^2$ (die Knöpfe setzen sie für dich)"
        beschriftung="Aufgabentext"
        zeilen={3}
      />
      {props.text.trim() && (
        <div className="vorschau">
          <MathText text={props.text} />
        </div>
      )}
      <FormelFeld
        ref={loesungFeld}
        leiste={false}
        onFokus={() => {
          aktiv.current = 'loesung'
        }}
        wert={props.loesung}
        onAendern={props.onLoesung}
        platzhalter="Musterlösung. Formeln stehen zwischen Dollarzeichen, z. B. $x^2$ (die Knöpfe setzen sie für dich)"
        beschriftung="Musterlösung"
        zeilen={3}
      />
      {props.loesung.trim() && (
        <div className="vorschau">
          <MathText text={props.loesung} />
        </div>
      )}
      <div className="knoepfe">
        <button type="submit">{props.knopf}</button>
        {props.onAbbrechen && (
          <button type="button" onClick={props.onAbbrechen}>
            Abbrechen
          </button>
        )}
      </div>
    </form>
  )
}

export default function AufgabenListe({
  thema,
  onZurueck,
}: {
  thema: Thema
  onZurueck: () => void
}) {
  const [alle, setAlle] = useState<Aufgabe[]>(aufgabenLaden)
  const [typ, setTyp] = useState<Typ>('frage')
  const [text, setText] = useState('')
  const [loesung, setLoesung] = useState('')
  const [bearbeiteId, setBearbeiteId] = useState<string | null>(null)
  const [bTyp, setBTyp] = useState<Typ>('frage')
  const [bText, setBText] = useState('')
  const [bLoesung, setBLoesung] = useState('')
  const [versuche, setVersuche] = useState<Versuch[]>(versucheLaden)
  // Aufgaben der laufenden Übungsrunde; null = keine Runde aktiv
  const [runde, setRunde] = useState<Aufgabe[] | null>(null)
  const [neuOffen, setNeuOffen] = useState(false)

  const aufgaben = alle.filter((a) => a.themaId === thema.id)
  const stand = fortschritt(aufgaben, versuche)
  const faellige = faelligeAufgaben(aufgaben, versuche)

  function rundeBeenden() {
    setVersuche(versucheLaden())
    setRunde(null)
  }

  function aktualisieren(neu: Aufgabe[]) {
    setAlle(neu)
    aufgabenSpeichern(neu)
  }

  function anlegen(e: React.FormEvent) {
    e.preventDefault()
    const neu = aufgabeHinzufuegen(alle, thema.id, typ, text, loesung)
    if (neu === alle) return
    aktualisieren(neu)
    setText('')
    setLoesung('')
  }

  function bearbeitenStarten(a: Aufgabe) {
    setBearbeiteId(a.id)
    setBTyp(a.typ)
    setBText(a.text)
    setBLoesung(a.loesung)
  }

  function bearbeitenSpeichern(e: React.FormEvent) {
    e.preventDefault()
    if (!bearbeiteId) return
    const neu = aufgabeAendern(alle, bearbeiteId, bTyp, bText, bLoesung)
    if (neu === alle) return
    aktualisieren(neu)
    setBearbeiteId(null)
  }

  function loeschen(a: Aufgabe) {
    if (window.confirm('Aufgabe wirklich löschen?')) {
      aktualisieren(aufgabeLoeschen(alle, a.id))
      const uebrige = versucheVonAufgabenLoeschen(versucheLaden(), [a.id])
      versucheSpeichern(uebrige)
      setVersuche(uebrige)
    }
  }

  if (runde) {
    return <UebenAnsicht aufgaben={runde} onFertig={rundeBeenden} />
  }

  return (
    <section>
      <div className="knoepfe">
        <button type="button" onClick={onZurueck}>
          Zurück
        </button>
        <button
          type="button"
          onClick={() => setRunde(aufgaben)}
          disabled={aufgaben.length === 0}
        >
          Alle üben
        </button>
        <button
          type="button"
          onClick={() => setRunde(faellige)}
          disabled={faellige.length === 0}
        >
          Fällige üben ({faellige.length})
        </button>
      </div>
      <h2>{thema.name}</h2>

      {stand.gesamt > 0 && (
        <div className="fortschritt">
          <progress
            value={stand.sitzt}
            max={stand.gesamt}
            aria-label="Fortschritt"
          />
          <p>
            {stand.sitzt} von {stand.gesamt} sitzen · {stand.unsicher} noch nicht
            sicher · {stand.neu} neu
          </p>
        </div>
      )}

      <div className="knoepfe">
        <button
          type="button"
          aria-expanded={neuOffen}
          onClick={() => setNeuOffen((o) => !o)}
        >
          {neuOffen ? 'Formular einklappen' : '+ Neue Aufgabe'}
        </button>
      </div>
      {neuOffen && (
        <Eingabe
          typ={typ}
          text={text}
          loesung={loesung}
          onTyp={setTyp}
          onText={setText}
          onLoesung={setLoesung}
          knopf="Aufgabe anlegen"
          onAbschicken={anlegen}
        />
      )}

      {aufgaben.length === 0 ? (
        <p>Noch keine Aufgaben</p>
      ) : (
        <ul className="liste">
          {aufgaben.map((a) =>
            a.id === bearbeiteId ? (
              <li key={a.id}>
                <Eingabe
                  typ={bTyp}
                  text={bText}
                  loesung={bLoesung}
                  onTyp={setBTyp}
                  onText={setBText}
                  onLoesung={setBLoesung}
                  knopf="Speichern"
                  onAbbrechen={() => setBearbeiteId(null)}
                  onAbschicken={bearbeitenSpeichern}
                />
              </li>
            ) : (
              <li key={a.id}>
                <div className="kopfzeile">
                  <small>{a.typ === 'frage' ? 'Frage' : 'Rechnung'}</small>
                  <span className={`etikett etikett-${aufgabenStatus(a.id, versuche)}`}>
                    {STATUS_TEXT[aufgabenStatus(a.id, versuche)]}
                  </span>
                </div>
                <MathText text={a.text} />
                <hr />
                <small>Musterlösung</small>
                <MathText text={a.loesung} />
                <div className="knoepfe">
                  <button type="button" onClick={() => bearbeitenStarten(a)}>
                    Ändern
                  </button>
                  <button
                    type="button"
                    className="gefahr"
                    onClick={() => loeschen(a)}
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
