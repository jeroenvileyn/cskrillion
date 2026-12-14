// Curated cybersecurity prompts, part 4: networking basics, governance, identity and the security people.
// Same format as cyber.ts: "Display name|alias|alias...", tiers rarest first, exactly one Zero-Day.
import type { Prompt } from "../types";

export const CYBER_PROMPTS_4: Prompt[] = [
  {
    id: "cy-osi",
    theme: "cyber",
    prompt: "Name a layer of the OSI or TCP/IP model",
    strip: ["layer"],
    tiers: {
      zero: "Layer 8|user layer|pebkac",
      root: ["Host-to-host (DoD model)|host-to-host", "Process/Application (DoD model)|process application"],
      senior: ["Session|layer 5", "Presentation|layer 6", "Data link|layer 2|link", "Internet (TCP/IP)|internet layer", "Network access|network interface"],
      junior: ["Physical|layer 1", "Network|layer 3"],
      copy: ["Transport|layer 4"],
      hello: ["Application|layer 7"]
    }
  },
  {
    id: "cy-dnsrecord",
    theme: "cyber",
    prompt: "Name a DNS record type",
    strip: ["record"],
    tiers: {
      zero: "HINFO",
      root: ["NAPTR", "LOC", "SSHFP", "TLSA", "CAA", "DNSKEY", "DS", "RRSIG", "NSEC", "NSEC3", "SVCB", "HTTPS", "URI", "CERT", "DNAME", "RP", "AFSDB", "OPT", "TSIG", "TKEY", "IXFR", "AXFR", "OPENPGPKEY", "SPF (type 99)|type 99", "WKS", "MINFO", "NULL", "ALIAS|aname"],
      senior: ["SOA|start of authority", "SRV", "PTR", "NS"],
      junior: ["TXT", "MX"],
      copy: ["AAAA|quad a"],
      hello: ["A|a record", "CNAME"]
    }
  },
  {
    id: "cy-netdevice",
    theme: "cyber",
    prompt: "Name a piece of network hardware or appliance",
    tiers: {
      zero: "Network tap|tap|test access point",
      root: ["Data diode", "Bridge", "Repeater", "Multiplexer|mux", "Media converter", "Transceiver|sfp", "Patch panel", "PoE injector", "KVM switch", "Terminal server|console server", "Serial console", "Packet broker|network packet broker", "WAN optimizer", "Session border controller|sbc", "Ethernet extender", "Mesh node", "Hardware security module|hsm", "Out-of-band management|ilo|idrac|ipmi", "Network attached storage|nas"],
      senior: ["Load balancer", "Proxy server|proxy", "Reverse proxy", "Gateway", "Layer 3 switch|multilayer switch", "IDS sensor|ids", "Wireless LAN controller|wlc", "VPN concentrator", "UTM appliance|utm", "Hub", "Mesh router", "Range extender|wifi extender", "SD-WAN edge|sd-wan", "Jump box|bastion host|jump host"],
      junior: ["Access point|wireless access point|ap", "Modem", "Network interface card|nic"],
      copy: ["Firewall"],
      hello: ["Router", "Switch"]
    }
  },
  {
    id: "cy-iam",
    theme: "cyber",
    prompt: "Name an identity provider or identity platform",
    strip: ["identity"],
    tiers: {
      zero: "Shibboleth IdP|shibboleth",
      root: ["Gluu", "Authentik", "Authelia", "Zitadel", "Ory|ory kratos|ory hydra", "Dex", "FusionAuth", "SuperTokens", "Stytch", "Descope", "Frontegg", "Kinde", "WorkOS", "Clerk", "SimpleSAMLphp", "FreeIPA", "OpenLDAP", "389 Directory Server|389 ds", "Samba AD|samba", "JumpCloud", "OneLogin", "Ping Identity|pingfederate|pingone", "ForgeRock", "SailPoint", "Saviynt", "IBM Security Verify|ibm verify", "Oracle Identity Cloud|oracle iam", "CyberArk Identity|idaptive", "Thales SafeNet Trusted Access|safenet", "itsme", "Login.gov", "BankID", "DigiD", "FranceConnect", "GOV.UK One Login|gov.uk one login"],
      senior: ["Firebase Authentication|firebase auth", "Amazon Cognito|cognito", "AWS IAM Identity Center|aws sso|iam identity center", "Google Workspace|google cloud identity|cloud identity", "Duo|cisco duo", "Active Directory Federation Services|adfs", "Supabase Auth"],
      junior: ["Auth0", "Keycloak", "LDAP", "Sign in with Google|google login|google", "Sign in with Apple|apple id|apple"],
      copy: ["Active Directory|ad"],
      hello: ["Microsoft Entra ID|azure ad|azure active directory|entra id|entra", "Okta"]
    }
  },
  {
    id: "cy-dataclass",
    theme: "cyber",
    prompt: "Name a data classification or clearance level",
    strip: ["classification", "level"],
    tiers: {
      zero: "TLP:AMBER+STRICT|amber strict|amber+strict",
      root: ["TLP:CLEAR|tlp clear|tlp white", "TLP:GREEN|tlp green", "TLP:AMBER|tlp amber", "TLP:RED|tlp red", "Cosmic Top Secret|cosmic", "NATO Secret", "NATO Restricted", "EU Restricted|restreint ue", "Official-Sensitive|official sensitive", "Official", "Controlled Unclassified Information|cui", "For Official Use Only|fouo", "Sensitive But Unclassified|sbu", "Law Enforcement Sensitive|les", "SCI|sensitive compartmented information", "Q clearance", "L clearance", "Yankee White", "Diffusion restreinte", "Confidentiel Défense|confidentiel defense", "VS-NfD|nur für den dienstgebrauch", "Highly confidential", "Personal data|pii", "Special category data|sensitive personal data", "PHI|protected health information", "Cardholder data|chd"],
      senior: ["Restricted", "Internal|internal use only", "Unclassified", "Sensitive", "Private", "Top Secret/SCI|ts/sci"],
      junior: ["Public", "Classified"],
      copy: ["Confidential"],
      hello: ["Top Secret|ts", "Secret"]
    }
  },
  {
    id: "cy-aisec",
    theme: "cyber",
    prompt: "Name a security risk or attack against AI and machine-learning systems",
    tiers: {
      zero: "Sponge examples|sponge attack",
      root: ["Membership inference", "Model inversion", "Model extraction|model stealing", "Backdoor|trojaned model", "Adversarial patch", "Evasion attack", "Indirect prompt injection", "Excessive agency", "Insecure output handling|improper output handling", "Training data extraction|data extraction", "Overreliance", "Supply chain|malicious model|pickle", "Slopsquatting|package hallucination", "Tool poisoning", "Many-shot jailbreaking|many-shot", "Universal adversarial suffix|gcg", "Glitch tokens", "System prompt leakage|prompt leaking", "Unbounded consumption|denial of wallet", "Vector and embedding weaknesses|embedding inversion", "Watermark removal"],
      senior: ["Adversarial examples|adversarial example", "Model theft", "Sensitive information disclosure|data leakage", "Misinformation", "DAN|do anything now"],
      junior: ["Data poisoning|training data poisoning|poisoning", "Hallucination|hallucinations", "Bias", "Deepfakes|deepfake"],
      copy: ["Ignore previous instructions|ignore all previous instructions"],
      hello: ["Prompt injection", "Jailbreak|jailbreaking"]
    }
  },
  {
    id: "cy-soc",
    theme: "cyber",
    prompt: "Name a role, tier or term you'd hear in a SOC",
    strip: ["soc"],
    tiers: {
      zero: "Alert fatigue",
      root: ["Tier 1|l1|tier one", "Tier 2|l2|tier two", "Tier 3|l3|tier three", "True positive", "False negative", "True negative", "Benign true positive", "Use case", "Detection engineering|detection engineer", "Detection as code", "Correlation rule", "Enrichment", "Watchlist", "Shift handover|handover", "Follow the sun", "MTTA|mean time to acknowledge", "Dwell time", "Tuning|alert tuning", "Suppression", "Ticket|case", "Escalate|escalation", "Pyramid of Pain", "Purple teaming", "Hunt hypothesis|hypothesis", "Golden hour", "Runbook", "Swivel chair", "Single pane of glass", "Threat hunter", "SOC manager", "Incident handler", "Detection gap", "Coverage map|att&ck coverage", "Telemetry"],
      senior: ["MTTR|mean time to respond", "MTTD|mean time to detect", "Threat intelligence|threat intel|cti", "IOC|indicators of compromise", "Threat hunting", "SOAR", "EDR", "Escalation path", "Queue|alert queue", "Severity|priority"],
      junior: ["Alert", "Incident", "Dashboard", "Triage", "Playbook"],
      copy: ["False positive|fp|false positives"],
      hello: ["SOC analyst|security analyst|analyst", "SIEM"]
    }
  },
  {
    id: "cy-risk",
    theme: "cyber",
    prompt: "Name a risk-management or GRC term",
    tiers: {
      zero: "Black swan",
      root: ["ALE|annualized loss expectancy", "SLE|single loss expectancy", "ARO|annualized rate of occurrence", "Exposure factor|ef", "Risk register", "Risk owner", "Risk tolerance", "Risk appetite", "Inherent risk", "Residual risk", "Heat map|risk matrix|heatmap", "KRI|key risk indicator", "Compensating control", "Control objective", "Statement of Applicability|soa", "Gap analysis", "Third-party risk|tprm|vendor risk", "Risk transfer|transfer", "Risk avoidance|avoid", "Risk acceptance|accept", "Risk mitigation|mitigate", "Exception|risk exception", "Attestation", "Evidence", "Control testing", "Materiality", "Due diligence", "Due care", "Business impact analysis|bia", "RTO|recovery time objective", "RPO|recovery point objective", "MTD|maximum tolerable downtime", "Monte Carlo|monte carlo simulation", "Bowtie|bow-tie"],
      senior: ["Asset", "Control", "Policy", "Audit", "Governance", "Cyber insurance", "Business continuity|bcp", "Disaster recovery|dr"],
      junior: ["Likelihood", "Impact", "Threat", "Vulnerability", "Qualitative", "Quantitative", "Framework"],
      copy: ["Risk = Likelihood × Impact|risk equals likelihood times impact|likelihood x impact"],
      hello: ["Risk assessment", "Compliance"]
    }
  },
  {
    id: "cy-hashcrack",
    theme: "cyber",
    prompt: "Name a password-hashing or password-storage concept",
    tiers: {
      zero: "Pepper",
      root: ["Key stretching", "Work factor|cost factor", "Memory-hard|memory hard function", "yescrypt", "sha512crypt|$6$", "md5crypt|$1$", "NTLM hash|nt hash", "LM hash|lanman", "Balloon hashing", "Constant-time comparison|timing safe compare", "Password Hashing Competition|phc", "Hash upgrade on login|rehash on login", "Credential stuffing", "Breached password check|k-anonymity|pwned passwords", "Password policy", "zxcvbn"],
      senior: ["Hashcat", "John the Ripper|john", "Wordlist|rockyou.txt", "Entropy|password entropy", "PBKDF2", "scrypt", "Argon2id|argon2"],
      junior: ["MD5", "SHA-256", "bcrypt", "Brute force", "Dictionary attack", "Plaintext|plain text|stored in plaintext"],
      copy: ["Rainbow table|rainbow tables"],
      hello: ["Hashing|hash|hash function", "Salt|salting"]
    }
  },
  {
    id: "cy-sbom",
    theme: "cyber",
    prompt: "Name a software supply chain attack or term",
    strip: ["attack"],
    tiers: {
      zero: "Trusting Trust|reflections on trusting trust",
      root: ["Starjacking", "Manifest confusion", "Protestware", "event-stream", "ua-parser-js", "node-ipc", "colors.js|faker.js|colors and faker", "left-pad|leftpad", "CCleaner", "NotPetya|m.e.doc", "ShadowHammer|asus live update", "3CX", "Kaseya|kaseya vsa", "PyTorch nightly|torchtriton", "polyfill.io", "tj-actions|tj-actions/changed-files", "Ultralytics", "Shai-Hulud", "in-toto", "Sigstore", "Cosign", "Rekor", "Fulcio", "Reproducible builds", "Provenance|build provenance", "Attestation", "Scorecard|openssf scorecard", "Renovate", "Lockfile|lock file", "Pinning|version pinning", "Vendoring", "SLSA"],
      senior: ["Code signing", "CycloneDX", "SPDX", "Dependabot", "Log4j|log4shell", "Codecov"],
      junior: ["Typosquatting", "Dependency confusion", "Malicious package", "npm", "PyPI"],
      copy: ["xz utils|xz backdoor"],
      hello: ["SolarWinds|sunburst|solarwinds orion|orion", "SBOM|software bill of materials"]
    }
  },
  {
    id: "cy-person",
    theme: "cyber",
    prompt: "Name a well-known security researcher, cryptographer or defender",
    tiers: {
      zero: "Clifford Stoll|cliff stoll",
      root: ["Whitfield Diffie|diffie", "Martin Hellman|hellman", "Ralph Merkle|merkle", "Ron Rivest|rivest", "Adi Shamir|shamir", "Leonard Adleman|adleman", "Daniel J. Bernstein|djb|dan bernstein", "Phil Zimmermann|zimmermann", "Paul Kocher|kocher", "Ross Anderson", "Matt Blaze", "Matthew Green", "Dan Boneh", "Bruce Perens", "Dorothy Denning", "Peter Gutmann", "Eugene Kaspersky", "John McAfee|mcafee", "Mikko Hyppönen|mikko hypponen", "Eugene Spafford|spaf", "Rob Joyce", "Chris Krebs|christopher krebs", "Jen Easterly|easterly", "Alex Stamos|stamos", "Katie Moussouris", "Parisa Tabriz", "Window Snyder", "Jeff Moss|dark tangent", "Gene Kim", "Dino Dai Zovi", "Halvar Flake|thomas dullien", "Natalie Silvanovich", "Maddie Stone", "James Forshaw", "Orange Tsai", "Ange Albertini", "Michal Zalewski|lcamtuf", "Solar Designer|alexander peslyak", "Rain Forest Puppy|rfp", "Aleph One|elias levy", "Dan Geer", "Jake Williams", "John Lambert", "Lesley Carhart|hacks4pancakes", "Eva Galperin", "Mudge|peiter zatko", "Rachel Tobac", "Jayson E. Street|jayson street", "Deviant Ollam", "Chris Hadnagy", "Mike Ossmann", "Joe Grand|kingpin", "Felix Lindner|fx", "Jon Callas", "Steve Gibson"],
      senior: ["Moxie Marlinspike", "Dan Kaminsky", "Charlie Miller", "Tavis Ormandy|taviso", "HD Moore", "Gordon Lyon|fyodor", "Marcus Hutchins|malwaretech", "Samy Kamkar", "John Hammond", "Jim Manico", "Daniel Miessler", "Graham Cluley", "Chris Valasek", "Joanna Rutkowska"],
      junior: ["Alan Turing|turing", "Troy Hunt", "Brian Krebs|krebs"],
      copy: ["Edward Snowden|snowden"],
      hello: ["Kevin Mitnick|mitnick", "Bruce Schneier|schneier"]
    }
  },
  {
    id: "cy-awareness",
    theme: "cyber",
    prompt: "Name a tip you'd hear in security awareness training",
    tiers: {
      zero: "Check the URL by hovering|hover over links|hover before you click",
      root: ["Lock your screen|lock your computer|win+l", "Clean desk policy|clean desk", "Don't plug in found USB sticks|found usb|unknown usb", "Verify requests by phone|call back|out of band verification", "Watch out for tailgating|tailgating|piggybacking", "Report suspicious emails|report phishing|phish alert button", "Don't reuse passwords|password reuse|unique passwords", "Beware urgency|urgency", "Check the sender address|sender address", "Shred documents|shredding", "Use a privacy screen|privacy screen", "Don't overshare on social media|oversharing", "Use a VPN on public Wi-Fi|public wifi", "Wear your badge|badge", "Challenge strangers", "Encrypt your laptop|full disk encryption", "Keep software updated|update your software|updates", "Back up your data|backups", "Think before you click|think before clicking"],
      senior: ["Use a password manager|password manager", "Use a passphrase|passphrase", "Don't share your password|never share your password", "Check for HTTPS|padlock", "Beware of attachments|attachments"],
      junior: ["Use strong passwords|strong password", "Turn on MFA|enable mfa|enable 2fa|use 2fa|mfa|2fa"],
      copy: ["If it's too good to be true|too good to be true"],
      hello: ["Don't click links|don't click suspicious links|dont click links", "Don't open phishing emails|phishing|watch out for phishing"]
    }
  },
  {
    id: "cy-pki",
    theme: "cyber",
    prompt: "Name a PKI or TLS certificate term",
    strip: ["certificate"],
    tiers: {
      zero: "Name Constraints|name constraints extension",
      root: ["CRL|certificate revocation list", "OCSP stapling|stapling", "OCSP Must-Staple|must-staple", "Delta CRL", "Cross-signing|cross-signed", "Intermediate CA|intermediate", "Issuing CA", "Offline root|offline root ca", "Key ceremony", "Certificate pinning|pinning", "SAN|subject alternative name", "Common Name|cn", "Key Usage", "Extended Key Usage|eku", "Basic Constraints", "Subject Key Identifier|ski", "Authority Key Identifier|aki", "Policy OID|certificate policy", "Distinguished Name|dn", "PEM", "DER", "PKCS#12|pfx|p12", "PKCS#7|p7b", "PKCS#10", "CSR|certificate signing request", "Certificate Transparency|ct log|ct", "SCT|signed certificate timestamp", "CAA record|caa", "ACME", "DV|domain validated", "OV|organization validated", "EV|extended validation", "Wildcard certificate|wildcard", "Self-signed|self signed", "Trust store|root store", "Chain of trust|certificate chain", "Revocation", "Expiry|expiration|expired certificate", "Short-lived certificates|short lived", "Registration authority|ra", "Validation authority|va", "HSM|hardware security module", "CA/Browser Forum|cab forum", "Baseline Requirements"],
      senior: ["Root CA|root certificate", "Public key", "Private key", "Certificate authority|ca", "X.509|x509", "Digital signature|signature", "Handshake|tls handshake", "Let's Encrypt"],
      junior: ["SSL certificate|ssl", "TLS"],
      copy: ["Padlock"],
      hello: ["HTTPS", "Certificate|cert"]
    }
  },
  {
    id: "cy-mobile",
    theme: "cyber",
    prompt: "Name a mobile security feature, risk or tool",
    tiers: {
      zero: "Lockdown Mode",
      root: ["Secure Enclave", "Titan M|titan m2", "Knox|samsung knox", "Play Integrity API|play integrity|safetynet", "App Attest|devicecheck", "Scoped storage", "App sandbox|app sandboxing", "Verified Boot|android verified boot|avb", "Stolen Device Protection", "Advanced Protection|advanced protection program", "Private Space", "Work profile", "MDM profile|configuration profile", "Frida", "Objection", "MobSF|mobile security framework", "Jadx", "apktool", "Magisk", "Corellium", "Pegasus", "Predator", "Stalkerware", "Smishing", "SIM swap", "Juice jacking", "Bluesnarfing", "Bluejacking", "Malicious profile", "Overlay attack", "Accessibility abuse", "Banking trojan|banking malware", "Certificate pinning", "Root detection|jailbreak detection", "OWASP MASVS|masvs", "Find My|find my iphone|find my device", "Remote wipe"],
      senior: ["Full-disk encryption|file-based encryption|device encryption", "Google Play Protect|play protect", "App Store review|app review", "Security updates|patches"],
      junior: ["Antivirus app|mobile antivirus", "App permissions|permissions", "Rooting|root", "Sideloading", "Public Wi-Fi|public wifi", "Malicious apps|fake apps"],
      copy: ["Jailbreaking|jailbreak"],
      hello: ["Screen lock|lock screen|passcode|pin", "Biometric unlock|face id|fingerprint unlock|touch id"]
    }
  },
  {
    id: "cy-firewall",
    theme: "cyber",
    prompt: "Name a firewall product or firewall type",
    strip: ["firewall"],
    tiers: {
      zero: "Circuit-level gateway|circuit level",
      root: ["Stateless|packet filter|packet filtering", "Stateful|stateful inspection", "Application-level gateway|proxy|application layer", "Host-based|host", "Network-based|network", "Cloud-native|cloud", "Distributed", "Virtual|vfw", "Hardware", "Software", "Personal", "Database|database firewall", "Internal segmentation", "Transparent|bridge mode", "OPNsense", "IPFire", "Smoothwall", "Untangle|arista edge threat management", "ClearOS", "Endian", "Zentyal", "Sophos UTM|sophos xg|sophos", "WatchGuard Firebox|watchguard|firebox", "SonicWall", "Barracuda CloudGen|barracuda", "Juniper SRX|juniper|srx", "Cisco Firepower|firepower|ftd", "Forcepoint", "Hillstone", "Huawei USG", "Stormshield", "Little Snitch", "LuLu", "GlassWire", "ZoneAlarm", "Comodo Firewall", "pf|packet filter (bsd)", "ipfw", "nftables", "firewalld", "UFW", "Shorewall", "AWS Network Firewall", "Azure Firewall", "Security group|security groups", "Cloudflare WAF"],
      senior: ["UTM", "MikroTik|routeros", "Ubiquiti|unifi", "Great Firewall|great firewall of china|gfw", "iptables"],
      junior: ["pfSense", "Cisco ASA|asa", "Check Point Quantum|check point", "NGFW|next-generation firewall|next generation", "WAF|web application firewall"],
      copy: ["FortiGate|fortinet"],
      hello: ["Windows Firewall|windows defender firewall", "Palo Alto|palo alto networks|pan-os"]
    }
  },
  {
    id: "cy-redblue",
    theme: "cyber",
    prompt: "Name a colour of security team or hat",
    strip: ["team", "hat"],
    tiers: {
      zero: "Orange|orange team",
      root: ["Yellow|yellow team", "Green|green team", "Gold|gold team", "White cell"],
      senior: ["Purple|purple team", "Grey|gray|grey hat|gray hat"],
      junior: ["White|white hat", "Black|black hat"],
      copy: ["Blue|blue team"],
      hello: ["Red|red team"]
    }
  }
];
