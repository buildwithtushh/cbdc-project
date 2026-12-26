import { motion } from 'framer-motion'
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Banknote,
  BookOpen,
  Building2,
  Cpu,
  GitBranch,
  Landmark,
  Network,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Volume2,
  Wallet,
} from 'lucide-react'
import type { AudioState } from '../hooks/useSpeechNarrator'
import type { ViewId } from '../types/cbdc'

interface OverviewViewProps {
  onNavigate: (view: ViewId) => void
  onOpenBlueprint: () => void
  audio: AudioState
}

const QUICK_STATS: { label: string; value: string; sub: string; color: string; target: ViewId }[] = [
  {
    label: 'Try Real Actions',
    value: '5 Wallet Flows',
    sub: 'Create · Load · Pay · Receive · Redeem',
    color: 'text-cyan-300',
    target: 'simulator',
  },
  {
    label: 'Digital Rupee Types',
    value: 'rCBDC · wCBDC',
    sub: 'Citizens & Shops vs Inter-Bank',
    color: 'text-emerald-300',
    target: 'architecture',
  },
  {
    label: '3 Core Pillars',
    value: 'RTSP · DTSP · NPCI',
    sub: 'Bank Brain · Note Vault · Umpire',
    color: 'text-amber-300',
    target: 'architecture',
  },
  {
    label: 'Built-in Voice & AI',
    value: 'Gemini Live',
    sub: 'Real natural voice + SRS Q&A & Quiz',
    color: 'text-indigo-300',
    target: 'gemini',
  },
]

const FOUR_STEPS = [
  {
    step: '1',
    title: 'Create & SIM-Lock',
    desc: 'Open your bank’s e₹ app, verify your real SIM card silently, and set a 6-digit Wallet PIN.',
    badge: 'Safe Setup',
    accent: 'border-cyan-500/35 bg-cyan-950/20 text-cyan-300',
    icon: Smartphone,
  },
  {
    step: '2',
    title: 'Load Cash (Bank → e₹)',
    desc: 'Move ₹500 from your savings account and get real numbered digital notes inside your phone.',
    badge: '1:1 Backed',
    accent: 'border-emerald-500/35 bg-emerald-950/20 text-emerald-300',
    icon: ArrowDownLeft,
  },
  {
    step: '3',
    title: 'Pay & Get Change',
    desc: 'Pay ₹120 using a ₹500 digital note — the shop gets ₹120 and you instantly get ₹380 change!',
    badge: 'Works on UPI QR',
    accent: 'border-amber-500/35 bg-amber-950/20 text-amber-300',
    icon: Banknote,
  },
  {
    step: '4',
    title: 'Redeem Anytime',
    desc: 'Move leftover digital notes straight back into your regular savings bank account in seconds.',
    badge: 'Zero Loss',
    accent: 'border-fuchsia-500/35 bg-fuchsia-950/20 text-fuchsia-300',
    icon: ArrowUpRight,
  },
]

const COMPARE_ROWS = [
  {
    question: 'What is it?',
    cash: 'Paper notes in your pocket',
    upi: 'Fast instruction to move bank balance',
    cbdc: 'Real digital RBI notes inside your phone wallet',
  },
  {
    question: 'Who issues it?',
    cash: 'RBI (Legal Tender)',
    upi: 'Your bank holds the deposit',
    cbdc: 'RBI (Legal Tender — zero bank risk)',
  },
  {
    question: 'How does change work?',
    cash: 'Shopkeeper returns paper notes',
    upi: 'Balance number simply subtracts',
    cbdc: 'Old ₹500 note splits → ₹120 + ₹380 automatically',
  },
  {
    question: 'Privacy',
    cash: 'High (no digital trail)',
    upi: 'Bank sees every transaction',
    cbdc: 'Anonymous wallet ID on shared ledger',
  },
]

