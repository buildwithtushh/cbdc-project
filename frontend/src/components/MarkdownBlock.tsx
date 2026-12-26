import type { ReactNode } from 'react'

function renderInline(text: string): ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g)
  return tokens.map((tok, i) => {
    if (tok.startsWith('**') && tok.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-white">
          {tok.slice(2, -2)}
        </strong>
      )
    }
    if (tok.startsWith('`') && tok.endsWith('`')) {
      return (
        <code
          key={i}
          className="rounded bg-slate-800/90 px-1.5 py-0.5 font-mono text-[12px] text-cyan-300"
        >
          {tok.slice(1, -1)}
        </code>
      )
    }
    if (tok.startsWith('*') && tok.endsWith('*') && tok.length > 2) {
      return (
        <em key={i} className="italic text-slate-300">
          {tok.slice(1, -1)}
        </em>
      )
    }
    return tok
  })
}

export function MarkdownBlock({ content }: { content: string }) {
  const lines = content.split('\n')
  const elements: ReactNode[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]
    const trimmed = line.trim()

    if (!trimmed) {
      i++
      continue
    }

    // Code block
    if (trimmed.startsWith('```')) {
      const codeLines: string[] = []
      i++
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i])
        i++
      }
      elements.push(
        <pre
          key={`code-${i}`}
          className="my-2 overflow-x-auto rounded-xl border border-slate-700/80 bg-[#050a14] p-3 font-mono text-xs text-emerald-300"
        >
          <code>{codeLines.join('\n')}</code>
        </pre>,
      )
      i++
      continue
    }

    // Table
    if (trimmed.startsWith('|') && i + 1 < lines.length && lines[i + 1].trim().startsWith('|')) {
      const rows: string[][] = []
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        const raw = lines[i].trim().replace(/^\||\|$/g, '')
        if (!/^[\s|:-]+$/.test(raw)) {
          rows.push(raw.split('|').map((c) => c.trim()))
        }
        i++
      }
      if (rows.length > 0) {
        elements.push(
          <div key={`tbl-${i}`} className="my-3 overflow-x-auto rounded-xl border border-slate-700/70">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-800/80 text-slate-200">
                <tr>
                  {rows[0].map((cell, ci) => (
                    <th key={ci} className="px-3 py-2 font-semibold">
                      {renderInline(cell)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 bg-slate-900/40">
                {rows.slice(1).map((row, ri) => (
                  <tr key={ri} className="hover:bg-slate-800/30">
                    {row.map((cell, ci) => (
                      <td key={ci} className="px-3 py-2 text-slate-300">
                        {renderInline(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>,
        )
      }
      continue
    }

    // Headings
    if (trimmed.startsWith('### ')) {
      elements.push(
        <h3 key={`h3-${i}`} className="mt-3 mb-1.5 text-sm font-bold text-cyan-300">
          {renderInline(trimmed.slice(4))}
        </h3>,
      )
      i++
      continue
    }
    if (trimmed.startsWith('## ')) {
      elements.push(
        <h2 key={`h2-${i}`} className="mt-4 mb-2 text-base font-bold text-white">
          {renderInline(trimmed.slice(3))}
        </h2>,
      )
      i++
      continue
    }

    // Blockquote
    if (trimmed.startsWith('> ')) {
      elements.push(
        <div
          key={`bq-${i}`}
          className="my-2 rounded-r-xl border-l-2 border-amber-400 bg-amber-500/10 px-3 py-2 text-xs text-amber-100"
        >
          {renderInline(trimmed.slice(2))}
        </div>,
      )
      i++
      continue
    }

    // Bullet list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = []
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''))
        i++
      }
      elements.push(
        <ul key={`ul-${i}`} className="my-2 space-y-1.5 pl-4 text-xs leading-relaxed text-slate-300 list-disc marker:text-cyan-400">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>,
      )
      continue
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = []
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''))
        i++
      }
      elements.push(
        <ol key={`ol-${i}`} className="my-2 space-y-1.5 pl-4 text-xs leading-relaxed text-slate-300 list-decimal marker:text-cyan-400">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>,
      )
      continue
    }

    elements.push(
      <p key={`p-${i}`} className="my-1.5 text-xs leading-relaxed text-slate-300">
        {renderInline(trimmed)}
      </p>,
    )
    i++
  }

  return <div className="space-y-0.5">{elements}</div>
}
