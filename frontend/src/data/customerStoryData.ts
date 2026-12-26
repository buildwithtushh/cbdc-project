export interface OnboardingStep {
  id: string
  step: number
  title: string
  shortTitle: string
  phoneScreenTitle: string
  phoneBadge: string
  phoneBullets: string[]
  phoneCta: string
  phase: 'App Security' | 'SIM Binding' | 'Wallet & KYC' | 'DTSP Blockchain'
  actorPath: string
  technicalDetail: string
  securityCheck: string
  ifTampered: string
  audioScript: string
  checkpoints: string[]
}

export interface IssuanceStep {
  id: string
  step: number
  title: string
  from: string
  to: string
  rail: string
  description: string
  accountingNote: string
  audioScript: string
  balances: {
    bankRtgsAtRbiCr: number
    bankCbdcVaultCr: number
    retailCirculatingCr: number
    customerWalletINR: number
    customerSavingsINR: number
    cbsPoolGlINR: number
  }
}

export interface StackLayer {
  id: string
  tier: string
  title: string
  subtitle: string
  accent: string
  components: string[]
  talksTo: string
  protocolPort: string
  simpleRole: string
}

export interface InterviewQA {
  id: string
  question: string
  category: string
  shortAnswer: string
  deepPoints: string[]
}

