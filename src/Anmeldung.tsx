import { useState } from 'react'
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from './firebase'

function fehlerText(fehler: unknown): string {
  const code = typeof fehler === 'object' && fehler && 'code' in fehler ? String(fehler.code) : ''
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'E-Mail oder Passwort stimmt nicht.'
    case 'auth/invalid-email':
      return 'Die E-Mail-Adresse sieht ungültig aus.'
    case 'auth/email-already-in-use':
      return 'Mit dieser E-Mail gibt es schon ein Konto. Melde dich stattdessen an.'
    case 'auth/weak-password':
      return 'Das Passwort ist zu kurz (mindestens 6 Zeichen).'
    case 'auth/too-many-requests':
      return 'Zu viele Versuche. Warte kurz und probiere es dann noch einmal.'
    case 'auth/network-request-failed':
      return 'Keine Verbindung zum Server. Prüfe dein Internet.'
    default:
      return 'Das hat nicht geklappt. Bitte versuche es noch einmal.'
  }
}

export default function Anmeldung() {
  const [email, setEmail] = useState('')
  const [passwort, setPasswort] = useState('')
  const [fehler, setFehler] = useState('')
  const [laeuft, setLaeuft] = useState(false)

  async function ausfuehren(aktion: typeof signInWithEmailAndPassword) {
    setFehler('')
    setLaeuft(true)
    try {
      await aktion(auth, email.trim(), passwort)
    } catch (f) {
      setFehler(fehlerText(f))
      setLaeuft(false)
    }
  }

  return (
    <form
      className="anmeldung"
      onSubmit={(e) => {
        e.preventDefault()
        void ausfuehren(signInWithEmailAndPassword)
      }}
    >
      <h2>Anmelden</h2>
      <input
        type="email"
        autoComplete="username"
        aria-label="E-Mail"
        placeholder="E-Mail"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <input
        type="password"
        autoComplete="current-password"
        aria-label="Passwort"
        placeholder="Passwort"
        value={passwort}
        onChange={(e) => setPasswort(e.target.value)}
        required
      />
      {fehler && (
        <p role="alert" className="fehler">
          {fehler}
        </p>
      )}
      <div className="knoepfe">
        <button type="submit" disabled={laeuft}>
          Anmelden
        </button>
        <button
          type="button"
          disabled={laeuft}
          onClick={() => void ausfuehren(createUserWithEmailAndPassword)}
        >
          Neues Konto anlegen
        </button>
      </div>
    </form>
  )
}
