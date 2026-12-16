import { useRef, useState } from 'react'
import type { Aufgabe } from './aufgaben'
import FormelFeld from './FormelFeld'
import MathText from './MathText'
import { versucheLaden, versucheSpeichern } from './speicher'
import {
  aktuelleAufgabe,
  rundeBewerten,
  rundeFertig,
  rundeStarten,
  versuchHinzufuegen,
} from './ueben'

export default function UebenAnsicht({
  aufgaben,
  onFertig,
}: {
  aufgaben: Aufgabe[]
  onFertig: () => void
}) {
  const [runde, setRunde] = useState(() => rundeStarten(aufgaben))
  const [anzahl] = useState(aufgaben.length)
  const [antwort, setAntwort] = useState('')
  const [aufgedeckt, setAufgedeckt] = useState(false)

  // Zuletzt bewertete Runden-Nummer: schützt vor doppelten Klicks im selben Moment.
  const zuletztBewertet = useRef(-1)

  const aufgabe = aktuelleAufgabe(runde)

  function bewerten(richtig: boolean) {
    if (!aufgabe || zuletztBewertet.current === runde.bewertungen) return
    zuletztBewertet.current = runde.bewertungen
    versucheSpeichern(versuchHinzufuegen(versucheLaden(), aufgabe.id, richtig))
    setRunde(rundeBewerten(runde, richtig))
    setAntwort('')
    setAufgedeckt(false)
  }

  if (rundeFertig(runde) || !aufgabe) {
    return (
      <section>
        <h2>Geschafft!</h2>
        <p>
          {anzahl} {anzahl === 1 ? 'Aufgabe' : 'Aufgaben'}, {runde.bewertungen}{' '}
          {runde.bewertungen === 1 ? 'Bewertung' : 'Bewertungen'} insgesamt.
        </p>
        <button type="button" onClick={onFertig}>
          Zurück zu den Aufgaben
        </button>
      </section>
    )
  }

  return (
    <section>
      <div className="uebenkopf">
        <button type="button" onClick={onFertig}>
          Beenden
        </button>
        <span className="gedaempft">
          Noch {runde.warteschlange.length} in der Runde
        </span>
      </div>

      <article className="aufgabenkarte">
        <span className="typ">{aufgabe.typ === 'frage' ? 'Frage' : 'Rechnung'}</span>
        <div className="aufgabentext">
          <MathText text={aufgabe.text} />
        </div>
      </article>

      {!aufgedeckt ? (
        <form
          className="formular"
          onSubmit={(e) => {
            e.preventDefault()
            setAufgedeckt(true)
          }}
        >
          <FormelFeld
            wert={antwort}
            onAendern={setAntwort}
            platzhalter="Deine Antwort / Rechnung. Formeln stehen zwischen Dollarzeichen, z. B. $x^2$ (die Knöpfe setzen sie für dich)"
            beschriftung="Deine Antwort"
            zeilen={5}
          />
          {antwort.trim() && (
            <div className="vorschau">
              <MathText text={antwort} />
            </div>
          )}
          <button type="submit">Lösung aufdecken</button>
        </form>
      ) : (
        <div>
          <h3 className="abschnitt">Deine Antwort</h3>
          <div className="vorschau">
            {antwort.trim() ? <MathText text={antwort} /> : <em>(leer)</em>}
          </div>
          <h3 className="abschnitt">Musterlösung</h3>
          <div className="vorschau">
            <MathText text={aufgabe.loesung} />
          </div>
          <div className="knoepfe knoepfe-gross">
            <button
              type="button"
              className="positiv"
              onClick={() => bewerten(true)}
            >
              Richtig
            </button>
            <button type="button" onClick={() => bewerten(false)}>
              Nochmal
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
