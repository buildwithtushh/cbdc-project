import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Landmark,
  Scale,
  ShieldCheck,
  Sparkles,
  Volume2,
} from 'lucide-react'
import {
  BALANCE_SHEET_IMPACTS,
  BIS_PRINCIPLES,
  CBDC_BENEFITS,
  CBDC_DESIGN_ELEMENTS,
  CBDC_TIMELINE,
  MODEL_COMPARISON,
  NPCI_CBDC_SECTION_24_RULES,
  NPCI_RELATED_KEY_RULES,
} from '../data/rbiConceptData'
import type { AudioState } from '../hooks/useSpeechNarrator'

interface RBIConceptSectionProps {
  audio: AudioState
  onAskGemini: (prompt: string, context: string) => void
}

export function RBIConceptSection({ audio, onAskGemini }: RBIConceptSectionProps) {
  const speakSummary = () => {
    audio.speak(
      'RBI Concept Note & NPCI CBDC Rules',
      'India uses the Indirect Two-Tier CBDC model: RBI issues sovereign zero-interest digital Rupee tokens backed by the amended RBI Act 1934, and banks distribute them to citizens. Under the NPCI UPI Consolidated Circular Section 24, CBDC wallet users can scan and pay standard UPI QR codes, but cash withdrawal, gallery share and pay, and credit-account top-ups are blocked. Every CBDC to UPI transaction must carry the handle at-dr-bankname and a dedicated purpose code.',
    )
  }

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border-amber-500/30 p-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-300">
            <BookOpen className="h-3 w-3" />
            Official RBI Concept Note + NPCI Circular v1.0 (Section 24)
          </span>
          <h2 className="mt-1.5 text-lg font-extrabold text-white sm:text-xl">
            CBDC Basics, Design Models & Official NPCI Rules (In Simple Words)
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Legal tender, Direct vs Indirect vs Hybrid, Balance Sheet impact, Benefits, and mandatory UPI-CBDC interoperability rules.
          </p>
        </div>
        <button
          onClick={speakSummary}
          className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
        >
          <Volume2 className="h-3.5 w-3.5" />
          Listen Summary
        </button>
      </div>

      {/* 4 Key Design Elements */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {CBDC_DESIGN_ELEMENTS.map((d) => (
          <div key={d.title} className={`rounded-2xl border p-4 ${d.color}`}>
            <div className="text-[10px] font-bold uppercase tracking-wider opacity-85">{d.title}</div>
            <div className="mt-1 text-sm font-extrabold text-white">{d.choice}</div>
            <p className="mt-2 text-xs leading-relaxed text-slate-200/90">{d.simple}</p>
          </div>
        ))}
      </div>

      {/* 🚨 Mandatory NPCI Section 24 CBDC Rules (Sept 2026 Consolidated Circular!) */}
      <section className="glass-card rounded-2xl border-cyan-500/35 p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-base font-extrabold text-white">
              <ShieldCheck className="h-5 w-5 text-cyan-400" />
              NPCI Section 24 Rules — CBDC on UPI QR (Must-Know!)
            </h3>
            <p className="text-xs text-slate-400">
              From NPCI UPI Consolidated Circular v1.0 (18 Sep 2026) — exact rules governing Digital Rupee wallets on UPI QR
            </p>
          </div>
          <button
            onClick={() =>
              onAskGemini(
                'Explain NPCI Section 24 rules for CBDC-to-UPI interoperability (@dr<bankname>, dedicated purpose code, blocked methods) and how banks implement them.',
                'UPI Consolidated Circular v1.0 Section 24.1–24.4',
              )
            }
            className="inline-flex items-center gap-1 rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-3 py-1.5 text-xs font-semibold text-indigo-200"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Ask Gemini
          </button>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {NPCI_CBDC_SECTION_24_RULES.map((r) => (
            <div
              key={r.clause}
              className={`rounded-2xl border p-4 ${
                r.tone === 'emerald'
                  ? 'border-emerald-500/35 bg-emerald-500/10'
                  : r.tone === 'rose'
                    ? 'border-rose-500/35 bg-rose-500/10'
                    : 'border-cyan-500/35 bg-cyan-500/10'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold text-white">{r.clause}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    r.tone === 'emerald'
                      ? 'bg-emerald-500/25 text-emerald-200'
                      : r.tone === 'rose'
                        ? 'bg-rose-500/25 text-rose-200'
                        : 'bg-cyan-500/25 text-cyan-200'
                  }`}
                >
                  {r.tag}
                </span>
              </div>
              <div className="mt-1.5 text-sm font-bold text-white">{r.title}</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-200/90">{r.rule}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Direct vs Indirect vs Hybrid Comparison */}
      <section className="glass-card rounded-2xl p-5">
        <div className="mb-3">
          <h3 className="flex items-center gap-2 text-base font-extrabold text-white">
            <Scale className="h-5 w-5 text-emerald-400" />
            Direct vs Indirect (Two-Tier) vs Hybrid CBDC Models
          </h3>
          <p className="text-xs text-slate-400">
            Simple visual comparison from the RBI Concept Note (why India chose the Indirect Two-Tier Model)
          </p>
        </div>
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead className="bg-slate-800/80 text-slate-200">
              <tr>
                <th className="px-4 py-2.5">Aspect</th>
                <th className="px-4 py-2.5">Direct (Single-Tier)</th>
                <th className="px-4 py-2.5 text-emerald-300">Indirect (Two-Tier — India)</th>
                <th className="px-4 py-2.5">Hybrid</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 bg-slate-950/40">
              {MODEL_COMPARISON.map((row) => (
                <tr key={row.aspect} className="hover:bg-slate-800/35">
                  <td className="px-4 py-2.5 font-bold text-white">{row.aspect}</td>
                  <td className="px-4 py-2.5 text-slate-300">{row.direct}</td>
                  <td className="px-4 py-2.5 font-semibold text-emerald-200">{row.indirect}</td>
                  <td className="px-4 py-2.5 text-slate-300">{row.hybrid}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* BIS 3 Foundational Principles */}
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {BIS_PRINCIPLES.map((p) => (
            <div key={p.name} className="rounded-xl border border-slate-800 bg-slate-900/70 p-3.5">
              <div className="text-xs font-extrabold text-cyan-300">{p.name}</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits of CBDC + Balance Sheet Impact */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="glass-card rounded-2xl p-5 lg:col-span-7">
          <h3 className="mb-3 flex items-center gap-2 text-base font-extrabold text-white">
            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            Why India Launched CBDC (Key Benefits)
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {CBDC_BENEFITS.map((b) => (
              <div key={b.title} className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
                <span className="rounded bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                  {b.group}
                </span>
                <div className="mt-1.5 text-xs font-bold text-white">{b.title}</div>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-300">{b.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="glass-card flex flex-col justify-between gap-3 rounded-2xl p-5 lg:col-span-5">
          <div>
            <h3 className="mb-1 flex items-center gap-2 text-base font-extrabold text-white">
              <Landmark className="h-5 w-5 text-cyan-400" />
              Balance Sheet Impact (Simple!)
            </h3>
            <p className="mb-3 text-xs text-slate-400">
              How converting cash or bank deposits into e₹ affects RBI, Banks & Citizens
            </p>
            <div className="space-y-3">
              {BALANCE_SHEET_IMPACTS.map((item) => (
                <div key={item.scenario} className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 text-xs space-y-2">
                  <div className="font-extrabold text-cyan-300">{item.scenario}</div>
                  <div><strong className="text-white">Citizen:</strong> <span className="text-slate-300">{item.household}</span></div>
                  <div><strong className="text-white">Bank:</strong> <span className="text-slate-300">{item.bank}</span></div>
                  <div><strong className="text-white">RBI:</strong> <span className="text-slate-300">{item.rbi}</span></div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-[11px] text-emerald-100">
            <strong>Legal Foundation:</strong> RBI Act, 1934 amended (March 30, 2022) to include digital form under the definition of “bank note” (Sections 22, 24, 25 & 26(1)).
          </div>
        </section>
      </div>

      {/* Related Key NPCI Ecosystem Safeguards */}
      <section className="glass-card rounded-2xl p-5">
        <h3 className="mb-1 flex items-center gap-2 text-base font-extrabold text-white">
          <AlertTriangle className="h-5 w-5 text-amber-400" />
          Related NPCI Circular Rules Interviewers Love Asking
        </h3>
        <p className="mb-4 text-xs text-slate-400">
          Key differences & compliance gates from the NPCI UPI Consolidated Circular v1.0
        </p>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {NPCI_RELATED_KEY_RULES.map((item) => (
            <div key={item.topic} className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
              <div className="text-xs font-bold text-cyan-300">{item.topic}</div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">{item.simple}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Evolution of India's Payment Systems */}
      <section className="glass-card rounded-2xl p-5">
        <h3 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-slate-300">
          India’s Digital Payment Journey (1990 → 2026)
        </h3>
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-2">
          {CBDC_TIMELINE.map((st, idx) => (
            <div key={st.year} className="flex shrink-0 items-center gap-2">
              <div
                className={`rounded-xl border px-3.5 py-2.5 text-center ${
                  idx >= 7
                    ? 'border-cyan-400/60 bg-cyan-500/15'
                    : 'border-slate-800 bg-slate-900/70'
                }`}
              >
                <div className="font-mono text-[11px] font-bold text-amber-300">{st.year}</div>
                <div className="text-xs font-extrabold text-white">{st.name}</div>
                <div className="text-[10px] text-slate-400 whitespace-nowrap">{st.note}</div>
              </div>
              {idx < CBDC_TIMELINE.length - 1 && <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-600" />}
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
