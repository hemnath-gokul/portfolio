import { useState } from 'react'
import { SKILLS } from '../utils/constants'
import { formatSelectionStatus, projectsForCategory, projectsForTech, relatedTechs } from '../utils/relations'
import { visitSkill } from '../warehouse/walk'

// Interactive Skill-to-Project matrix shared between the 3D walk and Simple view.
// All technology-to-project links derive directly from constants.js via relations.js.
export default function SkillMatrix({ walk, skill, onOpenCase }) {
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [selectedTech, setSelectedTech] = useState(null)

  const matchingProjects = selectedTech
    ? projectsForTech(selectedTech)
    : selectedCategory
      ? projectsForCategory(selectedCategory)
      : []

  const related = selectedTech ? relatedTechs(selectedTech) : []
  const announcement = formatSelectionStatus({
    tech: selectedTech,
    category: selectedCategory,
    projects: matchingProjects,
  })

  function handleCategory(category, index) {
    setSelectedTech(null)
    if (walk) {
      visitSkill(index)
      return
    }
    setSelectedCategory((prev) => (prev === category ? null : category))
  }

  function handleTech(item, category) {
    setSelectedTech((prev) => (prev === item ? null : item))
    if (!walk) setSelectedCategory(category)
  }

  function reset() {
    setSelectedTech(null)
    setSelectedCategory(null)
  }

  const activeCategory = walk ? SKILLS[skill]?.category : selectedCategory

  return (
    <div className="skill-matrix">
      <div className="pick" role="group" aria-label="Skill groups">
        {SKILLS.map(({ category }, n) => {
          const pressed = walk ? skill === n : selectedCategory === category
          return (
            <button
              key={category}
              type="button"
              onClick={() => handleCategory(category, n)}
              aria-pressed={pressed}
            >
              {category}
            </button>
          )
        })}
      </div>

      <div className="skill-groups">
        {SKILLS.map(({ category, items }, n) => {
          const off = walk && skill !== n
          const highlightedGroup = !walk && activeCategory === category
          return (
            <div
              key={category}
              data-off={off ? '' : undefined}
              data-group-active={highlightedGroup ? '' : undefined}
            >
              <h3 className={walk ? 'sr-only' : undefined}>{category}</h3>
              <ul className="skill-list">
                {items.map((item) => {
                  const pressed = selectedTech === item
                  const isRelated = !pressed && related.includes(item)
                  return (
                    <li key={item}>
                      <button
                        type="button"
                        className="skill-chip"
                        aria-pressed={pressed}
                        data-related={isRelated ? '' : undefined}
                        onClick={() => handleTech(item, category)}
                      >
                        {item}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      {(selectedTech || (!walk && selectedCategory)) && (
        <div className="matrix-results" aria-label="Matching projects">
          <div className="matrix-head">
            <span className="figure">{announcement}</span>
            <button type="button" className="link matrix-reset" onClick={reset}>
              Reset filter
            </button>
          </div>
          {matchingProjects.length > 0 && (
            <ul className="matrix-projects">
              {matchingProjects.map(({ id, title }) => (
                <li key={id}>
                  <a href={'#' + id} className="matrix-project-link">
                    {title}
                  </a>
                  {onOpenCase && (
                    <button
                      type="button"
                      className="link matrix-case"
                      data-cursor="OPEN"
                      aria-label={'Case study: ' + title}
                      onClick={(event) => onOpenCase(id, event.currentTarget)}
                    >
                      Case study
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
          {related.length > 0 && (
            <p className="matrix-related muted">
              Related: {related.slice(0, 6).join(', ')}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
