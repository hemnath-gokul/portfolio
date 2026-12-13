import Beat from '../components/Beat'
import Headline from '../components/Headline'
import { SKILLS } from '../utils/constants'
import { visitSkill } from '../warehouse/walk'

// In the walk, scrolling moves along the shelves and shows one group at a time.
export default function ExpertiseSection({ walk, skill }) {
  return (
    <section id="expertise" aria-labelledby="expertise-title">
      <Beat stop="expertise" align="right">
        <Headline id="expertise-title">Expertise</Headline>
        {walk && (
          <div className="pick" role="group" aria-label="Skill groups">
            {SKILLS.map(({ category }, n) => (
              <button key={category} type="button" onClick={() => visitSkill(n)} aria-pressed={skill === n}>
                {category}
              </button>
            ))}
          </div>
        )}
        <div className="skill-groups">
          {SKILLS.map(({ category, items }, n) => (
            <div key={category} data-off={walk && skill !== n ? '' : undefined}>
              <h3 className={walk ? 'sr-only' : undefined}>{category}</h3>
              <ul className="skill-list">
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Beat>
    </section>
  )
}
