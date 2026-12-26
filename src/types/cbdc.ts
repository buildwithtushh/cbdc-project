export type ViewId =
  | 'overview'
  | 'simulator'
  | 'story'
  | 'architecture'
  | 'flows'
  | 'infrastructure'
  | 'compliance'
  | 'commands'
  | 'gemini'
  | 'glossary'

export type SecurityZone = 'NPCI' | 'DMZ' | 'APP' | 'DB' | 'HSM' | 'RTSP' | 'MONITORING'

export type TrafficFilter =
  | 'all'
  | 'identity'
  | 'fabric'
  | 'rtsp'
  | 'monitoring'
  | 'app'

export interface ArchNodeMeta {
  id: string
  label: string
  subtitle: string
  zone: SecurityZone
  layer: 'npci' | 'bank'
  category: string
  techVersion: string
  vcpu?: string
  ram?: string
  instances?: number
  storage?: string
  connectivity: string
  containerized: boolean
  ports: string[]
  description: string
  analogy: string
  inputs: { fromId: string; label: string; port?: string }[]
  outputs: { toId: string; label: string; port?: string }[]
  howItWorks: string[]
  failureScenario: string
  recoveryAction: string
  commands: string[]
  audioScript: string
  complianceNote: string
  exceptionNote?: string
}

export interface ArchEdgeMeta {
  id: string
  source: string
  target: string
  label: string
  ports?: string
  category: TrafficFilter
  bidirectional?: boolean
  color: string
  description: string
}

export interface FlowStep {
  id: string
  stepNumber: number
  title: string
  actor: string
  from: string
  to: string
  zone: string
  port?: string
  protocol: string
  latency: string
  description: string
  audioScript: string
  checkpoints: string[]
  complianceTag?: string
  highlightNodes: string[]
}

export interface CBDCFlowScenario {
  id: string
  title: string
  shortTitle: string
  badge: string
  accentColor: string
  summary: string
  businessOutcome: string
  actors: string[]
  steps: FlowStep[]
}

export interface ComponentSizing {
  component: string
  nodeType: string
  vcpu: number
  ramGb: number
  instances: number
  storage: string
  storageType: string
  zone: string
  connectivity: string
  containerized: string
  swVersion: string
  product: string
}

export interface VmRow {
  srNo: number
  role: string
  vcpu: number
  memoryGb: number
  storageGb: number
}

export interface SanStorageRow {
  id: number
  type: 'Block' | 'File' | 'Object'
  sizeLabel: string
  sizeGb: number
  purpose: string
  uatNote?: string
}

export interface PortRule {
  component: string
  source: string
  destination: string
  ports: string
  direction: string
  protocol: string
  purpose: string
  testCommand: string
  zone: string
}

export interface ExceptionItem {
  id: string
  component: string
  category: 'Unsupported Feature' | 'Incompatible Component' | 'Limited Access' | 'Third-Party Dependency' | 'Community Support' | 'General Exclusion' | 'Out of Scope'
  title: string
  detail: string
  impact?: string
  workaround?: string
}

export interface CommandItem {
  id: string
  category: string
  title: string
  command: string
  description: string
  environment: string
  riskLevel: 'Safe' | 'Verify' | 'Elevated'
  simulatedOutput: string
}

export interface ComplianceItem {
  id: string
  domain: 'RBI' | 'NPCI' | 'ISD / InfoSec' | 'DPDP Act' | 'CR & UAT Governance'
  title: string
  requirement: string
  bankAction: string
  evidence: string
  criticality: 'Mandatory' | 'High' | 'Recommended'
}

export interface QuizQuestion {
  id: string
  topic: string
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}

export interface GlossaryItem {
  term: string
  fullForm: string
  category: 'Core CBDC' | 'Architecture' | 'Blockchain' | 'Security & Infra' | 'Compliance & Ops'
  definition: string
  analogy: string
  whereInSRS: string
}
