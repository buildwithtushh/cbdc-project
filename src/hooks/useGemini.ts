import { useCallback, useState } from 'react'

export type GeminiMode = 'tutor' | 'interview' | 'runbook' | 'quiz'

const STORAGE_KEY = 'cbdc_studio_gemini_api_key'
const MODEL_KEY = 'cbdc_studio_gemini_model'

const SYSTEM_PROMPT = `You are an expert Indian CBDC (e-Rupee / e₹) Principal Architect, NPCI/RBI Regulatory Advisor, and Digital Product Mentor.
You strictly ground your answers in the participating Bank's SRS (version 1.4):
- Deployment: 2 nodes per bank — Primary Production (PR) & DR. Each DC PROD & DR node has 13 VMs totaling 268 vCPU, 1456 GB RAM, 4350 GB OS Disk (1 Bastion, 3 Master, 3 Infra, 6 Retail Workers). UAT has 9 VMs totaling 120 vCPU, 704 GB RAM, 2500 GB OS disk (+ temporary bootstrap server).
- SAN Storage (per PR/DR): 3 TB Block (Cluster Logging), 1 TB Block (Monitoring), 500 GB File (Registry Backup), 5 TB Block (CBDC App PV; UAT can start with 2 TB), 500 GB Block (Cluster Backup), 2 TB File (CBDC App Backup), 500 GB Object (Registry).
- Platform: RHEL 8.5, RedHat OpenShift, CRI-O runtime, Calico CNI, ELK 7.14 + Prometheus + Grafana, Private Docker/Nexus Registry.
- Tech Stack: Nginx 1.21.x / HAProxy 2.4 (L7 LB), Hyperledger Fabric 2.3 (Peers, 3TB SSD PVC), KeyDB v6.2.x (5 instances), MariaDB (2 instances, 64 vCPU/128GB/1.5TB SSD), Kafka 2.6.x + RabbitMQ 3, Luna HSM (2 TB ref), Angular v12 Frontend.
- Port Connectivity (Bi-directional NPCINET): ICA ↔ Root/TLS CA (30000, 30001); Peers Anchor P2P (30002–30012); Peers ↔ Orderer (30013–30020); Backend API ↔ Platform Node (30020, 30021); RTSP ↔ PSO (443, 7443); Monitoring Federation (30025–30028); Elastic Uptime Status (30022 / diagram 30022–30024).
- Key RTSP/DTSP links: Kafka delivers "FeedToken Stream" to RTSP Bank A; TPU Wallet API exposes "FeedToken API" to RTSP Bank A.
- Security Zones: L7 LB (Web DMZ, NPCINET/Internet), Identity & Peers (App, NPCINET), Interface/Wallet/Frontend (App, INTRANET), KeyDB/MariaDB/Kafka (DB, INTRANET), Monitoring (ES in DB, rest in App, NPCINET), HSM (HSM Zone, INTRANET).
- Critical SRS Exceptions: Open-source goodwill support is 12 months with no SLA. MariaDB Galera Cluster, Query Cache & Backup Agent unsupported → use Master-Slave replication & Velero/K8s snapshots. KeyDB Active Replication, Cluster Mode & Studio unsupported → use Passive replication & redis-cli. RabbitMQ Federation, Shovel & Web Management Plugin limited → use K8s PVC replication & rabbitmqctl. Redis Cluster/Sentinel/Desktop Manager complex → use PVC/LB/Operator & redis-cli. Source code audit is bank responsibility. ACM/ACS require separate hardware.

Format answers clearly using concise Markdown with bullet points, bold headers, port numbers, and actionable banking/product clarity.`

