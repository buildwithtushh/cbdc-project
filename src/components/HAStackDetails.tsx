import { useState } from 'react'
import {
  ArrowRight,
  Cable,
  CheckCircle2,
  Cpu,
  Database,
  Layers,
  Network,
  Search,
  Server,
  ShieldCheck,
  Volume2,
} from 'lucide-react'
import {
  DTSP_CLUSTER_APPS,
  DTSP_HA_FLOW_STEPS,
  DTSP_MONITORING_APPS,
  MASTER_CONNECTIONS,
  MASTER_E2E_FLOW,
  RTSP_COMPONENT_APPS,
  RTSP_HA_FLOW_STEPS,
  type HAFlowStep,
  type MasterConnectionRow,
} from '../data/haArchitectureData'
import type { AudioState } from '../hooks/useSpeechNarrator'
import { CBDCFundamentalsSection } from './CBDCFundamentalsSection'

interface HAStackDetailsProps {
  audio: AudioState
  onFocusCanvas: (mode: 'unified' | 'rtsp-ha' | 'dtsp-ha') => void
}

const ZONE_CHIP: Record<HAFlowStep['zone'], string> = {
  DMZ: 'bg-slate-600/35 text-slate-200 border-slate-500/40',
  RTSP: 'bg-amber-500/20 text-amber-200 border-amber-500/40',
  APP: 'bg-cyan-500/20 text-cyan-200 border-cyan-500/40',
  DB: 'bg-blue-500/20 text-blue-200 border-blue-500/40',
  HSM: 'bg-rose-500/20 text-rose-200 border-rose-500/40',
  NPCI: 'bg-emerald-500/20 text-emerald-200 border-emerald-500/40',
  MONITORING: 'bg-teal-500/20 text-teal-200 border-teal-500/40',
}

const DOMAIN_BADGE: Record<MasterConnectionRow['domain'], string> = {
  RTSP: 'bg-amber-500/20 text-amber-200 border-amber-500/40',
  'RTSP ↔ DTSP': 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-500/40',
  'DTSP ↔ NPCI': 'bg-emerald-500/20 text-emerald-200 border-emerald-500/40',
  'DTSP Internal': 'bg-blue-500/20 text-blue-200 border-blue-500/40',
  Observability: 'bg-teal-500/20 text-teal-200 border-teal-500/40',
}

const RTSP_ZONES_SUMMARY = [
  { title: 'DMZ & Perimeter', badge: 'Public Edge', color: 'border-rose-500/35 bg-rose-500/10', items: ['Customer (iOS Swift) & Merchant (Android Kotlin/Java)', 'Bank WAF (:443) — DDoS / OWASP inspection', 'NGINX / LB (1) Active + Passive VIP (:8443)', 'NPCINET private link to NPCI (:443, :7443)'] },
  { title: 'App Gateway & Cache', badge: 'HA Pair', color: 'border-cyan-500/35 bg-cyan-500/10', items: ['App Gateway 1 & 2 (:40080) — Java 25, SpringBoot 3', 'Shared REDIS Cluster (:6379) via Redisson 3.25.0', 'NGINX / LB (2) Active + Passive VIP (:8080/8443)'] },
  { title: 'Core RTSP, MINT & HSM', badge: 'Core Engine', color: 'border-amber-500/35 bg-amber-500/10', items: ['RTSP 1 & 2 (:10001/10002) — Java 11, JPOS 2.2.10, Jetty', 'MINT 1 & 2 (:40010) — Denomination Vault Inventory', 'RTSP & MINT DB (:9012) — Shared HA RDBMS', 'HSM (PKCS#11) — Hardware Signing Root'] },
  { title: 'Portals, BIG & Sub-Systems', badge: 'Bank Core', color: 'border-indigo-500/35 bg-indigo-500/10', items: ['NGINX / LB (3) VIP (:8080/8443) ← Bank Ops User', 'Admin & Merchant Portals 1/2 (:8443) — Java 21, Tomcat 11', 'BIG 1 & 2 (:20001) — Java 25, JPOS 3.0.0, Q Rest', 'Bank Middleware ↔ CBS · UPI · DCMS · Push/Pull SMS (VMN)'] },
]

