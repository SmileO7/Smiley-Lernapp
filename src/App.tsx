import { useEffect, useState } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import Anmeldung from './Anmeldung'
import AufgabenListe from './AufgabenListe'
import { auth } from './firebase'
import { mitCloudAbgleichen, nachAbmeldungLeeren, offlineWeitermachen } from './speicher'
import ThemenListe from './ThemenListe'
import type { Thema } from './themen'

type Zustand = 'laedt' | 'abgemeldet' | 'bereit' | 'fehler'

function App() {
  const [offen, setOffen] = useState<Thema | null>(null)
  const [zustand, setZustand] = useState<Zustand>('laedt')
  const [offline, setOffline] = useState(false)

  useEffect(
    () =>
      onAuthStateChanged(auth, async (nutzer) => {
        if (!nutzer) {
          setZustand('abgemeldet')
          return
        }
        setZustand('laedt')
        try {
          await mitCloudAbgleichen(nutzer.uid)
          setOffline(false)
          setZustand('bereit')
        } catch (fehler) {
          console.error('Abgleich mit der Cloud fehlgeschlagen', fehler)
          // Mit dem zuletzt gesicherten Stand weitermachen, wenn dieses Gerät ihn schon hat.
          const weiter = offlineWeitermachen(nutzer.uid)
          setOffline(weiter)
          setZustand(weiter ? 'bereit' : 'fehler')
        }
      }),
    [],
  )

  function abmelden() {
    nachAbmeldungLeeren()
    setOffen(null)
    void signOut(auth)
  }

  return (
    <>
      <h1>Lern-App</h1>
      {zustand === 'laedt' && <p className="gedaempft">Lade …</p>}
      {zustand === 'abgemeldet' && <Anmeldung />}
      {zustand === 'fehler' && (
        <>
          <p role="alert" className="fehler">
            Der Abgleich mit der Cloud hat nicht geklappt. Prüfe dein Internet und lade die Seite neu.
          </p>
          <button type="button" onClick={abmelden}>
            Abmelden
          </button>
        </>
      )}
      {zustand === 'bereit' && (
        <>
          {offline && (
            <p className="gedaempft" role="status">
              Offline: Stand von zuletzt. Änderungen werden beim nächsten Start mit Internet gesichert.
            </p>
          )}
          {offen ? (
            <AufgabenListe thema={offen} onZurueck={() => setOffen(null)} />
          ) : (
            <ThemenListe onOeffnen={setOffen} />
          )}
          <p>
            <button type="button" onClick={abmelden}>
              Abmelden
            </button>
          </p>
        </>
      )}
    </>
  )
}

export default App
