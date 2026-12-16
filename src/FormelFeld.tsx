import { useImperativeHandle, useLayoutEffect, useRef, type Ref } from 'react'
import { fuegeEin, KNOEPFE, type Knopf } from './formelknoepfe'

export type FormelFeldHandle = { einfuegen: (knopf: Knopf) => void }

// Nur die Knopfreihe; ruft onKnopf(knopf) auf.
export function FormelLeiste({
  onKnopf,
  beschriftung,
}: {
  onKnopf: (knopf: Knopf) => void
  beschriftung: string
}) {
  return (
    <div
      className="leiste"
      role="toolbar"
      aria-label={`Formel-Schnellknöpfe für ${beschriftung}`}
    >
      {KNOEPFE.map((k) => (
        <button
          key={k.id}
          type="button"
          title={k.hinweis}
          aria-label={k.hinweis}
          // Verhindert, dass das Textfeld den Fokus (und am Handy die Tastatur) verliert.
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onKnopf(k)}
        >
          {k.beschriftung}
        </button>
      ))}
    </div>
  )
}

export default function FormelFeld({
  wert,
  onAendern,
  platzhalter,
  beschriftung,
  zeilen,
  leiste = true,
  onFokus,
  ref,
}: {
  wert: string
  onAendern: (neu: string) => void
  platzhalter: string
  beschriftung: string
  zeilen: number
  // true = eigene Leiste über dem Feld (bisheriges Verhalten)
  leiste?: boolean
  // wird aufgerufen, wenn das Textfeld den Fokus bekommt
  onFokus?: () => void
  ref?: Ref<FormelFeldHandle>
}) {
  const feld = useRef<HTMLTextAreaElement>(null)
  const naechsteAuswahl = useRef<{ start: number; ende: number } | null>(null)

  // Nach dem Einfügen: Fokus und Cursor wieder ins Feld setzen.
  useLayoutEffect(() => {
    const auswahl = naechsteAuswahl.current
    if (auswahl && feld.current) {
      feld.current.focus()
      feld.current.setSelectionRange(auswahl.start, auswahl.ende)
      naechsteAuswahl.current = null
    }
  }, [wert])

  function einfuegen(knopf: Knopf) {
    const f = feld.current
    if (!f) return
    const r = fuegeEin(f.value, f.selectionStart, f.selectionEnd, knopf)
    naechsteAuswahl.current = { start: r.cursorStart, ende: r.cursorEnde }
    onAendern(r.text)
  }

  useImperativeHandle(ref, () => ({ einfuegen }))

  return (
    <div className="formelfeld">
      {leiste && <FormelLeiste onKnopf={einfuegen} beschriftung={beschriftung} />}
      <textarea
        ref={feld}
        value={wert}
        onChange={(e) => onAendern(e.target.value)}
        onFocus={onFokus}
        placeholder={platzhalter}
        aria-label={beschriftung}
        rows={zeilen}
      />
    </div>
  )
}
