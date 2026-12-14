// Curated cybersecurity prompts, part 3: defences, products, culture and the tools defenders live in.
// Same format as cyber.ts: "Display name|alias|alias...", tiers rarest first, exactly one Zero-Day.
import type { Prompt } from "../types";

export const CYBER_PROMPTS_3: Prompt[] = [
  {
    id: "cy-mitigation",
    theme: "cyber",
    prompt: "Name an exploit mitigation or hardening feature",
    strip: ["mitigation"],
    tiers: {
      zero: "EMET|enhanced mitigation experience toolkit",
      root: ["Exec Shield", "Grsecurity|grsec", "PaX", "Landlock", "pledge", "unveil", "Capsicum", "CHERI", "Shadow call stack|scs", "BTI|branch target identification", "IBT|indirect branch tracking", "XFG|extended flow guard", "MiraclePtr|backupref ptr", "MemGC", "Safe unlinking", "hardened_malloc|hardened malloc", "Guard pages|guard page", "Stack clash protection|fstack-clash-protection", "SafeStack"],
      senior: ["Intel CET|cet|control-flow enforcement technology", "Shadow stack|shadow stacks", "SafeSEH", "SEHOP", "FORTIFY_SOURCE|fortify source", "SMEP", "SMAP", "KPTI|kaiser|page table isolation", "Retpoline", "CFI|control-flow integrity", "Pointer Authentication|pac|pointer authentication codes", "MTE|memory tagging extension|memory tagging", "ACG|arbitrary code guard", "HVCI|memory integrity|hypervisor-protected code integrity", "PatchGuard|kernel patch protection|kpp", "Site isolation"],
      junior: ["PIE|position independent executable", "RELRO|full relro|partial relro", "Control Flow Guard|cfg", "SELinux", "AppArmor", "Sandboxing|sandbox", "seccomp", "W^X|write xor execute", "KASLR", "Secure Boot"],
      copy: ["Stack canary|stack canaries|canary|stack cookie|stack protector|ssp"],
      hello: ["ASLR|address space layout randomization", "DEP|nx|nx bit|data execution prevention|no-execute"]
    }
  },
  {
    id: "cy-jargon",
    theme: "cyber",
    prompt: "Name a piece of hacker slang or jargon",
    tiers: {
      zero: "Rubber-hose cryptanalysis|rubber hose",
      root: ["Lamer", "Luser", "H4x0r|haxor|hax0r", "Sploit", "Blue box|bluebox", "Wardialing|war dialing", "Sneakernet", "Cracktro", "NFO|nfo file", "Sysop", "K-rad|krad", "Cypherpunk", "Hacker ethic", "Jargon File", "Kewl", "BBS|bulletin board system"],
      senior: ["Tiger team", "Red team", "Blue team", "Purple team", "Botnet", "Zombie", "Implant", "Dropper", "Low-hanging fruit", "Crown jewels", "Patient zero", "Kill switch", "Footprinting", "Shellcode", "Pivoting|pivot", "Loot", "Creds", "OPSEC", "Jailbreak", "Hacktivist", "Cracker", "Defacement|deface", "Shoulder surfing", "Dumpster diving", "Wardriving", "Honeypot", "Beacon", "Exfil", "Bricked"],
      junior: ["Noob|n00b|newbie|newb", "Zero-day|0day|0-day", "Black hat", "White hat", "Grey hat|gray hat", "Rooted", "Popped a shell|pop a shell", "Exploit", "Payload", "Backdoor", "Warez", "Phreaking|phreak", "Doxxing|dox|doxing", "Lulz"],
      copy: ["1337|leet|l33t|elite|eleet"],
      hello: ["Pwned|pwn|owned|pwnd", "Script kiddie|skid|skiddie"]
    }
  },
  {
    id: "cy-ics",
    theme: "cyber",
    prompt: "Name an industrial control system (ICS/OT) protocol, component or platform",
    tiers: {
      zero: "ICCP|tase.2",
      root: ["MMS|manufacturing message specification", "GOOSE", "IEC 60870-5-101|iec 101", "Sercos", "CC-Link", "Ethernet POWERLINK|powerlink", "DeviceNet", "ControlNet", "Interbus", "WirelessHART", "M-Bus", "SIMATIC|siemens simatic", "Allen-Bradley|rockwell automation|rockwell", "Modicon|schneider modicon", "DeltaV|emerson deltav", "Experion|honeywell experion", "CENTUM|yokogawa centum", "Wonderware|aveva", "Ignition|inductive automation", "PI System|osisoft pi|osisoft", "Triconex"],
      senior: ["EtherNet/IP|ethernet ip|enip", "CIP|common industrial protocol", "Profibus", "IEC 61850|61850", "IEC 60870-5-104|iec 104|iec-104", "S7comm|s7", "HART", "Foundation Fieldbus|fieldbus", "CAN bus|canbus", "KNX", "LonWorks", "EtherCAT", "Purdue Model|purdue", "Data diode|unidirectional gateway", "Engineering workstation|ews", "IED|intelligent electronic device", "VFD|variable frequency drive", "Ladder logic"],
      junior: ["HMI|human machine interface", "RTU|remote terminal unit", "DCS|distributed control system", "DNP3", "OPC UA|opc unified architecture|opc", "Profinet", "BACnet", "Historian|data historian", "Safety Instrumented System|sis"],
      copy: ["Modbus"],
      hello: ["SCADA", "PLC|programmable logic controller"]
    }
  },
  {
    id: "cy-browsersec",
    theme: "cyber",
    prompt: "Name a web browser security or privacy feature",
    tiers: {
      zero: "Super Duper Secure Mode|sdsm",
      root: ["Private Network Access|pna", "Fetch metadata|sec-fetch headers", "Bounce tracking mitigations|bounce tracking", "V8 sandbox|v8 heap sandbox", "XSS Auditor", "Sanitizer API", "CHIPS|partitioned cookies", "FedCM|federated credential management", "Device Bound Session Credentials|dbsc", "Mark of the Web|motw", "Cross-origin isolation|crossoriginisolated", "Storage partitioning", "Privacy Sandbox", "Encrypted Client Hello|ech|esni"],
      senior: ["Site isolation|site-per-process", "Mixed content blocking|mixed content", "Subresource Integrity|sri", "Trusted Types", "SmartScreen|microsoft defender smartscreen", "Enhanced Tracking Protection|etp", "Intelligent Tracking Prevention|itp", "Total Cookie Protection|state partitioning", "HSTS preload list|preload list", "Certificate Transparency", "HttpOnly cookies|httponly", "Secure cookies|secure flag", "Do Not Track|dnt", "Global Privacy Control|gpc", "Fingerprinting protection|resist fingerprinting", "Iframe sandbox|sandbox attribute", "HTTPS-Only Mode|https only|https-first", "DNS over HTTPS|doh"],
      junior: ["Content Security Policy|csp", "CORS|cross-origin resource sharing", "Sandbox|sandboxing", "Safe Browsing|google safe browsing", "Pop-up blocker|popup blocker", "Password manager", "Third-party cookie blocking|cookie blocking", "SameSite cookies|samesite", "HSTS", "Automatic updates|auto update"],
      copy: ["Incognito mode|private browsing|incognito"],
      hello: ["HTTPS|padlock", "Same-origin policy|sop"]
    }
  },
  {
    id: "cy-category",
    theme: "cyber",
    prompt: "Name a security product category (acronyms welcome)",
    tiers: {
      zero: "CDR|content disarm and reconstruction",
      root: ["SSPM|saas security posture management", "KSPM|kubernetes security posture management", "NTA|network traffic analysis", "MXDR|managed extended detection and response", "CAASM|cyber asset attack surface management", "DRP|digital risk protection", "PTaaS|pentest as a service", "WAAP|web application and api protection", "MTD|mobile threat defense", "FIM|file integrity monitoring", "RBI|remote browser isolation|browser isolation", "Enterprise browser", "Deception technology", "ITDR|identity threat detection and response", "CTEM|continuous threat exposure management", "DSPM|data security posture management", "ASPM|application security posture management", "IGA|identity governance and administration"],
      senior: ["NDR|network detection and response", "UEBA|user and entity behavior analytics", "CASB|cloud access security broker", "ZTNA|zero trust network access", "SASE|secure access service edge", "SSE|security service edge", "SWG|secure web gateway", "CSPM|cloud security posture management", "CWPP|cloud workload protection platform", "CNAPP|cloud-native application protection platform", "CIEM|cloud infrastructure entitlement management", "SAST|static application security testing", "DAST|dynamic application security testing", "IAST", "RASP", "SCA|software composition analysis", "EASM|external attack surface management", "TIP|threat intelligence platform", "HSM|hardware security module", "KMS|key management service", "PKI|public key infrastructure", "NAC|network access control", "MDM|mobile device management", "UEM|unified endpoint management", "EPP|endpoint protection platform", "UTM|unified threat management", "BAS|breach and attack simulation", "DDoS protection|anti-ddos", "Bot management", "Secrets manager|secrets management", "MSSP|managed security service provider", "GRC platform|grc"],
      junior: ["EDR|endpoint detection and response", "XDR|extended detection and response", "IDS|intrusion detection system", "IPS|intrusion prevention system", "VPN|virtual private network", "MFA|multi-factor authentication", "Password manager", "WAF|web application firewall", "DLP|data loss prevention", "SOAR", "MDR|managed detection and response", "PAM|privileged access management", "IAM|identity and access management", "SSO|single sign-on", "NGFW|next-generation firewall", "Secure email gateway|seg|email gateway", "Vulnerability scanner|vulnerability management"],
      copy: ["SIEM|security information and event management"],
      hello: ["Antivirus|av|anti-virus", "Firewall"]
    }
  },
  {
    id: "cy-ctfcat",
    theme: "cyber",
    prompt: "Name a CTF challenge category",
    strip: ["challenge", "challenges", "category"],
    tiers: {
      zero: "Survey|feedback form|feedback",
      root: ["Jail|pyjail|sandbox escape", "Esolang|esoteric languages", "Side channel", "Firmware", "IoT", "ICS|scada", "Automotive|car hacking", "Quantum", "Audio", "Puzzle", "Physical|lockpicking", "Welcome|welcome challenge", "Shellcoding|shellcode", "Heap|heap exploitation"],
      senior: ["Hardware", "Blockchain|smart contracts|web3", "Mobile|android", "Networking|network", "Cloud", "Kernel|kernel exploitation", "Sanity check|sanity", "Warmup|baby", "Trivia", "Jeopardy", "Attack-defense|attack defence|a/d", "King of the hill|koth", "AI|machine learning|ml", "Game hacking|games", "Radio|rf|sdr", "Malware", "Boot2root|boot to root|pentest", "Log analysis", "Memory forensics"],
      junior: ["Reversing|reverse engineering|rev", "Forensics|forensic", "Misc|miscellaneous", "OSINT", "Steganography|stego", "Programming|ppc|coding"],
      copy: ["Pwn|binary exploitation|exploitation"],
      hello: ["Web|web exploitation", "Crypto|cryptography"]
    }
  },
  {
    id: "cy-messenger",
    theme: "cyber",
    prompt: "Name an end-to-end encrypted messenger or messaging protocol",
    strip: ["messenger", "app"],
    tiers: {
      zero: "ANOM|an0m|trojan shield",
      root: ["Cwtch", "Berty", "Ricochet|ricochet refresh", "TextSecure", "RedPhone", "ChatSecure", "Bitmessage", "Retroshare", "Conversations", "Jami", "Tox|qtox", "Silent Phone|silent circle", "EncroChat", "Sky ECC", "Phantom Secure", "Olvid"],
      senior: ["Briar", "SimpleX|simplex chat", "Keybase", "Delta Chat", "OTR|off-the-record", "OMEMO", "MLS|messaging layer security", "Olm|megolm", "Viber", "LINE|letter sealing", "Google Messages|rcs", "FaceTime"],
      junior: ["iMessage", "Threema", "Wire", "Session", "Element|matrix|riot", "Signal Protocol|double ratchet", "PGP|openpgp|gpg", "Facebook Messenger", "Wickr"],
      copy: ["Telegram|telegram secret chat|secret chats"],
      hello: ["Signal", "WhatsApp"]
    }
  },
  {
    id: "cy-vpn",
    theme: "cyber",
    prompt: "Name a VPN protocol or VPN service",
    tiers: {
      zero: "CIPE|crypto ip encapsulation",
      root: ["Hamachi|logmein hamachi", "Tinc", "Lightway", "NordLynx", "Streisand", "Algo", "Pritunl", "Firezone", "Nebula", "Headscale", "NetBird", "Lantern", "Psiphon", "iCloud Private Relay|private relay", "sshuttle", "VyprVPN", "Hide.me|hideme", "OpenConnect"],
      senior: ["SSTP", "SoftEther", "ZeroTier", "Windscribe", "TunnelBear", "Hotspot Shield", "IPVanish", "IVPN", "PureVPN", "Cloudflare WARP|warp|1.1.1.1", "GlobalProtect", "Pulse Secure|ivanti connect secure", "FortiClient", "Shadowsocks", "V2Ray", "Outline", "Opera VPN"],
      junior: ["WireGuard", "IPsec", "IKEv2", "L2TP", "PPTP", "Proton VPN|protonvpn", "Mullvad", "Surfshark", "CyberGhost", "Private Internet Access|pia", "Tailscale", "Cisco AnyConnect|anyconnect|cisco secure client"],
      copy: ["ExpressVPN|express vpn"],
      hello: ["NordVPN|nord vpn|nord", "OpenVPN"]
    }
  },
  {
    id: "cy-ca",
    theme: "cyber",
    prompt: "Name a certificate authority (CA)",
    tiers: {
      zero: "TrustCor",
      root: ["DigiNotar", "StartCom|startssl", "WoSign", "CNNIC", "TÜRKTRUST|turktrust", "Camerfirma", "e-Tugra|etugra", "Certinomis", "Izenpe", "Chunghwa Telecom", "SECOM", "Microsec", "Certigna", "AffirmTrust", "SwissSign", "D-Trust"],
      senior: ["Buypass", "Google Trust Services|gts", "Amazon Trust Services", "Certum", "Actalis", "SSL.com|sslcom", "HARICA", "QuoVadis", "Network Solutions", "Trustwave", "Starfield", "Baltimore CyberTrust|baltimore", "Telia", "T-Systems|telesec", "Comodo"],
      junior: ["Sectigo", "GlobalSign", "GoDaddy", "Entrust", "Thawte", "GeoTrust", "Symantec", "RapidSSL", "ZeroSSL", "IdenTrust"],
      copy: ["VeriSign"],
      hello: ["Let's Encrypt|letsencrypt|lets encrypt", "DigiCert"]
    }
  },
  {
    id: "cy-tiformat",
    theme: "cyber",
    prompt: "Name a threat-intel, vulnerability or detection-rule format or standard",
    tiers: {
      zero: "IDMEF|intrusion detection message exchange format",
      root: ["CybOX", "MAEC", "IODEF", "VERIS|vcdb", "OCSF", "ECS|elastic common schema", "YARA-L", "OpenC2", "CACAO", "OVAL", "XCCDF", "SCAP", "OpenIOC", "EQL|event query language"],
      senior: ["TLP|traffic light protocol", "CAPEC", "CWE", "CPE", "CVSS", "CSAF", "VEX", "CycloneDX", "SPDX", "KQL|kusto", "SPL|splunk search", "EPSS", "KEV|cisa kev|known exploited vulnerabilities"],
      junior: ["STIX", "TAXII", "MISP", "IOC|indicators of compromise", "CVE", "Suricata rules|suricata"],
      copy: ["Snort rules|snort"],
      hello: ["YARA", "Sigma"]
    }
  },
  {
    id: "cy-distro",
    theme: "cyber",
    prompt: "Name an operating system or Linux distro built for security or privacy",
    strip: ["linux", "os"],
    tiers: {
      zero: "BackTrack|whax|auditor security collection",
      root: ["CAINE", "DEFT", "Tsurugi", "Kodachi", "Septor", "Subgraph OS|subgraph", "Commando VM|commandovm", "FLARE VM|flarevm", "Tracelabs OSINT VM|trace labs", "CSI Linux", "Network Security Toolkit|nst", "Samurai WTF", "Bugtraq", "ArchStrike", "Wifislax", "Hardened Gentoo", "seL4"],
      senior: ["CalyxOS", "OpenBSD", "Whonix", "BlackArch", "REMnux", "Security Onion", "SIFT Workstation|sift", "Pentoo"],
      junior: ["Qubes OS|qubes", "Kali NetHunter|nethunter", "GrapheneOS"],
      copy: ["Parrot Security|parrot os|parrot"],
      hello: ["Kali Linux|kali", "Tails"]
    }
  },
  {
    id: "cy-pwmanager",
    theme: "cyber",
    prompt: "Name a password manager",
    strip: ["password", "manager"],
    tiers: {
      zero: "Password Safe|pwsafe",
      root: ["KeePassX", "KeePass2Android", "Strongbox", "MacPass", "pass|password-store", "gopass", "Padloc", "Psono", "Passbolt", "Buttercup", "Enpass", "RoboForm", "Sticky Password", "True Key", "Myki", "Zoho Vault", "Passwork", "Pleasant Password Server", "Devolutions|remote desktop manager", "SafeInCloud", "Kaspersky Password Manager", "Avira Password Manager", "Norton Password Manager", "Avast Passwords", "Vaultwarden|bitwarden_rs"],
      senior: ["KeePassXC", "KeePassDX", "Keeper", "NordPass", "Proton Pass", "RememBear", "Firefox Lockwise|lockwise|firefox password manager", "Samsung Pass"],
      junior: ["LastPass", "Dashlane", "Apple Passwords|icloud keychain|keychain|passwords app", "Google Password Manager|chrome password manager"],
      copy: ["KeePass"],
      hello: ["1Password|one password", "Bitwarden"]
    }
  },
  {
    id: "cy-linuxsec",
    theme: "cyber",
    prompt: "Name a Linux tool or feature for defending a server",
    tiers: {
      zero: "Tiger|tiger audit",
      root: ["Tripwire", "AIDE", "Samhain", "OSSEC", "Wazuh", "rkhunter", "chkrootkit", "Lynis", "Falco", "Tetragon", "Tracee", "osquery", "Linux Audit|auditd|auditctl", "Firejail", "bubblewrap|bwrap", "Landlock", "nftables", "firewalld", "CrowdSec", "PortSentry", "psad", "Logwatch", "Unattended upgrades|unattended-upgrades", "needrestart", "debsums", "TOMOYO", "Smack", "Yama", "IMA|integrity measurement architecture", "dm-verity", "LUKS|cryptsetup|dm-crypt", "USBGuard", "OpenSCAP", "Port knocking|knockd"],
      senior: ["SELinux", "AppArmor", "seccomp", "ClamAV", "sudo", "PAM|pluggable authentication modules", "chroot", "namespaces|linux namespaces", "cgroups", "Capabilities|linux capabilities", "Disable SSH password login|passwordauthentication no|ssh keys only", "Disable root login|permitrootlogin no", "Snort", "Suricata", "Zeek"],
      junior: ["iptables", "UFW|uncomplicated firewall", "Updates|apt upgrade|yum update|patching", "File permissions|chmod", "Backups", "Logging|journalctl|syslog"],
      copy: ["fail2ban|fail2ban jail"],
      hello: ["Firewall", "Antivirus"]
    }
  },
  {
    id: "cy-podcast",
    theme: "cyber",
    prompt: "Name a security podcast, newsletter, blog or news site",
    tiers: {
      zero: "Risky Business",
      root: ["Security Now", "Smashing Security", "Malicious Life", "The Cyberwire|cyberwire daily", "Hacking Humans", "Down the Security Rabbithole|dtsr", "Paul's Security Weekly|security weekly", "Defensive Security Podcast", "Click Here", "Unsupervised Learning", "tl;dr sec|tldr sec", "Risky Bulletin", "This Week in 4n6", "Hacker Valley", "Cybersecurity Today", "The Record|the record by recorded future", "Dark Reading", "SecurityWeek", "Infosecurity Magazine", "SC Media", "CSO Online", "Threatpost", "Ars Technica", "404 Media", "The Register", "Lawfare", "Project Zero blog", "Google Online Security Blog", "Microsoft Security Blog", "Talos blog|cisco talos", "Unit 42", "The DFIR Report|dfir report", "SANS NewsBites|newsbites", "Daniel Miessler", "LiveOverflow", "John Hammond", "IppSec", "NetworkChuck", "David Bombal", "Seytonic", "Hak5 (show)|hak5 show"],
      senior: ["Graham Cluley", "Schneier on Security|schneier|bruce schneier", "Troy Hunt|troy hunt's blog", "Wired"],
      junior: ["The Hacker News|thn", "SANS Internet Storm Center|isc|storm center"],
      copy: ["BleepingComputer|bleeping computer"],
      hello: ["Darknet Diaries", "Krebs on Security|krebsonsecurity|brian krebs|krebs"]
    }
  },
  {
    id: "cy-irphase",
    theme: "cyber",
    prompt: "Name an incident response phase or term",
    strip: ["phase"],
    tiers: {
      zero: "Hot wash|hotwash",
      root: ["Chain of custody", "Order of volatility", "Triage", "Scoping", "Tabletop exercise|tabletop|ttx", "Playbook", "Runbook", "War room", "Out-of-band communication|out of band", "Legal hold|litigation hold", "Breach notification", "Golden image", "Root cause analysis|rca", "After-action report|aar", "Indicator sweep|ioc sweep", "Threat hunting|hunt", "Memory acquisition", "Disk imaging|forensic image", "Write blocker", "Timeline analysis|timeline", "Sinkhole|sinkholing", "Retainer|ir retainer", "Severity level|sev1|sev 1", "Escalation", "MTTD|mean time to detect", "MTTR|mean time to respond", "Dwell time", "Blameless post-mortem|blameless", "CSIRT", "Isolation|host isolation"],
      senior: ["Preparation", "Identification", "Detection and Analysis|detection & analysis|analysis", "Eradication", "Recovery", "Post-mortem|postmortem", "Incident commander|ic", "Communication plan"],
      junior: ["Response", "Forensics", "Remediation", "Incident response plan|irp|ir plan"],
      copy: ["Lessons Learned|post-incident activity|post-incident"],
      hello: ["Containment", "Detection"]
    }
  },
  {
    id: "cy-cloudsec",
    theme: "cyber",
    prompt: "Name a security service from AWS, Azure or Google Cloud",
    tiers: {
      zero: "AWS Nitro Enclaves|nitro enclaves",
      root: ["AWS Detective|amazon detective", "Amazon Macie|macie", "AWS Firewall Manager|firewall manager", "AWS Network Firewall|network firewall", "AWS Audit Manager|audit manager", "AWS Artifact", "IAM Access Analyzer|access analyzer", "AWS Verified Access|verified access", "Amazon Verified Permissions|verified permissions", "Amazon Security Lake|security lake", "AWS CloudHSM|cloudhsm", "AWS Private CA|acm pca", "Azure Bastion", "Azure Dedicated HSM", "Azure Confidential Computing", "Microsoft Purview|purview", "Azure DDoS Protection", "Azure Policy", "Azure Firewall", "Google Chronicle|chronicle|google secops", "Security Command Center|scc", "VPC Service Controls", "BeyondCorp Enterprise|beyondcorp|chrome enterprise premium", "Cloud KMS|google cloud kms", "Binary Authorization", "Assured Workloads", "Identity-Aware Proxy|iap", "reCAPTCHA Enterprise", "Google Cloud Armor|cloud armor"],
      senior: ["AWS Security Hub|security hub", "AWS Secrets Manager|secrets manager", "AWS Certificate Manager|acm", "AWS Config", "AWS Organizations SCPs|scp|service control policies", "Microsoft Sentinel|azure sentinel", "Conditional Access", "Privileged Identity Management|pim", "Google Cloud IAM|gcp iam", "Secret Manager|google secret manager", "Amazon Cognito|cognito", "Azure Active Directory B2C|azure ad b2c"],
      junior: ["AWS CloudTrail|cloudtrail", "Security groups|security group", "AWS KMS|kms", "AWS WAF", "AWS Shield|shield", "Microsoft Entra ID|entra|azure ad|azure active directory", "Azure Key Vault|key vault", "Microsoft Defender for Cloud|defender for cloud|azure security center"],
      copy: ["Amazon Inspector|inspector"],
      hello: ["AWS IAM|iam", "AWS GuardDuty|guardduty"]
    }
  },
  {
    id: "cy-winsec",
    theme: "cyber",
    prompt: "Name a Windows security feature",
    tiers: {
      zero: "Protected Users|protected users group",
      root: ["Credential Guard", "LSA Protection|runasppl|lsass ppl", "Windows Defender Application Control|wdac", "Smart App Control", "Windows Sandbox", "Application Guard|wdag|defender application guard", "Exploit Protection", "Attack Surface Reduction rules|asr|asr rules", "Controlled Folder Access", "Tamper Protection", "Core isolation|memory integrity|hvci", "Kernel DMA Protection", "Secured-core PC|secured-core", "Pluton", "System Guard", "Device Guard", "LAPS|local administrator password solution", "Windows Hello for Business", "Dynamic Lock", "Mark of the Web|motw", "Protected Process Light|ppl", "Restricted Admin|restricted admin mode", "Remote Credential Guard", "AMSI|antimalware scan interface", "Sysmon", "Defender for Endpoint|mde", "Account Lockout Policy|account lockout", "Group Policy|gpo", "Windows Event Forwarding|wef", "EFS|encrypting file system", "Personal Data Encryption|pde", "Windows Information Protection|wip", "Code Integrity", "Measured Boot", "ELAM|early launch antimalware", "Virtualization-based security|vbs", "SmartScreen|defender smartscreen", "Firewall with Advanced Security|wfas"],
      senior: ["AppLocker", "BitLocker To Go", "Secure Boot", "TPM|trusted platform module", "Windows Hello", "Windows Update|patch tuesday"],
      junior: ["UAC|user account control", "Windows Security app|windows security", "Microsoft Defender Antivirus|defender antivirus"],
      copy: ["BitLocker"],
      hello: ["Windows Defender|microsoft defender|defender", "Windows Firewall|windows defender firewall|defender firewall"]
    }
  },
  {
    id: "cy-scam",
    theme: "cyber",
    prompt: "Name a type of online scam or fraud",
    strip: ["scam", "scams", "fraud"],
    tiers: {
      zero: "Salami slicing|salami attack",
      root: ["Pig butchering|sha zhu pan", "Rug pull", "Pump and dump", "Ponzi scheme|ponzi", "Pyramid scheme", "Recovery scam|refund recovery", "Overpayment", "Fake escrow|escrow", "Triangulation fraud", "Card testing|carding", "Account takeover|ato", "SIM swap|sim swapping|sim hijacking", "Deepfake CEO|deepfake", "Voice cloning|ai voice clone", "Quishing|qr code phishing|qr code", "Smishing", "Vishing", "Angler phishing", "Clone phishing", "Callback phishing|telephone-oriented attack delivery|toad", "Business email compromise|bec|ceo fraud", "Invoice fraud|fake invoice", "Gift card", "Advance-fee|advance fee|419", "Lottery|sweepstakes", "Inheritance", "Fake job|job scam|task scam", "Money mule|mule", "Rental", "Puppy|pet", "Ticket", "Charity", "Grandparent|hi mum|hi mom", "Sextortion", "Fake antivirus|scareware", "Subscription trap", "Brushing", "Typosquatting", "Malvertising", "Fake shop|fake online store", "Crypto giveaway|giveaway", "Airdrop", "Clickjacking", "Click fraud|ad fraud", "Chargeback fraud|friendly fraud", "Synthetic identity", "Package delivery|parcel"],
      senior: ["Romance|catfishing|catfish", "Tech support", "Investment|crypto investment", "Spear phishing", "Whaling", "Identity theft", "Credit card"],
      junior: ["Nigerian prince", "Phishing email|phishing emails"],
      copy: ["Social engineering"],
      hello: ["Phishing", "Spam"]
    }
  },
  {
    id: "cy-osinttool",
    theme: "cyber",
    prompt: "Name an OSINT tool or data source",
    strip: ["tool"],
    tiers: {
      zero: "Wayback Machine|internet archive|archive.org",
      root: ["SpiderFoot", "Recon-ng", "theHarvester|the harvester", "Sherlock", "Maigret", "holehe", "GHunt", "PhoneInfoga", "Photon", "Amass", "Subfinder", "crt.sh|crtsh", "Censys", "ZoomEye", "FOFA", "GreyNoise", "DNSDumpster", "SecurityTrails", "ViewDNS", "Hunter.io|hunter", "Dehashed", "IntelX|intelligence x", "OSINT Framework|osint framework", "Bellingcat", "Sentinel Hub", "Google Earth", "Google Street View|street view", "PimEyes", "TinEye", "Yandex Images|yandex", "ExifTool|exif", "FotoForensics", "InVID", "Flightradar24", "MarineTraffic", "OpenCorporates", "WiGLE", "Social Links", "Hunchly", "Twint", "Epieos", "Gravatar", "Wappalyzer", "BuiltWith", "WHOIS|whois lookup", "Pastebin", "GitHub search|github dorks"],
      senior: ["Maltego", "Google dorks|google dorking", "Reverse image search|google lens|google images"],
      junior: ["Have I Been Pwned|hibp|haveibeenpwned", "Facebook", "Instagram"],
      copy: ["Google"],
      hello: ["Shodan", "LinkedIn"]
    }
  }
];
