// Curated cybersecurity prompts, part 2: frameworks, law, people's habits and the attacker's view of a system.
// Same format as cyber.ts: "Display name|alias|alias...", tiers rarest first, exactly one Zero-Day.
import type { Prompt } from "../types";

export const CYBER_PROMPTS_2: Prompt[] = [
  {
    id: "cy-framework",
    theme: "cyber",
    prompt: "Name a security framework or standard",
    strip: ["framework", "standard"],
    tiers: {
      zero: "Trike",
      root: ["LINDDUN", "VAST", "TISAX", "SWIFT CSP|swift customer security programme|swift customer security program", "IT-Grundschutz|bsi it-grundschutz|grundschutz", "SecNumCloud", "BSI C5|c5", "IRAP", "CyberFundamentals|cyfun|ccb cyberfundamentals", "Cyber Assessment Framework|ncsc caf|caf", "NIST SP 800-30|800-30", "NIST SP 800-115|800-115", "NIST SP 800-63|800-63", "ISO 27005|iso/iec 27005", "ISO 27035|iso/iec 27035", "COSO", "OWASP Proactive Controls|proactive controls", "MITRE CAR|cyber analytics repository", "Pyramid of Pain", "ISM|information security manual", "NIST Privacy Framework|privacy framework", "SOC 1|soc1", "SOC 3|soc3", "StateRAMP", "Unified Kill Chain", "MITRE Engage|engage", "OCTAVE", "ISO 27017|iso/iec 27017", "ISO 27018|iso/iec 27018", "ISO 27701|iso/iec 27701", "C2M2", "NERC CIP", "TIBER-EU|tiber", "CBEST", "OSSTMM", "PTES|penetration testing execution standard", "MITRE ATLAS|atlas", "DREAD", "OWASP MASVS|masvs", "CIS RAM", "HECVAT"],
      senior: ["ISO 27002|iso/iec 27002", "NIST SP 800-171|800-171", "CMMC", "FedRAMP", "HITRUST|hitrust csf", "OWASP ASVS|asvs", "OWASP SAMM|samm", "BSIMM", "MITRE D3FEND|d3fend", "Diamond Model|diamond model of intrusion analysis", "STRIDE", "PASTA", "SABSA", "CSA Cloud Controls Matrix|cloud controls matrix|ccm", "CIS Benchmarks|cis benchmark", "NIST SP 800-61|800-61", "NIST Risk Management Framework|rmf|nist sp 800-37|800-37", "FAIR", "ISO 22301", "ISO 31000", "Essential Eight|essential 8|asd essential eight", "Cyber Essentials", "SLSA", "NIST SSDF|ssdf|nist sp 800-218|800-218", "IEC 62443|isa/iec 62443|62443", "Common Criteria|iso 15408|cc", "FIPS 140|fips 140-2|fips 140-3", "Zero Trust Architecture|zero trust|zta|nist sp 800-207|800-207", "CVSS"],
      junior: ["PCI DSS|pci|pci-dss", "SOC 2|soc2|soc ii", "CIS Controls|cis critical security controls|cis top 20|cis 18", "OWASP Top 10|owasp", "NIST SP 800-53|800-53|sp 800-53", "COBIT", "Cyber Kill Chain|kill chain|lockheed martin kill chain"],
      copy: ["MITRE ATT&CK|att&ck|attack|mitre attack"],
      hello: ["NIST Cybersecurity Framework|nist csf|csf|nist", "ISO 27001|iso/iec 27001|iso27001"]
    }
  },
  {
    id: "cy-law",
    theme: "cyber",
    prompt: "Name a law or regulation about cybersecurity, privacy or computer crime",
    strip: ["law", "regulation", "directive"],
    tiers: {
      zero: "Loi Godfrain|godfrain",
      root: ["Wassenaar Arrangement|wassenaar", "Computer Security Act of 1987|computer security act", "VPPA|video privacy protection act", "EU Cybersecurity Act|cybersecurity act", "Cyber Solidarity Act", "IT-Sicherheitsgesetz|it-sig|kritis", "Loi de programmation militaire|lpm", "China Cybersecurity Law|prc cybersecurity law", "Data Security Law|china data security law", "Sovereign Internet Law|russian sovereign internet law", "Yarovaya Law|yarovaya", "Hackerparagraf|section 202c|202c|hacker paragraph", "Texas Data Privacy and Security Act|tdpsa", "Virginia Consumer Data Protection Act|vcdpa", "Colorado Privacy Act", "PSTI Act|product security and telecommunications infrastructure act|psti", "CAN-SPAM|can spam"],
      senior: ["CPRA|california privacy rights act", "NIS Directive|nis1|nis", "DORA|digital operational resilience act", "Cyber Resilience Act|cra", "PIPEDA", "LGPD", "PIPL", "APPI", "PDPA", "POPIA", "Data Protection Act 2018|uk data protection act|dpa 2018", "UK GDPR", "FISMA", "ECPA|electronic communications privacy act", "Stored Communications Act", "Wiretap Act", "Patriot Act|usa patriot act", "CLOUD Act", "FISA|section 702", "CISA 2015|cybersecurity information sharing act", "CIRCIA", "EU Data Act|data act", "Digital Services Act|dsa", "Digital Markets Act|dma", "Investigatory Powers Act|snoopers charter|ipa", "Online Safety Act", "Budapest Convention|convention on cybercrime", "Swiss FADP|fadp|nfadp", "BIPA|biometric information privacy act|illinois bipa", "NYDFS Part 500|23 nycrr 500|nydfs", "HITECH Act|hitech", "eIDAS", "Privacy Act of 1974|privacy act", "EU-US Data Privacy Framework|data privacy framework|dpf", "Privacy Shield|eu-us privacy shield", "Safe Harbor|safe harbour", "SEC cybersecurity disclosure rules|sec cyber rule"],
      junior: ["CCPA|california consumer privacy act", "Sarbanes-Oxley|sox|sarbanes oxley", "GLBA|gramm-leach-bliley", "FERPA", "COPPA", "DMCA|digital millennium copyright act", "NIS2|nis 2", "Computer Misuse Act|cma", "ePrivacy Directive|cookie law|eprivacy", "EU AI Act|ai act"],
      copy: ["CFAA|computer fraud and abuse act"],
      hello: ["GDPR|general data protection regulation|avg|rgpd|dsgvo", "HIPAA"]
    }
  },
  {
    id: "cy-tactic",
    theme: "cyber",
    prompt: "Name a MITRE ATT&CK tactic",
    strip: ["tactic"],
    tiers: {
      zero: "Resource Development|resource dev",
      root: ["Inhibit Response Function", "Impair Process Control", "Evasion|ics evasion"],
      senior: ["Defense Evasion|defence evasion", "Credential Access", "Discovery", "Collection", "Impact"],
      junior: ["Privilege Escalation|privesc", "Lateral Movement", "Persistence", "Execution", "Reconnaissance|recon"],
      copy: ["Command and Control|c2|c&c|command & control"],
      hello: ["Initial Access", "Exfiltration"]
    }
  },
  {
    id: "cy-vendor",
    theme: "cyber",
    prompt: "Name a cybersecurity company",
    strip: ["inc", "ltd"],
    tiers: {
      zero: "@stake|atstake",
      root: ["Immunity|immunity inc", "Core Security", "Bit9", "Endgame", "iDefense", "Foundstone", "Guardsquare", "NVISO", "Toreon", "Intigriti", "Hacking Team", "NSO Group|nso", "Gamma Group|gamma international", "Zerodium", "Crowdfense", "Exodus Intelligence", "VUPEN", "ReversingLabs", "Binarly", "Eclypsium", "Hex-Rays", "PortSwigger", "Offensive Security|offsec", "Hak5", "Trail of Bits", "Bishop Fox", "TrustedSec", "SpecterOps", "Praetorian", "IOActive", "Matasano", "Doyensec", "Cure53", "Assetnote", "watchTowr", "Horizon3.ai|horizon3", "Pentera", "SafeBreach", "AttackIQ", "Cymulate", "Picus Security|picus", "GreyNoise", "Team Cymru", "Silent Push", "Cellebrite", "Grayshift", "Paragon Solutions|paragon", "Intellexa", "Candiru"],
      senior: ["Recorded Future", "Arctic Wolf", "Huntress", "Red Canary", "Expel", "Tanium", "Netskope", "Illumio", "Abnormal Security|abnormal", "KnowBe4", "Imperva", "Akamai", "F5", "Barracuda", "WatchGuard", "SonicWall", "Ping Identity", "SailPoint", "BeyondTrust", "Delinea|thycotic|centrify", "Keeper Security|keeper", "Yubico", "Duo Security|duo", "Vectra AI|vectra", "ExtraHop", "Lacework", "Orca Security|orca", "Aqua Security|aqua", "Sysdig", "Checkmarx", "Veracode", "Black Duck|synopsys", "GitGuardian", "Chainguard", "Socket", "HackerOne", "Bugcrowd", "Secureworks", "NCC Group", "Trellix", "Cybereason", "Carbon Black", "Cylance", "Exabeam", "Securonix", "LogRhythm", "Varonis", "Rubrik", "Mimecast", "Cofense", "ZeroFox", "Intel 471", "Flashpoint", "Group-IB", "Positive Technologies", "Kroll", "Coalition", "Tines", "Island", "Menlo Security", "Forcepoint", "Ivanti", "Armis", "Claroty", "Dragos", "Nozomi Networks|nozomi", "Axonius", "Cato Networks|cato", "Entrust", "DigiCert", "Sectigo", "Venafi", "Keyfactor", "Thales", "1Password", "Bitwarden", "LastPass", "Dashlane", "Elastic", "Symantec"],
      junior: ["Fortinet", "Check Point", "Cisco", "Okta", "Zscaler", "Cloudflare", "Mandiant|fireeye", "Splunk", "SentinelOne", "McAfee", "Trend Micro", "Sophos", "ESET", "Bitdefender", "Avast", "AVG", "Malwarebytes", "Rapid7", "Tenable", "Qualys", "Darktrace", "Proofpoint", "CyberArk", "Wiz", "Snyk", "Norton|gen digital|nortonlifelock", "Microsoft"],
      copy: ["Kaspersky|kaspersky lab"],
      hello: ["CrowdStrike", "Palo Alto Networks|palo alto"]
    }
  },
  {
    id: "cy-password",
    theme: "cyber",
    prompt: "Name one of the most common (and worst) passwords",
    tiers: {
      zero: "5201314",
      root: ["rockyou", "nicole", "babygirl", "lovely", "iloveu", "tigger", "chocolate", "butterfly", "liverpool", "naruto", "spongebob", "eminem", "blink182", "hellokitty", "azerty", "ninja", "zaq12wsx", "q1w2e3r4t5", "1q2w3e4r5t", "1q2w3e", "aa123456", "aaaaaa", "abcd1234", "qazwsx", "pokemon", "killer", "cheese", "soccer", "hockey", "ranger", "buster", "harley", "loveme", "jordan23", "jessica", "ashley", "daniel", "anthony", "chelsea", "arsenal", "computer", "summer", "michelle", "159753", "147258369", "789456123", "999999", "555555", "222222"],
      senior: ["monkey", "dragon", "football", "baseball", "sunshine", "princess", "master", "shadow", "superman", "batman", "trustno1|trust no 1", "starwars|star wars", "1q2w3e4r", "1qaz2wsx", "qwertyuiop", "654321", "666666", "121212", "123321", "1234567890", "987654321", "passw0rd", "p@ssw0rd|p@ssword", "changeme|change me", "root", "toor", "guest", "test", "default", "secret", "michael", "freedom", "whatever", "hello", "charlie", "mustang", "access", "login", "solo", "flower", "asdfghjkl", "zxcvbnm", "asdf", "1111", "0000", "7777777", "112233", "11111111", "123123123", "letmein123"],
      junior: ["qwerty", "123456789", "12345678", "12345", "111111", "abc123", "password1", "password123", "iloveyou|i love you", "admin", "letmein|let me in", "welcome", "1234567", "123123", "1234", "000000", "qwerty123", "admin123"],
      copy: ["hunter2"],
      hello: ["123456", "password"]
    }
  },
  {
    id: "cy-linuxfile",
    theme: "cyber",
    prompt: "Name a file or path on a Linux box an attacker would love to read",
    strip: ["file"],
    tiers: {
      zero: "/etc/security/opasswd|opasswd",
      root: ["/proc/sched_debug|sched_debug", "/etc/machine-id|machine-id", "/var/lib/dhcp/dhclient.leases|dhclient.leases", "/proc/self/status", "/root/.bash_history|root bash history", "/var/lib/docker", "/etc/sudoers.d|sudoers.d", "/etc/cron.d|cron.d", "/var/spool/cron", "/etc/rc.local|rc.local", "/etc/update-motd.d|update-motd.d", "/etc/profile.d|profile.d", "/var/log/wtmp|wtmp", "/var/log/btmp|btmp", "/var/run/utmp|utmp", "/var/log/lastlog|lastlog", "/etc/login.defs|login.defs", "/etc/nsswitch.conf|nsswitch.conf", "/etc/sssd/sssd.conf|sssd.conf", "/etc/wireguard/wg0.conf|wg0.conf", "/etc/NetworkManager/system-connections|system-connections", "/etc/wpa_supplicant/wpa_supplicant.conf|wpa_supplicant.conf", "~/.local/share/keyrings|keyrings", "~/.mozilla", "tomcat-users.xml|/etc/tomcat9/tomcat-users.xml", "/etc/samba/smb.conf|smb.conf", "/etc/redis/redis.conf|redis.conf", "pg_hba.conf|/etc/postgresql/pg_hba.conf", "/var/lib/jenkins", "/etc/gitlab/gitlab.rb|gitlab.rb", "/etc/rancher/k3s/k3s.yaml|k3s.yaml", "/var/run/secrets/kubernetes.io/serviceaccount/token|service account token|serviceaccount token", "/proc/kcore|kcore", "/dev/mem", "/proc/self/fd", "/var/backups", "/etc/subuid"],
      senior: ["/etc/gshadow|gshadow", "~/.ssh/known_hosts|known_hosts", "/proc/self/cmdline|cmdline", "/proc/self/maps", "/proc/version", "/etc/issue", "/etc/os-release|os-release", "/var/log/secure", "/var/log/apache2/access.log|access.log|apache access log", "/etc/apache2/apache2.conf|apache2.conf", "/etc/nginx/nginx.conf|nginx.conf", "wp-config.php|wp-config", "~/.aws/credentials|aws credentials|.aws/credentials", "~/.kube/config|kubeconfig", "~/.docker/config.json|docker config.json", "~/.git-credentials|git-credentials", "~/.netrc|netrc", "~/.mysql_history|mysql_history", "~/.viminfo|viminfo", "/etc/fstab|fstab", "/etc/exports", "/var/run/docker.sock|docker.sock", "/etc/resolv.conf|resolv.conf", "/etc/hostname", "/proc/net/tcp", "/var/mail|/var/spool/mail", "/etc/krb5.keytab|krb5.keytab|keytab", "/tmp", "/dev/shm", "~/.bashrc|bashrc", "~/.profile", "/etc/ld.so.preload|ld.so.preload", "/etc/pam.d|pam.d", "/boot/grub/grub.cfg|grub.cfg", "~/.gnupg|gnupg", "/etc/mysql/my.cnf|my.cnf", "/etc/ssl/private", "~/.npmrc|npmrc", "~/.pypirc|pypirc", "/var/www/html|/var/www", "config.php", ".htpasswd|htpasswd", ".htaccess|htaccess", ".git/config", "~/.ssh/id_ed25519|id_ed25519", "/etc/systemd/system"],
      junior: ["~/.bash_history|.bash_history|bash_history|bash history", "/etc/sudoers|sudoers", "~/.ssh/authorized_keys|authorized_keys", "/etc/hosts", "/var/log/auth.log|auth.log", "/etc/crontab|crontab", "/root", "/proc/self/environ|environ", "/etc/group", ".env|dotenv", "/etc/ssh/sshd_config|sshd_config", "/var/log/syslog|syslog"],
      copy: ["~/.ssh/id_rsa|id_rsa|.ssh/id_rsa|ssh private key"],
      hello: ["/etc/passwd|passwd|etc/passwd", "/etc/shadow|shadow|etc/shadow"]
    }
  },
  {
    id: "cy-winevent",
    theme: "cyber",
    prompt: "Name a Windows event ID worth alerting on (the number or what it means)",
    strip: ["event", "id"],
    tiers: {
      zero: "4794 DSRM password set|4794|dsrm password set|directory services restore mode password",
      root: ["4765 SID history added|4765|sid history added", "4766 SID history add failed|4766|sid history add failed", "4780 ACL set on admin accounts|4780|adminsdholder", "4782 Password hash accessed|4782|password hash accessed", "4793 Password Policy Checking API called|4793|password policy checking api", "5136 Directory object modified|5136|directory service object modified", "5137 Directory object created|5137|directory service object created", "5141 Directory object deleted|5141|directory service object deleted", "4741 Computer account created|4741|computer account created", "4742 Computer account changed|4742|computer account changed", "4743 Computer account deleted|4743|computer account deleted", "4781 Account name changed|4781|account name changed", "1100 Event logging service shut down|1100|event logging service shut down", "4670 Object permissions changed|4670|permissions on an object were changed", "4673 Privileged service called|4673|privileged service called", "4674 Operation on privileged object|4674|operation attempted on a privileged object", "4798 Local group membership enumerated|4798|user local group membership enumerated", "4799 Security group membership enumerated|4799|security-enabled local group membership enumerated", "4800 Workstation locked|4800|workstation locked", "4801 Workstation unlocked|4801|workstation unlocked", "4778 Session reconnected|4778|session reconnected", "4779 Session disconnected|4779|session disconnected", "4826 Boot Configuration Data loaded|4826|boot configuration data loaded", "4886 Certificate request received|4886|certificate services received a certificate request", "4887 Certificate issued|4887|certificate services approved and issued a certificate", "1149 RDP authentication succeeded|1149|rdp user authentication succeeded", "4964 Special groups logon|4964|special groups assigned to a new logon", "4662 Operation performed on an object|4662|operation was performed on an object|dcsync detection", "5038 Code integrity invalid hash|5038|code integrity", "4946 Firewall rule added|4946|firewall exception list rule added"],
      senior: ["4698 Scheduled task created|4698|scheduled task created", "4699 Scheduled task deleted|4699|scheduled task deleted", "4700 Scheduled task enabled|4700|scheduled task enabled", "4701 Scheduled task disabled|4701|scheduled task disabled", "4702 Scheduled task updated|4702|scheduled task updated", "4697 Service installed (Security log)|4697|a service was installed in the system", "7045 New service installed (System log)|7045|new service installed", "4104 PowerShell script block logging|4104|script block logging|powershell script block", "4103 PowerShell module logging|4103|module logging", "4719 Audit policy changed|4719|audit policy changed|system audit policy was changed", "4722 User account enabled|4722|account enabled", "4723 Password change attempt|4723|password change attempt", "4724 Password reset attempt|4724|password reset attempt", "4725 User account disabled|4725|account disabled", "4726 User account deleted|4726|account deleted", "4738 User account changed|4738|user account changed", "4756 Added to universal group|4756|member added to universal group", "4767 Account unlocked|4767|account unlocked", "4771 Kerberos pre-authentication failed|4771|kerberos pre-authentication failed|preauth failed", "4647 User-initiated logoff|4647|user initiated logoff", "4657 Registry value modified|4657|registry value modified", "4663 Object access attempt|4663|attempt to access an object", "4656 Handle to object requested|4656|handle to an object was requested", "5140 Network share accessed|5140|network share accessed", "5145 Network share object checked|5145|network share object checked", "4689 Process exited|4689|process exited|process termination", "4616 System time changed|4616|system time changed", "4608 Windows starting up|4608|windows is starting up", "4609 Windows shutting down|4609|windows is shutting down", "6005 Event log service started|6005|event log service started", "6006 Event log service stopped|6006|event log service stopped", "6008 Unexpected shutdown|6008|unexpected shutdown", "41 Kernel-Power|41|kernel-power|kernel power", "5156 Connection allowed by WFP|5156|filtering platform permitted a connection", "5157 Connection blocked by WFP|5157|filtering platform blocked a connection"],
      junior: ["4688 Process created|4688|process creation|new process created|process created", "4720 User account created|4720|account created|user account created", "4740 Account locked out|4740|account lockout|account locked out|locked out", "4672 Special privileges assigned|4672|special privileges assigned|admin logon", "4634 Logoff|4634|logoff|an account was logged off", "4648 Logon with explicit credentials|4648|explicit credentials|runas", "4768 Kerberos TGT requested|4768|tgt requested|kerberos authentication ticket requested", "4769 Kerberos service ticket requested|4769|service ticket requested|tgs requested", "4776 NTLM credential validation|4776|ntlm authentication|credential validation", "4732 Added to local security group|4732|member added to local group|added to local group", "4728 Added to global security group|4728|member added to global group|added to global group"],
      copy: ["1102 Audit log cleared|1102|audit log cleared|security log cleared|log cleared"],
      hello: ["4624 Successful logon|4624|successful logon|logon success|account successfully logged on", "4625 Failed logon|4625|failed logon|logon failure|failed login"]
    }
  },
  {
    id: "cy-darkweb",
    theme: "cyber",
    prompt: "Name a darknet market or cybercrime forum",
    strip: ["market", "marketplace", "forum", "forums"],
    tiers: {
      zero: "Black Market Reloaded|bmr",
      root: ["Sheep Marketplace|sheep", "Atlantis", "Utopia", "Pandora", "Middle Earth", "Nucleus", "Abraxas", "Valhalla|silkkitie", "Berlusconi", "Point|tochka", "Cannazon", "Torrez", "Versus", "Monopoly", "Bohemia", "Incognito", "Nemesis", "Abacus", "Archetyp", "WeTheNorth", "Kingdom", "Ramp", "UniCC", "Rescator", "Slilpp", "xDedic", "2easy", "LeakBase", "CardingMafia", "Antichat", "Verified", "Mazafaka|maza"],
      senior: ["Wall Street Market|wsm", "Empire Market|empire", "Joker's Stash|jokers stash", "White House Market|whm", "OGUsers", "DarkMarket", "Agora", "Evolution", "Dread", "Exploit.in|exploit", "XSS|xss.is|damagelab", "Hack Forums|hackforums", "Nulled", "Cracked", "Russian Market", "BriansClub|brians club", "ShadowCrew", "CarderPlanet|carder.su", "Infraud|infraud organization"],
      junior: ["Hydra", "Hansa", "Dream Market|dream", "Genesis Market|genesis", "BreachForums|breached|breach forums", "RaidForums|raid forums"],
      copy: ["Silk Road 2.0|silk road 2"],
      hello: ["Silk Road|silkroad", "AlphaBay|alpha bay"]
    }
  },
  {
    id: "cy-book",
    theme: "cyber",
    prompt: "Name a book, magazine or zine about hacking or security",
    strip: ["book", "magazine", "zine"],
    tiers: {
      zero: "The Hacker Crackdown|hacker crackdown",
      root: ["Underground: Tales of Hacking|underground", "Masters of Deception: The Gang That Ruled Cyberspace", "Cyberpunk: Outlaws and Hackers on the Computer Frontier|cyberpunk outlaws", "At Large", "Spam Nation", "Fatal System Error", "Dark Territory", "The Perfect Weapon", "Tracers in the Dark", "Fancy Bear Goes Phishing", "Hacking Exposed", "Silence on the Wire", "The Tangled Web", "Gray Hat Hacking", "The Shellcoder's Handbook|shellcoders handbook", "Practical Malware Analysis", "The IDA Pro Book", "Practical Reverse Engineering", "The Art of Memory Forensics", "Black Hat Python", "Violent Python", "Real-World Bug Hunting", "Penetration Testing: A Hands-On Introduction to Hacking|georgia weidman", "Metasploit: The Penetration Tester's Guide|metasploit book", "RTFM: Red Team Field Manual|rtfm|red team field manual", "Blue Team Field Manual|btfm", "No Tech Hacking", "The Code Book", "Cryptonomicon", "Daemon", "Little Brother", "Zero Day|russinovich zero day", "Digital Fortress", "Snow Crash", "Hakin9", "PoC||GTFO|pocorgtfo|poc gtfo", "Uninformed", "Paged Out!|paged out", "Security Engineering", "Applied Cryptography", "Threat Modeling: Designing for Security|adam shostack", "The Practice of Network Security Monitoring", "Bug Bounty Bootcamp", "Hacking APIs", "Attacking Network Protocols", "Rootkits and Bootkits", "The Art of Mac Malware", "Kingpin", "Click Here to Kill Everybody", "Secrets and Lies", "Data and Goliath", "Ghost Fleet"],
      senior: ["The Art of Intrusion", "Takedown", "No Place to Hide", "The Cathedral and the Bazaar", "Hackers: Heroes of the Computer Revolution|hackers heroes of the computer revolution", "The Phoenix Project", "The Girl with the Dragon Tattoo|millennium", "Hacking for Dummies"],
      junior: ["Countdown to Zero Day", "Sandworm", "Hacking: The Art of Exploitation|the art of exploitation", "The Web Application Hacker's Handbook|wahh", "Neuromancer", "Permanent Record", "Social Engineering: The Science of Human Hacking|social engineering", "This Is How They Tell Me the World Ends", "Cult of the Dead Cow|cult of the dead cow book", "Phrack", "2600: The Hacker Quarterly|2600|hacker quarterly"],
      copy: ["The Cuckoo's Egg|cuckoos egg"],
      hello: ["Ghost in the Wires", "The Art of Deception"]
    }
  },
  {
    id: "cy-dork",
    theme: "cyber",
    prompt: "Name a Google search operator used for dorking",
    strip: ["operator"],
    tiers: {
      zero: "AROUND(n)|around|aroundn",
      root: ["inanchor:|inanchor", "allinanchor:|allinanchor", "location:|location", "numrange|..|number range", "source:|source", "map:|map", "stocks:|stocks", "info:|info", "define:|define", "weather:|weather"],
      senior: ["allintitle:|allintitle", "allinurl:|allinurl", "allintext:|allintext", "cache:|cache", "link:|link", "related:|related", "before:|before", "after:|after", "OR|or", "AND|and"],
      junior: ["intext:|intext", "ext:|ext", "\"exact match\"|quotes|exact phrase|exact match", "Minus (-)|minus|exclude", "Asterisk (*)|asterisk|wildcard"],
      copy: ["intitle:|intitle", "inurl:|inurl"],
      hello: ["site:|site", "filetype:|filetype"]
    }
  },
  {
    id: "cy-header",
    theme: "cyber",
    prompt: "Name an HTTP header that matters for security",
    strip: ["header"],
    tiers: {
      zero: "X-Permitted-Cross-Domain-Policies",
      root: ["Expect-CT", "Public-Key-Pins|hpkp|http public key pinning", "Clear-Site-Data", "Origin-Agent-Cluster", "Reporting-Endpoints", "Report-To", "NEL|network error logging", "X-DNS-Prefetch-Control", "Content-Security-Policy-Report-Only|csp report only", "Sec-Fetch-Site", "Sec-Fetch-Mode", "Sec-Fetch-Dest", "Sec-Fetch-User", "Timing-Allow-Origin", "Access-Control-Allow-Credentials", "Access-Control-Allow-Methods", "Access-Control-Allow-Headers", "Access-Control-Expose-Headers", "Access-Control-Max-Age", "X-Download-Options", "Document-Policy", "Supports-Loading-Mode", "X-Forwarded-Host", "X-Original-URL", "X-Real-IP", "Upgrade-Insecure-Requests", "Feature-Policy", "Proxy-Authorization", "Sec-WebSocket-Key", "Cross-Origin-Embedder-Policy|coep", "Cross-Origin-Resource-Policy|corp"],
      senior: ["Permissions-Policy", "Cross-Origin-Opener-Policy|coop", "Origin", "Referer|referrer", "Cache-Control", "WWW-Authenticate", "X-Forwarded-For|xff", "Host", "Server", "X-Powered-By", "Vary", "Pragma", "Location", "Cookie", "Content-Disposition", "Content-Type"],
      junior: ["X-Content-Type-Options|nosniff", "Set-Cookie", "Authorization", "Access-Control-Allow-Origin|acao", "Referrer-Policy", "X-XSS-Protection"],
      copy: ["X-Frame-Options|xfo"],
      hello: ["Content-Security-Policy|csp", "Strict-Transport-Security|hsts"]
    }
  },
  {
    id: "cy-wifi",
    theme: "cyber",
    prompt: "Name a Wi-Fi security protocol, mode or attack",
    strip: ["wifi", "wi-fi", "attack"],
    tiers: {
      zero: "Hole196|hole 196",
      root: ["Beck-Tews", "Ohigashi-Morii", "Chopchop", "Fragmentation|fragmentation attack", "Caffe Latte|caffe-latte", "Hirte", "ARP replay|arp request replay", "Michael|michael mic", "OWE|opportunistic wireless encryption", "Enhanced Open", "FILS", "802.11w|pmf|protected management frames|management frame protection", "Kr00k", "SSID confusion", "FragAttacks", "Pixie Dust|pixiedust", "PMKID", "Karma", "MANA", "Known beacons", "Beacon flooding|beacon flood", "Hidden SSID|ssid cloaking", "MAC filtering", "Captive portal", "EAP-TTLS", "EAP-FAST", "EAP-PWD", "LEAP", "Hotspot 2.0|passpoint", "eduroam", "WIDS|wireless intrusion detection", "Rogue access point|rogue ap", "Wardriving", "Warchalking", "Jamming"],
      senior: ["Dragonblood", "TKIP", "CCMP", "GCMP", "SAE|simultaneous authentication of equals|dragonfly", "WPA2-Enterprise|enterprise|802.1x", "WPA2-Personal|psk|personal|pre-shared key", "PEAP", "EAP-TLS", "RADIUS", "Four-way handshake|4-way handshake|handshake capture", "Handshake cracking"],
      junior: ["WPA3", "WPA", "WPS", "Evil twin", "Deauthentication|deauth"],
      copy: ["KRACK|krack attacks|key reinstallation"],
      hello: ["WEP", "WPA2"]
    }
  },
  {
    id: "cy-principle",
    theme: "cyber",
    prompt: "Name a security principle or concept",
    strip: ["principle", "concept", "of"],
    tiers: {
      zero: "Least common mechanism",
      root: ["Complete mediation", "Economy of mechanism", "Open design", "Psychological acceptability", "Fail-safe defaults|fail safe defaults", "Work factor", "Compromise recording", "Kerckhoffs's principle|kerckhoffs|kerckhoff's principle|shannon's maxim", "Bell-LaPadula|bell lapadula|no read up no write down", "Biba", "Clark-Wilson", "Brewer-Nash|chinese wall", "Reference monitor", "Trusted computing base|tcb", "Two-person rule|two-man rule", "Dual control", "Mandatory vacation|mandatory vacations", "Job rotation", "Secure by default", "Secure by design", "Privacy by design", "Data minimisation|data minimization", "Purpose limitation", "Crypto agility|cryptographic agility", "Forward secrecy|perfect forward secrecy|pfs", "Assume breach", "Blast radius", "Attack surface reduction", "Principle of least astonishment"],
      senior: ["Separation of duties|segregation of duties", "Need to know|need-to-know", "Fail secure|fail closed|fail-secure", "Security through obscurity|security by obscurity", "Non-repudiation", "AAA|authentication authorization accounting", "Accountability", "Authenticity", "Least functionality", "Default deny|deny by default|implicit deny", "Shift left", "Zero knowledge", "Air gap|air-gapping", "Segmentation|network segmentation", "Microsegmentation", "Hardening", "Patch management", "Risk appetite", "Residual risk", "Threat modeling"],
      junior: ["Zero trust", "Confidentiality", "Integrity", "Availability", "Authentication", "Authorization", "Encryption", "3-2-1 backup rule|3-2-1|3-2-1 backup"],
      copy: ["Defense in depth|defence in depth|layered security"],
      hello: ["CIA triad|cia", "Least privilege|principle of least privilege|polp"]
    }
  },
  {
    id: "cy-bounty",
    theme: "cyber",
    prompt: "Name a bug bounty platform or vulnerability disclosure programme",
    strip: ["bug", "bounty", "program", "programme", "platform"],
    tiers: {
      zero: "Bounty Factory",
      root: ["Zerocopter", "HackenProof", "Code4rena", "Sherlock", "Cantina", "Hats Finance", "Open Bug Bounty|openbugbounty", "Federacy", "Huntr|huntr.dev", "Detectify Crowdsource|crowdsource", "Yogosha", "BugBase", "Hack the Pentagon", "Internet Bug Bounty|ibb"],
      senior: ["Synack", "Cobalt", "Immunefi", "Zero Day Initiative|zdi", "Microsoft Bug Bounty|msrc", "Apple Security Bounty", "Meta Bug Bounty|facebook bug bounty|meta whitehat", "Pwn2Own"],
      junior: ["Intigriti", "YesWeHack", "Google VRP|google vulnerability reward program|bughunters", "Responsible disclosure|coordinated disclosure|cvd|vdp|vulnerability disclosure"],
      copy: ["Zerodium"],
      hello: ["HackerOne|h1", "Bugcrowd"]
    }
  },
  {
    id: "cy-agency",
    theme: "cyber",
    prompt: "Name a government cybersecurity or signals-intelligence agency",
    strip: ["agency"],
    tiers: {
      zero: "Unit 61398",
      root: ["NCSC-NL", "NISC", "KISA", "CSA Singapore|cyber security agency of singapore", "CERT-In", "CERT-EU", "CERT.be", "CCN-CERT|ccn", "INCIBE", "ACN|agenzia per la cybersicurezza nazionale", "NÚKIB|nukib", "CERT Polska|cert.pl", "NASK", "Swiss NCSC|bacs", "CFCS|centre for cyber security denmark", "NSM|norwegian national security authority", "FRA", "MIVD", "AIVD", "Unit 8200|8200", "Unit 26165", "Unit 74455", "Third Department|3PLA|3pla", "Strategic Support Force|ssf", "Reconnaissance General Bureau|rgb", "IRGC Cyber Command|irgc", "CSE|communications security establishment", "GCSB", "DSD", "DGSE", "BfV", "ZITiS", "TAO|tailored access operations", "Cyber Command|uscybercom|us cyber command|cybercom", "DC3", "DISA", "CERT/CC|cert cc", "US-CERT", "NCCIC", "National Cyber Force|ncf"],
      senior: ["ENISA", "ANSSI", "BSI", "CCB|centre for cybersecurity belgium|ccb belgium", "ASD|australian signals directorate", "ACSC|australian cyber security centre", "CCCS|canadian centre for cyber security", "Mossad", "MSS|ministry of state security", "SVR", "FSB", "GRU", "BND", "DGSI", "Europol EC3|ec3", "Interpol", "Secret Service", "FBI|fbi cyber division"],
      junior: ["CISA", "NCSC|national cyber security centre", "Five Eyes|fvey"],
      copy: ["CIA|central intelligence agency"],
      hello: ["NSA|national security agency", "GCHQ"]
    }
  },
  {
    id: "cy-emailsec",
    theme: "cyber",
    prompt: "Name an email security standard, record or technique",
    strip: ["record", "email"],
    tiers: {
      zero: "Sender ID|senderid",
      root: ["ARC|authenticated received chain", "TLS-RPT|smtp tls reporting", "DANE|tlsa", "BIMI", "VMC|verified mark certificate", "Autocrypt", "Web Key Directory|wkd", "DomainKeys", "Greylisting", "Tarpitting|tarpit", "RBL|dnsbl|realtime blackhole list|blocklist", "SURBL", "Bayesian filtering|bayesian spam filter", "Reverse DNS|ptr record|ptr|fcrdns", "SMTP AUTH|smtp authentication", "Sender Rewriting Scheme|srs", "DMARC reports|rua|ruf"],
      senior: ["MTA-STS", "S/MIME|smime", "PGP|openpgp|gpg", "STARTTLS", "Sandboxing|attachment sandboxing", "Link rewriting|url rewriting|safe links", "SPF hardfail|-all", "Email gateway|secure email gateway|seg", "Quarantine", "External sender banner|external email warning"],
      junior: ["Spam filter|spam filtering", "Phishing simulation|phishing training", "Email encryption|encryption"],
      copy: ["DMARC"],
      hello: ["SPF", "DKIM"]
    }
  },
  {
    id: "cy-artifact",
    theme: "cyber",
    prompt: "Name a Windows forensic artifact",
    strip: ["artifact", "artefact", "file", "files"],
    tiers: {
      zero: "SRUM|system resource usage monitor|srudb.dat",
      root: ["BAM|bam/dam|background activity moderator", "MUICache", "TypedPaths", "RunMRU", "RecentDocs", "WordWheelQuery", "OpenSaveMRU|opensavepidlmru", "LastVisitedMRU|lastvisitedpidlmru", "ActivitiesCache.db|windows timeline|activitiescache", "Thumbcache|thumbcache_*.db", "IconCache", "$LogFile|logfile", "$I30|i30|index attributes", "$Secure", "$Boot", "Setupapi.dev.log|setupapi|setupapi.dev.log", "USBSTOR|usb device history", "MountedDevices", "pagefile.sys|pagefile", "hiberfil.sys|hiberfil|hibernation file", "swapfile.sys", "WMI repository|objects.data", "Windows Search database|windows.edb", "Syscache.hve|syscache", "Recentfilecache.bcf|recentfilecache", "PowerShell console history|consolehost_history.txt|psreadline history", "RDP bitmap cache|bitmap cache|bcache", "Terminal Server Client|mstsc mru", "Alternate data streams|ads|zone.identifier", "Office MRU|office file mru", "Notification database|wpndatabase.db", "Clipboard history", "Event Trace Log|etl", "Task Scheduler logs|scheduled tasks|tasks folder"],
      senior: ["Shimcache|appcompatcache", "Amcache|amcache.hve", "ShellBags|shellbag", "UserAssist", "$UsnJrnl|usnjrnl|usn journal|change journal", "Volume Shadow Copies|vss|shadow copies", "NTUSER.DAT|ntuser", "UsrClass.dat|usrclass", "SAM hive|sam", "SYSTEM hive", "SOFTWARE hive", "SECURITY hive", "Scheduled task XML"],
      junior: ["$MFT|mft|master file table", "Memory dump|ram dump|memory image", "Browser history", "Recycle Bin|$recycle.bin|$i files", "LNK files|lnk|shortcut files", "Jump Lists|jumplists|automaticdestinations"],
      copy: ["Prefetch|prefetch files|.pf"],
      hello: ["Event logs|evtx|windows event logs", "Registry|windows registry|registry hives"]
    }
  }
];
