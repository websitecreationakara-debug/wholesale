// Product descriptions are written in simple Markdown in NOVA-POS:
//   "## Heading", "> highlighted line", "- list item", "**bold**", blank line = new paragraph.
// This turns that into real elements. It builds React elements (never raw HTML),
// so nothing in a description can inject markup.

function inline(text) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') && part.length > 4 ? (
      <strong key={i}>{part.slice(2, -2)}</strong>
    ) : (
      part
    ),
  )
}

function parse(text) {
  const blocks = []
  let cur = null
  const add = (type, line) => {
    if (!cur || cur.type !== type) {
      cur = { type, lines: [] }
      blocks.push(cur)
    }
    cur.lines.push(line)
  }

  for (const raw of text.replace(/\r\n/g, '\n').split('\n')) {
    const line = raw.trim()
    let m
    if (!line) {
      cur = null
    } else if ((m = line.match(/^#{1,6}\s+(.*?)\s*#*$/))) {
      blocks.push({ type: 'h', lines: [m[1]] })
      cur = null
    } else if ((m = line.match(/^>\s?(.*)$/))) {
      add('quote', m[1])
    } else if ((m = line.match(/^[-*•]\s+(.*)$/))) {
      add('ul', m[1])
    } else if ((m = line.match(/^\d+[.)]\s+(.*)$/))) {
      add('ol', m[1])
    } else {
      add('p', line)
    }
  }
  return blocks
}

export default function Description({ text }) {
  return (
    <div className="md">
      {parse(text).map((b, i) => {
        if (b.type === 'h') return <h3 key={i}>{inline(b.lines[0])}</h3>
        if (b.type === 'quote')
          return (
            <blockquote key={i}>
              {b.lines.map((l, j) => (
                <p key={j}>{inline(l)}</p>
              ))}
            </blockquote>
          )
        if (b.type === 'ul' || b.type === 'ol') {
          const List = b.type
          return (
            <List key={i}>
              {b.lines.map((l, j) => (
                <li key={j}>{inline(l)}</li>
              ))}
            </List>
          )
        }
        return (
          <p key={i}>
            {b.lines.map((l, j) => (
              <span key={j}>
                {j > 0 && <br />}
                {inline(l)}
              </span>
            ))}
          </p>
        )
      })}
    </div>
  )
}
