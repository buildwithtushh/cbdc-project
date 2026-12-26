import { useState } from 'react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { Check, Copy, HardDrive, Lightbulb, Network, Search, Shield } from 'lucide-react'
import {
  COMPONENT_SIZING,
  DC_PROD_VMS,
  K8S_INSTALL_STEPS,
  PORT_RULES,
  SAN_STORAGE,
  SAN_TYPE_CHART,
  UAT_VMS,
} from '../data/infrastructureData'

export function InfrastructureView() {
  const [tab, setTab] = useState<'overview' | 'vms' | 'ports' | 'components'>('overview')
  const [vmEnv, setVmEnv] = useState<'PROD' | 'DR' | 'UAT'>('PROD')
  const [portSearch, setPortSearch] = useState('')
  const [copiedRule, setCopiedRule] = useState<string | null>(null)

  const vms = vmEnv === 'UAT' ? UAT_VMS : DC_PROD_VMS
  const totalVcpu = vms.reduce((s, r) => s + r.vcpu, 0)
  const totalRam = vms.reduce((s, r) => s + r.memoryGb, 0)
  const totalDisk = vms.reduce((s, r) => s + r.storageGb, 0)

  const filteredPorts = PORT_RULES.filter(
    (p) =>
      p.component.toLowerCase().includes(portSearch.toLowerCase()) ||
      p.ports.toLowerCase().includes(portSearch.toLowerCase()) ||
      p.purpose.toLowerCase().includes(portSearch.toLowerCase()),
  )

  const copyCmd = (cmd: string) => {
    navigator.clipboard.writeText(cmd)
    setCopiedRule(cmd)
    setTimeout(() => setCopiedRule(null), 1500)
  }

  return (
    <div className="space-y-5 pb-20">
      {/* Sub-navigation Tabs */}
      <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'overview', label: 'Key Points & Install Steps' },
            { id: 'vms', label: 'VM Sizing & SAN Storage' },
            { id: 'ports', label: 'Port & Firewall Matrix' },
            { id: 'components', label: 'Tech Stack & Zones' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                tab === t.id
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40'
                  : 'border border-transparent text-slate-400 hover:bg-slate-800/70 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="text-[11px] font-medium text-amber-300">
          Sizing is bare minimum · PR &amp; DR require ×2 identical nodes
        </div>
      </div>

      {/* TAB 1: KEY POINTS & K8S INSTALL */}
      {tab === 'overview' && (
        <div className="space-y-5">
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Highlighted Key Points to Remember */}
            <div className="glass-card rounded-2xl p-5 lg:col-span-7">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-extrabold text-white">Key Points to Remember — Sizing &amp; Setup</h3>
                  <p className="text-xs text-slate-400">Clean summary instead of charts — quick facts to revise</p>
                </div>
                <Lightbulb className="h-4 w-4 text-amber-400" />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="key-point-card rounded-xl border border-cyan-500/35 bg-cyan-500/10 p-3.5">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-300">
                    1. Dual-Site Required (×2)
                  </div>
                  <div className="mt-1 text-lg font-extrabold text-white">PR + DR Identical</div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    Every bank runs <strong>2 identical OpenShift sites</strong> — Primary Production (PR) and Disaster Recovery (DR).
                  </p>
                </div>

                <div className="key-point-card rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3.5">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
                    2. Per-Site PROD / DR Compute
                  </div>
                  <div className="mt-1 text-lg font-extrabold text-white">268 vCPU · 1,456 GB RAM</div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    13 VMs per site (1 Bastion, 3 Master, 3 Infra, 6 Retail Workers) + <strong>4,350 GB OS Disk</strong>.
                  </p>
                </div>

                <div className="key-point-card rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
                    3. UAT (Non-Prod) Starts Smaller
                  </div>
                  <div className="mt-1 text-lg font-extrabold text-white">120 vCPU · 704 GB RAM</div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    9 VMs (+ temporary bootstrap server). App PV can start at <strong>2 TB</strong> instead of 5 TB.
                  </p>
                </div>

                <div className="key-point-card rounded-xl border border-rose-500/35 bg-rose-500/10 p-3.5">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-rose-300">
                    4. Bank Responsibilities
                  </div>
                  <div className="mt-1 text-lg font-extrabold text-white">Audit · Infra · Upgrades</div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    Source code audit, hardware upgrades for higher TPS, and extra OpenShift licenses belong to the <strong>Bank</strong>.
                  </p>
                </div>
              </div>
            </div>

            {/* Recharts SAN Storage Breakdown */}
            <div className="glass-card rounded-2xl p-5 lg:col-span-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white">SAN Storage Breakdown (Per Site)</h3>
                  <p className="text-xs text-slate-400">12.5 TB Total across Block, File & Object tiers</p>
                </div>
                <HardDrive className="h-4 w-4 text-emerald-400" />
              </div>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={SAN_TYPE_CHART}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={82}
                      paddingAngle={4}
                    >
                      {SAN_TYPE_CHART.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val) => [`${val} TB`, 'Capacity']}
                      wrapperClassName="theme-tooltip"
                      contentStyle={{ borderRadius: 12, fontSize: 12 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 space-y-1.5">
                {SAN_TYPE_CHART.map((s) => (
                  <div key={s.name} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-slate-300">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                      {s.name}
                    </span>
                    <span className="font-mono font-bold text-white">{s.value} TB</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* OpenShift Installation Approach (RHEL 8.5 + CRI-O + Calico) */}
          <div className="glass-card rounded-2xl p-5">
            <h3 className="mb-1 text-sm font-bold text-white">RedHat OpenShift Deployment Approach on RHEL 8.5</h3>
            <p className="mb-4 text-xs text-slate-400">3-phase installation approach from SRS Section 1</p>
            <div className="grid gap-4 lg:grid-cols-3">
              {K8S_INSTALL_STEPS.map((st) => (
                <div key={st.step} className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/20 font-mono text-sm font-extrabold text-cyan-300">
                      0{st.step}
                    </span>
                    <div>
                      <div className="text-xs font-bold text-white">{st.title}</div>
                      <div className="text-[11px] text-cyan-300/80">{st.subtitle}</div>
                    </div>
                  </div>
                  <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-300">
                    {st.points.map((pt, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: VM SIZING & SAN */}
      {tab === 'vms' && (
        <div className="space-y-5">
          <div className="glass-card rounded-2xl p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white">Server Details — {vmEnv === 'PROD' ? 'DC PROD' : vmEnv === 'DR' ? 'DR Site (Mirror)' : 'UAT (Non-Prod)'}</h3>
                <p className="text-xs text-slate-400">
                  {vmEnv === 'UAT'
                    ? 'Temporary Bootstrap server also required during cluster creation'
                    : 'All storage expandable & mounted separately from OS Disk'}
                </p>
              </div>
              <div className="flex rounded-xl border border-slate-700 bg-slate-900 p-1 text-xs font-bold">
                {(['PROD', 'DR', 'UAT'] as const).map((env) => (
                  <button
                    key={env}
                    onClick={() => setVmEnv(env)}
                    className={`rounded-lg px-3 py-1.5 transition ${
                      vmEnv === env ? 'bg-cyan-500/25 text-cyan-200' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {env}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-800/80 text-slate-200">
                  <tr>
                    <th className="px-4 py-2.5">Sr No.</th>
                    <th className="px-4 py-2.5">VM Role</th>
                    <th className="px-4 py-2.5 text-right">vCPU</th>
                    <th className="px-4 py-2.5 text-right">Memory (GB)</th>
                    <th className="px-4 py-2.5 text-right">Storage (GB)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 bg-slate-950/40">
                  {vms.map((row) => (
                    <tr key={`${vmEnv}-${row.srNo}`} className="hover:bg-slate-800/40">
                      <td className="px-4 py-2 font-mono text-slate-400">{row.srNo}</td>
                      <td className="px-4 py-2 font-semibold text-white">{row.role}</td>
                      <td className="px-4 py-2 text-right font-mono text-cyan-300">{row.vcpu}</td>
                      <td className="px-4 py-2 text-right font-mono text-emerald-300">{row.memoryGb}</td>
                      <td className="px-4 py-2 text-right font-mono text-amber-300">{row.storageGb}</td>
                    </tr>
                  ))}
                  <tr className="bg-slate-800/70 font-extrabold text-white">
                    <td className="px-4 py-2.5" colSpan={2}>TOTAL ({vms.length} VMs)</td>
                    <td className="px-4 py-2.5 text-right font-mono text-cyan-300">{totalVcpu}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-emerald-300">{totalRam}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-amber-300">{totalDisk}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* SAN Table */}
          <div className="glass-card rounded-2xl p-5">
            <h3 className="mb-3 text-sm font-bold text-white">SAN Storage Requirements (DC / DR / UAT)</h3>
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-800/80 text-slate-200">
                  <tr>
                    <th className="px-4 py-2.5">#</th>
                    <th className="px-4 py-2.5">Storage Type</th>
                    <th className="px-4 py-2.5">Size</th>
                    <th className="px-4 py-2.5">Purpose</th>
                    <th className="px-4 py-2.5">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 bg-slate-950/40">
                  {SAN_STORAGE.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-800/40">
                      <td className="px-4 py-2 font-mono text-slate-400">{s.id}</td>
                      <td className="px-4 py-2">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                            s.type === 'Block'
                              ? 'bg-cyan-500/20 text-cyan-300'
                              : s.type === 'File'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {s.type}
                        </span>
                      </td>
                      <td className="px-4 py-2 font-mono font-bold text-white">{s.sizeLabel}</td>
                      <td className="px-4 py-2 text-slate-200">{s.purpose}</td>
                      <td className="px-4 py-2 text-amber-300/90">{s.uatNote || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PORTS MATRIX */}
      {tab === 'ports' && (
        <div className="glass-card rounded-2xl p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                <Network className="h-4 w-4 text-cyan-400" />
                Port Connectivity & Firewall Whitelisting Matrix
              </h3>
              <p className="text-xs text-slate-400">All Bank ↔ NPCI ports run bi-directionally over dedicated NPCINET</p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
              <input
                value={portSearch}
                onChange={(e) => setPortSearch(e.target.value)}
                placeholder="Filter port, component, purpose..."
                className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-800/80 text-slate-200">
                <tr>
                  <th className="px-3.5 py-2.5">Component</th>
                  <th className="px-3.5 py-2.5">Src ↔ Dest</th>
                  <th className="px-3.5 py-2.5">Ports</th>
                  <th className="px-3.5 py-2.5">Protocol / Zone</th>
                  <th className="px-3.5 py-2.5">Purpose</th>
                  <th className="px-3.5 py-2.5">Verify Command</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 bg-slate-950/40">
                {filteredPorts.map((p) => (
                  <tr key={p.component} className="hover:bg-slate-800/40">
                    <td className="px-3.5 py-2.5 font-bold text-white">{p.component}</td>
                    <td className="px-3.5 py-2.5 text-slate-300">{p.source} ↔ {p.destination}</td>
                    <td className="px-3.5 py-2.5">
                      <span className="rounded-md bg-cyan-500/15 px-2 py-0.5 font-mono font-bold text-cyan-300">
                        {p.ports}
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 text-slate-300">
                      <div>{p.protocol}</div>
                      <div className="text-[10px] text-slate-500">{p.zone}</div>
                    </td>
                    <td className="max-w-xs px-3.5 py-2.5 text-slate-300">{p.purpose}</td>
                    <td className="px-3.5 py-2.5">
                      <button
                        onClick={() => copyCmd(p.testCommand)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 font-mono text-[10px] text-emerald-300 hover:border-emerald-500"
                      >
                        {copiedRule === p.testCommand ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                        Copy nc
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: COMPONENTS & TECH STACK */}
      {tab === 'components' && (
        <div className="glass-card rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                <Shield className="h-4 w-4 text-emerald-400" />
                Complete SRS Tech Stack, Zones & Component Sizing
              </h3>
              <p className="text-xs text-slate-400">Proposed versions, containerization status, connectivity type, and storage</p>
            </div>
          </div>
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-800/80 text-slate-200">
                <tr>
                  <th className="px-3 py-2.5">Component</th>
                  <th className="px-3 py-2.5">Proposed Tech / Version</th>
                  <th className="px-3 py-2.5">vCPU / RAM</th>
                  <th className="px-3 py-2.5">Inst.</th>
                  <th className="px-3 py-2.5">Storage</th>
                  <th className="px-3 py-2.5">Zone</th>
                  <th className="px-3 py-2.5">Connectivity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 bg-slate-950/40">
                {COMPONENT_SIZING.map((c) => (
                  <tr key={c.component} className="hover:bg-slate-800/40">
                    <td className="px-3 py-2.5">
                      <div className="font-bold text-white">{c.component}</div>
                      <div className="text-[10px] text-slate-500">{c.nodeType} · Container: {c.containerized}</div>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-cyan-300">{c.swVersion}</td>
                    <td className="px-3 py-2.5 font-mono text-slate-200">
                      {c.vcpu > 0 ? `${c.vcpu} / ${c.ramGb} GB` : 'Appliance / Infra'}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-emerald-300">{c.instances}</td>
                    <td className="px-3 py-2.5 text-amber-300">{c.storage}</td>
                    <td className="px-3 py-2.5 text-slate-300">{c.zone}</td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                          c.connectivity.includes('NPCINET')
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-blue-500/20 text-blue-300'
                        }`}
                      >
                        {c.connectivity}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
