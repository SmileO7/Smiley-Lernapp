import { useState } from 'react'
import AufgabenListe from './AufgabenListe'
import ThemenListe from './ThemenListe'
import type { Thema } from './themen'

function App() {
  const [offen, setOffen] = useState<Thema | null>(null)

  return (
    <>
      <h1>Lern-App</h1>
      {offen ? (
        <AufgabenListe thema={offen} onZurueck={() => setOffen(null)} />
      ) : (
        <ThemenListe onOeffnen={setOffen} />
      )}
    </>
  )
}

export default App
