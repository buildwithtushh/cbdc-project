import { useMemo, useState } from 'react'
import { Check, Copy, Play, Search, Terminal as TerminalIcon, Trash2 } from 'lucide-react'
import { COMMAND_LIBRARY } from '../data/commandsData'
import type { AudioState } from '../hooks/useSpeechNarrator'
import type { CommandItem } from '../types/cbdc'

interface CommandLabViewProps {
  audio: AudioState
}

interface TermLine {
  id: string
  command: string
  output: string
  time: string
}

export function CommandLabView({ audio }: CommandLabViewProps) {
  const [category, setCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [history, setHistory] = useState<TermLine[]>(() => [
    {
      id: 'init',
      command: 'echo "Connected to CBDC Bastion Lab (RHEL 8.5 · PR Cluster)"',
      output: 'Connected to CBDC Bastion Lab (RHEL 8.5 · PR Cluster)\nTip: Click "Run in Lab" on any command to preview simulated live output.',
      time: new Date().toLocaleTimeString(),
    },
  ])

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(COMMAND_LIBRARY.map((c) => c.category)))],
    [],
  )

  const filtered = COMMAND_LIBRARY.filter((c) => {
    const matchCat = category === 'All' || c.category === category
    const q = search.toLowerCase()
    const matchQ =
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.command.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q)
    return matchCat && matchQ
  })

  const runCommand = (item: CommandItem) => {
    audio.playChime(700)
    setHistory((prev) => [
      ...prev,
      {
        id: `${item.id}-${Date.now()}`,
        command: item.command,
        output: item.simulatedOutput,
        time: new Date().toLocaleTimeString(),
      },
    ])
  }

  const copyCommand = (item: CommandItem) => {
    navigator.clipboard.writeText(item.command)
    setCopiedId(item.id)
    setTimeout(() => setCopiedId(null), 1500)
  }

  return (
    <div className="grid gap-5 pb-20 xl:grid-cols-12">
      {/* Left: Command Library */}
      <div className="space-y-4 xl:col-span-7">
        <div className="glass-card space-y-3 rounded-2xl p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white">CBDC Operations & Troubleshooting CLI Library</h3>
              <p className="text-xs text-slate-400">RHEL 8.5 · CRI-O · OpenShift (`oc`) · Fabric 2.3 · Firewall `nc` · DBs · Velero · HSM</p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search commands..."
                className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                  category === cat
                    ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200'
                    : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filtered.map((item) => (
            <div key={item.id} className="glass-card rounded-2xl p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                      {item.category}
                    </span>
                    <span className="rounded bg-slate-800/70 px-2 py-0.5 text-[10px] text-slate-400">
                      {item.environment}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                        item.riskLevel === 'Safe'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : item.riskLevel === 'Verify'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {item.riskLevel}
                    </span>
                  </div>
                  <h4 className="mt-1.5 text-sm font-bold text-white">{item.title}</h4>
                  <p className="mt-0.5 text-xs text-slate-400">{item.description}</p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => copyCommand(item)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 hover:border-cyan-500"
                  >
                    {copiedId === item.id ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    Copy
                  </button>
                  <button
                    onClick={() => runCommand(item)}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 px-2.5 py-1.5 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/30"
                  >
                    <Play className="h-3 w-3" />
                    Run in Lab
                  </button>
                </div>
              </div>

              <pre className="mt-3 overflow-x-auto rounded-xl border border-slate-800 bg-[#050a14] px-3 py-2.5 font-mono text-[11px] text-cyan-300">
                <code>$ {item.command}</code>
              </pre>
            </div>
          ))}
        </div>
      </div>

      {/* Right: Simulated Terminal */}
      <div className="xl:col-span-5">
        <div className="sticky top-20 flex h-[calc(100vh-140px)] min-h-[480px] flex-col overflow-hidden rounded-2xl border border-slate-700/80 bg-[#040812] shadow-2xl">
          <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
              </div>
              <span className="ml-2 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-slate-300">
                <TerminalIcon className="h-3.5 w-3.5 text-emerald-400" />
                cbdc-pr-bastion01 (Simulated)
              </span>
            </div>
            <button
              onClick={() => setHistory([])}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-rose-300"
              title="Clear terminal"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-4 font-mono text-[11px]">
            {history.length === 0 && (
              <div className="text-slate-500">Terminal cleared. Click "Run in Lab" on any command to simulate output.</div>
            )}
            {history.map((entry) => (
              <div key={entry.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-[10px] text-slate-500">
                  <span className="text-emerald-400">root@cbdc-pr-bastion01:~#</span>
                  <span>{entry.time}</span>
                </div>
                <div className="break-all font-semibold text-cyan-200">{entry.command}</div>
                <pre className="whitespace-pre-wrap rounded-lg border border-slate-800/70 bg-slate-950/80 p-2.5 leading-relaxed text-emerald-300/95">
                  {entry.output}
                </pre>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
