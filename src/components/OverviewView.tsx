import { motion } from 'framer-motion'
import {
  ArrowRight,
  BookOpen,
  Cpu,
  GitBranch,
  Layers,
  Network,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Terminal,
  Volume2,
} from 'lucide-react'
import type { AudioState } from '../hooks/useSpeechNarrator'
import type { ViewId } from '../types/cbdc'

interface OverviewViewProps {
  onNavigate: (view: ViewId) => void
  onOpenBlueprint: () => void
  audio: AudioState
}

const KPIS = [
  { label: 'Participant Nodes', value: 'PR + DR (×2)', sub: 'Identical RedHat OpenShift clusters', color: 'text-cyan-300' },
  { label: 'Compute per Site', value: '268 vCPU', sub: '1,456 GB RAM · 4,350 GB OS Disk', color: 'text-emerald-300' },
  { label: 'SAN Storage / Site', value: '12.5 TB', sub: '9.5 TB Block · 2.5 TB File · 0.5 TB Object', color: 'text-amber-300' },
  { label: 'NPCI Port Ranges', value: '443 · 30000–28', sub: 'Bi-directional mTLS on NPCINET', color: 'text-indigo-300' },
]

const MODULES: { id: ViewId; title: string; desc: string; icon: typeof Network; accent: string }[] = [
  {
    id: 'architecture',
    title: 'Interactive Node Architecture',
    desc: 'Explore every NPCI & Bank A node in React Flow with animated traffic filters, PR/DR toggle, port badges & Audio inspector.',
    icon: Network,
    accent: 'from-cyan-500/20 to-blue-500/10 border-cyan-500/30 text-cyan-300',
  },
  {
    id: 'flows',
    title: 'RTSP & DTSP Flow Simulator',
    desc: 'Step through 7 animated end-to-end flows: Vault Setup, e₹ Load, P2P, Merchant QR/UPI, Redemption, 4-Way Recon & DR Failover.',
    icon: GitBranch,
    accent: 'from-amber-500/20 to-orange-500/10 border-amber-500/30 text-amber-300',
  },
  {
    id: 'infrastructure',
    title: 'Infra, Sizing & Port Matrix',
    desc: 'Compare DC PROD vs DR vs UAT with Recharts, inspect all 13 component specs, SAN tiers, RHEL 8.5 / CRI-O install & firewall matrix.',
    icon: Cpu,
    accent: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30 text-emerald-300',
  },
  {
    id: 'compliance',
    title: 'RBI, NPCI & SRS Exceptions',
    desc: 'Interactive readiness checklist covering RBI, NPCI, ISD, DPDP Act, CR/UAT gates & all MariaDB/KeyDB/RabbitMQ/Redis workarounds.',
    icon: ShieldCheck,
    accent: 'from-rose-500/20 to-pink-500/10 border-rose-500/30 text-rose-300',
  },
  {
    id: 'commands',
    title: 'Interactive CLI Command Lab',
    desc: 'Practice real OpenShift (oc), CRI-O, Hyperledger Fabric, nc port checks, MariaDB, KeyDB, RabbitMQ, Kafka, Velero & HSM commands.',
    icon: Terminal,
    accent: 'from-violet-500/20 to-purple-500/10 border-violet-500/30 text-violet-300',
  },
  {
    id: 'gemini',
    title: 'Gemini AI Studio & Quiz',
    desc: 'Chat with an SRS-grounded AI Tutor, Interview Coach, Runbook Generator, voice Q&A & test mastery with 18 built-in MCQs.',
    icon: Sparkles,
    accent: 'from-indigo-500/20 to-cyan-500/10 border-indigo-500/30 text-indigo-300',
  },
]