const DTSP_ZONES_SUMMARY = [
  { title: 'NPCI Datacenter Core', badge: 'Sovereign', color: 'border-emerald-500/35 bg-emerald-500/10', items: ['PSO (:443, :7443) ↔ Bank A RTSP', 'Platform Node (:30020–30021) — Vault Creation & APIs', 'Root CA (:30000) & TLS CA (:30001) — PKI Trust', 'Ordering Service Nodes (:30013–30020) — Raft Quorum'] },
  { title: '5-Peer Fabric Cluster', badge: 'Bank A', color: 'border-cyan-500/35 bg-cyan-500/10', items: ['ICA-BANKA (:30000–30001) — Intermediate CA', 'PEER0, PEER1, PEER2, PEER3, PEER4-BANKA', 'P2P Anchor Peer gossip: Ports 30002–30012', 'Raft Orderer block delivery: Ports 30013–30020'] },
  { title: 'App, Data & Security', badge: 'Rancher K8s', color: 'border-blue-500/35 bg-blue-500/10', items: ['Identity Services · Backend API · TPU · Event Services · Frontend', 'MariaDB Cluster (DC/Rack aware) & KeyDB Cluster', 'Kafka Cluster (FeedToken Stream) & RabbitMQ Cluster', 'CouchDB (→ YugabyteDB after Blaze migration) · HSM · NeuVector'] },
  { title: 'Observability & Federation', badge: '24/7 SLA', color: 'border-teal-500/35 bg-teal-500/10', items: ['FluentBit log collector → Elasticsearch → Kibana', 'node_exporter → Prometheus + Thanos → Grafana', 'Elastic Uptime availability push (:30022, 30023, 30024)', 'NPCI Federated Prometheus Scrape (:30025–30028)'] },
]

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export function HAStackDetails({ audio, onFocusCanvas }: HAStackDetailsProps) {
  const [appSearch, setAppSearch] = useState('')
  const [selectedComp, setSelectedComp] = useState<string>('ALL')
  const [connFilter, setConnFilter] = useState<'ALL' | MasterConnectionRow['domain']>('ALL')

  const components = ['ALL', ...Array.from(new Set(RTSP_COMPONENT_APPS.map((r) => r.component)))]
  const q = appSearch.trim().toLowerCase()
  const filteredApps = RTSP_COMPONENT_APPS.filter((row) => {
    const matchComp = selectedComp === 'ALL' || row.component === selectedComp
    const matchQ =
      !q ||
      row.component.toLowerCase().includes(q) ||
      row.application.toLowerCase().includes(q) ||
      row.role.toLowerCase().includes(q) ||
      row.type.toLowerCase().includes(q)
    return matchComp && matchQ
  })

  const filteredConns =
    connFilter === 'ALL' ? MASTER_CONNECTIONS : MASTER_CONNECTIONS.filter((c) => c.domain === connFilter)

  return (
    <div className="space-y-8">
      {/* Quick Section Jump Bar */}
      <div className="glass-card no-scrollbar flex items-center gap-2 overflow-x-auto rounded-2xl p-2">
        <span className="shrink-0 px-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
          Jump to Section:
        </span>
        {[
          { id: 'sec-fundamentals', label: '0. rCBDC / wCBDC / UTXO' },
          { id: 'sec-e2e-flow', label: '1. End-to-End Flow' },
          { id: 'sec-rtsp-ha', label: '2. RTSP HA & Stack (30)' },
          { id: 'sec-dtsp-ha', label: '3. DTSP HA & Cluster' },
          { id: 'sec-conn-matrix', label: '4. Connections & Ports' },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => scrollToSection(item.id)}
            className="shrink-0 rounded-xl border border-slate-700/80 bg-slate-900/90 px-3 py-1.5 text-[11px] font-bold text-slate-200 transition hover:border-cyan-500/50 hover:text-cyan-200"
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* SECTION 0: SIMPLE FOUNDATION — rCBDC vs wCBDC, UTXO & PAY/RECEIVE */}
      <CBDCFundamentalsSection />

      {/* SECTION 1: COMPLETE END-TO-END FLOW (CUSTOMER -> RTSP -> DTSP -> NPCI) */}
      <section id="sec-e2e-flow" className="glass-card scroll-mt-24 rounded-2xl p-4 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
              Section 1 · Full Working Flow
            </div>
            <h2 className="mt-1.5 flex items-center gap-2 text-lg font-extrabold text-white">
              <Layers className="h-5 w-5 text-cyan-400" />
              How Customer → RTSP → DTSP → NPCI Works End-to-End
            </h2>
            <p className="text-xs text-slate-400">
              Complete 10-step transaction, token-feed, blockchain consensus, and SLA telemetry journey across both HA stacks on one page
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => onFocusCanvas('unified')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
            >
              <Network className="h-3.5 w-3.5" />
              Focus Unified Map
            </button>
            <button
              onClick={() =>
                audio.speak(
                  'Complete CBDC RTSP and DTSP End-to-End Flow',
                  MASTER_E2E_FLOW.map((s) => `Step ${s.step}, ${s.title}. ${s.summary}`).join(' '),
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
            >
              <Volume2 className="h-3.5 w-3.5" />
              Listen All 10 Steps
            </button>
          </div>
        </div>

        {/* Visual Single-Line Connection Ribbon */}
        <div className="no-scrollbar mb-5 flex items-center gap-1.5 overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-[11px] font-bold">
          {[
            { label: 'App (iOS/Android)', cls: 'bg-cyan-500/20 text-cyan-200 border-cyan-500/40' },
            { label: 'WAF :443 → LB(1)', cls: 'bg-rose-500/20 text-rose-200 border-rose-500/40' },
            { label: 'AppGW + Redis', cls: 'bg-blue-500/20 text-blue-200 border-blue-500/40' },
            { label: 'LB(2) → RTSP 1/2 + HSM', cls: 'bg-amber-500/20 text-amber-200 border-amber-500/40' },
            { label: 'BIG → CBS/UPI/SMS', cls: 'bg-indigo-500/20 text-indigo-200 border-indigo-500/40' },
            { label: 'TPU / Kafka Bridge', cls: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-500/40' },
            { label: 'PEER0–PEER4 + Orderer', cls: 'bg-sky-500/20 text-sky-200 border-sky-500/40' },
            { label: 'NPCI PSO & Central Mon', cls: 'bg-emerald-500/20 text-emerald-200 border-emerald-500/40' },
          ].map((pill, i, arr) => (
            <div key={pill.label} className="flex shrink-0 items-center gap-1.5">
              <span className={`rounded-lg border px-2.5 py-1 whitespace-nowrap ${pill.cls}`}>{pill.label}</span>
              {i < arr.length - 1 && <ArrowRight className="h-3.5 w-3.5 text-slate-500" />}
            </div>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {MASTER_E2E_FLOW.map((step) => (
            <div
              key={step.step}
              className="flex flex-col rounded-xl border border-slate-800 bg-slate-900/75 p-3.5 transition hover:border-cyan-500/40"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-cyan-500/20 text-[11px] font-extrabold text-cyan-300">
                  {step.step}
                </span>
                <span className={`rounded-md border px-1.5 py-0.5 text-[9px] font-bold uppercase ${ZONE_CHIP[step.zone]}`}>
                  {step.zone}
                </span>
              </div>
              <div className="mt-2.5 text-xs font-extrabold text-white">{step.title}</div>
              <div className="mt-1 font-mono text-[10px] font-semibold text-cyan-300">{step.path}</div>
              {step.ports && (
                <div className="mt-1.5 inline-flex w-fit rounded bg-black/45 px-1.5 py-0.5 font-mono text-[9px] text-amber-300">
                  {step.ports}
                </div>
              )}
              <p className="mt-2 text-[11px] leading-relaxed text-slate-300">{step.summary}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 2: COMPLETE RTSP — MULTI-NODE HA & APPLICATIONS TABLE */}
      <section id="sec-rtsp-ha" className="glass-card scroll-mt-24 space-y-6 rounded-2xl p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
              Section 2 · RTSP (Pages 2 & 3 of HA PDF)
            </div>
            <h2 className="mt-1.5 flex items-center gap-2 text-lg font-extrabold text-white">
              <Server className="h-5 w-5 text-amber-400" />
              RTSP — Multi-Node HA Architecture & Applications
            </h2>
            <p className="text-xs text-slate-400">
              Customer-facing Retail Token Service Provider: 3 Active/Passive NGINX VIP pairs, BIG 1/2, MINT 1/2, RTSP 1/2, AppGW 1/2, Redis, HSM & 30 Opensource components
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => onFocusCanvas('rtsp-ha')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
            >
              <Network className="h-3.5 w-3.5" />
              Zoom RTSP Canvas
            </button>
            <button
              onClick={() =>
                audio.speak(
                  'RTSP HA Architecture Walkthrough',
                  RTSP_HA_FLOW_STEPS.map((s) => `Step ${s.step}, ${s.title}. ${s.summary}`).join(' '),
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-amber-500/40"
            >
              <Volume2 className="h-3.5 w-3.5 text-amber-400" />
              Audio Guide
            </button>
          </div>
        </div>

        {/* Zone-by-Zone Cards */}
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {RTSP_ZONES_SUMMARY.map((z) => (
            <div key={z.title} className={`rounded-xl border p-3.5 ${z.color}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-white">{z.title}</span>
                <span className="rounded bg-black/35 px-1.5 py-0.5 text-[9px] font-bold uppercase text-slate-200">{z.badge}</span>
              </div>
              <ul className="mt-2 space-y-1 text-[11px] text-slate-200">
                {z.items.map((it) => (
                  <li key={it}>• {it}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* RTSP 8-Step Flow */}
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {RTSP_HA_FLOW_STEPS.map((step) => (
            <div key={step.step} className="rounded-xl border border-slate-800 bg-slate-900/75 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-amber-500/20 text-[10px] font-extrabold text-amber-300">
                  {step.step}
                </span>
                {step.ports && <span className="font-mono text-[10px] text-amber-300">{step.ports}</span>}
              </div>
              <div className="mt-1.5 text-xs font-bold text-white">{step.title}</div>
              <div className="mt-0.5 font-mono text-[10px] text-cyan-300">{step.path}</div>
              <p className="mt-1.5 text-[11px] text-slate-300">{step.summary}</p>
            </div>
          ))}
        </div>

        {/* RTSP Opensource Component Matrix (Page 3) */}
        <div className="space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-white">
              <Cpu className="h-4 w-4 text-cyan-400" />
              RTSP — Applications Used for Every Component ({RTSP_COMPONENT_APPS.length} entries · All Opensource)
            </h3>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                value={appSearch}
                onChange={(e) => setAppSearch(e.target.value)}
                placeholder="Search Java, JPOS, Redis..."
                className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap">
            {components.map((comp) => (
              <button
                key={comp}
                onClick={() => setSelectedComp(comp)}
                className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                  selectedComp === comp
                    ? 'border-cyan-500/50 bg-cyan-500/20 text-cyan-200'
                    : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-white'
                }`}
              >
                {comp}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="bg-slate-900/95 text-[10px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-3.5 py-2.5">Component</th>
                  <th className="px-3.5 py-2.5">Application / Version</th>
                  <th className="px-3.5 py-2.5">Type</th>
                  <th className="px-3.5 py-2.5">License</th>
                  <th className="px-3.5 py-2.5">Role in RTSP HA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredApps.map((row, idx) => (
                  <tr key={`${row.component}-${row.application}-${idx}`} className="bg-[#081021]/60 hover:bg-slate-800/45">
                    <td className="px-3.5 py-2 font-bold text-white whitespace-nowrap">{row.component}</td>
                    <td className="px-3.5 py-2 font-mono text-cyan-300 whitespace-nowrap">{row.application}</td>
                    <td className="px-3.5 py-2">
                      <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-200">
                        {row.type}
                      </span>
                    </td>
                    <td className="px-3.5 py-2">
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" />
                        {row.license}
                      </span>
                    </td>
                    <td className="px-3.5 py-2 text-slate-300">{row.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* SECTION 3: COMPLETE DTSP — MULTI-NODE HA & CLUSTER APPS (ALWAYS VISIBLE!) */}
      <section id="sec-dtsp-ha" className="glass-card scroll-mt-24 space-y-6 rounded-2xl p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
              Section 3 · DTSP (Pages 4 & 5 of HA PDF)
            </div>
            <h2 className="mt-1.5 flex items-center gap-2 text-lg font-extrabold text-white">
              <Database className="h-5 w-5 text-emerald-400" />
              DTSP — Multi-Node HA Architecture & Applications in the Cluster
            </h2>
            <p className="text-xs text-slate-400">
              Distributed Token Service Provider: 5 explicit Fabric Peers (PEER0–PEER4-BANKA), Rancher K8s, split Orderer/P2P ports, CouchDB→YugabyteDB, Thanos & NeuVector
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => onFocusCanvas('dtsp-ha')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
            >
              <Network className="h-3.5 w-3.5" />
              Zoom DTSP Canvas
            </button>
            <button
              onClick={() =>
                audio.speak(
                  'DTSP HA Architecture Walkthrough',
                  DTSP_HA_FLOW_STEPS.map((s) => `Step ${s.step}, ${s.title}. ${s.summary}`).join(' '),
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-emerald-500/40"
            >
              <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
              Audio Guide
            </button>
          </div>
        </div>

        {/* DTSP Zone-by-Zone Cards */}
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {DTSP_ZONES_SUMMARY.map((z) => (
            <div key={z.title} className={`rounded-xl border p-3.5 ${z.color}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-white">{z.title}</span>
                <span className="rounded bg-black/35 px-1.5 py-0.5 text-[9px] font-bold uppercase text-slate-200">{z.badge}</span>
              </div>
              <ul className="mt-2 space-y-1 text-[11px] text-slate-200">
                {z.items.map((it) => (
                  <li key={it}>• {it}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* DTSP 7-Step Flow */}
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {DTSP_HA_FLOW_STEPS.map((step) => (
            <div key={step.step} className="rounded-xl border border-slate-800 bg-slate-900/75 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-emerald-500/20 text-[10px] font-extrabold text-emerald-300">
                  {step.step}
                </span>
                {step.ports && <span className="font-mono text-[10px] text-emerald-300">{step.ports}</span>}
              </div>
              <div className="mt-1.5 text-xs font-bold text-white">{step.title}</div>
              <div className="mt-0.5 font-mono text-[10px] text-cyan-300">{step.path}</div>
              <p className="mt-1.5 text-[11px] text-slate-300">{step.summary}</p>
            </div>
          ))}
        </div>

        {/* Both Page 5 Tables Side-by-Side */}
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-[#081021]/80 p-4">
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-white">
              <Database className="h-4 w-4 text-blue-400" />
              Open-Source Applications in the DTSP Cluster
            </h3>
            <div className="mt-3 space-y-2.5">
              {DTSP_CLUSTER_APPS.map((app) => (
                <div key={app.name} className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white">{app.name}</span>
                    <span className="rounded bg-blue-500/15 px-2 py-0.5 text-[10px] font-bold text-blue-300">Open-Source</span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-300">{app.role}</p>
                  {app.note && (
                    <div className="mt-1.5 rounded-lg border border-amber-500/35 bg-amber-500/10 px-2 py-1 text-[10px] font-semibold text-amber-200">
                      Roadmap: {app.note}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-slate-800 bg-[#081021]/80 p-4">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-white">
                <ShieldCheck className="h-4 w-4 text-teal-400" />
                Monitoring & Security Components
              </h3>
              <div className="mt-3 space-y-2.5">
                {DTSP_MONITORING_APPS.map((app) => (
                  <div key={app.name} className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white">{app.name}</span>
                      <span className="rounded bg-teal-500/15 px-2 py-0.5 text-[10px] font-bold text-teal-300">
                        {app.name === 'NeuVector' ? 'Security' : 'Observability'}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-300">{app.role}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3.5 text-xs">
              <div className="font-bold text-emerald-200">Key Upgrades vs Legacy SRS v1.4 Diagram</div>
              <ul className="mt-1.5 space-y-1 text-[11px] text-slate-200">
                <li>• Explicit <strong>5 Peer nodes</strong> (<code className="text-cyan-300">PEER0–PEER4-BANKA</code>) instead of 1 combined node</li>
                <li>• Split firewall ports: P2P Anchor gossip <strong>30002–30012</strong> vs Raft Orderer <strong>30013–30020</strong></li>
                <li>• <strong>Elastic Uptime</strong> expanded to <strong>30022, 30023, 30024</strong></li>
                <li>• Added <strong>FluentBit</strong>, <strong>node_exporter</strong>, <strong>Thanos</strong> & <strong>NeuVector</strong></li>
                <li>• <strong>CouchDB</strong> → planned migration to <strong>YugabyteDB</strong> after Blaze DLT upgrade</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: MASTER CONNECTIONS & PORT MATRIX */}
      <section id="sec-conn-matrix" className="glass-card scroll-mt-24 space-y-4 rounded-2xl p-4 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-fuchsia-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-fuchsia-300">
              Section 4 · Complete Connection Map
            </div>
            <h2 className="mt-1.5 flex items-center gap-2 text-lg font-extrabold text-white">
              <Cable className="h-5 w-5 text-fuchsia-400" />
              Master RTSP ↔ DTSP ↔ NPCI Connections & Ports Matrix
            </h2>
          </div>
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto sm:flex-wrap">
            {(['ALL', 'RTSP', 'RTSP ↔ DTSP', 'DTSP ↔ NPCI', 'DTSP Internal', 'Observability'] as const).map((d) => (
              <button
                key={d}
                onClick={() => setConnFilter(d)}
                className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                  connFilter === d
                    ? 'border-cyan-500/50 bg-cyan-500/20 text-cyan-200'
                    : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-white'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full min-w-[740px] text-left text-xs">
            <thead className="bg-slate-900/95 text-[10px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-3.5 py-2.5">Domain</th>
                <th className="px-3.5 py-2.5">Source</th>
                <th className="px-3.5 py-2.5">Destination</th>
                <th className="px-3.5 py-2.5">Port(s)</th>
                <th className="px-3.5 py-2.5">Protocol</th>
                <th className="px-3.5 py-2.5">Purpose</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filteredConns.map((c, idx) => (
                <tr key={`${c.source}-${c.destination}-${idx}`} className="bg-[#081021]/60 hover:bg-slate-800/45">
                  <td className="px-3.5 py-2 whitespace-nowrap">
                    <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${DOMAIN_BADGE[c.domain]}`}>
                      {c.domain}
                    </span>
                  </td>
                  <td className="px-3.5 py-2 font-bold text-white whitespace-nowrap">{c.source}</td>
                  <td className="px-3.5 py-2 font-semibold text-cyan-200 whitespace-nowrap">{c.destination}</td>
                  <td className="px-3.5 py-2 font-mono text-amber-300 whitespace-nowrap">{c.ports}</td>
                  <td className="px-3.5 py-2 text-slate-300 whitespace-nowrap">{c.protocol}</td>
                  <td className="px-3.5 py-2 text-slate-300">{c.purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