const MODULES: { id: ViewId; badge: string; title: string; desc: string; icon: typeof Network; accent: string }[] = [
  {
    id: 'simulator',
    badge: 'Start Here',
    title: 'Live e₹ App Simulator',
    desc: 'Use a working phone wallet (Create, Load, Pay, Receive, Redeem) and watch every backend helper light up slowly in plain English.',
    icon: Wallet,
    accent: 'from-cyan-500/25 to-emerald-500/15 border-cyan-400/50 text-cyan-200',
  },
  {
    id: 'architecture',
    badge: 'Visual Map',
    title: 'Unified RTSP + DTSP + NPCI Map',
    desc: 'Explore the complete architecture diagram on one screen with zoomed nodes, live voice tour, rCBDC/wCBDC basics & UTXO splitter.',
    icon: Network,
    accent: 'from-blue-500/20 to-indigo-500/10 border-blue-500/35 text-blue-300',
  },
  {
    id: 'flows',
    badge: 'Deep Dive',
    title: 'End-to-End Flow Stories',
    desc: 'Walk through Vault Setup, Load, P2P, Merchant QR/UPI, Redemption, 4-Way Reconciliation & Disaster Recovery failover.',
    icon: GitBranch,
    accent: 'from-amber-500/20 to-orange-500/10 border-amber-500/35 text-amber-300',
  },
  {
    id: 'infrastructure',
    badge: 'For Engineers',
    title: 'Servers, Ports & Sizing',
    desc: 'Need technical specs? Inspect PR/DR/UAT VM counts (268 vCPU), SAN storage tiers, OpenShift setup & firewall ports.',
    icon: Cpu,
    accent: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/35 text-emerald-300',
  },
  {
    id: 'compliance',
    badge: 'Governance',
    title: 'RBI Rules & SRS Exceptions',
    desc: 'Track RBI/NPCI/DPDP readiness gates plus real OpenShift workarounds for MariaDB, KeyDB, RabbitMQ & Redis.',
    icon: ShieldCheck,
    accent: 'from-rose-500/20 to-pink-500/10 border-rose-500/35 text-rose-300',
  },
  {
    id: 'gemini',
    badge: 'AI Tutor',
    title: 'Ask Gemini AI & Quiz',
    desc: 'Ask anything in simple words, practice interview answers with Gemini, or test yourself with the built-in 18-question quiz.',
    icon: Sparkles,
    accent: 'from-indigo-500/20 to-cyan-500/10 border-indigo-500/35 text-indigo-300',
  },
]

