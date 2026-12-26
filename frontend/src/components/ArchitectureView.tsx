import { useEffect, useMemo, useState } from 'react'
import {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  MarkerType,
  MiniMap,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
  type ReactFlowInstance,
} from '@xyflow/react'
import {
  AlertOctagon,
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  Copy,
  Image as ImageIcon,
  Layers,
  Lightbulb,
  Maximize2,
  Minimize2,
  Search,
  Server,
  Shield,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react'
import { ARCH_EDGES, ARCH_NODES } from '../data/architectureData'
import {
  DTSP_HA_EDGES,
  DTSP_HA_NODES,
  DTSP_HA_ZONES,
  RTSP_HA_EDGES,
  RTSP_HA_NODES,
  RTSP_HA_ZONES,
  UNIFIED_HA_EDGES,
  UNIFIED_HA_NODES,
  UNIFIED_HA_ZONES,
} from '../data/haArchitectureData'
import { FULL_ARCH_AUDIO_TITLE, FULL_ARCH_CHAPTERS } from '../data/fullArchAudio'
import type { AudioState } from '../hooks/useSpeechNarrator'
import type { ArchNodeMeta, SecurityZone, TrafficFilter } from '../types/cbdc'
import { FullArchAudioCard } from './FullArchAudioCard'
import { HAStackDetails } from './HAStackDetails'

type ArchMode = 'unified' | 'rtsp-ha' | 'dtsp-ha' | 'combined'

const ARCH_MODES: { id: ArchMode; label: string; badge: string; defaultNode: string; subtitle: string }[] = [
  {
    id: 'unified',
    label: 'Unified: RTSP + DTSP + NPCI',
    badge: 'Full Map',
    defaultNode: 'u-rtsp1',
    subtitle: 'All 3 tiers connected on one screen: NPCI Core ↔ RTSP HA ↔ DTSP 5-Peer Cluster',
  },
  {
    id: 'rtsp-ha',
    label: 'RTSP Only (HA)',
    badge: 'Zoom',
    defaultNode: 'rtsp-core1',
    subtitle: 'WAF :443 · 3× Active/Passive VIP LBs · BIG · MINT · RTSP 1/2 · AppGW · Redis · HSM',
  },
  {
    id: 'dtsp-ha',
    label: 'DTSP Only (5 Peers)',
    badge: 'Zoom',
    defaultNode: 'd-peer0',
    subtitle: 'PEER0–PEER4 · Split Ports (30002–30012 / 30013–30020) · FluentBit · Thanos · Elastic Uptime',
  },
  {
    id: 'combined',
    label: 'SRS v1.4 Map',
    badge: 'Legacy',
    defaultNode: 'bank-rtsp',
    subtitle: 'Original 15-node NPCI ↔ Bank A SRS v1.4 Blueprint',
  },
]

interface ArchitectureViewProps {
  audio: AudioState
  onOpenBlueprint: () => void
  onAskGemini: (prompt: string, context: string) => void
}

const ZONE_STYLES: Record<SecurityZone, { border: string; badge: string; bg: string; dot: string }> = {
  NPCI: { border: 'border-emerald-500/60', badge: 'bg-emerald-500/20 text-emerald-300', bg: 'from-emerald-950/90 to-slate-900/95', dot: '#10b981' },
  DMZ: { border: 'border-slate-400/50', badge: 'bg-slate-600/40 text-slate-200', bg: 'from-slate-800/90 to-slate-900/95', dot: '#94a3b8' },
  APP: { border: 'border-cyan-500/55', badge: 'bg-cyan-500/20 text-cyan-300', bg: 'from-cyan-950/75 to-slate-900/95', dot: '#06b6d4' },
  DB: { border: 'border-blue-500/55', badge: 'bg-blue-500/20 text-blue-300', bg: 'from-blue-950/80 to-slate-900/95', dot: '#3b82f6' },
  HSM: { border: 'border-rose-500/65', badge: 'bg-rose-500/20 text-rose-300', bg: 'from-rose-950/80 to-slate-900/95', dot: '#f43f5e' },
  RTSP: { border: 'border-amber-500/65', badge: 'bg-amber-500/20 text-amber-300', bg: 'from-amber-950/80 to-slate-900/95', dot: '#f59e0b' },
  MONITORING: { border: 'border-teal-500/55', badge: 'bg-teal-500/20 text-teal-300', bg: 'from-teal-950/75 to-slate-900/95', dot: '#14b8a6' },
}

type CustomNodeData = {
  meta: ArchNodeMeta
  siteMode: 'PR' | 'DR'
  selected: boolean
  dimmed: boolean
  tourActive?: boolean
}

function CBDCNodeCard({ data }: NodeProps<Node<CustomNodeData>>) {
  const { meta, siteMode, selected, dimmed, tourActive } = data
  const style = ZONE_STYLES[meta.zone]

  return (
    <div
      className={`relative rounded-xl border bg-gradient-to-br p-3 shadow-xl transition-all duration-300 ${style.bg} ${
        tourActive
          ? 'z-30 scale-[1.08] border-amber-300 ring-4 ring-amber-400/55 shadow-2xl shadow-amber-500/35'
          : selected
            ? 'border-cyan-300 ring-2 ring-cyan-400/60 scale-[1.03]'
            : `${style.border} hover:border-cyan-300/80`
      } ${dimmed ? 'opacity-20 grayscale-[30%]' : 'opacity-100'}`}
      style={{ width: '100%', minHeight: 84 }}
    >
      {tourActive && (
        <span className="absolute -top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-[8px] font-extrabold uppercase tracking-wider text-slate-950 shadow">
          <span className="h-1.5 w-1.5 rounded-full bg-rose-600 animate-pulse" />
          Live
        </span>
      )}
      <Handle type="target" position={Position.Top} className="!h-2 !w-2 !bg-cyan-400 !border-slate-900" />
      <Handle type="target" position={Position.Left} id="l" className="!h-2 !w-2 !bg-amber-400 !border-slate-900" />
      <Handle type="source" position={Position.Bottom} className="!h-2 !w-2 !bg-emerald-400 !border-slate-900" />
      <Handle type="source" position={Position.Right} id="r" className="!h-2 !w-2 !bg-cyan-400 !border-slate-900" />

      <div className="flex items-start justify-between gap-1.5">
        <div className="min-w-0 flex-1">
          <div className="whitespace-normal break-words text-[12px] font-extrabold leading-tight tracking-tight text-white">
            {meta.label}
          </div>
          <div className="mt-0.5 whitespace-normal break-words text-[10px] leading-snug text-slate-300/95">
            {meta.subtitle}
          </div>
        </div>
        <span className={`shrink-0 rounded-md px-1.5 py-0.5 text-[8px] font-bold uppercase ${style.badge}`}>
          {meta.layer === 'bank' && siteMode === 'DR' ? `DR · ${meta.zone}` : meta.zone}
        </span>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-1">
        {meta.ports.slice(0, 2).map((port) => (
          <span
            key={port}
            className="rounded bg-black/45 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-cyan-300"
          >
            :{port}
          </span>
        ))}
        {meta.vcpu && (
          <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-medium text-slate-200">
            {meta.vcpu} · {meta.ram}
          </span>
        )}
        {meta.exceptionNote && (
          <span className="ml-auto flex items-center gap-0.5 rounded bg-amber-500/20 px-1 py-0.5 text-[9px] font-semibold text-amber-300">
            <AlertTriangle className="h-2.5 w-2.5" />
            SRS
          </span>
        )}
      </div>
    </div>
  )
}

function ZoneGroupNode({ data }: NodeProps<Node<{ title: string; subtitle: string; theme: 'npci' | 'bank'; siteMode: 'PR' | 'DR' }>>) {
  const isNpci = data.theme === 'npci'
  return (
    <div
      className={`h-full w-full rounded-2xl border-2 border-dashed p-3.5 ${
        isNpci
          ? 'border-emerald-500/40 bg-emerald-950/15'
          : data.siteMode === 'DR'
            ? 'border-rose-500/40 bg-rose-950/10'
            : 'border-amber-500/40 bg-amber-950/10'
      }`}
    >
      <div className="flex items-center justify-between">
        <div
          className={`inline-flex items-center gap-2 rounded-lg px-3 py-1 text-xs font-extrabold uppercase tracking-wider ${
            isNpci
              ? 'bg-emerald-500/20 text-emerald-300'
              : data.siteMode === 'DR'
                ? 'bg-rose-500/20 text-rose-300'
                : 'bg-amber-500/20 text-amber-300'
          }`}
        >
          <Server className="h-3.5 w-3.5" />
          {data.title}
        </div>
        <span className="text-[11px] font-medium text-slate-400">{data.subtitle}</span>
      </div>
    </div>
  )
}

const nodeTypes = {
  cbdcNode: CBDCNodeCard,
  zoneGroup: ZoneGroupNode,
}

const FILTERS: { id: TrafficFilter; label: string; color: string }[] = [
  { id: 'all', label: 'All Connections', color: 'border-cyan-500/45 bg-cyan-500/18 text-cyan-200' },
  { id: 'rtsp', label: 'RTSP ↔ PSO & Feed', color: 'border-amber-500/45 bg-amber-500/18 text-amber-200' },
  { id: 'identity', label: 'Identity, CA & HSM', color: 'border-purple-500/45 bg-purple-500/18 text-purple-200' },
  { id: 'fabric', label: 'Fabric & Orderer', color: 'border-sky-500/45 bg-sky-500/18 text-sky-200' },
  { id: 'monitoring', label: 'Monitoring & Uptime', color: 'border-emerald-500/45 bg-emerald-500/18 text-emerald-200' },
  { id: 'app', label: 'Core App, DB & LB', color: 'border-blue-500/45 bg-blue-500/18 text-blue-200' },
]

export function ArchitectureView({ audio, onOpenBlueprint, onAskGemini }: ArchitectureViewProps) {
  const [archMode, setArchMode] = useState<ArchMode>('unified')
  const [filter, setFilter] = useState<TrafficFilter>('all')
  const [siteMode, setSiteMode] = useState<'PR' | 'DR'>('PR')
  const [selectedId, setSelectedId] = useState<string>(() =>
    typeof window !== 'undefined' && window.innerWidth >= 1024 ? 'u-rtsp1' : '',
  )
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null)
  const [encSearch, setEncSearch] = useState('')
  const [encZone, setEncZone] = useState<'ALL' | SecurityZone>('ALL')
  const [rfInstance, setRfInstance] = useState<ReactFlowInstance | null>(null)

  const activeTourChapter = useMemo(() => {
    if (!audio.isPlaying || !audio.activeSegmentId) return null
    return FULL_ARCH_CHAPTERS.find((c) => c.id === audio.activeSegmentId) || null
  }, [audio.isPlaying, audio.activeSegmentId])

  const tourNodeSet = useMemo(
    () => (activeTourChapter && activeTourChapter.highlightNodes.length > 0 ? new Set(activeTourChapter.highlightNodes) : null),
    [activeTourChapter],
  )
  const tourEdgeSet = useMemo(
    () => (activeTourChapter && activeTourChapter.highlightEdges.length > 0 ? new Set(activeTourChapter.highlightEdges) : null),
    [activeTourChapter],
  )

  const handleSwitchMode = (nextMode: ArchMode) => {
    setArchMode(nextMode)
    setFilter('all')
    setEncZone('ALL')
    setEncSearch('')
    const defNode = ARCH_MODES.find((m) => m.id === nextMode)?.defaultNode || ''
    setSelectedId(typeof window !== 'undefined' && window.innerWidth >= 1024 ? defNode : '')
    audio.playChime(540)
  }

  const activeNodes = useMemo(
    () =>
      archMode === 'unified'
        ? UNIFIED_HA_NODES
        : archMode === 'rtsp-ha'
          ? RTSP_HA_NODES
          : archMode === 'dtsp-ha'
            ? DTSP_HA_NODES
            : ARCH_NODES,
    [archMode],
  )
  const activeEdges = useMemo(
    () =>
      archMode === 'unified'
        ? UNIFIED_HA_EDGES
        : archMode === 'rtsp-ha'
          ? RTSP_HA_EDGES
          : archMode === 'dtsp-ha'
            ? DTSP_HA_EDGES
            : ARCH_EDGES,
    [archMode],
  )

  // Synchronize live canvas zoom, node highlight & inspector while audio guided tour runs
  useEffect(() => {
    if (!activeTourChapter) return
    if (archMode !== 'unified') {
      queueMicrotask(() => setArchMode('unified'))
      return
    }
    if (filter !== 'all') {
      queueMicrotask(() => setFilter('all'))
    }
    if (activeTourChapter.inspectNode && window.innerWidth >= 1024) {
      queueMicrotask(() => setSelectedId(activeTourChapter.inspectNode!))
    }
    if (!rfInstance) return
    const timer = window.setTimeout(() => {
      if (activeTourChapter.highlightNodes.length > 0) {
        rfInstance
          .fitView({
            nodes: activeTourChapter.highlightNodes.map((id) => ({ id })),
            padding: 0.28,
            duration: 750,
            maxZoom: 1.05,
          })
          .catch(() => undefined)
      } else {
        rfInstance.fitView({ padding: 0.06, duration: 700 }).catch(() => undefined)
      }
    }, 120)
    return () => window.clearTimeout(timer)
  }, [activeTourChapter, archMode, filter, rfInstance])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) setIsFullscreen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isFullscreen])

  const activeNodeIds = useMemo(() => {
    if (filter === 'all') return null
    const set = new Set<string>()
    activeEdges.forEach((e) => {
      if (e.category === filter) {
        set.add(e.source)
        set.add(e.target)
      }
    })
    return set
  }, [filter, activeEdges])

  const flowNodes: Node[] = useMemo(() => {
    const groups: Node[] =
      archMode === 'combined'
        ? [
            {
              id: 'group-npci',
              type: 'zoneGroup',
              position: { x: 20, y: 12 },
              draggable: false,
              selectable: false,
              style: { width: 1375, height: 262, zIndex: -1, pointerEvents: 'none' },
              data: {
                title: 'NPCI Datacenter (Sovereign Core)',
                subtitle: 'PSO · Platform Node · Root/TLS CA · Raft Orderer · Central Monitoring',
                theme: 'npci',
                siteMode,
              },
            },
            {
              id: 'group-bank',
              type: 'zoneGroup',
              position: { x: 20, y: 298 },
              draggable: false,
              selectable: false,
              style: { width: 1375, height: 632, zIndex: -1, pointerEvents: 'none' },
              data: {
                title:
                  siteMode === 'PR'
                    ? 'Bank A Datacenter — Primary Production (PR Node)'
                    : 'Bank A Datacenter — Disaster Recovery (DR Node)',
                subtitle: '268 vCPU · 1,456 GB RAM · 12.5 TB SAN · RHEL 8.5 / OpenShift / CRI-O / Calico',
                theme: 'bank',
                siteMode,
              },
            },
          ]
        : (archMode === 'unified' ? UNIFIED_HA_ZONES : archMode === 'rtsp-ha' ? RTSP_HA_ZONES : DTSP_HA_ZONES).map((z) => ({
            id: z.id,
            type: 'zoneGroup',
            position: { x: z.x, y: z.y },
            draggable: false,
            selectable: false,
            style: { width: z.width, height: z.height, zIndex: -1, pointerEvents: 'none' },
            data: {
              title:
                z.theme === 'bank' && siteMode === 'DR'
                  ? `${z.title} — DR Mirror`
                  : z.title,
              subtitle: z.subtitle,
              theme: z.theme,
              siteMode,
            },
          }))

    const cards: Node[] = activeNodes.map((n) => {
      const isTourMatch = tourNodeSet ? tourNodeSet.has(n.id) : false
      const isDimmed = tourNodeSet
        ? !isTourMatch
        : activeNodeIds
          ? !activeNodeIds.has(n.id)
          : false
      return {
        id: n.id,
        type: 'cbdcNode',
        position: { x: n.x, y: n.y },
        style: { width: n.width || 210, zIndex: isTourMatch ? 25 : 1 },
        data: {
          meta: n,
          siteMode,
          selected: selectedId === n.id,
          dimmed: isDimmed,
          tourActive: isTourMatch,
        },
      }
    })

    return [...groups, ...cards]
  }, [archMode, activeNodes, siteMode, selectedId, activeNodeIds, tourNodeSet])

  const flowEdges: Edge[] = useMemo(() => {
    return activeEdges.map((e) => {
      const isTourEdge = tourEdgeSet ? tourEdgeSet.has(e.id) : false
      const matches = tourEdgeSet ? isTourEdge : filter === 'all' || e.category === filter
      return {
        id: e.id,
        source: e.source,
        target: e.target,
        label: matches ? e.label : undefined,
        animated: matches,
        type: 'smoothstep',
        style: {
          stroke: matches ? (isTourEdge ? '#fbbf24' : e.color) : '#334155',
          strokeWidth: isTourEdge ? 3.5 : matches ? (e.ports ? 2.4 : 1.6) : 1,
          opacity: matches ? 1 : 0.1,
        },
        labelStyle: {
          fill: isTourEdge ? '#0f172a' : '#f8fafc',
          fontSize: isTourEdge ? 11 : 10,
          fontWeight: 800,
          fontFamily: 'JetBrains Mono, monospace',
        },
        labelBgStyle: {
          fill: isTourEdge ? '#fbbf24' : '#0f172a',
          fillOpacity: isTourEdge ? 0.98 : 0.92,
          stroke: isTourEdge ? '#fde68a' : e.color,
          strokeWidth: isTourEdge ? 1.4 : 0.9,
        },
        labelBgPadding: [6, 3] as [number, number],
        labelBgBorderRadius: 6,
        markerEnd: matches
          ? { type: MarkerType.ArrowClosed, color: isTourEdge ? '#fbbf24' : e.color, width: isTourEdge ? 16 : 13, height: isTourEdge ? 16 : 13 }
          : undefined,
      }
    })
  }, [filter, activeEdges, tourEdgeSet])

  const selectedNode = useMemo(() => activeNodes.find((n) => n.id === selectedId) || null, [activeNodes, selectedId])

  const handleCopy = (cmd: string) => {
    navigator.clipboard.writeText(cmd)
    setCopiedCmd(cmd)
    setTimeout(() => setCopiedCmd(null), 1600)
  }

  const jumpToNode = (id: string) => {
    if (activeNodes.some((n) => n.id === id)) {
      setSelectedId(id)
      audio.playChime(600)
    }
  }

  const filteredEncyclopedia = activeNodes.filter((n) => {
    const matchZone = encZone === 'ALL' || n.zone === encZone
    const q = encSearch.toLowerCase()
    const matchQ =
      !q ||
      n.label.toLowerCase().includes(q) ||
      n.subtitle.toLowerCase().includes(q) ||
      n.description.toLowerCase().includes(q) ||
      n.analogy.toLowerCase().includes(q)
    return matchZone && matchQ
  })

  const renderCanvasWorkspace = (fullscreen: boolean) => (
    <div
      className={
        fullscreen
          ? 'fixed inset-0 z-[80] flex h-[100dvh] w-full flex-col bg-[#050a14] p-2 pt-safe pb-safe sm:p-4'
          : 'flex flex-col gap-3'
      }
    >
      {/* Architecture Mode Switcher (RTSP HA / DTSP HA / Combined Overview) */}
      <div className="glass-card flex flex-col gap-2 rounded-2xl p-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
          {ARCH_MODES.map((m) => {
            const active = archMode === m.id
            return (
              <button
                key={m.id}
                onClick={() => handleSwitchMode(m.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                  active
                    ? m.id === 'rtsp-ha'
                      ? 'border-amber-400/60 bg-amber-500/20 text-amber-200 shadow-lg shadow-amber-500/10'
                      : m.id === 'dtsp-ha'
                        ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200 shadow-lg shadow-emerald-500/10'
                        : 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200 shadow-lg shadow-cyan-500/10'
                    : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-600 hover:text-white'
                }`}
              >
                <span>{m.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                    active ? 'bg-black/35 text-white' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {m.badge}
                </span>
              </button>
            )
          })}
        </div>
        <div className="hidden truncate px-2 text-[11px] font-medium text-slate-400 xl:block">
          {ARCH_MODES.find((m) => m.id === archMode)?.subtitle}
        </div>
      </div>

      {/* Toolbar */}
      <div className="glass-card flex flex-col gap-2 rounded-2xl px-3 py-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                filter === f.id
                  ? f.color
                  : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-600 hover:text-slate-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
          <div className="flex shrink-0 rounded-lg border border-slate-700 bg-slate-900 p-0.5 text-[11px] font-bold">
            <button
              onClick={() => setSiteMode('PR')}
              className={`rounded-md px-2.5 py-1 transition ${
                siteMode === 'PR' ? 'bg-amber-500/25 text-amber-300' : 'text-slate-400 hover:text-white'
              }`}
            >
              PR Node
            </button>
            <button
              onClick={() => setSiteMode('DR')}
              className={`rounded-md px-2.5 py-1 transition ${
                siteMode === 'DR' ? 'bg-rose-500/25 text-rose-300' : 'text-slate-400 hover:text-white'
              }`}
            >
              DR Mirror
            </button>
          </div>
          <button
            onClick={() => {
              if (audio.isPlaying && audio.currentTitle.startsWith(FULL_ARCH_AUDIO_TITLE)) audio.stop()
              else audio.playTour(FULL_ARCH_AUDIO_TITLE, FULL_ARCH_CHAPTERS, 0)
            }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-amber-500/45 bg-amber-500/15 px-2.5 py-1.5 text-[11px] font-bold text-amber-200 hover:bg-amber-500/25"
            title="Start Live Guided Tour — zooms & highlights each component while speaking"
          >
            <Volume2 className="h-3.5 w-3.5" />
            {audio.isPlaying && audio.currentTitle.startsWith(FULL_ARCH_AUDIO_TITLE) ? 'Stop Tour' : 'Live Tour'}
          </button>
          <button
            onClick={onOpenBlueprint}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/25"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            Original PNG
          </button>
          <button
            onClick={() => setIsFullscreen((v) => !v)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11px] font-bold transition ${
              fullscreen
                ? 'border-rose-500/50 bg-rose-500/20 text-rose-200 hover:bg-rose-500/30'
                : 'border-cyan-500/50 bg-cyan-500/20 text-cyan-200 hover:bg-cyan-500/30'
            }`}
            title={fullscreen ? 'Exit Full Screen (Esc)' : 'Open Full Screen Architecture Modal'}
          >
            {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            {fullscreen ? 'Exit' : 'Full Screen'}
          </button>
        </div>
      </div>

      {/* Canvas + Docked Right Inspector */}
      <div
        className={`relative flex gap-3 overflow-hidden ${
          fullscreen ? 'mt-2 min-h-0 flex-1' : 'h-[480px] sm:h-[580px] xl:h-[680px]'
        }`}
      >
        <div className="arch-canvas relative min-w-0 flex-1 overflow-hidden rounded-2xl border border-slate-700/80 bg-[#050a15]">
          <ReactFlow
            key={`${archMode}-${fullscreen ? 'full' : 'inline'}`}
            nodes={flowNodes}
            edges={flowEdges}
            nodeTypes={nodeTypes}
            onInit={setRfInstance}
            fitView
            fitViewOptions={{ padding: 0.05 }}
            minZoom={0.2}
            maxZoom={1.85}
            onNodeClick={(_, node) => {
              if (node.type === 'cbdcNode') {
                setSelectedId(node.id)
                audio.playChime(600)
              }
            }}
          >
            <Background variant={BackgroundVariant.Dots} gap={24} size={1.2} color="#1e293b" />
            <Controls position="bottom-left" />
            <MiniMap
              position="bottom-right"
              pannable
              zoomable
              nodeColor={(n) => {
                if (n.type === 'zoneGroup') return 'transparent'
                const meta = (n.data as CustomNodeData | undefined)?.meta
                return meta ? ZONE_STYLES[meta.zone].dot : '#06b6d4'
              }}
              nodeStrokeColor={(n) => (n.type === 'zoneGroup' ? '#334155' : 'transparent')}
              maskColor="rgba(6, 11, 22, 0.8)"
              style={{ width: 156, height: 108, marginBottom: fullscreen ? 56 : 12 }}
            />
          </ReactFlow>

          {/* Compact Zone Legend at top-left inside canvas */}
          <div className="pointer-events-none absolute left-3 top-3 hidden flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/88 px-3 py-1.5 text-[10px] font-semibold text-slate-300 backdrop-blur-md md:flex">
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-400" /> NPCI</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-amber-400" /> RTSP</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-cyan-400" /> APP</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-blue-400" /> DB (INTRANET)</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-rose-400" /> HSM</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-slate-400" /> DMZ</span>
          </div>

          {/* Floating Live Guided Tour Caption */}
          {activeTourChapter && (
            <div className="pointer-events-none absolute bottom-3 left-1/2 z-40 flex max-w-[90%] -translate-x-1/2 items-center gap-2 rounded-full border border-amber-400/70 bg-slate-950/92 px-4 py-2 text-xs font-extrabold text-amber-200 shadow-2xl shadow-amber-500/25 backdrop-blur-md">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-400 animate-pulse" />
              <span className="truncate">Explaining: {activeTourChapter.title}</span>
            </div>
          )}
        </div>

        {/* Docked Inspector Drawer (visible on lg+ laptops & desktops!) */}
        {selectedNode && (
          <aside className="hidden w-[360px] shrink-0 flex-col overflow-hidden rounded-2xl border border-slate-700/80 bg-[#0a1324]/98 shadow-2xl lg:flex 2xl:w-[410px]">
            <NodeInspectorContent
              node={selectedNode}
              siteMode={siteMode}
              audio={audio}
              copiedCmd={copiedCmd}
              onCopy={handleCopy}
              onJumpNode={jumpToNode}
              onAskGemini={onAskGemini}
              onClose={() => setSelectedId('')}
            />
          </aside>
        )}

        {/* Full-screen Mobile Node Inspector when viewing Fullscreen Canvas */}
        {fullscreen && selectedNode && (
          <div className="fixed inset-0 z-[90] flex h-[100dvh] w-full flex-col bg-[#081020] pt-safe pb-safe lg:hidden">
            <NodeInspectorContent
              node={selectedNode}
              siteMode={siteMode}
              audio={audio}
              copiedCmd={copiedCmd}
              onCopy={handleCopy}
              onJumpNode={jumpToNode}
              onAskGemini={onAskGemini}
              onClose={() => setSelectedId('')}
            />
          </div>
        )}
      </div>
    </div>
  )

  return (
    <div className="space-y-6 pb-20">
      {/* One-Shot Complete Architecture Voice Walkthrough */}
      {!isFullscreen && <FullArchAudioCard audio={audio} />}

      {/* Inline Interactive Canvas */}
      {!isFullscreen && renderCanvasWorkspace(false)}

      {/* Fullscreen Architecture Modal */}
      {isFullscreen && renderCanvasWorkspace(true)}

      {/* Below-Canvas Mobile Inspector Fallback */}
      {!isFullscreen && selectedNode && (
        <div className="rounded-2xl border border-cyan-500/40 bg-[#0a1324] lg:hidden">
          <NodeInspectorContent
            node={selectedNode}
            siteMode={siteMode}
            audio={audio}
            copiedCmd={copiedCmd}
            onCopy={handleCopy}
            onJumpNode={jumpToNode}
            onAskGemini={onAskGemini}
            onClose={() => setSelectedId('')}
          />
        </div>
      )}

      {/* Full Single-Screen Section-Wise Guide (End-to-End Flow · RTSP HA · DTSP HA · Connections) */}
      {!isFullscreen && (
        <HAStackDetails
          audio={audio}
          onFocusCanvas={(mode) => {
            handleSwitchMode(mode)
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
        />
      )}

      {/* Complete Component Deep-Dive Encyclopedia */}
      {!isFullscreen && (
        <section className="space-y-4">
          <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
            <div>
              <h2 className="text-base font-extrabold text-white">
                Complete Component Deep-Dive — How Every Piece Works
              </h2>
              <p className="text-xs text-slate-400">
                Detailed explanation, real-world analogy, upstream/downstream data flow, failure mode & recovery for all {activeNodes.length} architecture components
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-56">
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
                <input
                  value={encSearch}
                  onChange={(e) => setEncSearch(e.target.value)}
                  placeholder="Search component..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 py-1.5 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
                />
              </div>
              <select
                value={encZone}
                onChange={(e) => setEncZone(e.target.value as 'ALL' | SecurityZone)}
                className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
              >
                <option value="ALL">All Zones</option>
                <option value="NPCI">NPCI</option>
                <option value="RTSP">RTSP</option>
                <option value="APP">APP</option>
                <option value="DB">DB</option>
                <option value="HSM">HSM</option>
                <option value="DMZ">DMZ</option>
                <option value="MONITORING">MONITORING</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {filteredEncyclopedia.map((node) => (
              <article
                key={node.id}
                className={`glass-card flex flex-col justify-between rounded-2xl p-5 transition ${
                  selectedId === node.id ? 'border-cyan-400/60 ring-1 ring-cyan-400/30' : ''
                }`}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${ZONE_STYLES[node.zone].badge}`}>
                          {node.zone}
                        </span>
                        <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                          {node.connectivity}
                        </span>
                        {node.ports.map((p) => (
                          <span key={p} className="rounded bg-black/50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-300">
                            :{p}
                          </span>
                        ))}
                      </div>
                      <h3 className="mt-2 text-base font-extrabold text-white">{node.label}</h3>
                      <p className="text-xs text-cyan-300">{node.subtitle} · {node.techVersion}</p>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedId(node.id)
                        window.scrollTo({ top: 0, behavior: 'smooth' })
                      }}
                      className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-[10px] font-semibold text-slate-200 hover:border-cyan-400 hover:text-cyan-200"
                    >
                      Highlight on Map
                    </button>
                  </div>

                  <p className="text-xs leading-relaxed text-slate-300">{node.description}</p>

                  {/* Analogy */}
                  <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-xs text-amber-100">
                    <span className="mr-1.5 inline-flex items-center gap-1 font-bold text-amber-300">
                      <Lightbulb className="h-3.5 w-3.5" />
                      Simple Analogy:
                    </span>
                    {node.analogy}
                  </div>

                  {/* Step-by-step */}
                  <div>
                    <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      How It Works Step-by-Step
                    </div>
                    <ol className="space-y-1 text-xs text-slate-300 list-decimal pl-4 marker:text-cyan-400">
                      {node.howItWorks.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                  </div>

                  {/* Failure & Recovery */}
                  <div className="grid gap-2 sm:grid-cols-2">
                    <div className="rounded-xl border border-rose-500/25 bg-rose-500/10 p-2.5 text-[11px] text-rose-100">
                      <div className="mb-1 flex items-center gap-1 font-bold text-rose-300">
                        <AlertOctagon className="h-3 w-3" />
                        If It Fails
                      </div>
                      {node.failureScenario}
                    </div>
                    <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-2.5 text-[11px] text-emerald-100">
                      <div className="mb-1 flex items-center gap-1 font-bold text-emerald-300">
                        <Shield className="h-3 w-3" />
                        Recovery / Mitigation
                      </div>
                      {node.recoveryAction}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3">
                  <div className="text-[11px] text-slate-400">
                    {node.vcpu ? `${node.vcpu} · ${node.ram} (${node.instances}×)` : 'Core / Appliance'}
                    {node.storage ? ` · ${node.storage}` : ''}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => audio.speak(node.label, `${node.audioScript} If it fails: ${node.failureScenario}`)}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/25"
                    >
                      <Volume2 className="h-3 w-3" />
                      Listen
                    </button>
                    <button
                      onClick={() =>
                        onAskGemini(
                          `Explain "${node.label}" in complete architectural depth, including its interfaces, failure handling, and RBI/NPCI compliance.`,
                          `${node.description} | Analogy: ${node.analogy} | Failure: ${node.failureScenario}`,
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1 text-[11px] font-semibold text-indigo-200 hover:bg-indigo-500/25"
                    >
                      <Sparkles className="h-3 w-3" />
                      Ask Gemini
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

interface NodeInspectorProps {
  node: ArchNodeMeta
  siteMode: 'PR' | 'DR'
  audio: AudioState
  copiedCmd: string | null
  onCopy: (cmd: string) => void
  onJumpNode: (id: string) => void
  onAskGemini: (prompt: string, context: string) => void
  onClose: () => void
}

function NodeInspectorContent({
  node,
  siteMode,
  audio,
  copiedCmd,
  onCopy,
  onJumpNode,
  onAskGemini,
  onClose,
}: NodeInspectorProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-2 border-b border-slate-800 p-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${ZONE_STYLES[node.zone].badge}`}>
              {node.zone}
            </span>
            <span className="text-[10px] font-semibold text-slate-400">{node.connectivity}</span>
          </div>
          <h3 className="mt-1.5 truncate text-base font-extrabold text-white">{node.label}</h3>
          <p className="text-xs text-cyan-300">{node.subtitle} · {siteMode} Site</p>
        </div>
        <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4 text-xs">
        {/* Action Buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => audio.speak(`${node.label} — ${node.subtitle}`, node.audioScript)}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 py-2 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/25"
          >
            <Volume2 className="h-3.5 w-3.5" />
            Listen Audio
          </button>
          <button
            onClick={() =>
              onAskGemini(
                `Explain how "${node.label}" works in CBDC DTSP/RTSP, its ports (${node.ports.join(', ')}), failure modes, and RBI/NPCI compliance.`,
                `${node.description} | Analogy: ${node.analogy} | Exception: ${node.exceptionNote || 'None'}`,
              )
            }
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-500/15 py-2 text-[11px] font-semibold text-indigo-200 hover:bg-indigo-500/25"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Ask Gemini
          </button>
        </div>

        <p className="leading-relaxed text-slate-300">{node.description}</p>

        {/* Analogy */}
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-300">
            <Lightbulb className="h-3.5 w-3.5" />
            Plain-English Analogy
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-amber-100/95">{node.analogy}</p>
        </div>

        {/* Specs Grid */}
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
            <div className="text-[10px] text-slate-500">Tech Version</div>
            <div className="mt-0.5 font-semibold text-slate-100">{node.techVersion}</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
            <div className="text-[10px] text-slate-500">Containerized</div>
            <div className="mt-0.5 font-semibold text-slate-100">{node.containerized ? 'Yes (OpenShift)' : 'Dedicated / Core'}</div>
          </div>
          {node.vcpu && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
              <div className="text-[10px] text-slate-500">Sizing (SRS)</div>
              <div className="mt-0.5 font-semibold text-cyan-300">{node.vcpu} · {node.ram} ({node.instances}×)</div>
            </div>
          )}
          {node.storage && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
              <div className="text-[10px] text-slate-500">Storage</div>
              <div className="mt-0.5 font-semibold text-emerald-300">{node.storage}</div>
            </div>
          )}
        </div>

        {/* Upstream Inputs & Downstream Outputs */}
        <div className="space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Live Connections (Click to Jump)</div>
          <div className="space-y-1.5">
            {node.inputs.map((inp, idx) => (
              <button
                key={`in-${idx}`}
                onClick={() => onJumpNode(inp.fromId)}
                className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1.5 text-left transition hover:border-cyan-500/40"
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  <ArrowDownLeft className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span className="truncate text-[11px] text-slate-200">{inp.label}</span>
                </span>
                {inp.port && <span className="shrink-0 font-mono text-[9px] text-cyan-300">:{inp.port}</span>}
              </button>
            ))}
            {node.outputs.map((out, idx) => (
              <button
                key={`out-${idx}`}
                onClick={() => onJumpNode(out.toId)}
                className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1.5 text-left transition hover:border-amber-500/40"
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                  <span className="truncate text-[11px] text-slate-200">{out.label}</span>
                </span>
                {out.port && <span className="shrink-0 font-mono text-[9px] text-amber-300">:{out.port}</span>}
              </button>
            ))}
          </div>
        </div>

        {/* Ports */}
        <div>
          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <Layers className="h-3.5 w-3.5 text-cyan-400" />
            Whitelisted Ports
          </div>
          <div className="flex flex-wrap gap-1.5">
            {node.ports.map((p) => (
              <span key={p} className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2 py-1 font-mono text-[11px] font-semibold text-cyan-300">
                Port {p}
              </span>
            ))}
          </div>
        </div>

        {/* How it works */}
        <div>
          <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">How It Works Step-by-Step</div>
          <ol className="space-y-1.5 pl-4 text-slate-300 list-decimal marker:text-cyan-400">
            {node.howItWorks.map((pt, i) => (
              <li key={i}>{pt}</li>
            ))}
          </ol>
        </div>

        {/* Failure & Recovery */}
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-rose-300">
            <AlertOctagon className="h-3.5 w-3.5" />
            If This Component Fails
          </div>
          <p className="text-[11px] leading-relaxed text-rose-100/90">{node.failureScenario}</p>
          <p className="border-t border-rose-500/20 pt-1.5 text-[11px] leading-relaxed text-emerald-200">
            <strong>Recovery:</strong> {node.recoveryAction}
          </p>
        </div>

        {/* Compliance Note */}
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-300">
            <Shield className="h-3.5 w-3.5" />
            RBI / NPCI Compliance
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-emerald-100/90">{node.complianceNote}</p>
        </div>

        {/* SRS Exception Warning */}
        {node.exceptionNote && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-300">
              <AlertTriangle className="h-3.5 w-3.5" />
              SRS Exception & Workaround
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-amber-100/90">{node.exceptionNote}</p>
          </div>
        )}

        {/* Commands */}
        <div>
          <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">Verification Commands</div>
          <div className="space-y-1.5">
            {node.commands.map((cmd) => (
              <div key={cmd} className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#050a14] px-2.5 py-2">
                <code className="truncate font-mono text-[10px] text-emerald-300">{cmd}</code>
                <button
                  onClick={() => onCopy(cmd)}
                  className="shrink-0 rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                  title="Copy command"
                >
                  {copiedCmd === cmd ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
