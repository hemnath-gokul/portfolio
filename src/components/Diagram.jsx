// Reusable responsive SVG system architecture diagram with an accessible text summary.
export default function Diagram({ architecture, id }) {
  if (!architecture) return null
  const { title, summary, nodes, edges } = architecture
  const cols = Math.max(...nodes.map((n) => n.col)) + 1
  const rows = Math.max(...nodes.map((n) => n.row)) + 1
  const cellW = 276
  const cellH = 136
  const boxW = 204
  const boxH = 76
  const padX = 24
  const padY = 24
  const width = padX * 2 + cols * cellW - (cellW - boxW)
  const height = padY * 2 + rows * cellH - (cellH - boxH)

  const pos = new Map()
  for (const node of nodes) {
    const x = padX + node.col * cellW
    const y = padY + node.row * cellH
    pos.set(node.id, { x, y, cx: x + boxW / 2, cy: y + boxH / 2 })
  }

  const titleId = `${id}-diagram-title`
  const descId = `${id}-diagram-desc`
  const markerId = `${id}-arrow`

  return (
    <figure className="diagram">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-labelledby={titleId}
        aria-describedby={descId}
      >
        <title id={titleId}>{title}</title>
        <desc id={descId}>{summary}</desc>
        <defs>
          <marker
            id={markerId}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 8 5 L 0 9 z" className="diagram-arrow" />
          </marker>
        </defs>

        {edges.map(([fromId, toId, label]) => {
          const a = pos.get(fromId)
          const b = pos.get(toId)
          if (!a || !b) return null
          const sameRow = a.y === b.y
          const sameCol = a.x === b.x
          let x1 = a.cx
          let y1 = a.cy
          let x2 = b.cx
          let y2 = b.cy

          if (sameRow) {
            const forward = b.x > a.x
            x1 = forward ? a.x + boxW : a.x
            x2 = forward ? b.x - 4 : b.x + boxW + 4
          } else if (sameCol) {
            const down = b.y > a.y
            y1 = down ? a.y + boxH : a.y
            y2 = down ? b.y - 4 : b.y + boxH + 4
          } else {
            x1 = a.x + boxW
            y1 = a.cy
            x2 = b.x - 4
            y2 = b.cy
          }

          const isVertical = sameCol && !sameRow
          const mx = isVertical ? x1 + 10 : (x1 + x2) / 2
          const my = isVertical ? (y1 + y2) / 2 + 4 : (y1 + y2) / 2 - 8
          return (
            <g key={`${fromId}-${toId}`}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                className="diagram-edge"
                markerEnd={`url(#${markerId})`}
              />
              {label && (
                <text
                  x={mx}
                  y={my}
                  textAnchor={isVertical ? 'start' : 'middle'}
                  className="diagram-edge-label"
                >
                  {label}
                </text>
              )}
            </g>
          )
        })}

        {nodes.map(({ id: nodeId, label, detail, tone }) => {
          const p = pos.get(nodeId)
          return (
            <g key={nodeId} transform={`translate(${p.x}, ${p.y})`}>
              <rect
                width={boxW}
                height={boxH}
                rx="4"
                className={tone === 'accent' ? 'diagram-node diagram-node-accent' : 'diagram-node'}
              />
              <text x={boxW / 2} y="30" textAnchor="middle" className="diagram-node-title">
                {label}
              </text>
              <text x={boxW / 2} y="51" textAnchor="middle" className="diagram-node-detail">
                {detail}
              </text>
            </g>
          )
        })}
      </svg>
      <figcaption className="diagram-caption muted">{summary}</figcaption>
    </figure>
  )
}