export function OverviewView({ onNavigate, onOpenBlueprint, audio }: OverviewViewProps) {
  const playIntro = () => {
    audio.speak(
      'Welcome to CBDC Architecture Studio',
      'Welcome to the CBDC e-Rupee Interactive Architecture and Learning Studio. Explore SIM binding, how banks receive e-Rupee tokens from RBI, the interactive NPCI and Bank node map, RTSP and DTSP flows, OpenShift commands, and Gemini AI.',
    )
  }

  return (
    <div className="space-y-5 pb-24 lg:pb-16">
      {/* Hero Banner */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-slate-700/70 bg-gradient-to-br from-[#0b1730] via-[#0a1428] to-[#081c24] p-5 sm:p-8"
      >
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-[11px] font-semibold text-cyan-300 sm:text-xs">
              <Layers className="h-3.5 w-3.5 shrink-0" />
              <span>Sovereign Digital Rupee (e₹) · Complete SRS v1.4 Interactive App</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              Master{' '}
              <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-emerald-300 bg-clip-text text-transparent">
                CBDC, DTSP & RTSP
              </span>{' '}
              Architecture Visually
            </h1>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Learn how Indian Retail CBDC (e₹) works end-to-end across <strong className="text-white">RBI</strong>, <strong className="text-white">NPCI PSO / Platform Node</strong>, <strong className="text-white">Hyperledger Fabric 2.3</strong>, <strong className="text-white">RedHat OpenShift</strong>, <strong className="text-white">Luna HSM</strong>, <strong className="text-white">CBS & UPI</strong> — complete with SIM binding, animated flows, audio, CLI lab, and Gemini AI.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                onClick={() => onNavigate('story')}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-cyan-500/25 transition hover:brightness-110 sm:text-sm"
              >
                <Smartphone className="h-4 w-4" />
                SIM Binding & Interview Guide
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => onNavigate('architecture')}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25 sm:text-sm"
              >
                <Network className="h-4 w-4" />
                Node Architecture
              </button>
              <button
                onClick={() => onNavigate('flows')}
                className="inline-flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3.5 py-2.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25 sm:text-sm"
              >
                <GitBranch className="h-4 w-4" />
                Play Flows
              </button>
              <button
                onClick={playIntro}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-3.5 py-2.5 text-xs font-semibold text-slate-100 transition hover:border-cyan-500/50 sm:text-sm"
              >
                <Volume2 className="h-4 w-4 text-amber-400" />
                Listen
              </button>
            </div>
          </div>

          {/* Right: Sovereign Quick Snapshot Card */}
          <div className="w-full max-w-sm rounded-2xl border border-slate-700/80 bg-slate-900/80 p-4 backdrop-blur-md">
            <div className="mb-3 flex items-center justify-between text-xs font-semibold text-slate-300">
              <span>2-Tier CBDC Operating Model</span>
              <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] text-emerald-300">Legal Tender</span>
            </div>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 font-bold text-amber-300">T0</div>
                <div>
                  <div className="font-bold text-white">RBI (Central Bank)</div>
                  <div className="text-[11px] text-amber-200/80">Mints sovereign e₹ · Zero interest liability</div>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 font-bold text-emerald-300">T1</div>
                <div>
                  <div className="font-bold text-white">NPCI (PSO + Fabric Core)</div>
                  <div className="text-[11px] text-emerald-200/80">Root/TLS CA · Raft Orderer · Central Monitoring</div>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-500/20 font-bold text-cyan-300">T2</div>
                <div>
                  <div className="font-bold text-white">Bank Node (DTSP + RTSP)</div>
                  <div className="text-[11px] text-cyan-200/80">PR & DR OpenShift · Peers · TPU · HSM · CBS</div>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/20 font-bold text-indigo-300">End</div>
                <div>
                  <div className="font-bold text-white">Citizens & UPI Merchants</div>
                  <div className="text-[11px] text-indigo-200/80">e₹ Mobile Wallet · P2P · Interoperable QR</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {KPIS.map((kpi, i) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 * i }}
            className="glass-card rounded-2xl p-4"
          >
            <div className="text-xs font-medium text-slate-400">{kpi.label}</div>
            <div className={`mt-1.5 text-2xl font-extrabold tracking-tight ${kpi.color}`}>{kpi.value}</div>
            <div className="mt-1 text-xs text-slate-400">{kpi.sub}</div>
          </motion.div>
        ))}
      </div>

      {/* Animated Architecture Mini Pipeline Visual */}
      <section className="glass-card rounded-2xl p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-white">RTSP ↔ DTSP ↔ NPCI Data Highway at a Glance</h2>
            <p className="text-xs text-slate-400">How customer e₹ transactions travel securely from Mobile App → CBS → RTSP → Kafka/TPU → Fabric Blockchain → NPCI</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onOpenBlueprint}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 hover:text-emerald-200"
            >
              Original Diagram
            </button>
            <button
              onClick={() => onNavigate('glossary')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Read Analogies & Glossary
            </button>
          </div>
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="flex min-w-[780px] items-center justify-between gap-2">
            {[
              { title: 'Customer / QR', sub: 'Mobile e₹ App', tag: 'TLS 1.3', color: 'border-indigo-500/50 bg-indigo-500/10 text-indigo-200' },
              { title: 'L7 LB (DMZ)', sub: 'Nginx / HAProxy', tag: 'Port 443', color: 'border-slate-500/50 bg-slate-800/70 text-slate-200' },
              { title: 'RTSP Bank A', sub: 'Retail Orchestrator', tag: '443 / 7443', color: 'border-amber-500/50 bg-amber-500/10 text-amber-200' },
              { title: 'TPU + Kafka', sub: 'FeedToken API/Stream', tag: 'HSM Sign', color: 'border-orange-500/50 bg-orange-500/10 text-orange-200' },
              { title: 'PEER0–PEER4', sub: 'Fabric 2.3 Ledger', tag: '30002–20', color: 'border-cyan-500/50 bg-cyan-500/10 text-cyan-200' },
              { title: 'NPCI Orderer/PSO', sub: 'Raft Consensus', tag: 'Finality', color: 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200' },
            ].map((node, idx, arr) => (
              <div key={node.title} className="flex flex-1 items-center gap-2">
                <div className={`flex-1 rounded-xl border p-3 text-center ${node.color}`}>
                  <div className="text-xs font-bold text-white">{node.title}</div>
                  <div className="mt-0.5 text-[11px] opacity-85">{node.sub}</div>
                  <div className="mt-2 inline-block rounded-full bg-black/30 px-2 py-0.5 font-mono text-[10px] font-semibold">
                    {node.tag}
                  </div>
                </div>
                {idx < arr.length - 1 && (
                  <svg className="h-6 w-7 shrink-0" viewBox="0 0 28 24">
                    <line
                      x1="0"
                      y1="12"
                      x2="22"
                      y2="12"
                      stroke="#22d3ee"
                      strokeWidth="2"
                      strokeDasharray="5 4"
                      className="animate-dash-flow"
                    />
                    <polygon points="20,7 28,12 20,17" fill="#22d3ee" />
                  </svg>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Module Launchpad Grid */}
      <section>
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-400">Learning Studio Modules</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {MODULES.map((mod) => {
            const Icon = mod.icon
            return (
              <button
                key={mod.id}
                onClick={() => onNavigate(mod.id)}
                className="glass-card glass-card-hover group flex flex-col rounded-2xl p-5 text-left"
              >
                <div className="flex items-center justify-between">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl border bg-gradient-to-br ${mod.accent}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-500 transition group-hover:translate-x-1 group-hover:text-cyan-300" />
                </div>
                <h3 className="mt-4 text-base font-bold text-white">{mod.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{mod.desc}</p>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