export const ONBOARDING_SIM_STEPS: OnboardingStep[] = [
  {
    id: 'ob-1',
    step: 1,
    title: 'Download e₹ App & Device Integrity Check',
    shortTitle: 'App & Integrity',
    phoneScreenTitle: 'Digital Rupee (e₹)',
    phoneBadge: 'Security Scan',
    phoneBullets: [
      'Official Play Store / App Store signature verified',
      'Root / Jailbreak / Emulator / Hook detection',
      'USB debugging & screen-overlay malware blocked',
      'Hardware Keystore / Secure Enclave initialized',
    ],
    phoneCta: 'Checking Device Safety...',
    phase: 'App Security',
    actorPath: 'Mobile App → Local OS TEE / Play Integrity → L7 LB (DMZ)',
    technicalDetail:
      'Before any login screen appears, the e₹ app verifies Play Integrity / DeviceCheck attestation, ensures the OS is not rooted or jailbroken, enforces SSL Certificate Pinning (blocking intercept proxies), and creates an app-bound asymmetric keypair inside Android Keystore / iOS Secure Enclave.',
    securityCheck: 'Zero-trust device attestation + TLS 1.3 SSL pinning + non-exportable hardware keypair.',
    ifTampered: 'App immediately terminates with "Security risk detected — rooted/debugging environment not allowed."',
    audioScript:
      'Step 1: When a customer opens the e-Rupee app, it runs device integrity attestation, blocks rooted phones or debugging tools, pins the bank SSL certificate, and creates a hardware-backed encryption key inside the Secure Enclave.',
    checkpoints: [
      'Official app store binary signature verified',
      'Root, jailbreak, emulator & debugging hooks absent',
      'TLS 1.3 SSL certificate pinning active',
      'Non-exportable hardware keypair created in TEE / Secure Enclave',
    ],
  },
  {
    id: 'ob-2',
    step: 2,
    title: 'Choose Registered SIM Slot (Dual-SIM Check)',
    shortTitle: 'Select SIM',
    phoneScreenTitle: 'Verify Mobile Number',
    phoneBadge: 'SIM Detection',
    phoneBullets: [
      'Detects available SIM 1 / SIM 2 slots locally',
      'Reads active subscription slot & carrier metadata',
      'Requires active SMS plan & cellular radio on SIM',
      'Blocks Wi-Fi-only or SIM-less tablets',
    ],
    phoneCta: 'Send Encrypted Verification SMS',
    phase: 'SIM Binding',
    actorPath: 'Customer Phone → Android/iOS Telephony Manager',
    technicalDetail:
      'The app reads available SIM subscription slots via OS telephony APIs. The customer picks the SIM registered with their bank account. Why? Because CBDC mandates strict device + SIM binding: a fraudster cannot log into your e₹ wallet from another phone just by stealing an OTP.',
    securityCheck: 'Validates physical SIM presence inside the exact device slot with active cellular radio.',
    ifTampered: 'If SIM is absent or switched to a different phone, registration halts immediately.',
    audioScript:
      'Step 2: For Dual-SIM phones, the customer picks the SIM card registered with their bank account. CBDC mandates hardware SIM binding so nobody can hijack your wallet from another phone using only an OTP.',
    checkpoints: [
      'Physical SIM card detected inside the selected slot',
      'Active cellular network & outbound SMS capability confirmed',
      'Wi-Fi-only registration without mobile network blocked',
      'SIM slot index recorded for ongoing swap detection',
    ],
  },
  {
    id: 'ob-3',
    step: 3,
    title: 'Silent Outbound Encrypted SMS (The Core of SIM Binding!)',
    shortTitle: 'Silent SMS',
    phoneScreenTitle: 'Binding SIM Securely...',
    phoneBadge: 'No OTP Needed',
    phoneBullets: [
      'App generates cryptographic Device Nonce + Hash',
      'Sends encrypted silent SMS from SIM to Bank/NPCI VMN',
      'Customer does NOT type any SMS or OTP manually',
      'Auto-polls backend every few seconds until confirmed',
    ],
    phoneCta: 'Waiting for Telecom Network...',
    phase: 'SIM Binding',
    actorPath: 'Physical SIM → Telecom SMSC → Virtual Mobile Number (VMN) → App Backend → RTSP',
    technicalDetail:
      'This is the core mechanism behind SIM Binding (the same proven model as UPI). The bank generates a one-time random challenge nonce. The app embeds that nonce and device fingerprint inside an encrypted SMS sent OUTBOUND from the physical SIM directly to the bank/NPCI Virtual Mobile Number (VMN). Because the telecom operator’s SMSC stamps the genuine originating mobile number, nobody can spoof it over the internet!',
    securityCheck: 'Carrier-verified originating mobile number matched against bank challenge nonce + hardware device fingerprint.',
    ifTampered: 'Replayed SMS, altered message, or SMS arriving from a different phone number fails nonce/sender verification.',
    audioScript:
      'Step 3: This is how SIM binding actually works. The app sends an encrypted silent SMS containing a one-time nonce and device fingerprint straight from the physical SIM to the bank Virtual Mobile Number. The telecom network stamps the genuine sender mobile number, preventing spoofing without needing a typed OTP.',
    checkpoints: [
      'One-time random challenge nonce issued by backend with short expiry',
      'Encrypted silent SMS dispatched directly via chosen physical SIM',
      'Telecom operator SMSC cryptographically confirms real sender number',
      'Zero manual OTP typing — defeats OTP phishing & remote hijacking',
    ],
  },
  {
    id: 'ob-4',
    step: 4,
    title: 'Telecom Proof Verified & Binding Token Issued',
    shortTitle: 'SIM Bound',
    phoneScreenTitle: 'Device & SIM Verified!',
    phoneBadge: 'Hardware Bound',
    phoneBullets: [
      'Backend confirms: SIM number == Registered Mobile',
      'Stores binding: Mobile ↔ SIM Slot ↔ Device Public Key',
      'Issues signed short-lived session token',
      'Continuous check on every app launch for SIM swap',
    ],
    phoneCta: 'Continue to Profile Setup',
    phase: 'SIM Binding',
    actorPath: 'App Backend → KeyDB (Temp Lock) + MariaDB (Binding Record)',
    technicalDetail:
      'Once the VMN gateway confirms the silent SMS matches the pending nonce in KeyDB (short TTL), the server binds the customer mobile number hash, physical device public key, and SIM subscription ID inside MariaDB. From now on, if the customer swaps the SIM, clears app data, or clones the phone, the binding breaks and forces fresh re-binding.',
    securityCheck: 'One-wallet-one-active-device rule; SIM swap triggers automatic wallet freeze & re-verification.',
    ifTampered: 'SIM removed or swapped → App shows "SIM changed — please re-verify wallet" and blocks spending.',
    audioScript:
      'Step 4: The bank verifies the silent SMS against the temporary nonce in KeyDB and permanently binds the customer mobile number, SIM slot, and device public key inside MariaDB. If the SIM is ever removed or swapped, the wallet immediately locks.',
    checkpoints: [
      'Pending nonce matched & immediately consumed inside KeyDB',
      'Binding tuple stored securely in encrypted MariaDB (DB Zone)',
      'Strict one-wallet-to-one-active-device rule enforced',
      'Automatic lock & re-binding triggered on every detected SIM change',
    ],
  },
  {
    id: 'ob-5',
    step: 5,
    title: 'KYC Verification & Wallet Tier Assignment',
    shortTitle: 'KYC & Tier',
    phoneScreenTitle: 'Verify Your Identity',
    phoneBadge: 'DPDP Compliant',
    phoneBullets: [
      'Capture explicit DPDP Act privacy & terms consent',
      'Link via Bank Customer KYC / PAN / Aadhaar e-KYC',
      'Min-KYC (low-value cash use) vs Full-KYC tier',
      'Sets RBI daily load, holding & transaction caps',
    ],
    phoneCta: 'Set Wallet Name & Continue',
    phase: 'Wallet & KYC',
    actorPath: 'App Backend → Interface APIs → CBS / CKYC → MariaDB (Off-Chain PII)',
    technicalDetail:
      'Under RBI guidelines, wallets support tiered KYC (minimum-KYC vs full-KYC). Customer consent is recorded per India’s DPDP Act 2023. Crucially, personal data (Name, PAN, Aadhaar token, Phone) stays strictly OFF-CHAIN inside the bank’s encrypted MariaDB DB Zone — never exposed on the shared Hyperledger Fabric ledger!',
    securityCheck: 'DPDP Act explicit consent + PII off-chain isolation + RBI tiered velocity caps.',
    ifTampered: 'Unverified or blocked KYC customer cannot surpass regulatory wallet ceilings or activate full P2P.',
    audioScript:
      'Step 5: The customer grants DPDP privacy consent and completes KYC verification. Crucially, personal details like name and PAN stay safely off-chain inside MariaDB—only anonymous wallet identifiers ever touch the shared blockchain.',
    checkpoints: [
      'Explicit customer consent captured under DPDP Act 2023',
      'KYC tier assigned (Minimum-KYC vs Full-KYC limits)',
      'All personal identity data stored strictly off-chain in MariaDB',
      'Zero personal information placed on Hyperledger Fabric ledger',
    ],
  },
  {
    id: 'ob-6',
    step: 6,
    title: 'Wallet PIN & Recovery PIN Setup',
    shortTitle: 'Set Wallet PIN',
    phoneScreenTitle: 'Create e₹ Wallet PIN',
    phoneBadge: '2-Factor Auth',
    phoneBullets: [
      '6-digit e₹ Wallet PIN (for Load / Pay / Redeem)',
      'Optional Biometric unlock for opening the app',
      'Encrypted end-to-end before leaving the phone',
      'Separate from ATM / UPI PIN for extra safety',
    ],
    phoneCta: 'Confirm 6-Digit PIN',
    phase: 'Wallet & KYC',
    actorPath: 'Mobile App (Hardware Encrypt) → RTSP → HSM Verification',
    technicalDetail:
      'The customer sets a dedicated 6-digit CBDC Wallet PIN (distinct from login biometrics and UPI PIN). The PIN is encrypted inside the phone using the bank’s public key before transmission and verified strictly inside the protected cryptographic boundary — never stored in plain text.',
    securityCheck: 'Zero plaintext PIN storage; progressive lockout after repeated invalid attempts.',
    ifTampered: 'Repeated wrong PIN entries trigger automatic temporary wallet lock & security alert.',
    audioScript:
      'Step 6: The customer sets a dedicated 6-digit e-Rupee Wallet PIN. It is encrypted with the bank public key before leaving the phone and never stored in plain text.',
    checkpoints: [
      'Dedicated 6-digit CBDC Wallet PIN separated from UPI/ATM PIN',
      'PIN encrypted end-to-end inside device before leaving phone',
      'Zero plaintext storage across servers, logs, or databases',
      'Brute-force retry lockout & customer SMS alert enforced',
    ],
  },
  {
    id: 'ob-7',
    step: 7,
    title: 'Bank Account Discovery & Linking (for Load / Redeem)',
    shortTitle: 'Link Bank A/C',
    phoneScreenTitle: 'Link Your Bank Account',
    phoneBadge: 'CBS Connected',
    phoneBullets: [
      'Auto-fetches Savings Account linked to bound mobile',
      'Verifies with Debit Card details + OTP (or Aadhaar OTP)',
      'Binds account token for instant Load & Redeem',
      'Zero savings interest applies to e₹ wallet balance',
    ],
    phoneCta: 'Link Account & Create Wallet',
    phase: 'Wallet & KYC',
    actorPath: 'App → RTSP → Interface APIs → Core Banking System (CBS)',
    technicalDetail:
      'Using the verified mobile number, Interface APIs query Core Banking (CBS) to discover the customer’s active savings/current account. After debit-card or Aadhaar OTP authentication, the bank links a tokenized account reference so the customer can seamlessly load e₹ from CBS or redeem e₹ back to CBS.',
    securityCheck: 'Real-time CBS account status check (active/non-frozen) + tokenized account reference.',
    ifTampered: 'Frozen, dormant, or mismatching KYC accounts are automatically rejected from linking.',
    audioScript:
      'Step 7: Using the verified mobile number, Interface APIs discover the customer Core Banking savings account. After OTP or debit card check, the account is linked for instant loading and redemption.',
    checkpoints: [
      'Active CBS account matched to verified bound mobile number',
      'Second-factor Debit Card / Aadhaar OTP verification passed',
      'Frozen, closed, or KYC-mismatch accounts blocked from linking',
      'Tokenized account mapping saved for Load & Redeem cycles',
    ],
  },
  {
    id: 'ob-8',
    step: 8,
    title: 'DTSP Wallet Provisioning on Hyperledger Fabric!',
    shortTitle: 'Fabric Wallet',
    phoneScreenTitle: 'Your e₹ Wallet is Ready!',
    phoneBadge: 'Live on Ledger',
    phoneBullets: [
      'Identity Services requests certificate from ICA-BANKA',
      'Luna HSM signs pseudonymous wallet identity key',
      'Wallet ID registered on PEER0–PEER4 blockchain',
      'Kafka streams live confirmation → RTSP → Wallet Active',
    ],
    phoneCta: 'Load e₹ & Start Paying',
    phase: 'DTSP Blockchain',
    actorPath: 'RTSP → Identity Svc → ICA-BANKA + Luna HSM → PEER0–PEER4 → Orderer → Kafka',
    technicalDetail:
      'This is where RTSP hands off to DTSP! Identity Services obtains an X.509 certificate from ICA-BANKA (trusted by NPCI Root CA on Ports 30000/30001), signs the wallet creation transaction inside Luna HSM, registers the anonymous Wallet ID on Hyperledger Fabric (PEER0–PEER4 → Ordering Service 30013–30020), and Kafka streams confirmation back to RTSP. Customer wallet is live at ₹0 balance!',
    securityCheck: 'Cryptographic identity anchored in NPCI Root CA + tamper-proof ledger registration.',
    ifTampered: 'Any duplicate wallet registration or unsigned proposal is automatically rejected by Fabric chaincode.',
    audioScript:
      'Step 8: Now RTSP connects to DTSP. Identity Services enrolls the wallet via ICA Bank A and Luna HSM, registers the anonymous wallet ID on Hyperledger Fabric peers, and Kafka streams confirmation back to the app. The customer e-Rupee wallet is live!',
    checkpoints: [
      'X.509 certificate issued by ICA-BANKA under NPCI Root CA trust',
      'Hardware-signed wallet creation sealed inside Luna HSM',
      'Pseudonymous wallet record committed on Hyperledger Fabric ledger',
      'Kafka FeedToken Stream notifies RTSP — wallet ready at ₹0 balance',
    ],
  },
]

