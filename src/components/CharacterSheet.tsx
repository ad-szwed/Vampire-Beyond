import { useEffect, useMemo, useState, type ChangeEvent, type Dispatch, type SetStateAction } from 'react'

type AttributeGroup = 'Physical' | 'Social' | 'Mental'
type AttributeKey = 'Strength' | 'Dexterity' | 'Stamina' | 'Charisma' | 'Manipulation' | 'Appearance' | 'Perception' | 'Intelligence' | 'Wits'

type Attribute = {
  name: AttributeKey
  group: AttributeGroup
  value: number
}

const attributes: Attribute[] = [
  { name: 'Strength', group: 'Physical', value: 1 },
  { name: 'Dexterity', group: 'Physical', value: 1 },
  { name: 'Stamina', group: 'Physical', value: 1 },
  { name: 'Charisma', group: 'Social', value: 1 },
  { name: 'Manipulation', group: 'Social', value: 1 },
  { name: 'Appearance', group: 'Social', value: 1 },
  { name: 'Perception', group: 'Mental', value: 1 },
  { name: 'Intelligence', group: 'Mental', value: 1 },
  { name: 'Wits', group: 'Mental', value: 1 },
]

const talents = [
  'Alertness',
  'Athletics',
  'Brawl',
  'Dodge',
  'Empathy',
  'Expression',
  'Intimidation',
  'Leadership',
  'Streetwise',
  'Subterfuge',
] as const

const skills = [
  'Animal Ken',
  'Crafts',
  'Drive',
  'Etiquette',
  'Firearms',
  'Melee',
  'Performance',
  'Security',
  'Stealth',
  'Survival',
] as const

const knowledges = [
  'Academics',
  'Computer',
  'Finance',
  'Investigation',
  'Law',
  'Linguistics',
  'Medicine',
  'Occult',
  'Politics',
  'Science',
] as const

const disciplineChoices = [
  'Auspex',
  'Celerity',
  'Dominate',
  'Fortitude',
  'Obfuscate',
  'Potence',
  'Presence',
  'Animalism',
  'Thaumaturgy',
  'Necromancy',
] as const

type DisciplineName = (typeof disciplineChoices)[number]

const initialDisciplines = Object.fromEntries(
  disciplineChoices.map((name) => [name, 0]),
) as Record<DisciplineName, number>

const virtues = ['Conscience', 'Self-Control', 'Courage']
const backgrounds = ['Allies', 'Contacts', 'Herd', 'Resources']

const initialAbilities = Object.fromEntries(
  [...talents, ...skills, ...knowledges].map((name) => [name, 0]),
) as Record<string, number>

function round(value: number) {
  return Math.max(0, Math.min(5, value))
}

type DotRatingProps = {
  value: number
  max: number
  onChange: (value: number) => void
  variant?: 'circle' | 'square'
}

function DotRating({ value, max, onChange, variant = 'circle' }: DotRatingProps) {
  return (
    <div className={`dot-row ${variant}`}>
      {Array.from({ length: max }, (_, index) => {
        const level = index + 1
        return (
          <button
            key={level}
            type="button"
            className={level <= value ? 'dot filled' : 'dot'}
            onClick={() => onChange(level === value ? 0 : level)}
            aria-label={`Set to ${level}`}
          />
        )
      })}
    </div>
  )
}

