import { SKILLS } from '../utils/constants'
import SectionWrapper from '../components/SectionWrapper'
import { visitSkill } from '../warehouse/useWalkthrough'

export default function SkillsSection({ walk, skill }) {
  return (
    <SectionWrapper id="skills">
      <h2>Skills</h2>
      {walk && (
        <div className="pick" role="group" aria-label="Skill groups">
          {SKILLS.map(({ category }, i) => (
            <button key={category} type="button" onClick={() => visitSkill(i)} aria-pressed={skill === i}>
              {category}
            </button>
          ))}
        </div>
      )}
      <div className="groups">
        {SKILLS.map(({ category, items }, i) => (
          <div key={category} hidden={walk && skill !== i}>
            <h3>{category}</h3>
            <ul className="tags">
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </SectionWrapper>
  )
}
