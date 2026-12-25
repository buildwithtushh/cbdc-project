import type { CommandItem } from '../types/cbdc'

export const COMMAND_LIBRARY: CommandItem[] = [
  {
    id: 'cmd-1',
    category: 'RHEL 8.5 & CRI-O',
    title: 'Check RHEL Version, Hostname & SELinux Status',
    command: 'cat /etc/redhat-release && hostnamectl && getenforce',
    description: 'Verifies Bastion/Node OS is RHEL 8.5, static hostname is configured, and confirms SELinux mode per SRS environment preparation.',
    environment: 'Bastion / All Nodes',
    riskLevel: 'Safe',
    simulatedOutput: `Red Hat Enterprise Linux release 8.5 (Ootpa)
   Static hostname: <cbdc-bastion-host>
  Operating System: Red Hat Enterprise Linux 8.5 (Ootpa)
            SELinux: Disabled / Permissive (per SRS prep)`,
  },
  {
    id: 'cmd-2',
    category: 'RHEL 8.5 & CRI-O',
    title: 'Verify CRI-O Container Runtime Service',
    command: 'systemctl status crio && crictl info | head -n 12',
    description: 'Checks that RedHat OpenShift supported container runtime (CRI-O) is enabled and healthy on master, infra, and worker nodes.',
    environment: 'Master / Infra / Worker',
    riskLevel: 'Safe',
    simulatedOutput: `● crio.service - Container Runtime Interface for OCI (CRI-O)
   Loaded: loaded (enabled)
   Active: active (running)
   RuntimeReady: true
   NetworkReady: true`,
  },
  {
    id: 'cmd-3',
    category: 'OpenShift / K8s',
    title: 'Inspect All PR Cluster Nodes & Roles',
    command: 'oc get nodes -o wide',
    description: 'Displays the 3 Master, 3 Infra, and 6 Retail Worker nodes running OpenShift with CRI-O container runtime (no raw IPs shown).',
    environment: 'PR / DR OpenShift',
    riskLevel: 'Safe',
    simulatedOutput: `NAME                 STATUS   ROLES    VERSION   INTERNAL-IP        CONTAINER-RUNTIME
<master-node-01>     Ready    master   v1.20.2   <private-subnet>   cri-o://1.20.x
<master-node-02>     Ready    master   v1.20.2   <private-subnet>   cri-o://1.20.x
<master-node-03>     Ready    master   v1.20.2   <private-subnet>   cri-o://1.20.x
<infra-node-01..03>  Ready    infra    v1.20.2   <private-subnet>   cri-o://1.20.x
<worker-retail-01..> Ready    worker   v1.20.2   <private-subnet>   cri-o://1.20.x`,
  },
  {
    id: 'cmd-4',
    category: 'OpenShift / K8s',
    title: 'Check Persistent Volume Claims (PVCs)',
    command: 'oc get pvc -A | grep -E "peer|maria|kafka|keydb|elastic"',
    description: 'Verifies expandable Block SAN / NFS storage mounts for Fabric Peers (3 TB), MariaDB (1.5 TB), Kafka (1 TB), KeyDB (500 GB), and ELK (3 TB).',
    environment: 'PR / DR OpenShift',
    riskLevel: 'Safe',
    simulatedOutput: `NAMESPACE         NAME                     STATUS   CAPACITY   STORAGECLASS
cbdc-fabric       peer-ledger-pvc          Bound    3Ti        <san-block-ssd>
cbdc-db           mariadb-data-pvc         Bound    1500Gi     <san-block-ssd>
cbdc-db           kafka-stream-pvc         Bound    1Ti        <san-block-ssd>
cbdc-db           keydb-data-pvc           Bound    500Gi      <san-block-ssd>
cbdc-monitoring   elasticsearch-data-pvc   Bound    3Ti        <san-block-ssd>`,
  },
  {
    id: 'cmd-5',
    category: 'OpenShift / K8s',
    title: 'Verify Calico CNI Network Policies',
    command: 'oc get networkpolicy -n cbdc-db && oc get pods -n calico-system',
    description: 'Confirms Calico pod network health and strict DB Zone isolation (INTRANET only).',
    environment: 'PR / DR OpenShift',
    riskLevel: 'Safe',
    simulatedOutput: `NAME                   POD-SELECTOR     STATUS
allow-app-to-db-only   tier=database    Active
deny-external-ingress  <all>            Active

calico-node            Running (Ready)
calico-kube-controller Running (Ready)`,
  },
  {
    id: 'cmd-6',
    category: 'NPCI Port & Firewall Checks',
    title: 'Test All Mandatory NPCI CBDC Ports',
    command: 'for p in 443 7443 30000 30001 30002 30013 30020 30021 30022 30025; do nc -zv -w 2 <npci-gateway-host> $p; done',
    description: 'Batch-verifies bi-directional firewall whitelisting over NPCINET for RTSP↔PSO, ICA, Anchor Peers, Orderer, Backend API, Uptime, and Monitoring.',
    environment: 'Bastion → NPCINET',
    riskLevel: 'Verify',
    simulatedOutput: `Connected: <npci-gateway-host>:443    (RTSP <-> PSO)
Connected: <npci-gateway-host>:7443   (RTSP <-> PSO mTLS)
Connected: <npci-gateway-host>:30000  (Root CA)
Connected: <npci-gateway-host>:30001  (TLS CA)
Connected: <npci-gateway-host>:30002  (Anchor Peer Gossip)
Connected: <npci-gateway-host>:30013  (Ordering Service)
Connected: <npci-gateway-host>:30020  (Backend API)
Connected: <npci-gateway-host>:30021  (Backend API)
Connected: <npci-gateway-host>:30022  (Elastic Uptime Status)
Connected: <npci-gateway-host>:30025  (Prometheus Federation)`,
  },
  {
    id: 'cmd-7',
    category: 'Hyperledger Fabric 2.3',
    title: 'Check Peer Channel Sync & Block Height',
    command: 'peer channel getinfo -c <cbdc-retail-channel>',
    description: 'Checks current immutable ledger height and block sync status inside Bank Peer nodes (PEER0–PEER4).',
    environment: 'cbdc-fabric Namespace',
    riskLevel: 'Safe',
    simulatedOutput: `Blockchain status: Synced with Ordering Service
Block height: <active-latest-height>
Ledger integrity hash check: PASSED`,
  },
  {
    id: 'cmd-8',
    category: 'Hyperledger Fabric 2.3',
    title: 'Verify CA Trust Chain with NPCI / ICA CA',
    command: 'fabric-ca-client getcainfo -u https://<ica-host>:30000 --tls.certfiles <ca-cert-path>',
    description: 'Validates certificate authority reachability and trust chain against NPCI Root/TLS CA.',
    environment: 'cbdc-identity Namespace',
    riskLevel: 'Verify',
    simulatedOutput: `CAName: ICA-BANK
Trust Chain verified against NPCI Root CA & TLS CA [OK]`,
  },
  {
    id: 'cmd-9',
    category: 'Databases & Messaging',
    title: 'Check MariaDB Master-Slave Replication',
    command: 'mysql -h <mariadb-replica-svc> -u <monitor-user> -p -e "SHOW SLAVE STATUS\\G" | grep -E "IO_Running|SQL_Running|Seconds_Behind"',
    description: 'Required HA check since Galera Cluster is excluded in OpenShift per SRS Section 2.2.',
    environment: 'DB Zone (INTRANET)',
    riskLevel: 'Safe',
    simulatedOutput: `Slave_IO_Running: Yes
Slave_SQL_Running: Yes
Seconds_Behind_Master: 0`,
  },
  {
    id: 'cmd-10',
    category: 'Databases & Messaging',
    title: 'Inspect KeyDB Passive Replication (CLI)',
    command: 'redis-cli -h <keydb-svc> -p 6379 INFO replication',
    description: 'Replaces KeyDB Studio GUI (unsupported in OpenShift) per SRS Section 2.3.',
    environment: 'DB Zone (INTRANET)',
    riskLevel: 'Safe',
    simulatedOutput: `# Replication
role: master
connected_replicas: 4 (healthy)
replica-0: <db-zone-node> | state: online | lag: 0
replica-1: <db-zone-node> | state: online | lag: 0`,
  },
  {
    id: 'cmd-11',
    category: 'Databases & Messaging',
    title: 'Inspect RabbitMQ Cluster & Queues',
    command: 'rabbitmqctl cluster_status && rabbitmqctl list_queues name messages consumers',
    description: 'Uses CLI instead of restricted Web Management Plugin per SRS Section 2.4.',
    environment: 'DB Zone (INTRANET)',
    riskLevel: 'Safe',
    simulatedOutput: `Cluster Status: All broker nodes running | Alarms: (none)
Queues:
- notifications.push   (healthy consumers attached)
- cbs.callbacks        (0 backlog)
- recon.exceptions     (0 backlog)`,
  },
  {
    id: 'cmd-12',
    category: 'Databases & Messaging',
    title: 'Monitor Kafka FeedToken Stream Lag',
    command: 'kafka-consumer-groups.sh --bootstrap-server <kafka-svc>:9092 --describe --group <rtsp-feedtoken-group>',
    description: 'Ensures real-time FeedToken Stream from TPU Wallet API to RTSP has zero consumer lag.',
    environment: 'DB Zone (INTRANET)',
    riskLevel: 'Safe',
    simulatedOutput: `Topic: dtsp.rtsp.feedtoken.stream
All partitions synchronized | Consumer Lag: 0`,
  },
  {
    id: 'cmd-13',
    category: 'Backup & HSM Security',
    title: 'Create Velero OpenShift PV Backup',
    command: 'velero backup create cbdc-daily-backup --include-namespaces cbdc-db,cbdc-fabric --wait',
    description: 'SRS recommended workaround replacing unsupported MariaDB Backup Agent inside OpenShift.',
    environment: 'PR / DR OpenShift',
    riskLevel: 'Elevated',
    simulatedOutput: `Backup Phase: Completed
Persistent Volume Snapshots: All succeeded`,
  },
  {
    id: 'cmd-14',
    category: 'Backup & HSM Security',
    title: 'Inspect Luna HSM Slots & Health',
    command: 'lunacm -c "hsm showInfo; slot list"',
    description: 'Verifies hardware cryptographic appliance status inside the isolated HSM Zone.',
    environment: 'HSM Zone (INTRANET)',
    riskLevel: 'Safe',
    simulatedOutput: `HSM Device: FIPS Mode Enabled
Signing Partition: Authenticated & Active`,
  },
]