function buildOfflineResponse(prompt: string, mode: GeminiMode): string {
  const q = prompt.toLowerCase()

  if (mode === 'interview') {
    return `### 🎯 Interview Answer Framework (Offline Preview)

**Question Context:** *${prompt}*

**1. Executive Summary (30 sec):**
- Position CBDC (**e₹**) as RBI’s two-tier sovereign digital legal tender: **Wholesale (e₹-W)** for interbank settlement and **Retail (e₹-R)** for citizens & merchants.
- Highlight hands-on bank-side architecture coordination across **DTSP** (Hyperledger Fabric 2.3 blockchain node, ICA, Peers, TPU, MariaDB, KeyDB, Kafka, HSM) and **RTSP** (retail wallet orchestration connected to NPCI PSO on **443/7443**).

**2. Key Architectural Depth:**
- **High Availability:** Identical **PR & DR** OpenShift clusters (**268 vCPU / 1,456 GB RAM** each) running CRI-O + Calico CNI.
- **Compliance & Risk:** Strict zone isolation (DMZ / App / DB / HSM), **DPDP Act** off-chain PII storage in MariaDB, **Luna HSM** hardware signing, and **4-way EOD reconciliation** (DTSP ↔ RTSP ↔ CBS GL ↔ UPI Switch).
- **SRS Nuance Bonus (Impressive!):** Mention mitigating OpenShift exceptions — using **Master-Slave + Velero** instead of MariaDB Galera/Backup Agent, and **Passive Replication + \`redis-cli\`** instead of KeyDB Active Replication/Studio.

> 💡 *Tip: Enter your Google Gemini API key in the Settings panel above to generate unlimited live custom mock interviews and feedback!*`
  }

  if (mode === 'runbook') {
    return `### 📋 Structured Firewall / CR Runbook Draft (Offline Preview)

**Scope:** ${prompt}

| # | Component | Source → Dest | Ports | Direction | Verification Command |
|---|-----------|---------------|-------|-----------|----------------------|
| 1 | ICA ↔ Root/TLS CA | Bank ↔ NPCI | \`30000, 30001\` | Bi-Dir | \`nc -zv <npci-ca> 30000 30001\` |
| 2 | Anchor Peer Gossip | Bank ↔ NPCI | \`30002–30012\` | Bi-Dir | \`nc -zv <npci-peer> 30002\` |
| 3 | Orderer Consensus | Bank ↔ NPCI | \`30013–30020\` | Bi-Dir | \`nc -zv <npci-ord> 30013\` |
| 4 | Backend API | Bank ↔ NPCI | \`30020, 30021\` | Bi-Dir | \`nc -zv <npci-plat> 30020\` |
| 5 | RTSP ↔ PSO | Bank ↔ NPCI | \`443, 7443\` | Bi-Dir | \`nc -zv <npci-pso> 7443\` |
| 6 | Elastic Uptime | Bank → NPCI | \`30022–30024\` | Bi-Dir | \`nc -zv <npci-up> 30022\` |
| 7 | Monitoring Scrape | NPCI ↔ Bank | \`30025–30028\` | Bi-Dir | \`nc -zv <bank-prom> 30025\` |

**Mandatory Sign-Off Gates:**
1. **DIT & DC Team:** Confirm RHEL 8.5, CRI-O, Calico & SAN PV expansion readiness.
2. **Network & ISD:** Approve ACLs, mTLS certificates & Luna HSM slot attestation.
3. **UAT & NB&ET:** Execute Load, P2P, Merchant QR, Redemption, DR & 4-Way Recon tests.
4. **RBI Approval:** Submit compliance dossier before production cutover.

> 💡 *Connect a Gemini API key to generate custom YAML manifests, BRD/FRD sections, and detailed Change Request (CR) packs.*`
  }

  if (mode === 'quiz') {
    return `### 🧠 Quick Concept Drill (Offline Preview)

**Q:** Which two components integrate directly with **RTSP Bank A** in the On-Premise Node Architecture, and on what ports does RTSP talk to NPCI PSO?
- **Answer:** **Kafka Cluster** pushes the *FeedToken Stream* to RTSP Bank A, and **TPU Wallet API / Services** exposes the *FeedToken API* to RTSP Bank A. RTSP communicates with NPCI PSO over **Ports 443 and 7443** (bi-directional mTLS).

**Q:** Why must we check MariaDB replication with \`SHOW SLAVE STATUS\` instead of Galera?
- **Answer:** Per SRS Section 2.2, **Galera Cluster** is unsupported in OpenShift due to compatibility limitations.

> 💡 *Try the built-in **18-Question Interactive Quiz** tab right next to this panel, or add your Gemini API key to generate infinite custom quizzes!*`
  }

  // Tutor mode smart topic lookup
  if (q.includes('rtsp') || q.includes('dtsp')) {
    return `### 🔄 DTSP vs. RTSP — Clear Breakdown

- **DTSP (Distribution Token Service Provider):** The bank’s core blockchain & vault platform (**Hyperledger Fabric 2.3**, ICA-BANKA, PEER0–PEER4, Backend API, TPU Wallet API, MariaDB, KeyDB, Kafka, RabbitMQ, HSM). It connects to NPCI Platform Node (**30020/30021**), Root/TLS CA (**30000/30001**), Anchor Peers (**30002–30012**), and Orderer (**30013–30020**).
- **RTSP (Retail Token Service Provider):** The retail customer-facing token orchestration bridge inside the bank. It talks securely to **NPCI PSO** on **Ports 443 & 7443**, consumes the **FeedToken Stream** from Kafka, calls the **FeedToken API** on TPU Wallet Services, and integrates with App Backend / CBS.

**Simple Analogy:** *DTSP is the armored digital vault + blockchain notary; RTSP is the retail teller counter serving customers & CBS.*`
  }

  if (q.includes('port') || q.includes('firewall')) {
    return `### 🌐 NPCI ↔ Bank Whitelisted Ports (NPCINET)

- **\`30000, 30001\`** → ICA-BANKA ↔ NPCI Root CA & TLS CA (identities)
- **\`30002–30012\`** → Anchor Peer P2P gossip (cross-bank sync)
- **\`30013–30020\`** → Peers ↔ Ordering Service Nodes (Raft consensus)
- **\`30020, 30021\`** → Bank Backend API ↔ NPCI Platform Node
- **\`443, 7443\`** → RTSP Bank A ↔ NPCI PSO (mTLS)
- **\`30022–30024\`** → Elastic Uptime status pushes (SRS table lists \`30022\`)
- **\`30025–30028\`** → Federated Prometheus scraping`
  }

  if (q.includes('exception') || q.includes('mariadb') || q.includes('keydb') || q.includes('rabbit') || q.includes('redis')) {
    return `### ⚠️ Key SRS Exceptions & Workarounds

- **MariaDB:** Galera Cluster, Query Cache & Backup Agent are **unsupported** → Use **Master-Slave replication** + **Velero / K8s PV snapshots**.
- **KeyDB:** Active Replication, Cluster Mode & KeyDB Studio GUI are **unsupported/unstable** → Use **Passive Replication** + \`redis-cli\`.
- **RabbitMQ:** Federation, Shovel & Web Management Plugin face **K8s limits** → Use **PVC replication**, external LBs & \`rabbitmqctl\`.
- **Redis:** Cluster & Sentinel need careful K8s config; Desktop Manager inaccessible → Use **PVC/LB/Operators** + \`redis-cli\`.
- **Support:** Open-source goodwill support is **12 months with NO SLA**. Source code audit is **Bank responsibility**.`
  }

  return `### 🤖 CBDC Architecture Assistant (Offline Knowledge Mode)

You asked: **${prompt}**

Here is the grounded summary from the SRS (v1.4) and On-Premise Node Architecture:
- **Dual-Site Redundancy:** 2 identical OpenShift nodes (**PR + DR**), each **268 vCPU / 1,456 GB RAM / 4,350 GB OS Disk** plus SAN storage (**9.5 TB Block + 2.5 TB File + 0.5 TB Object**).
- **Platform Stack:** RHEL 8.5, OpenShift, **CRI-O**, **Calico CNI**, **Hyperledger Fabric 2.3**, **MariaDB**, **KeyDB v6.2.x**, **Kafka 2.6.x**, **RabbitMQ 3**, **Luna HSM**, **Angular v12**, and **ELK 7.14 / Prometheus / Grafana**.
- **RTSP ↔ DTSP Integration:** RTSP speaks to NPCI PSO (**443/7443**), receives **FeedToken Stream** from Kafka, and calls **FeedToken API** on TPU Wallet Services.

> 🔑 **Unlock Live Gemini AI:** Click **Gemini Key** at the top of the studio and paste your Google AI Studio key to get deep, conversational, personalized answers powered by **Gemini 2.5 Flash** or **Gemini 2.5 Pro**!`
}

