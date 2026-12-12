import Icon from './Icon'

export default function ResumeLink() {
  const file = import.meta.env.RESUME_FILE
  if (!file) return null
  return (
    <a className="button secondary" href={import.meta.env.BASE_URL + file} download>
      <Icon name="download" size={17} /> Download Résumé
    </a>
  )
}