export const RBI_BANK_ISSUANCE_STEPS: IssuanceStep[] = [
  {
    id: 'iss-1',
    step: 1,
    title: 'Starting State: Bank Holds Cash at RBI (RTGS / NDA)',
    from: 'Bank A Treasury',
    to: 'RBI Account (e-Kuber)',
    rail: 'RTGS / Nodal Deposit A/C',
    description:
      'Before a bank can give even ₹1 of digital currency to customers, it holds liquid reserve funds in its Current / Nodal Deposit Account (RTGS) at the Reserve Bank of India (e.g., ₹250 Cr). Customer has ₹5,000 in their CBS savings account.',
    accountingNote: 'No e₹ tokens have been minted for Bank A yet — 100% resides as central bank RTGS reserve money.',
    audioScript:
      'Stage 1: Bank A starts with 250 crore rupees sitting in its RTGS current account at the Reserve Bank of India. It has zero e-Rupee tokens in its vault yet. Our customer has 5,000 rupees in their savings account.',
    balances: {
      bankRtgsAtRbiCr: 250,
      bankCbdcVaultCr: 0,
      retailCirculatingCr: 0,
      customerWalletINR: 0,
      customerSavingsINR: 5000,
      cbsPoolGlINR: 0,
    },
  },
  {
    id: 'iss-2',
    step: 2,
    title: 'Bank Requests Sovereign e₹ Stock (Indent)',
    from: 'Bank A Treasury / RTSP',
    to: 'RBI (via e-Kuber / NPCI)',
    rail: 'Sovereign Indent Request',
    description:
      'Anticipating retail wallet demand, Bank A places a digital currency indent requesting ₹100 Crore in e₹ tokens across denominations (₹0.50 coins up to ₹2,000 notes) — just like ordering physical cash bundles from an RBI Currency Chest!',
    accountingNote: 'Identical to withdrawing physical banknotes from RBI, except delivered cryptographically.',
    audioScript:
      'Stage 2: Just like ordering physical cash bundles from an RBI currency chest, Bank A submits an indent to RBI requesting 100 crore rupees worth of digital e-Rupee denominations.',
    balances: {
      bankRtgsAtRbiCr: 250,
      bankCbdcVaultCr: 0,
      retailCirculatingCr: 0,
      customerWalletINR: 0,
      customerSavingsINR: 5000,
      cbsPoolGlINR: 0,
    },
  },
  {
    id: 'iss-3',
    step: 3,
    title: 'RBI Debits RTGS & Mints Sovereign e₹ Tokens!',
    from: 'RBI Central Mint',
    to: 'NPCI Platform Node / PSO',
    rail: 'RBI Mint → Sovereign Ledger',
    description:
      'RBI debits ₹100 Cr from Bank A’s RTGS/NDA balance (dropping ₹250 Cr → ₹150 Cr) and cryptographically mints ₹100 Cr of serial-numbered sovereign e₹ tokens. It is a 1:1 balance-sheet conversion — zero new money printed out of thin air!',
    accountingNote: 'RBI Liability swaps 1:1 from "Bank Deposits" to "Currency in Circulation (e₹)" — zero inflation!',
    audioScript:
      'Stage 3: RBI debits 100 crore rupees from Bank A RTGS account and cryptographically mints 100 crore rupees of serial-numbered e-Rupee tokens. No extra money is created—it is a strict one-to-one conversion backed by RBI.',
    balances: {
      bankRtgsAtRbiCr: 150,
      bankCbdcVaultCr: 0,
      retailCirculatingCr: 0,
      customerWalletINR: 0,
      customerSavingsINR: 5000,
      cbsPoolGlINR: 0,
    },
  },
  {
    id: 'iss-4',
    step: 4,
    title: 'NPCI Loads Bank A’s Sovereign Vault',
    from: 'NPCI Platform Node & Orderer',
    to: 'Bank A DTSP (PEER0–PEER4)',
    rail: 'NPCINET (Ports 30002–30021)',
    description:
      'NPCI Platform Node credits ₹100 Cr of signed e₹ tokens into Bank A’s sovereign vault on Hyperledger Fabric. Bank A’s PEER0–PEER4 commit the block from the Raft Orderer (30013–30020), TPU records token denominations, and Kafka streams the fresh FeedToken inventory to RTSP!',
    accountingNote: 'Bank A now holds ₹150 Cr in RTGS + ₹100 Cr in Sovereign Digital Vault = ₹250 Cr total unchanged!',
    audioScript:
      'Stage 4: NPCI credits the 100 crore tokens into Bank A sovereign vault on Hyperledger Fabric. Bank peers commit the block, TPU inventories the denominations, and Kafka streams the ready inventory to RTSP.',
    balances: {
      bankRtgsAtRbiCr: 150,
      bankCbdcVaultCr: 100,
      retailCirculatingCr: 0,
      customerWalletINR: 0,
      customerSavingsINR: 5000,
      cbsPoolGlINR: 0,
    },
  },
  {
    id: 'iss-5',
    step: 5,
    title: 'Customer Converts ₹500 Savings → e₹ Wallet Load',
    from: 'Customer CBS A/C',
    to: 'Customer e₹ Wallet (via RTSP/TPU)',
    rail: 'CBS + RTSP (443/7443) + Fabric',
    description:
      'Customer taps "Load ₹500". Bank debits ₹500 from Customer Savings (₹5,000 → ₹4,500) and parks it in CBS Pool GL (₹0 → ₹500). RTSP notifies NPCI PSO and calls TPU FeedToken API, which transfers ₹500 in signed tokens from Bank’s Vault into the Customer’s mobile wallet!',
    accountingNote: 'Notice exact parity: CBS Pool GL (₹500) == Customer Wallet e₹ (₹500)! Verified nightly in 4-way recon.',
    audioScript:
      'Stage 5: When the customer loads 500 rupees, CBS debits their savings account and moves 500 rupees into the CBDC Pool GL. Simultaneously, TPU transfers 500 rupees of real signed tokens from Bank A vault straight into the customer wallet.',
    balances: {
      bankRtgsAtRbiCr: 150,
      bankCbdcVaultCr: 99.99995,
      retailCirculatingCr: 0.00005,
      customerWalletINR: 500,
      customerSavingsINR: 4500,
      cbsPoolGlINR: 500,
    },
  },
  {
    id: 'iss-6',
    step: 6,
    title: 'Customer Pays ₹200 at Merchant QR (Zero MDR, Instant!)',
    from: 'Customer e₹ Wallet',
    to: 'Merchant (e₹ or UPI Account)',
    rail: 'Fabric P2P / UPI Interop',
    description:
      'Customer scans a regular UPI QR code and pays ₹200. Customer e₹ balance drops ₹500 → ₹300 (with exact note splitting inside TPU + HSM signing). NPCI PSO routes settlement to the merchant’s bank over the UPI switch — merchant receives ₹200 instantly!',
    accountingNote: 'Sovereign tokens move with atomic finality; dual-leg Fabric & UPI references are matched in EOD 4-way recon.',
    audioScript:
      'Stage 6: The customer scans any UPI merchant QR and pays 200 e-Rupees. TPU splits the denomination, HSM signs it, Fabric locks the block, and NPCI settles 200 rupees instantly into the merchant bank account.',
    balances: {
      bankRtgsAtRbiCr: 150,
      bankCbdcVaultCr: 99.99995,
      retailCirculatingCr: 0.00005,
      customerWalletINR: 300,
      customerSavingsINR: 4500,
      cbsPoolGlINR: 500,
    },
  },
]

