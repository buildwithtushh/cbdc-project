export const CBDC_TIMELINE = [
  { year: '1990', name: 'ECS', note: 'Electronic Clearing Service' },
  { year: '2004', name: 'RTGS', note: 'Real-Time Gross Settlement' },
  { year: '2005', name: 'NEFT', note: 'Electronic Funds Transfer' },
  { year: '2010', name: 'IMPS', note: '24×7 Immediate Payment' },
  { year: '2011', name: 'CTS', note: 'Cheque Truncation System' },
  { year: '2012', name: 'NACH', note: 'Automated Clearing House' },
  { year: '2016', name: 'UPI', note: 'Instant Mobile Interoperability' },
  { year: '2022', name: 'e₹ Pilot', note: 'RBI Act Amended · CBDC-W & CBDC-R' },
  { year: '2026', name: 'UPI + CBDC', note: 'Unified Interop & Circular v1.0' },
]

export const CBDC_DESIGN_ELEMENTS = [
  {
    title: '1. Wholesale vs Retail',
    choice: 'Both (CBDC-W & CBDC-R)',
    simple: 'Wholesale (CBDC-W) is for banks settling interbank/G-Sec trades. Retail (CBDC-R / e₹) is digital cash for everyday citizens and shops.',
    color: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  },
  {
    title: '2. Direct / Indirect / Hybrid',
    choice: 'Indirect (Two-Tier) Model',
    simple: 'RBI creates & redeems e₹ only; commercial banks (TSPs) handle customer wallets, KYC, AML/CFT, and daily retail payments.',
    color: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300',
  },
  {
    title: '3. Token vs Account-Based',
    choice: 'Token (Retail) · Account (Wholesale)',
    simple: 'Like banknotes, Retail e₹ uses unique serial-numbered fixed denominations (₹0.50 to ₹2,000). Wholesale uses accounts for banks.',
    color: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  },
  {
    title: '4. Interest & Privacy',
    choice: 'Zero Interest · Managed Anonymity',
    simple: 'Non-remunerated (zero interest) so bank deposits stay safe. Privacy for small-value cash-like payments; traceable for high value (AML/CFT).',
    color: 'border-indigo-500/40 bg-indigo-500/10 text-indigo-300',
  },
]

export const MODEL_COMPARISON = [
  { aspect: 'Legal Claim / Liability', direct: 'Central Bank (RBI)', indirect: 'Central Bank (RBI)', hybrid: 'Central Bank (RBI)' },
  { aspect: 'Who Issues Tokens?', direct: 'Central Bank only', indirect: 'Central Bank issues; Banks distribute', hybrid: 'Central Bank issues; Banks distribute' },
  { aspect: 'Retail Operations & KYC', direct: 'Central Bank', indirect: 'Banks / Intermediaries (TSPs)', hybrid: 'Banks / Intermediaries (TSPs)' },
  { aspect: 'Retail Ledger Kept By', direct: 'Central Bank', indirect: 'Intermediaries (synced)', hybrid: 'Both Intermediaries & Central Bank' },
  { aspect: 'India Pilot Choice', direct: 'Too heavy for RBI alone', indirect: '✓ Preferred (Least Disruptive)', hybrid: 'Backup resilience concept' },
]

export const CBDC_BENEFITS = [
  {
    group: 'Lower Cash Cost',
    title: 'Cheaper Than Paper Notes',
    detail: 'India spent ₹4,984.80 Cr on currency security printing in FY 2021–22 (up from ₹4,012.10 Cr in FY 2020–21). Digital e₹ cuts printing, storage, ATM transport & ESG costs.',
  },
  {
    group: 'Instant Finality',
    title: 'Zero Settlement Risk',
    detail: 'Unlike bank deposit entries with counterparty risk, e₹ is direct RBI central-bank money — payments settle immediately like handing over real cash.',
  },
  {
    group: 'AML / CFT & Safety',
    title: 'Traceability + Fraud Shield',
    detail: 'Protects citizens from volatile private crypto while giving banks and regulators controlled traceability against money laundering & terror financing.',
  },
  {
    group: 'Programmability',
    title: 'Purpose-Bound Money',
    detail: 'Government subsidies, agri credit, or corporate allowances can be tied via smart contracts to approved merchant categories or expiry dates.',
  },
  {
    group: 'Offline & Inclusion',
    title: 'Works Beyond Internet',
    detail: 'Designed to evolve toward offline proximity payments (NFC/Bluetooth) for remote regions with weak connectivity, plus recoverability in Custodian wallets.',
  },
  {
    group: 'Cross-Border & Future Tech',
    title: 'Global & Quantum-Safe',
    detail: 'Aims for faster, cheaper remittances (global BIS projects like mBridge & Dunbar), vertical segmentation, instant token recall if compromised, and post-quantum security.',
  },
]

