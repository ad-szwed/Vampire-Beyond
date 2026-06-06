import { useMemo, useState } from 'react'
import CharacterSheet from './components/CharacterSheet'

function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')

  const themeClass = useMemo(() => (theme === 'dark' ? 'app dark' : 'app light'), [theme])

  return (
    <div className={themeClass}>
      <header className="topbar">
        <div>
          <h1>Vampire Beyond</h1>
          <p>Interactive Vampire: The Masquerade 2nd Edition character sheet.</p>
        </div>
        <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
          {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </button>
      </header>
      <main>
        <CharacterSheet />
      </main>
    </div>
  )
}

export default App