export default function CharacterSheet() {
  const [name, setName] = useState('')
  const [player, setPlayer] = useState('')
  const [chronicle, setChronicle] = useState('')
  const [generation, setGeneration] = useState('13th')
  const [nature, setNature] = useState('Noble')
  const [demeanor, setDemeanor] = useState('Calm')
  const [haven, setHaven] = useState('Downtown')
  const [concept, setConcept] = useState('')
  const [humanity, setHumanity] = useState(7)
  const [willpower, setWillpower] = useState(5)
  const [bloodPool, setBloodPool] = useState(5)
  const [healthState, setHealthState] = useState<Record<string, boolean>>({
    Bruised: false,
    Hurt: false,
    Injured: false,
    Wounded: false,
    Mauled: false,
    Crippled: false,
    Incapacitated: false,
  })
  const [attributeState, setAttributeState] = useState(attributes)
  const [abilityState, setAbilityState] = useState<Record<string, number>>(initialAbilities)
  const [disciplineState, setDisciplineState] = useState<Record<DisciplineName, number>>(initialDisciplines)
  const [selectedDiscipline, setSelectedDiscipline] = useState<DisciplineName>(disciplineChoices[0])
  const [disciplinePoints, setDisciplinePoints] = useState(3)
  const [virtueState, setVirtueState] = useState<Record<string, number>>(
    Object.fromEntries(virtues.map((name) => [name, 1])),
  )
  const [backgroundState, setBackgroundState] = useState<Record<string, number>>(
    Object.fromEntries(backgrounds.map((name) => [name, 0])),
  )

  const knownDisciplines = useMemo(
    () => disciplineChoices.filter((name) => disciplineState[name] > 0),
    [disciplineState],
  )

  const availableDisciplines = useMemo(
    () => disciplineChoices.filter((name) => disciplineState[name] === 0),
    [disciplineState],
  )

  useEffect(() => {
    if (availableDisciplines.length && !availableDisciplines.includes(selectedDiscipline)) {
      setSelectedDiscipline(availableDisciplines[0])
    }
  }, [availableDisciplines, selectedDiscipline])

  const totalAttributePoints = useMemo(
    () => attributeState.reduce((sum: number, attr: Attribute) => sum + attr.value, 0),
    [attributeState],
  )

  const totalBackgroundPoints = useMemo(
    () => (Object.values(backgroundState) as number[]).reduce((sum, value) => sum + value, 0),
    [backgroundState],
  )

  const updateAttribute = (name: AttributeKey, value: number) => {
    setAttributeState((current: Attribute[]) =>
      current.map((attr) => (attr.name === name ? { ...attr, value: round(value) } : attr)),
    )
  }

  const updateAbility = (name: string, value: number) => {
    setAbilityState((current) => ({ ...current, [name]: round(value) }))
  }

  const updateSkill = (setter: Dispatch<SetStateAction<Record<string, number>>>, key: string, value: number) => {
    setter((current) => ({ ...current, [key]: round(value) }))
  }

  const toggleHealth = (status: string) => {
    setHealthState((current) => ({ ...current, [status]: !current[status] }))
  }

  const addDiscipline = () => {
    if (disciplinePoints <= 0 || disciplineState[selectedDiscipline] > 0) return
    setDisciplineState((current) => ({ ...current, [selectedDiscipline]: 1 }))
    setDisciplinePoints((points) => Math.max(0, points - 1))
  }

  const increaseDiscipline = (name: DisciplineName) => {
    if (disciplinePoints <= 0 || disciplineState[name] >= 5) return
    setDisciplineState((current) => ({ ...current, [name]: round(current[name] + 1) }))
    setDisciplinePoints((points) => Math.max(0, points - 1))
  }

  const gainLevelPoint = () => {
    setDisciplinePoints((points) => points + 1)
  }

  return (
    <section className="sheet">
      <div className="sheet-header">
        <div className="identity-grid">
          <label>
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Character" />
          </label>
          <label>
            Player
            <input value={player} onChange={(e) => setPlayer(e.target.value)} placeholder="Player" />
          </label>
          <label>
            Chronicle
            <input value={chronicle} onChange={(e) => setChronicle(e.target.value)} placeholder="Chronicle" />
          </label>
          <label>
            Generation
            <input value={generation} onChange={(e) => setGeneration(e.target.value)} placeholder="13th" />
          </label>
          <label>
            Nature
            <input value={nature} onChange={(e) => setNature(e.target.value)} placeholder="Nature" />
          </label>
          <label>
            Demeanor
            <input value={demeanor} onChange={(e) => setDemeanor(e.target.value)} placeholder="Demeanor" />
          </label>
          <label>
            Haven
            <input value={haven} onChange={(e) => setHaven(e.target.value)} placeholder="Haven" />
          </label>
          <label>
            Concept
            <input value={concept} onChange={(e) => setConcept(e.target.value)} placeholder="Concept" />
          </label>
        </div>
      </div>

      <div className="panel attributes-panel">
        <h2>Attributes</h2>
        <div className="attribute-columns">
          {(['Physical', 'Social', 'Mental'] as AttributeGroup[]).map((group) => (
            <div key={group} className="attribute-group">
              <h3>{group}</h3>
              {attributeState
                .filter((attr) => attr.group === group)
                .map((attr) => (
                  <label key={attr.name} className="field-row">
                    <span>{attr.name}</span>
                    <DotRating value={attr.value} max={5} onChange={(value) => updateAttribute(attr.name, value)} />
                  </label>
                ))}
            </div>
          ))}
        </div>
      </div>

      <div className="panel abilities-panel">
        <h2>Abilities</h2>
        <div className="ability-columns">
          <div>
            <h3>Talents</h3>
            {talents.map((name) => (
              <label key={name} className="field-row">
                <span>{name}</span>
                <DotRating value={abilityState[name]} max={5} onChange={(value) => updateAbility(name, value)} />
              </label>
            ))}
          </div>
          <div>
            <h3>Skills</h3>
            {skills.map((name) => (
              <label key={name} className="field-row">
                <span>{name}</span>
                <DotRating value={abilityState[name]} max={5} onChange={(value) => updateAbility(name, value)} />
              </label>
            ))}
          </div>
          <div>
            <h3>Knowledges</h3>
            {knowledges.map((name) => (
              <label key={name} className="field-row">
                <span>{name}</span>
                <DotRating value={abilityState[name]} max={5} onChange={(value) => updateAbility(name, value)} />
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="panel advantages-panel">
        <h2>Advantages</h2>
        <div className="advantages-grid">
          <div>
            <h3>Backgrounds</h3>
            {backgrounds.map((name) => (
              <label key={name} className="field-row">
                <span>{name}</span>
                <DotRating value={backgroundState[name]} max={5} onChange={(value) => updateSkill(setBackgroundState, name, value)} />
              </label>
            ))}
          </div>

          <div>
            <h3>Disciplines</h3>
            <div className="discipline-actions">
              <label className="field-row">
                <span>New Discipline</span>
                <select value={selectedDiscipline} onChange={(e) => setSelectedDiscipline(e.target.value as DisciplineName)}>
                  {availableDisciplines.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>
              <button type="button" onClick={addDiscipline} disabled={disciplinePoints <= 0 || availableDisciplines.length === 0}>
                Add
              </button>
            </div>
            <p className="help-text">Points: {disciplinePoints}</p>
            {disciplineChoices.map((name) => (
              <label key={name} className="field-row disabled-row">
                <span>{name}</span>
                <DotRating value={disciplineState[name]} max={5} onChange={(value) => updateSkill(setDisciplineState, name, value)} />
                {disciplineState[name] > 0 ? (
                  <button type="button" className="small-button" onClick={() => increaseDiscipline(name)} disabled={disciplinePoints <= 0 || disciplineState[name] >= 5}>
                    +
                  </button>
                ) : null}
              </label>
            ))}
          </div>

          <div>
            <h3>Virtues</h3>
            {virtues.map((name) => (
              <label key={name} className="field-row">
                <span>{name}</span>
                <DotRating value={virtueState[name]} max={5} onChange={(value) => updateSkill(setVirtueState, name, value)} />
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="panel status-panel">
        <div className="status-columns">
          <div className="merits-panel">
            <h3>Merits / Flaws</h3>
            <textarea placeholder="Merits and flaws" rows={10} />
          </div>
          <div className="path-panel">
            <div className="status-group">
              <h3>Humanity / Path</h3>
              <DotRating value={humanity} max={10} onChange={(value) => setHumanity(value)} />
            </div>
            <div className="status-group">
              <h3>Willpower</h3>
              <DotRating value={willpower} max={10} onChange={(value) => setWillpower(value)} variant="square" />
            </div>
            <div className="status-group">
              <h3>Blood Pool</h3>
              <DotRating value={bloodPool} max={10} onChange={(value) => setBloodPool(value)} variant="square" />
            </div>
          </div>
          <div className="health-panel">
            <h3>Health</h3>
            {Object.entries(healthState).map(([status, checked]) => (
              <label key={status} className="health-row">
                <input type="checkbox" checked={checked} onChange={() => toggleHealth(status)} />
                <span>{status}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
