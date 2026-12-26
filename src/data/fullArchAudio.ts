export interface AudioChapter {
  id: string
  title: string
  badge: string
  highlightNodes: string[]
  highlightEdges: string[]
  inspectNode?: string
  text: string
}

export const FULL_ARCH_AUDIO_TITLE = 'Complete CBDC HA Architecture — Live Guided Tour'

export const FULL_ARCH_CHAPTERS: AudioChapter[] = [
  {
    id: 'full-forms',
    title: '1. Every Important Full Form',
    badge: 'Full Map',
    highlightNodes: [],
    highlightEdges: [],
    text:
      'Welcome to the complete one-shot audio walkthrough of India’s Retail Central Bank Digital Currency, also called CBDC or e-Rupee, High Availability architecture. First, let us quickly cover every key full form so the entire diagram feels effortless. ' +
      'CBDC means Central Bank Digital Currency, issued directly by RBI, the Reserve Bank of India. ' +
      'NPCI means National Payments Corporation of India, acting as the PSO, which stands for Payment System Operator. ' +
      'RTSP means Retail Token Service Provider, the customer-facing digital Rupee engine inside the bank. ' +
      'DTSP means Distributed Token Service Provider, the blockchain and token ledger cluster running inside the bank. ' +
      'WAF means Web Application Firewall. DMZ means Demilitarized Zone, the outer network buffer, while MZ means the internal protected application zone. ' +
      'LB means Load Balancer, and VIP means Virtual IP address used for Active and Passive failover. ' +
      'BIG means Bank Integration Gateway. CBS means Core Banking System. UPI means Unified Payments Interface. DCMS means Debit Card Management System. ' +
      'VMN means Virtual Mobile Number used for silent SMS SIM binding. ' +
      'HSM means Hardware Security Module. ' +
      'ICA means Intermediate Certificate Authority, CA means Certificate Authority, and MSP means Membership Service Provider. ' +
      'TPU means Token Processing Unit. TOMAS means Token Management Service. ABAS connects the DTSP ledger state to the RTSP MINT inventory. ' +
      'rCBDC means Retail CBDC, used by everyday people and shops. wCBDC means Wholesale CBDC, used only between banks and RBI for large interbank settlements. ' +
      'And UTXO means Unspent Transaction Output, the digital note model that splits money just like physical cash.',
  },
  {
    id: 'rcbdc-wcbdc-utxo',
    title: '2. rCBDC vs wCBDC, UTXO & Simple Pay / Receive',
    badge: 'Money Model',
    highlightNodes: ['u-ext', 'u-rtsp1', 'u-tpu', 'u-p0', 'u-p1', 'u-p2', 'u-pso'],
    highlightEdges: ['ue-ext-waf', 'ue-rtsp-tpu', 'ue-tpu-p0', 'ue-p0-p1', 'ue-p1-p2', 'ue-rtsp-pso'],
    inspectNode: 'u-tpu',
    text:
      'Before diving into servers, let us understand the money itself in very simple words. ' +
      'India has two versions of Digital Rupee. First, Retail CBDC, called rCBDC or e-Rupee Retail, is used by ordinary citizens and shops for everyday payments like tea, groceries, and bills, just like cash in your pocket. ' +
      'Second, Wholesale CBDC, called wCBDC or e-Rupee Wholesale, is restricted to banks and financial institutions for high-value settlements like government bonds and interbank lending. ' +
      'Now, how does a customer actually pay and receive digital cash without double-spending? Through the UTXO model, which stands for Unspent Transaction Output. ' +
      'Imagine you hold one digital 500 rupee note — that is one UTXO. When you pay 120 rupees to a shopkeeper, the system does not subtract from a plain bank balance. Instead, your old 500 rupee note is permanently marked spent, and two brand new digital notes are created at the exact same moment: a 120 rupee UTXO owned by the shopkeeper, and a 380 rupee change UTXO returned to your wallet. ' +
      'Every note carries a unique cryptographic serial number verified by the blockchain peers, so the same note can never be spent twice. ' +
      'In a normal payment, the sender taps Pay, the app verifies SIM binding and wallet PIN, RTSP signs the request with HSM, DTSP splits the UTXO across the five bank peers, NPCI orders and clears it if the receiver uses another bank, and the receiver sees 120 rupees instantly.',
  },
  {
    id: 'customer-to-appgw',
    title: '3. Customer App → WAF → LB(1) → App Gateway & Redis',
    badge: 'DMZ Edge',
    highlightNodes: ['u-ext', 'u-waf', 'u-lb1', 'u-appgw1', 'u-redis', 'u-appgw2'],
    highlightEdges: ['ue-ext-waf', 'ue-waf-lb1', 'ue-lb1-g1', 'ue-lb1-g2', 'ue-g1-red', 'ue-g2-red'],
    inspectNode: 'u-appgw1',
    text:
      'Now let us follow a real payment from the customer’s phone all the way to NPCI. ' +
      'Everything starts on the Customer or Individual Merchant mobile app, built natively in Swift for iOS and Java with Kotlin for Android. ' +
      'During onboarding, the app proves the user genuinely owns their SIM card by sending a silent encrypted outbound SMS to the bank’s Pull SMS Virtual Mobile Number. ' +
      'Every payment request travels over encrypted HTTPS port 443 straight to the Bank WAF, which inspects traffic for bots, DDoS floods, and OWASP attacks. ' +
      'Clean traffic enters the DMZ and hits NGINX Load Balancer 1 on port 8443. This is an Active and Passive pair sharing a floating VIP, so if the active node stops, the passive node takes over automatically. ' +
      'Load Balancer 1 spreads traffic evenly across App Gateway 1 and App Gateway 2 on port 40080. ' +
      'Both App Gateways are built with Java 25, Spring Boot 3, Tomcat, and Redisson Java client 3.25.0. ' +
      'They verify active device sessions and anti-replay nonces inside a shared Redis 6+ Cluster on port 6379, ensuring customers never get logged out even if one App Gateway restarts.',
  },
  {
    id: 'rtsp-core',
    title: '4. LB(2) → RTSP 1/2 → HSM → DB → BIG & Bank Sub-Systems',
    badge: 'RTSP HA',
    highlightNodes: ['u-lb2', 'u-rtsp1', 'u-rtsp2', 'u-rtsp-hsm', 'u-rtsp-db', 'u-big', 'u-mw', 'u-subsys', 'u-lb3', 'u-portals', 'u-bank-user'],
    highlightEdges: ['ue-g2-lb2', 'ue-lb2-r1', 'ue-lb2-r2', 'ue-r1-db', 'ue-r2-db', 'ue-r1-hsm', 'ue-r1-big', 'ue-big-mw', 'ue-mw-sub', 'ue-user-lb3', 'ue-lb3-port', 'ue-port-db'],
    inspectNode: 'u-rtsp1',
    text:
      'From the App Gateways, verified requests pass through NGINX Load Balancer 2, a second Active and Passive VIP pair on ports 8080 and 8443, into the heart of the retail switch: RTSP 1 and RTSP 2 on ports 10001 and 10002. ' +
      'These dual active RTSP engines run Java 11, JPOS 2.2.10, Hibernate 5.4, and embedded Jetty. They validate wallet balances, limits, and transaction workflows. ' +
      'Whenever cryptographic signing is needed, RTSP calls the HSM, a tamper-resistant FIPS hardware safe spanning the bottom of the RTSP core. Private signing keys never leave the HSM silicon. ' +
      'Transaction history, wallet metadata, and token stock are persisted together in the shared high-availability RTSP and MINT Database on port 9012. ' +
      'For core banking actions, RTSP calls BIG 1 and BIG 2, the Bank Integration Gateways running Java 25, JPOS 3.0.0, Hibernate 5.4, and Q Rest on port 20001. ' +
      'BIG talks to the Bank Middleware adapter, which cleanly connects five legacy bank sub-systems: CBS to debit regular rupees during wallet load or credit them during redemption, UPI to resolve standard merchant QR codes for interoperability, DCMS to verify debit cards during PIN setup, Push SMS for OTPs and alerts, and Pull SMS VMN for SIM binding. ' +
      'Meanwhile, internal bank operations staff connect through NGINX Load Balancer 3 on ports 8080 and 8443 to paired Admin Portal 1 and 2, and Merchant Portal 1 and 2, built on Java 21, Tomcat 11, Hibernate 6.6.12, Apache HttpClient, Log4j2 2.24.2, and OpenCSV 5.9 for maker-checker operations and settlement reports.',
  },
  {
    id: 'rtsp-dtsp-bridge',
    title: '5. The RTSP ↔ DTSP Bridge (FeedToken API, Kafka, TOMAS & MINT)',
    badge: 'Bridge',
    highlightNodes: ['u-rtsp1', 'u-tpu', 'u-event', 'u-kafka', 'u-bridge', 'u-mint', 'u-rtsp-db'],
    highlightEdges: ['ue-rtsp-tpu', 'ue-evt-kafka', 'ue-kafka-bridge', 'ue-bridge-mint', 'ue-mint-db'],
    inspectNode: 'u-bridge',
    text:
      'How do the customer-facing RTSP core and the blockchain-powered DTSP cluster stay synchronized without slowing down instant payments? Through two tightly designed paths. ' +
      'First, for synchronous token operations like minting, dispensing, locking, or burning e-Rupee notes, RTSP directly calls the TPU, Token Processing Unit Wallet API inside DTSP using the FeedToken API. ' +
      'Second, for high-volume asynchronous replenishment, the DTSP Kafka Cluster streams verified token events through ABAS and the Validation Service into Kafka powered by TOMAS, a Spring Boot 3 and Java 21 token management service. ' +
      'TOMAS feeds verified denomination batches straight into MINT 1 and MINT 2 on port 40010, which organize notes by value and save inventory inside the RTSP and MINT Database on port 9012.',
  },
  {
    id: 'dtsp-cluster',
    title: '6. DTSP 5-Peer HA Cluster, Data Stores & Security',
    badge: 'DTSP HA',
    highlightNodes: ['u-ica', 'u-p0', 'u-p1', 'u-p2', 'u-p3', 'u-p4', 'u-idsvc', 'u-backend', 'u-event', 'u-dtsp-lb', 'u-frontend', 'u-statedb', 'u-mariadb', 'u-kafka', 'u-keydb', 'u-rmq', 'u-dtsp-hsm', 'u-neuvector'],
    highlightEdges: ['ue-ica-id', 'ue-id-hsm', 'ue-p0-p1', 'ue-p1-p2', 'ue-p2-p3', 'ue-p3-p4', 'ue-p2-evt', 'ue-p4-st', 'ue-evt-kafka', 'ue-evt-rmq', 'ue-back-maria', 'ue-back-keydb', 'ue-lb-ui', 'ue-ui-back'],
    inspectNode: 'u-p0',
    text:
      'Inside the Bank A DTSP cluster, everything runs as containers orchestrated on Kubernetes managed by Rancher. ' +
      'At the trust layer sits ICA Bank A, the bank’s Intermediate Certificate Authority, backed by the DTSP HSM Cluster. ' +
      'ICA Bank A enrolls under NPCI Root CA on port 30000 for blockchain MSP identities, and NPCI TLS CA on port 30001 for mutual TLS transport certificates. ' +
      'At the blockchain layer, Bank A runs five dedicated Hyperledger Fabric 2.3 peer nodes: PEER 0, PEER 1, PEER 2, PEER 3, and PEER 4 Bank A. ' +
      'PEER 0 and PEER 2 also serve as Anchor Peers. All five peers perform peer-to-peer gossip and replication across ports 30002 to 30012, and exchange ordered blocks with NPCI Ordering Service Nodes across the separate port range 30013 to 30020. ' +
      'Their current world-state database is CouchDB, with an upgrade roadmap to YugabyteDB after the Blaze migration in DLT. ' +
      'Supporting microservices include Identity Services for wallet bootstrap, Backend API exchanging bi-directional platform calls with NPCI on ports 30020 and 30021, TPU Wallet API, Event Services listening to committed blockchain blocks, and the Angular operations Frontend served behind a Layer 7 Load Balancer. ' +
      'For fast and durable data storage, DTSP uses a rack-aware MariaDB Cluster for off-chain SQL, Kafka Cluster for FeedToken streaming, KeyDB Cluster as a high-performance Redis-compatible in-memory database, and RabbitMQ Cluster for reliable async queues and retries. ' +
      'NeuVector runs inside the cluster to provide zero-trust container security, image scanning, runtime protection, and compliance.',
  },
  {
    id: 'npci-monitoring',
    title: '7. NPCI Datacenter & 24/7 Federated Observability',
    badge: 'NPCI & Ops',
    highlightNodes: ['u-pso', 'u-platform', 'u-rootca', 'u-tlsca', 'u-orderer', 'u-npci-mon', 'u-prom', 'u-fb', 'u-es', 'u-kibana', 'u-grafana'],
    highlightEdges: ['ue-rtsp-pso', 'ue-pso-plat', 'ue-plat-ord', 'ue-ica-root', 'ue-ica-tls', 'ue-back-plat', 'ue-ord-p0', 'ue-ord-p2', 'ue-fb-es', 'ue-es-kib', 'ue-prom-graf', 'ue-prom-npci', 'ue-fb-npci'],
    inspectNode: 'u-npci-mon',
    text:
      'Finally, let us look at the sovereign top layer inside the NPCI Datacenter and how monitoring closes the loop. ' +
      'Bank A RTSP communicates directly with the NPCI PSO over a private dedicated NPCINET leased line using mutual TLS on ports 443 and 7443 — inter-bank settlement never touches the public internet. ' +
      'Inside NPCI, the Platform Node combines application and blockchain governance, creating each bank’s sovereign e-Rupee vault and connecting with Bank A Backend API on ports 30020 and 30021. ' +
      'Root CA and TLS CA anchor identity trust, while Raft Ordering Service Nodes fix the single canonical global transaction order to prevent double-spending. ' +
      'For 24 by 7 monitoring, FluentBit runs as a log collector shipping container logs into the Elasticsearch Cluster, which powers Kibana search dashboards. ' +
      'Metrics collector node exporter feeds Prometheus, scaled long-term with Thanos and visualized in Grafana. ' +
      'NPCI’s Central Monitoring Stack maintains real-time visibility using two dedicated paths: Elastic Uptime pushes live endpoint availability on ports 30022, 30023, and 30024, while NPCI performs federated Prometheus scraping on ports 30025 to 30028 — with zero customer personal data ever leaving the bank datacenter. ' +
      'To summarize in one line: Customers touch native apps protected by WAF and VIP load balancers; RTSP handles fast retail banking, HSM signing, and CBS or UPI calls; the Kafka, TOMAS, MINT, and TPU bridge syncs tokens; DTSP runs five Hyperledger Fabric peers on Kubernetes with Rancher; and NPCI orchestrates identity, Raft ordering, PSO clearing, and federated monitoring privately over NPCINET. Thank you for listening!',
  },
]

export const FULL_ARCH_AUDIO_SCRIPT = FULL_ARCH_CHAPTERS.map((c) => c.text).join(' ')
