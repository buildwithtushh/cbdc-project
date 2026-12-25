import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  Lock,
  ShieldCheck,
  Sparkles,
  Volume2,
} from 'lucide-react'
import { COMPLIANCE_ITEMS, GOVERNANCE_STAGES, SRS_EXCEPTIONS } from '../data/complianceData'
import type { AudioState } from '../hooks/useSpeechNarrator'

interface ComplianceViewProps {
  audio: AudioState
  onAskGemini: (prompt: string, context: string) => void
}

const CHECK_STORAGE = 'cbdc_studio_compliance_checked'

export function ComplianceView({ audio, onAskGemini }: ComplianceViewProps) {
  const [tab, setTab] = useState<'checklist' | 'exceptions' | 'zones'>('checklist')
  const [domainFilter, setDomainFilter] = useState<string>('All')
  const [excFilter, setExcFilter] = useState<string>('All')
  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return []
    try {
      return JSON.parse(localStorage.getItem(CHECK_STORAGE) || '[]')
    } catch {
      return []
    }
  })

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(CHECK_STORAGE, JSON.stringify(checkedIds))
    }
  }, [checkedIds])

  const toggleCheck = (id: string) => {
    audio.playChime(checkedIds.includes(id) ? 420 : 660)
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const domains = ['All', 'RBI', 'NPCI', 'ISD / InfoSec', 'DPDP Act', 'CR & UAT Governance']
  const filteredCompliance =
    domainFilter === 'All' ? COMPLIANCE_ITEMS : COMPLIANCE_ITEMS.filter((c) => c.domain === domainFilter)

  const excComponents = ['All', 'General Exclusions', 'Out of Scope', 'MariaDB', 'KeyDB', 'RabbitMQ', 'Redis']
  const filteredExceptions =
    excFilter === 'All' ? SRS_EXCEPTIONS : SRS_EXCEPTIONS.filter((e) => e.component === excFilter)

  const progressPct = Math.round((checkedIds.length / COMPLIANCE_ITEMS.length) * 100)

  return (
    <div className="space-y-5 pb-20">
      {/* Header Tabs */}
      <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'checklist', label: 'RBI / NPCI / DPDP Checklist' },
            { id: 'exceptions', label: 'SRS Exceptions & Workarounds' },
            { id: 'zones', label: 'Security Zones & Governance' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                tab === t.id
                  ? 'border-emerald-500/40 bg-emerald-500/20 text-emerald-200'
                  : 'border-transparent text-slate-400 hover:bg-slate-800/70 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button
          onClick={() =>
            audio.speak(
              'RBI and NPCI Compliance Summary',
              'CBDC compliance rests on four pillars: RBI sovereign two-tier governance with zero interest and four-way reconciliation, NPCI port whitelisting and federated uptime monitoring, InfoSec zone isolation with Luna HSM hardware key custody, and India DPDP Act 2023 privacy keeping personal data off-chain inside MariaDB.',
            )
          }
          className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
        >
          <Volume2 className="h-3.5 w-3.5" />
          Audio Summary
        </button>
      </div>

      {/* TAB 1: COMPLIANCE CHECKLIST */}
      {tab === 'checklist' && (
        <div className="space-y-4">
          {/* Progress Bar */}
          <div className="glass-card rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  Pilot Production Readiness Progress
                </h3>
                <p className="text-xs text-slate-400">
                  Track your Bank-side readiness across RBI, NPCI, ISD, DPDP Act & Change Request governance
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-lg font-extrabold text-emerald-300">{progressPct}%</span>
                <span className="text-xs text-slate-400">
                  {checkedIds.length} / {COMPLIANCE_ITEMS.length} verified
                </span>
              </div>
            </div>
            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {domains.map((d) => (
                <button
                  key={d}
                  onClick={() => setDomainFilter(d)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                    domainFilter === d
                      ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200'
                      : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Checklist Cards */}
          <div className="grid gap-3 md:grid-cols-2">
            {filteredCompliance.map((item) => {
              const checked = checkedIds.includes(item.id)
              return (
                <div
                  key={item.id}
                  className={`glass-card flex flex-col justify-between rounded-2xl p-4 transition ${
                    checked ? 'border-emerald-500/50 bg-emerald-950/15' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <button
                        onClick={() => toggleCheck(item.id)}
                        className="flex items-start gap-2.5 text-left"
                      >
                        {checked ? (
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                        ) : (
                          <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-500 hover:text-cyan-400" />
                        )}
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-cyan-300">
                              {item.domain}
                            </span>
                            <span
                              className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                item.criticality === 'Mandatory'
                                  ? 'bg-rose-500/20 text-rose-300'
                                  : 'bg-amber-500/20 text-amber-300'
                              }`}
                            >
                              {item.criticality}
                            </span>
                          </div>
                          <h4 className={`mt-1 text-sm font-bold ${checked ? 'text-emerald-200 line-through opacity-85' : 'text-white'}`}>
                            {item.title}
                          </h4>
                        </div>
                      </button>
                    </div>
                    <p className="mt-2.5 pl-7 text-xs leading-relaxed text-slate-300">{item.requirement}</p>
                    <div className="mt-3 ml-7 space-y-1.5 rounded-xl border border-slate-800 bg-slate-950/50 p-2.5 text-[11px]">
                      <div>
                        <span className="font-semibold text-cyan-300">Bank Action:</span>{' '}
                        <span className="text-slate-300">{item.bankAction}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-emerald-300">Audit Evidence:</span>{' '}
                        <span className="text-slate-300">{item.evidence}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex justify-end">
                    <button
                      onClick={() =>
                        onAskGemini(
                          `Provide a practical banking implementation & audit checklist for: "${item.title}" (${item.domain}).`,
                          `${item.requirement} | Action: ${item.bankAction}`,
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/15 px-2.5 py-1 text-[11px] font-semibold text-indigo-300 hover:bg-indigo-500/25"
                    >
                      <Sparkles className="h-3 w-3" />
                      Ask Gemini
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* TAB 2: SRS EXCEPTIONS & WORKAROUNDS */}
      {tab === 'exceptions' && (
        <div className="space-y-4">
          <div className="glass-card rounded-2xl p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-bold text-amber-300">
                  <AlertTriangle className="h-4 w-4" />
                  SRS Section 2 — Exceptions, Unsupported Features & Out of Scope
                </h3>
                <p className="text-xs text-slate-400">Crucial operational realities for MariaDB, KeyDB, RabbitMQ, Redis & OpenShift</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {excComponents.map((c) => (
                <button
                  key={c}
                  onClick={() => setExcFilter(c)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                    excFilter === c
                      ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                      : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {filteredExceptions.map((exc) => (
              <div key={exc.id} className="glass-card rounded-2xl border-amber-500/20 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                    {exc.component}
                  </span>
                  <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                    {exc.category}
                  </span>
                </div>
                <h4 className="mt-2 text-sm font-bold text-white">{exc.title}</h4>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{exc.detail}</p>
                {exc.impact && (
                  <div className="mt-2.5 rounded-lg bg-rose-500/10 px-2.5 py-1.5 text-[11px] text-rose-200">
                    <strong>Impact:</strong> {exc.impact}
                  </div>
                )}
                {exc.workaround && (
                  <div className="mt-2 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] text-emerald-200">
                    <strong>Workaround:</strong> {exc.workaround}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: SECURITY ZONES & GOVERNANCE */}
      {tab === 'zones' && (
        <div className="space-y-5">
          {/* Visual Zone Isolation Map */}
          <div className="glass-card rounded-2xl p-5">
            <h3 className="mb-1 flex items-center gap-2 text-sm font-bold text-white">
              <Lock className="h-4 w-4 text-rose-400" />
              Defense-in-Depth Security Zone Segmentation (SRS Zones Table)
            </h3>
            <p className="mb-4 text-xs text-slate-400">Traffic flows strictly from Web DMZ → App Zone → isolated DB & HSM Zones via Calico & Firewalls</p>
            <div className="grid gap-3 md:grid-cols-4">
              <div className="rounded-2xl border-2 border-slate-500/50 bg-slate-900/80 p-4">
                <div className="text-xs font-extrabold uppercase text-slate-200">1. Web DMZ Zone</div>
                <div className="mt-1 inline-block rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                  NPCINET / Internet
                </div>
                <ul className="mt-3 space-y-1.5 text-xs text-slate-300">
                  <li>• L7 LB (Nginx / HAProxy)</li>
                  <li>• TLS 1.2 / 1.3 Termination</li>
                  <li>• WAF & Rate Limiting</li>
                  <li>• App Backend Channel Edge</li>
                </ul>
              </div>
              <div className="rounded-2xl border-2 border-cyan-500/50 bg-cyan-950/25 p-4">
                <div className="text-xs font-extrabold uppercase text-cyan-300">2. App Zone</div>
                <div className="mt-1 inline-block rounded bg-cyan-500/20 px-2 py-0.5 text-[10px] font-bold text-cyan-200">
                  NPCINET & INTRANET
                </div>
                <ul className="mt-3 space-y-1.5 text-xs text-slate-300">
                  <li>• Identity & Peers <span className="text-emerald-300">(NPCINET)</span></li>
                  <li>• RTSP Bank A <span className="text-emerald-300">(443/7443)</span></li>
                  <li>• Interface & Wallet APIs <span className="text-blue-300">(INTRA)</span></li>
                  <li>• Angular Frontend <span className="text-blue-300">(INTRA)</span></li>
                  <li>• Prom / Grafana / Kibana</li>
                </ul>
              </div>
              <div className="rounded-2xl border-2 border-blue-500/50 bg-blue-950/25 p-4">
                <div className="text-xs font-extrabold uppercase text-blue-300">3. DB Zone (Isolated)</div>
                <div className="mt-1 inline-block rounded bg-blue-500/20 px-2 py-0.5 text-[10px] font-bold text-blue-200">
                  INTRANET ONLY
                </div>
                <ul className="mt-3 space-y-1.5 text-xs text-slate-300">
                  <li>• MariaDB Cluster (1.5 TB)</li>
                  <li>• KeyDB Cluster (5× nodes)</li>
                  <li>• Kafka Cluster (1 TB)</li>
                  <li>• RabbitMQ Cluster</li>
                  <li>• Elasticsearch (DB Zone!)</li>
                </ul>
              </div>
              <div className="rounded-2xl border-2 border-rose-500/60 bg-rose-950/25 p-4">
                <div className="text-xs font-extrabold uppercase text-rose-300">4. HSM Zone</div>
                <div className="mt-1 inline-block rounded bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-200">
                  HARDWARE ISOLATED
                </div>
                <ul className="mt-3 space-y-1.5 text-xs text-slate-300">
                  <li>• Thales Luna HSM (2 TB ref)</li>
                  <li>• FIPS 140-2/3 Custody</li>
                  <li>• PKCS#11 Port 1792</li>
                  <li>• Zero Private Key Export</li>
                </ul>
              </div>
            </div>
          </div>

          {/* CR / UAT / RBI Product Lifecycle Pipeline */}
          <div className="glass-card rounded-2xl p-5">
            <h3 className="mb-1 text-sm font-bold text-white">End-to-End CBDC Product & Go-Live Governance Pipeline</h3>
            <p className="mb-4 text-xs text-slate-400">Cross-functional coordination flow across NB&ET, DIT, DC, Network, ISD, RTSP, DTSP & RBI</p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
              {GOVERNANCE_STAGES.map((g, idx) => (
                <div key={g.stage} className="relative rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                  <div className="text-[10px] font-bold uppercase text-cyan-300">{g.stage}</div>
                  <div className="mt-1 text-[11px] font-semibold text-white">{g.owner}</div>
                  <div className="mt-1.5 text-[10px] leading-relaxed text-slate-400">{g.detail}</div>
                  {idx < GOVERNANCE_STAGES.length - 1 && (
                    <span className="absolute -right-2 top-1/2 hidden -translate-y-1/2 text-cyan-400 xl:block">›</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
