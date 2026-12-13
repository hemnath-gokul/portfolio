// A heading that rises into place from behind a mask. Pass a list to set one line each.
export default function Headline({ as = 'h2', id, children }) {
  const Tag = as
  return (
    <Tag id={id} className="headline">
      {[children].flat().map((line) => (
        <span className="line" key={line}>
          <span>{line} </span>
        </span>
      ))}
    </Tag>
  )
}
