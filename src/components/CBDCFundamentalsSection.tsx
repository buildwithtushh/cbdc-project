import { useState } from 'react'
import { ArrowRight, Building2, Coins, CreditCard, RefreshCw, ShieldCheck, Smartphone, Users, Wallet } from 'lucide-react'

const PAY_RECEIVE_STEPS = [
  { step: 1, title: 'Sender Taps Pay', actor: 'Customer App', desc: 'User scans a CBDC or UPI QR code, enters ₹120, and confirms with Wallet PIN.', color: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-200' },
  { step: 2, title: 'Security & Session Check', actor: 'WAF + AppGW + Redis', desc: 'Bank WAF screens traffic (:443). App Gateway checks SIM binding & session token in Redis.', color: 'border-rose-500/40 bg-rose-500/10 text-rose-200' },
  { step: 3, title: 'HSM Signs Payment', actor: 'RTSP 1/2 + HSM', desc: 'RTSP checks wallet limits and stamps the instruction using tamper-proof HSM keys.', color: 'border-amber-500/40 bg-amber-500/10 text-amber-200' },
  { step: 4, title: 'UTXO Note Split', actor: 'DTSP (TPU + 5 Peers)', desc: 'Your ₹500 UTXO note is consumed. Two new notes are created: ₹120 for shop + ₹380 change for you.', color: 'border-fuchsia-500/40 bg-fuchsia-500/10 text-fuchsia-200' },
  { step: 5, title: 'Global Order & Clear', actor: 'NPCI Orderer & PSO', desc: 'If receiver is at another bank, NPCI Raft Orderer locks order & PSO clears privately on NPCINET.', color: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200' },
  { step: 6, title: 'Receiver Gets ₹120', actor: 'Merchant / Friend', desc: 'Confirmed ₹120 UTXO arrives in the receiver’s wallet instantly with zero double-spend risk.', color: 'border-blue-500/40 bg-blue-500/10 text-blue-200' },
]

export function CBDCFundamentalsSection() {
  const [payAmount, setPayAmount] = useState(120)
  const noteValue = 500
  const change = noteValue - payAmount

  return (
    <section id="sec-fundamentals" className="glass-card scroll-mt-24 space-y-6 rounded-2xl p-4 sm:p-6">
      <div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
          Simple Foundation · No Jargon
        </div>
        <h2 className="mt-1.5 text-lg font-extrabold text-white">
          rCBDC vs wCBDC, UTXO Model & How Customer Pay / Receive Works
        </h2>
        <p className="text-xs text-slate-400">
          Plain-English guide to India’s two Digital Rupee types, how digital cash splits without double-spending, and how money moves from sender to receiver
        </p>
      </div>

      {/* 1. rCBDC vs wCBDC */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-cyan-500/35 bg-gradient-to-br from-cyan-950/35 to-slate-900/80 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm font-extrabold text-white">
              <Users className="h-4 w-4 text-cyan-400" />
              rCBDC (e₹-R) — Retail CBDC
            </span>
            <span className="rounded-full bg-cyan-500/20 px-2 py-0.5 text-[10px] font-bold text-cyan-200">Everyday Cash</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">
            Digital version of paper currency made for <strong>ordinary people and shops</strong> to pay for groceries, tea, transport, and peer-to-peer transfers using a mobile wallet.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-500">Used By</div>
              <div className="mt-0.5 font-semibold text-white">Citizens & Merchants</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-500">System Used</div>
              <div className="mt-0.5 font-semibold text-cyan-300">RTSP + DTSP + NPCI</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-500">Interest Earned?</div>
              <div className="mt-0.5 font-semibold text-white">No (0%, like cash)</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-500">Model</div>
              <div className="mt-0.5 font-semibold text-emerald-300">Token-Based (UTXO)</div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-500/35 bg-gradient-to-br from-emerald-950/35 to-slate-900/80 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm font-extrabold text-white">
              <Building2 className="h-4 w-4 text-emerald-400" />
              wCBDC (e₹-W) — Wholesale CBDC
            </span>
            <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-200">Bank-to-Bank</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">
            Digital settlement money strictly for <strong>banks & large financial institutions</strong> to settle government bonds (G-Secs), interbank call money, and cross-border trades directly with RBI.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-500">Used By</div>
              <div className="mt-0.5 font-semibold text-white">Banks & Primary Dealers</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-500">Settlement Speed</div>
              <div className="mt-0.5 font-semibold text-emerald-300">Real-Time Atomic</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-500">Transaction Size</div>
              <div className="mt-0.5 font-semibold text-white">Very Large (Crores)</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-500">Model</div>
              <div className="mt-0.5 font-semibold text-amber-300">Account-Based (RBI)</div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Interactive UTXO Visual Splitter */}
      <div className="rounded-2xl border border-fuchsia-500/35 bg-[#081021]/90 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-extrabold text-white">
              <Coins className="h-4 w-4 text-fuchsia-400" />
              UTXO (Unspent Transaction Output) — How Digital Cash Splits
            </h3>
            <p className="text-xs text-slate-400">
              Try changing the payment amount to see how your ₹500 e₹ token splits cleanly without double-spending
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {[50, 120, 250, 400].map((amt) => (
              <button
                key={amt}
                onClick={() => setPayAmount(amt)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                  payAmount === amt
                    ? 'border-fuchsia-400 bg-fuchsia-500/25 text-fuchsia-100'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-fuchsia-500/40'
                }`}
              >
                Pay ₹{amt}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid items-center gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
          {/* Input UTXO */}
          <div className="rounded-xl border border-slate-700 bg-slate-900/90 p-3.5 text-center">
            <div className="text-[10px] font-bold uppercase text-slate-400">1. Input Note (Consumed)</div>
            <div className="mt-1 text-2xl font-extrabold text-slate-200 line-through decoration-rose-400">₹{noteValue}</div>
            <div className="mt-1 text-[10px] text-rose-300">Marked SPENT forever</div>
          </div>

          <div className="flex justify-center">
            <ArrowRight className="h-5 w-5 rotate-90 text-fuchsia-400 md:rotate-0" />
          </div>

          {/* DTSP Engine */}
          <div className="rounded-xl border border-fuchsia-500/40 bg-fuchsia-500/10 p-3.5 text-center">
            <RefreshCw className="mx-auto h-5 w-5 text-fuchsia-300" />
            <div className="mt-1 text-xs font-extrabold text-white">DTSP 5-Peer Split</div>
            <div className="mt-0.5 text-[10px] text-fuchsia-200">Validates ownership · Prevents double-spend</div>
          </div>

          <div className="flex justify-center">
            <ArrowRight className="h-5 w-5 rotate-90 text-emerald-400 md:rotate-0" />
          </div>

          {/* Output UTXOs */}
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-emerald-500/45 bg-emerald-500/12 p-3 text-center">
              <div className="text-[9px] font-bold uppercase text-emerald-300">New UTXO A</div>
              <div className="mt-0.5 text-lg font-extrabold text-white">₹{payAmount}</div>
              <div className="text-[10px] text-emerald-200">To Shopkeeper</div>
            </div>
            <div className="rounded-xl border border-cyan-500/45 bg-cyan-500/12 p-3 text-center">
              <div className="text-[9px] font-bold uppercase text-cyan-300">New UTXO B</div>
              <div className="mt-0.5 text-lg font-extrabold text-white">₹{change}</div>
              <div className="text-[10px] text-cyan-200">Change to You</div>
            </div>
          </div>
        </div>

        {/* Token vs Account Quick Table */}
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full min-w-[540px] text-left text-xs">
            <thead className="bg-slate-900 text-[10px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-3.5 py-2">Feature</th>
                <th className="px-3.5 py-2 text-cyan-300">
                  <span className="inline-flex items-center gap-1"><Wallet className="h-3 w-3" /> Token-Based (UTXO / e₹-R)</span>
                </th>
                <th className="px-3.5 py-2 text-amber-300">
                  <span className="inline-flex items-center gap-1"><CreditCard className="h-3 w-3" /> Account-Based (UPI / e₹-W)</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 bg-slate-950/50">
              <tr>
                <td className="px-3.5 py-2 font-bold text-white">How Money Is Stored</td>
                <td className="px-3.5 py-2 text-slate-300">Unique signed digital notes (₹1, ₹2, ₹5… ₹500)</td>
                <td className="px-3.5 py-2 text-slate-300">Single numeric balance row in a bank database</td>
              </tr>
              <tr>
                <td className="px-3.5 py-2 font-bold text-white">How Double-Spend Stops</td>
                <td className="px-3.5 py-2 text-slate-300">Spent UTXO is burned & replaced atomically on Fabric peers</td>
                <td className="px-3.5 py-2 text-slate-300">Central CBS debit/credit lock on account row</td>
              </tr>
              <tr>
                <td className="px-3.5 py-2 font-bold text-white">Real-World Analogy</td>
                <td className="px-3.5 py-2 text-slate-300">Cash notes inside your physical wallet</td>
                <td className="px-3.5 py-2 text-slate-300">Balance shown on your bank passbook</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Simple Customer Pay & Receive Flow (6 Steps) */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-extrabold text-white">
          <Smartphone className="h-4 w-4 text-cyan-400" />
          Customer Pay & Receive — Simple 6-Step Journey
          <span className="ml-auto hidden items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300 sm:inline-flex">
            <ShieldCheck className="h-3 w-3" /> Final & Instant
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {PAY_RECEIVE_STEPS.map((s) => (
            <div key={s.step} className={`rounded-xl border p-3 ${s.color}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-black/35 text-[10px] font-extrabold text-white">
                  {s.step}
                </span>
                <span className="text-[9px] font-bold uppercase opacity-90">{s.actor}</span>
              </div>
              <div className="mt-2 text-xs font-extrabold text-white">{s.title}</div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-200">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