export const FULL_STACK_LAYERS: StackLayer[] = [
  {
    id: 'l1',
    tier: 'Layer 1 · User Phone',
    title: 'e₹ Mobile Wallet App (Android / iOS)',
    subtitle: 'SIM-Bound · Hardware Keystore · TLS 1.3 Pinning',
    accent: 'border-indigo-500/50 bg-indigo-500/10 text-indigo-300',
    components: ['SIM Binding (Silent SMS)', 'Play Integrity Check', 'Wallet PIN / Biometric', 'QR Scanner (e₹ + UPI)'],
    talksTo: 'Bank Web DMZ (Load Balancer L7)',
    protocolPort: 'HTTPS / TLS 1.3 (Port 443)',
    simpleRole: 'Displays digital currency notes like a physical purse; holds non-exportable device keys.',
  },
  {
    id: 'l2',
    tier: 'Layer 2 · Bank Edge & Legacy',
    title: 'DMZ, App Backend, CBS & UPI Switch',
    subtitle: 'Customer Gateway & Fiat Accounting Bridge',
    accent: 'border-slate-400/50 bg-slate-800/70 text-slate-200',
    components: ['L7 LB (Nginx / HAProxy)', 'App Backend & WAF', 'Core Banking (CBS + Pool GL)', 'UPI Switch / Soundbox'],
    talksTo: 'RTSP Bank A & Internal Interface APIs',
    protocolPort: 'HTTPS (443/8443) · ISO 8583',
    simpleRole: 'Authenticates mobile traffic, debits/credits savings accounts, and connects merchant UPI QRs.',
  },
  {
    id: 'l3',
    tier: 'Layer 3 · Bank Retail Engine',
    title: 'RTSP (Retail Token Service Provider)',
    subtitle: 'Retail Rules · KYC Caps · Direct Link to NPCI PSO',
    accent: 'border-amber-500/55 bg-amber-500/10 text-amber-300',
    components: ['RTSP Microservices', 'KYC Tier Limit Engine', 'FeedToken API Client', 'FeedToken Stream Consumer'],
    talksTo: 'NPCI PSO (up) · TPU Wallet API & Kafka (down)',
    protocolPort: 'mTLS 443, 7443 (PSO) · Kafka 9092',
    simpleRole: 'The retail teller counter orchestrating Load, P2P, QR, Redeem, and customer wallet state.',
  },
  {
    id: 'l4',
    tier: 'Layer 4 · Bank Blockchain Node (OpenShift PR & DR)',
    title: 'DTSP (Distribution Token Service Provider)',
    subtitle: '268 vCPU · 1,456 GB RAM · 12.5 TB SAN per Site (×2)',
    accent: 'border-cyan-500/55 bg-cyan-500/10 text-cyan-300',
    components: ['ICA-BANKA', 'PEER0–PEER4 (Fabric 2.3)', 'TPU Wallet API', 'MariaDB (1.5 TB) & KeyDB (5×)', 'Kafka (1 TB) & RabbitMQ', 'Luna HSM (FIPS)', 'ELK / Prom / Grafana'],
    talksTo: 'NPCI CA (30000-01), Anchor Peers (30002-12), Orderer (30013-20), Platform (30020-21), Monitoring (30022-28)',
    protocolPort: 'NPCINET + Isolated INTRANET DB/HSM Zones',
    simpleRole: 'The armored digital vault, denomination change-maker, hardware signer, and tamper-proof ledger node.',
  },
  {
    id: 'l5',
    tier: 'Layer 5 · Sovereign Core',
    title: 'NPCI Datacenter & RBI (Central Bank)',
    subtitle: 'Legal Tender Minting · Consortium Trust · Finality',
    accent: 'border-emerald-500/55 bg-emerald-500/10 text-emerald-300',
    components: ['RBI e-Kuber / Mint', 'NPCI PSO Switch', 'Platform Node (Vaults)', 'Root CA & TLS CA', 'Raft Ordering Nodes', 'Central Monitoring NOC'],
    talksTo: 'All Participating Banks via Dedicated NPCINET',
    protocolPort: '443, 7443 & 30000–30028 (Bi-dir)',
    simpleRole: 'Mints sovereign e₹ 1:1 against RTGS reserves, runs Raft ordering consensus, and monitors ecosystem SLAs.',
  },
]