export const BIS_PRINCIPLES = [
  {
    name: '1. “Do No Harm”',
    desc: 'CBDC must never destabilize monetary policy or cause bank deposit runs (protected via zero interest & wallet holding caps).',
  },
  {
    name: '2. Coexistence',
    desc: 'e₹ complements physical cash and UPI — it adds a sovereign digital option instead of replacing existing payment rails.',
  },
  {
    name: '3. Innovation & Efficiency',
    desc: 'Drives healthy competition, lower operational costs, financial inclusion, and programmable money innovations.',
  },
]

export const BALANCE_SHEET_IMPACTS = [
  {
    scenario: 'Cash (Banknotes) → e₹',
    household: 'Swaps one RBI asset (paper note) for another (digital e₹). Net wealth unchanged.',
    bank: 'No impact on commercial bank balance sheet size — banks only facilitate the swap.',
    rbi: 'Swaps one liability (paper cash) for another (e₹). Total RBI balance sheet unchanged.',
  },
  {
    scenario: 'Bank Deposit (CBS) → e₹',
    household: 'Moves savings from bank deposit to RBI sovereign e₹ (same effect as ATM cash withdrawal).',
    bank: 'Both bank deposit liability and reserve asset shrink slightly — managed via holding caps & zero interest.',
    rbi: 'Swaps bank reserve liability into currency-in-circulation (e₹) liability. Zero free money printed!',
  },
]

export const NPCI_CBDC_SECTION_24_RULES = [
  {
    clause: 'Section 24.1',
    title: 'Only Scan & Pay via UPI QR',
    rule: 'CBDC wallet holders can pay Person & Merchant recipients using standard UPI QR codes — no separate CBDC-specific QR needed.',
    tag: 'Allowed',
    tone: 'emerald',
  },
  {
    clause: 'Section 24.2',
    title: 'Strictly Blocked Methods',
    rule: 'Cash withdrawal, Gallery Share & Pay (static image upload), or any other non-scan method are NOT allowed for CBDC-to-UPI transactions.',
    tag: 'Restricted',
    tone: 'rose',
  },
  {
    clause: 'Section 24.3',
    title: 'No Credit-Account Wallet Top-Up',
    rule: 'CBDC wallet issuers must NOT allow loading/topping up an e₹ wallet using credit cards or credit line accounts.',
    tag: 'Mandatory',
    tone: 'rose',
  },
  {
    clause: 'Section 24.4',
    title: 'Two-Level CBDC Identification',
    rule: 'Every CBDC → UPI transaction must be distinctly flagged at TWO levels: handle `@dr<bankname>` AND a dedicated CBDC purpose code.',
    tag: 'Tech Rule',
    tone: 'cyan',
  },
]

export const NPCI_RELATED_KEY_RULES = [
  {
    topic: 'Device Binding & SIM Safety (Sec 3.4 & 2.9)',
    simple: 'Payer PSP owns first-factor device binding, app security & dynamic Credblock. On iOS handset change/reinstall, user must freshly reset PIN.',
  },
  {
    topic: 'UPI LITE vs CBDC (Sec 18)',
    simple: 'UPI LITE is an on-device non-interest wallet mirror of a bank deposit (small offline/low-value tx). CBDC (e₹) is direct sovereign RBI liability!',
  },
  {
    topic: 'e-RUPI Voucher vs Programmable e₹ (Sec 28)',
    simple: 'e-RUPI is a prepaid non-transferable voucher (max 1-year validity, merchant-only matching MCC). Programmable e₹ applies smart rules directly to sovereign tokens.',
  },
  {
    topic: 'Biometric Auth Safeguards (Sec 9)',
    simple: 'Requires explicit consent, auto-disables after 90 days inactivity or PIN reset, and mandates cryptographic key rotation within 1 year.',
  },
  {
    topic: 'Data Localization & CERT-In Audit (Sec 12.9)',
    simple: 'PII stays strictly inside the bank’s data center. Annual CERT-In empanelled auditor review of API usage required by May 31 each year.',
  },
  {
    topic: 'API Header Whitelist (Sec 12.8)',
    simple: 'Reverse proxies / gateways must allow only 4 headers (`Host`, `Content-Length`, `Content-Type/Accept`, `User-Agent`) and strip unauthorized headers.',
  },
  {
    topic: 'Settlement Cycles & UDIR (Sec 29 & 32)',
    simple: '10 settlement cycles/day + DC1/DC2 dispute cycles settled via MNSB in RTGS. No manual exception credits on T+0 — only T+1 after checking URCS reports!',
  },
  {
    topic: 'UPI HELP & Grievance TAT (Sec 31 & 33)',
    simple: 'AI-powered multilingual support, real-time pending status APIs, online UDIR refunds, and strict RBI Turn Around Time (TAT) adherence.',
  },
]