export function OverviewView({ onNavigate, onOpenBlueprint, audio }: OverviewViewProps) {
  const playIntro = () => {
    audio.speak(
      'How India’s Digital Rupee Works',
      'Welcome! India’s Digital Rupee, or e-Rupee, is simply real R B I cash inside your phone wallet. R B I creates the digital notes. N P C I acts as the trusted national umpire connecting every bank. Your bank runs two helpers: R T S P handles your app and rules, and D T S P protects the digital note vault. Tap Try Live Phone Simulator to load money, scan a Q R code, pay, and watch every step happen slowly in simple words.',
    )
  }

  return (
    <div className="space-y-5 pb-24 lg:pb-16">
      {/* ================= HERO: CRYSTAL-CLEAR CBDC EXPLANATION ================= */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-slate-700/70 bg-gradient-to-br from-[#0b1730] via-[#0a1428] to-[#081c24] p-5 sm:p-8"
      >
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-300 sm:text-xs">
              <Banknote className="h-3.5 w-3.5 shrink-0" />
              <span>Start Here · Learn Digital Rupee (e₹) in Simple Words</span>
            </div>

            <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
              Understand{' '}
              <span className="bg-gradient-to-r from-cyan-300 via-emerald-300 to-amber-300 bg-clip-text text-transparent">
                How Digital Rupee (e₹)
              </span>{' '}
              Actually Works
            </h1>

            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Think of <strong className="text-white">e₹ (CBDC)</strong> as <strong className="text-emerald-200">real RBI cash inside your phone</strong> — not a bank balance promise, not crypto. Load digital notes, pay any shop or UPI QR, get instant change, and watch{' '}
              <strong className="text-amber-200">RTSP</strong>, <strong className="text-cyan-200">DTSP</strong> &amp;{' '}
              <strong className="text-emerald-200">NPCI</strong> work together step by step.
            </p>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                onClick={() => onNavigate('simulator')}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg shadow-cyan-500/25 transition hover:brightness-110 sm:text-sm"
              >
                <Wallet className="h-4 w-4" />
                Try Live e₹ Phone Simulator
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => onNavigate('architecture')}
                className="inline-flex items-center gap-2 rounded-xl border border-blue-500/40 bg-blue-500/15 px-3.5 py-2.5 text-xs font-semibold text-blue-200 transition hover:bg-blue-500/25 sm:text-sm"
              >
                <Network className="h-4 w-4" />
                See Full Diagram
              </button>
              <button
                onClick={playIntro}
                className="inline-flex items-center gap-2 rounded-xl border border-amber-500/45 bg-amber-500/15 px-3.5 py-2.5 text-xs font-semibold text-amber-100 transition hover:bg-amber-500/25 sm:text-sm"
              >
                <Volume2 className="h-4 w-4 text-amber-300" />
                Hear 30s Summary
              </button>
            </div>
          </div>

          {/* Right: Simple "Who Does What?" Card */}
          <div className="w-full max-w-sm rounded-2xl border border-slate-700/80 bg-slate-900/85 p-4 backdrop-blur-md">
            <div className="mb-3 flex items-center justify-between text-xs font-bold text-slate-200">
              <span>Who Does What? (4 Simple Roles)</span>
              <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] text-emerald-300">Easy Map</span>
            </div>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 text-amber-300">
                  <Landmark className="h-4 w-4" />
                </div>
                <div>
                  <div className="font-bold text-white">RBI (Central Bank)</div>
                  <div className="text-[11px] text-amber-100/85">Prints real digital ₹ notes (official legal tender).</div>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <div className="font-bold text-white">NPCI (National Umpire)</div>
                  <div className="text-[11px] text-emerald-100/85">Connects all banks &amp; locks payments so nobody cheats.</div>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-300">
                  <Building2 className="h-4 w-4" />
                </div>
                <div>
                  <div className="font-bold text-white">Your Bank (RTSP + DTSP)</div>
                  <div className="text-[11px] text-cyan-100/85">
                    <strong>RTSP</strong> runs your app &amp; rules · <strong>DTSP</strong> guards your digital note vault.
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-300">
                  <Smartphone className="h-4 w-4" />
                </div>
                <div>
                  <div className="font-bold text-white">You &amp; Shopkeepers</div>
                  <div className="text-[11px] text-indigo-100/85">Load e₹, scan any QR, pay instantly &amp; get exact change.</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* ================= 4 RELEVANT LEARNING HIGHLIGHTS (CLICKABLE) ================= */}
      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {QUICK_STATS.map((item, i) => (
          <motion.button
            key={item.label}
            type="button"
            onClick={() => onNavigate(item.target)}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.04 * i }}
            className="glass-card glass-card-hover group rounded-2xl p-4 text-left"
          >
            <div className="flex items-center justify-between text-xs font-medium text-slate-400">
              <span>{item.label}</span>
              <ArrowRight className="h-3.5 w-3.5 text-slate-600 transition group-hover:translate-x-0.5 group-hover:text-cyan-300" />
            </div>
            <div className={`mt-1.5 text-xl font-extrabold tracking-tight sm:text-2xl ${item.color}`}>
              {item.value}
            </div>
            <div className="mt-1 text-xs text-slate-400">{item.sub}</div>
          </motion.button>
        ))}
      </div>

      {/* ================= HOW IT WORKS IN 4 SIMPLE STEPS ================= */}
      <section className="glass-card rounded-2xl p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-white">How a Customer Uses e₹ in 4 Simple Steps</h2>
            <p className="text-xs text-slate-400">
              No banking jargon — here is the complete lifecycle from opening the app to paying a chai shop
            </p>
          </div>
          <button
            onClick={() => onNavigate('simulator')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-bold text-cyan-200 hover:bg-cyan-500/25"
          >
            Try It Yourself
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {FOUR_STEPS.map((st) => {
            const Icon = st.icon
            return (
              <div key={st.step} className={`rounded-2xl border p-4 ${st.accent}`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-black/40 text-xs font-black text-white">
                      {st.step}
                    </span>
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="rounded-full bg-black/35 px-2 py-0.5 text-[9px] font-bold uppercase text-white/90">
                    {st.badge}
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-extrabold text-white">{st.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">{st.desc}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* ================= SIMPLE JOURNEY STRIP: PHONE -> NPCI ================= */}
      <section className="glass-card rounded-2xl p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-white">What Happens Behind Your Phone in 2 Seconds</h2>
            <p className="text-xs text-slate-400">
              Every single tap travels safely through these 6 stations before your phone rings “Payment Done!”
            </p>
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
              Simple Glossary
            </button>
          </div>
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="flex min-w-[780px] items-center justify-between gap-2">
            {[
              { title: '1. Your Phone', sub: 'e₹ App & SIM Lock', tag: 'You tap Pay', color: 'border-indigo-500/50 bg-indigo-500/10 text-indigo-200' },
              { title: '2. Front Gate', sub: 'Security Guard (WAF)', tag: 'Blocks hackers', color: 'border-rose-500/45 bg-rose-500/10 text-rose-200' },
              { title: '3. Bank Brain', sub: 'RTSP + Signature Safe', tag: 'Checks PIN & limits', color: 'border-amber-500/50 bg-amber-500/10 text-amber-200' },
              { title: '4. Note Clerk', sub: 'TPU & Message Belt', tag: 'Picks exact notes', color: 'border-orange-500/50 bg-orange-500/10 text-orange-200' },
              { title: '5. Note Vault', sub: 'DTSP (5 Checkers)', tag: 'Prevents fake money', color: 'border-cyan-500/50 bg-cyan-500/10 text-cyan-200' },
              { title: '6. NPCI Umpire', sub: 'Connects All Banks', tag: 'Final & Permanent!', color: 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200' },
            ].map((node, idx, arr) => (
              <div key={node.title} className="flex flex-1 items-center gap-2">
                <div className={`flex-1 rounded-xl border p-3 text-center ${node.color}`}>
                  <div className="text-xs font-bold text-white">{node.title}</div>
                  <div className="mt-0.5 text-[11px] opacity-85">{node.sub}</div>
                  <div className="mt-2 inline-block rounded-full bg-black/35 px-2 py-0.5 text-[10px] font-semibold">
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

      {/* ================= QUICK COMPARISON: PAPER CASH vs UPI vs e₹ ================= */}
      <section className="glass-card overflow-hidden rounded-2xl">
        <div className="border-b border-slate-800 px-5 py-3.5">
          <h2 className="text-base font-extrabold text-white">Paper Cash vs UPI vs Digital Rupee (e₹)</h2>
          <p className="text-xs text-slate-400">
            The easiest 10-second way to explain CBDC to anyone (or in an interview!)
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/70 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                <th className="px-5 py-2.5">Question</th>
                <th className="px-4 py-2.5">Paper Cash</th>
                <th className="px-4 py-2.5">UPI</th>
                <th className="px-5 py-2.5 text-emerald-300">Digital Rupee (e₹)</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE_ROWS.map((row) => (
                <tr key={row.question} className="border-b border-slate-800/60 last:border-0">
                  <td className="px-5 py-3 font-bold text-white">{row.question}</td>
                  <td className="px-4 py-3 text-slate-300">{row.cash}</td>
                  <td className="px-4 py-3 text-slate-300">{row.upi}</td>
                  <td className="bg-emerald-500/5 px-5 py-3 font-semibold text-emerald-200">{row.cbdc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ================= CLEAN LEARNING LAUNCHPAD GRID ================= */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Where Do You Want to Go Next?</h2>
          <span className="text-[11px] text-slate-500">Recommended: Start with Live e₹ App Simulator</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {MODULES.map((mod) => {
            const Icon = mod.icon
            return (
              <button
                key={mod.id}
                onClick={() => onNavigate(mod.id)}
                className="glass-card glass-card-hover group flex flex-col rounded-2xl p-5 text-left"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl border bg-gradient-to-br ${mod.accent}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 text-[10px] font-bold text-slate-300">
                      {mod.badge}
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-500 transition group-hover:translate-x-1 group-hover:text-cyan-300" />
                  </div>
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