export const INTERVIEW_QA: InterviewQA[] = [
  {
    id: 'iq1',
    category: 'Onboarding & Security',
    question: 'How does SIM binding work in the CBDC app, and why not just use OTP?',
    shortAnswer: 'Outbound encrypted silent SMS from the physical SIM to a bank/NPCI VMN gives carrier-verified sender identity tied to a device keypair.',
    deepPoints: [
      'App generates a random nonce + hardware device fingerprint and sends it via SMS from the chosen SIM slot.',
      'The telecom SMSC stamps the real originating MSISDN — making remote internet spoofing impossible.',
      'Binds Mobile Hash ↔ SIM Slot ↔ Device Public Key in MariaDB; swapping SIM or cloning device immediately locks the wallet.',
      'An OTP alone can be social-engineered/phished onto a fraudster’s phone; SIM binding guarantees physical possession.',
    ],
  },
  {
    id: 'iq2',
    category: 'RBI Monetary Flow',
    question: 'How does a bank actually get CBDC tokens? Does RBI print free money?',
    shortAnswer: 'No — it is a strict 1:1 swap against the bank’s existing RTGS/NDA balance at RBI (just like withdrawing physical cash bundles from a currency chest).',
    deepPoints: [
      'Bank places an indent request with RBI for digital denominations.',
      'RBI debits Bank’s RTGS Current Account and mints equal serial-numbered e₹ tokens.',
      'NPCI Platform Node credits the bank’s sovereign vault on Hyperledger Fabric.',
      'e₹ bears zero interest and shifts RBI’s liability from Bank Deposits to Currency in Circulation.',
    ],
  },
  {
    id: 'iq3',
    category: 'Architecture',
    question: 'What is the difference between RTSP and DTSP in one crisp sentence?',
    shortAnswer: 'DTSP is the bank’s blockchain & sovereign vault platform; RTSP is the retail wallet orchestration layer connecting customers and CBS to NPCI PSO.',
    deepPoints: [
      'DTSP runs ICA, PEER0–PEER4 (Fabric 2.3), TPU Wallet API, MariaDB, KeyDB, Kafka, RabbitMQ, and Luna HSM.',
      'RTSP talks to NPCI PSO over mTLS Ports 443 & 7443, consumes Kafka’s FeedToken Stream, and calls TPU’s FeedToken API.',
      'Think: DTSP = Armored Vault & Notary; RTSP = Retail Teller Counter.',
    ],
  },
  {
    id: 'iq4',
    category: 'Privacy & Compliance',
    question: 'If CBDC uses blockchain, can other banks see my customer’s name and balance?',
    shortAnswer: 'No. Customer PII stays strictly off-chain inside the bank’s INTRANET MariaDB under DPDP Act 2023; only pseudonymous wallet/token hashes sit on Fabric.',
    deepPoints: [
      'Identity Services enrolls pseudonymous X.509 certificates via ICA-BANKA.',
      'Off-chain DB Zone (MariaDB) holds encrypted KYC & wallet-to-customer mappings.',
      'Hyperledger Fabric is permissioned — only RBI/NPCI-authorized MSP members can join.',
    ],
  },
  {
    id: 'iq5',
    category: 'UPI Interoperability',
    question: 'How can a customer pay a regular UPI QR code using e₹ if the shopkeeper doesn’t have a CBDC app?',
    shortAnswer: 'Through NPCI’s UPI-CBDC interoperability clearing leg bridging the token ledger to the standard UPI switch.',
    deepPoints: [
      'Customer scans standard UPI QR and approves with their 6-digit e₹ Wallet PIN.',
      'TPU splits exact denomination, HSM signs, and tokens move into the NPCI interoperability clearing vault.',
      'NPCI notifies the UPI switch, crediting the merchant’s bank account instantly (triggering their existing Soundbox!).',
      'Both Fabric & UPI references are cross-linked in MariaDB for T+0/T+1 4-way reconciliation.',
    ],
  },
  {
    id: 'iq6',
    category: 'Infra & SRS Exceptions',
    question: 'What real production caveats exist when deploying CBDC open-source DBs on RedHat OpenShift?',
    shortAnswer: 'Per SRS Section 2, MariaDB Galera/Backup Agent, KeyDB Active Replication/Cluster/Studio, and RabbitMQ Federation/Shovel/GUI are unsupported or limited.',
    deepPoints: [
      'MariaDB: Use Master-Slave / PVC replication + Velero / K8s snapshots (disable Query Cache).',
      'KeyDB: Use Passive Replication + redis-cli instead of Active Replication or KeyDB Studio.',
      'RabbitMQ: Use PVC replication + external LBs + rabbitmqctl.',
      'Open-source support is only 12 months goodwill with NO SLA; source code audit is Bank’s responsibility.',
    ],
  },
  {
    id: 'iq7',
    category: 'Operations & Reconciliation',
    question: 'What happens if CBS debits during wallet load, but the network drops before tokens reach the wallet?',
    shortAnswer: 'It becomes an orphan split-leg transaction caught by KeyDB idempotency, RabbitMQ DLQ retries, and the nightly 4-way reconciliation engine.',
    deepPoints: [
      'Interface APIs check idempotency and attempt automated compensating reversal.',
      'EOD 4-way recon compares DTSP Ledger ↔ RTSP FeedToken ↔ CBS Pool GL ↔ UPI Switch.',
      'Any unresolved discrepancy goes to Maker-Checker desk in the Angular CO/ZO/RO/BO portal for RBI-TAT refund.',
    ],
  },
  {
    id: 'iq8',
    category: 'CBDC vs UPI',
    question: 'How is Retail CBDC (e₹) fundamentally different from UPI?',
    shortAnswer: 'UPI is a messaging rail moving bank-deposit money between accounts; CBDC IS sovereign digital cash itself settling directly like banknotes.',
    deepPoints: [
      'UPI depends on continuous interbank CBS debit/credit settlement (bank liability).',
      'e₹ is direct RBI sovereign liability, token-based (serial-numbered denominations), zero interest, and enables future offline/programmable cash use cases.',
      'Because UPI is already ubiquitous in India, CBDC leverages UPI QR interoperability for merchant adoption.',
    ],
  },
]
