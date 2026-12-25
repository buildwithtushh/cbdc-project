import { useState } from 'react'
import { Download, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react'

interface BlueprintModalProps {
  open: boolean
  onClose: () => void
}

export function BlueprintModal({ open, onClose }: BlueprintModalProps) {
  const [zoom, setZoom] = useState(1)

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[85] flex flex-col bg-[#060b16] sm:p-0">
      <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[#0a1222]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-3 pt-safe">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-extrabold text-white">Original Blueprint — On-Premise Node Architecture</h3>
            <p className="truncate text-[11px] text-slate-400">Uploaded SRS Diagram · NPCI Datacenter ↔ Bank A Datacenter</p>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.2).toFixed(1))))}
              className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-200 hover:border-cyan-500"
              title="Zoom Out"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <span className="min-w-[44px] text-center font-mono text-xs text-cyan-300">{Math.round(zoom * 100)}%</span>
            <button
              onClick={() => setZoom((z) => Math.min(2.8, Number((z + 0.2).toFixed(1))))}
              className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-200 hover:border-cyan-500"
              title="Zoom In"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              onClick={() => setZoom(1)}
              className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-200 hover:border-cyan-500"
              title="Reset Zoom"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <a
              href={`${import.meta.env.BASE_URL}assets/on-prem-architecture.png`}
              download="cbdc-on-premise-node-architecture.png"
              className="hidden items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/25 sm:inline-flex"
            >
              <Download className="h-3.5 w-3.5" />
              Save PNG
            </a>
            <button
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 text-slate-200 hover:bg-rose-500/20 hover:text-rose-300"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-auto bg-white p-3 sm:p-6 pb-safe">
          <div className="flex min-h-full min-w-full items-start justify-center sm:items-center">
            <img
              src={`${import.meta.env.BASE_URL}assets/on-prem-architecture.png`}
              alt="CBDC On-Premise Node Architecture Reference Blueprint"
              style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
              className="max-w-full rounded-lg shadow-lg transition-transform duration-200"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
