import { useState } from 'react'
import { BookOpen, Search, Volume2 } from 'lucide-react'
import { GLOSSARY_ITEMS } from '../data/quizData'
import type { AudioState } from '../hooks/useSpeechNarrator'

interface GlossaryViewProps {
  audio: AudioState
}

export function GlossaryView({ audio }: GlossaryViewProps) {
  const [search, setSearch] = useState('')
  const [cat, setCat] = useState('All')

  const categories = ['All', 'Core CBDC', 'Architecture', 'Blockchain', 'Security & Infra', 'Compliance & Ops']

  const filtered = GLOSSARY_ITEMS.filter((g) => {
    const matchCat = cat === 'All' || g.category === cat
    const q = search.toLowerCase()
    const matchQ =
      !q ||
      g.term.toLowerCase().includes(q) ||
      g.fullForm.toLowerCase().includes(q) ||
      g.definition.toLowerCase().includes(q)
    return matchCat && matchQ
  })

  return (
    <div className="space-y-5 pb-20">
      <div className="glass-card space-y-3 rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-bold text-white">
              <BookOpen className="h-4 w-4 text-cyan-400" />
              CBDC Visual Glossary & Plain-English Analogies
            </h3>
            <p className="text-xs text-slate-400">Instant clarity on every acronym, protocol, and component inside the SRS</p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search term or analogy..."
              className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                cat === c
                  ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200'
                  : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((item) => (
          <div key={item.term} className="glass-card flex flex-col justify-between rounded-2xl p-4">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-cyan-300">
                    {item.category}
                  </span>
                  <h4 className="mt-2 text-base font-extrabold text-white">{item.term}</h4>
                  <p className="text-[11px] font-medium text-emerald-300">{item.fullForm}</p>
                </div>
                <button
                  onClick={() => audio.speak(item.term, `${item.fullForm}. ${item.definition} Analogy: ${item.analogy}`)}
                  className="rounded-lg border border-amber-500/40 bg-amber-500/15 p-2 text-amber-300 hover:bg-amber-500/25"
                  title="Listen"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-300">{item.definition}</p>
              <div className="mt-3 rounded-xl border border-amber-500/25 bg-amber-500/10 p-2.5 text-[11px] text-amber-100">
                <strong className="text-amber-300">Real-World Analogy:</strong> {item.analogy}
              </div>
            </div>
            <div className="mt-3 border-t border-slate-800/80 pt-2 text-[10px] font-medium text-slate-500">
              <strong className="text-slate-400">SRS Reference:</strong> {item.whereInSRS}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