export function useGemini() {
  const [apiKey, setApiKeyState] = useState<string>(() => {
    if (typeof window === 'undefined') return ''
    return localStorage.getItem(STORAGE_KEY) || ''
  })
  const [model, setModelState] = useState<string>(() => {
    if (typeof window === 'undefined') return 'gemini-2.5-flash'
    return localStorage.getItem(MODEL_KEY) || 'gemini-2.5-flash'
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const setApiKey = useCallback((key: string) => {
    const trimmed = key.trim()
    setApiKeyState(trimmed)
    if (typeof window !== 'undefined') {
      if (trimmed) localStorage.setItem(STORAGE_KEY, trimmed)
      else localStorage.removeItem(STORAGE_KEY)
    }
  }, [])

  const setModel = useCallback((m: string) => {
    setModelState(m)
    if (typeof window !== 'undefined') localStorage.setItem(MODEL_KEY, m)
  }, [])

  const generate = useCallback(
    async (prompt: string, mode: GeminiMode, extraContext?: string): Promise<{ text: string; isLive: boolean }> => {
      setIsLoading(true)
      setError(null)

      if (!apiKey) {
        await new Promise((r) => setTimeout(r, 380))
        setIsLoading(false)
        return { text: buildOfflineResponse(prompt, mode), isLive: false }
      }

      const modeInstruction: Record<GeminiMode, string> = {
        tutor: 'Act as a crystal-clear CBDC Technical Architecture Tutor. Explain concepts simply first, then add exact SRS specs/ports/protocols and real-world bank analogies. Do NOT output fake IP addresses or fabricated raw JSON payloads.',
        interview: 'Act as a senior Bank Deputy Manager / VP CBDC Product Interviewer. Provide a crisp executive answer, bulleted technical depth, regulatory angles, and 1 smart follow-up question.',
        runbook: 'Generate a clean, structured, production-ready deliverable (firewall matrix, CR checklist, UAT scenarios, or OpenShift runbook) with Markdown tables and copyable CLI commands using generic placeholder hostnames (no real/sample IPs).',
        quiz: 'Generate 3 challenging multiple-choice questions on this CBDC topic with options A-D, clearly marked answers, and concise SRS-backed explanations.',
      }

      try {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: `${SYSTEM_PROMPT}\n\nMode: ${modeInstruction[mode]}` }],
            },
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: extraContext
                      ? `${prompt}\n\nAdditional Context:\n${extraContext}`
                      : prompt,
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.45,
              maxOutputTokens: 1600,
            },
          }),
        })

        if (!response.ok) {
          const errBody = await response.json().catch(() => ({}))
          throw new Error(errBody?.error?.message || `Gemini API Error (${response.status})`)
        }

        const data = await response.json()
        const text =
          data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || '').join('') ||
          'No response returned from Gemini.'
        setIsLoading(false)
        return { text, isLive: true }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to reach Gemini API'
        setError(message)
        setIsLoading(false)
        return {
          text: `> ⚠️ **Live Gemini API Error:** ${message}\n\nFalling back to **Offline SRS Knowledge Mode**:\n\n${buildOfflineResponse(prompt, mode)}`,
          isLive: false,
        }
      }
    },
    [apiKey, model],
  )

  return {
    apiKey,
    model,
    isConfigured: Boolean(apiKey),
    isLoading,
    error,
    setApiKey,
    setModel,
    generate,
  }
}
