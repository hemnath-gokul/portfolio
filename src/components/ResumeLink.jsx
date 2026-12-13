import Icon from './Icon'

// Serves public/Hemnath_Gokul_Resume.pdf when present; otherwise opens the print-ready résumé dialog.
export default function ResumeLink({ onOpenResume }) {
  const file = import.meta.env.RESUME_FILE
  if (file) {
    return (
      <a className="link" href={import.meta.env.BASE_URL + file} download data-cursor="READ">
        <Icon name="download" size={17} /> Download Résumé
      </a>
    )
  }
  return (
    <button
      type="button"
      className="link"
      data-cursor="READ"
      onClick={(event) => onOpenResume?.(event.currentTarget)}
    >
      <Icon name="download" size={17} /> Résumé
    </button>
  )
}
