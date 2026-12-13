import Beat from '../components/Beat'
import Headline from '../components/Headline'
import SkillMatrix from '../components/SkillMatrix'

// In the walk, scrolling moves along the shelves and highlights one group at a time.
export default function ExpertiseSection({ walk, skill, onOpenCase }) {
  return (
    <section id="expertise" aria-labelledby="expertise-title">
      <Beat stop="expertise" align="right">
        <Headline id="expertise-title">Expertise</Headline>
        <SkillMatrix walk={walk} skill={skill} onOpenCase={onOpenCase} />
      </Beat>
    </section>
  )
}
