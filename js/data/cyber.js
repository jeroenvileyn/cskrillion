// Curated cybersecurity prompts.
// Each answer string is "Display name|alias|alias...". Tiers, rarest first:
//   zero (exactly one per prompt, hand-picked), root, senior, junior, copy ("too clever"), hello (the obvious answers).
window.EDGECASE_PROMPTS = window.EDGECASE_PROMPTS || [];
window.EDGECASE_PROMPTS.push(
  {
    id: "cy-malware",
    theme: "cyber",
    prompt: "Name a famous piece of malware (virus, worm, trojan, ransomware…)",
    tiers: {
      zero: "Creeper",
      root: ["SQL Slammer|slammer|sapphire", "Brain|brain virus|pakistani flu", "Nimda", "CIH|chernobyl virus|spacefiller", "Storm Worm|storm", "Regin", "Shamoon|disttrack", "Gameover Zeus|goz", "Dridex", "Qakbot|qbot", "Elk Cloner", "Jerusalem|jerusalem virus", "Michelangelo", "Klez", "Anna Kournikova", "Samy worm|samy", "Agent.btz", "Olympic Destroyer", "Bad Rabbit", "Reaper"],
      senior: ["Conficker|downadup|kido", "Code Red", "Emotet", "TrickBot", "Ryuk", "Flame|flamer|skywiper", "Sasser", "Blaster|msblast|lovsan", "Mydoom", "Locky", "Duqu", "BlackEnergy", "Triton|trisis", "Industroyer|crashoverride"],
      junior: ["NotPetya", "Petya", "Mirai", "Zeus|zbot", "Melissa", "Morris worm|morris|internet worm", "Pegasus", "CryptoLocker"],
      copy: ["Stuxnet"],
      hello: ["WannaCry|wanna cry|wannacrypt|wcry", "ILOVEYOU|i love you|love letter|lovebug"]
    }
  },
  {
    id: "cy-attack",
    theme: "cyber",
    prompt: "Name a type of cyberattack",
    strip: ["attack"],
    tiers: {
      zero: "Van Eck phreaking|van eck|tempest",
      root: ["Kerberoasting", "Golden ticket", "Pass-the-ticket", "BGP hijacking|bgp hijack", "Slowloris", "Smurf", "Ping of death", "SYN flood", "Teardrop", "Bluesnarfing", "Bluejacking", "Juice jacking", "Side-channel|side channel", "Cold boot", "Evil maid", "MFA fatigue|mfa bombing|push bombing|prompt bombing", "Living off the land|lotl", "DLL hijacking|dll sideloading", "Birthday", "Padding oracle", "Rowhammer", "Quishing|qr phishing", "Formjacking|magecart"],
      senior: ["Credential stuffing", "Password spraying", "Watering hole", "Whaling", "Vishing|voice phishing", "Smishing|sms phishing", "Session hijacking", "DNS spoofing|dns poisoning|dns cache poisoning", "ARP spoofing|arp poisoning", "Supply chain", "Clickjacking", "Pharming", "Drive-by download|drive by", "Cryptojacking", "Rainbow table", "Pass-the-hash|pth", "Evil twin", "Typosquatting", "Business email compromise|bec", "Dictionary", "SIM swapping|sim swap", "Tailgating|piggybacking"],
      junior: ["Ransomware", "Malware", "Man-in-the-middle|mitm|adversary in the middle|aitm", "SQL injection|sqli", "Brute force", "Denial of service|dos", "Spear phishing", "Cross-site scripting|xss", "Zero-day exploit|zero day|zero-day", "Keylogging|keylogger"],
      copy: ["Social engineering"],
      hello: ["Phishing", "DDoS|distributed denial of service"]
    }
  },
  {
    id: "cy-tool",
    theme: "cyber",
    prompt: "Name a cybersecurity tool",
    tiers: {
      zero: "SATAN|security administrator tool for analyzing networks",
      root: ["CrackMapExec|netexec|nxc", "Evil-WinRM", "Rubeus", "PowerSploit", "Chisel", "Ligolo-ng|ligolo", "pwntools", "GDB|gef|pwndbg", "Frida", "Objection", "MobSF", "Scapy", "Medusa", "Ncrack", "WPScan", "Dirb", "DirBuster", "Wfuzz", "Commix", "BeEF|browser exploitation framework", "Social-Engineer Toolkit|set|social engineer toolkit", "Gophish", "Fierce", "DNSRecon", "Amass", "Subfinder", "Sublist3r", "Tripwire", "Security Onion", "Arkime|moloch", "NetworkMiner", "Binwalk", "Steghide", "Kismet"],
      senior: ["BloodHound", "Responder", "Suricata", "Zeek|bro", "OSSEC", "Wazuh", "Cobalt Strike", "Gobuster", "ffuf", "Shodan", "Maltego", "theHarvester", "Recon-ng", "OWASP ZAP|zap|zed attack proxy", "Volatility", "Autopsy", "CyberChef", "Impacket", "Radare2|r2", "Binary Ninja", "Masscan", "Nuclei", "Sliver", "PowerShell Empire|empire", "Ettercap", "Bettercap", "hping3|hping", "YARA", "Sysmon", "osquery", "Velociraptor", "Trivy", "Semgrep", "Lynis"],
      junior: ["Kali Linux|kali", "John the Ripper|john", "Hashcat", "Nessus", "Snort", "Aircrack-ng|aircrack", "sqlmap", "Hydra|thc hydra", "Nikto", "Mimikatz", "Splunk", "OpenVAS", "Netcat|nc", "tcpdump", "Ghidra", "IDA Pro|ida"],
      copy: ["Burp Suite|burp"],
      hello: ["Wireshark", "Nmap", "Metasploit"]
    }
  },
  {
    id: "cy-vulnclass",
    theme: "cyber",
    prompt: "Name a class of software vulnerability",
    strip: ["vulnerability"],
    tiers: {
      zero: "Confused deputy|confused deputy problem",
      root: ["Double free", "Type confusion", "Off-by-one", "Prototype pollution", "HTTP request smuggling|request smuggling", "Web cache poisoning", "Web cache deception", "Integer underflow", "Dangling pointer", "ReDoS|regular expression denial of service", "XPath injection", "NoSQL injection", "Zip slip", "XML bomb|billion laughs", "Insecure randomness|weak prng", "Host header injection", "DOM clobbering", "Dependency confusion", "Unrestricted file upload", "CORS misconfiguration", "Uninitialized memory|uninitialized variable", "Out-of-bounds read|oob read", "Out-of-bounds write|oob write"],
      senior: ["SSRF|server-side request forgery", "XXE|xml external entity", "Insecure deserialization|deserialization", "Use-after-free|uaf", "Race condition|toctou|time-of-check to time-of-use", "Integer overflow", "Heap overflow", "Format string", "Open redirect", "Clickjacking", "Local file inclusion|lfi", "Remote file inclusion|rfi", "LDAP injection", "Broken access control", "Sensitive data exposure", "Null pointer dereference", "Server-side template injection|ssti", "Mass assignment", "Session fixation", "CRLF injection|http response splitting"],
      junior: ["CSRF|cross-site request forgery|xsrf", "Command injection|os command injection", "Broken authentication", "IDOR|insecure direct object reference", "Remote code execution|rce", "Path traversal|directory traversal", "Privilege escalation", "Security misconfiguration", "Hardcoded credentials|hard-coded credentials"],
      copy: ["Buffer overflow"],
      hello: ["SQL injection|sqli", "Cross-site scripting|xss"]
    }
  },
  {
    id: "cy-crypto",
    theme: "cyber",
    prompt: "Name a cryptographic algorithm, cipher or hash function",
    strip: ["cipher", "algorithm"],
    tiers: {
      zero: "Solitaire|pontifex",
      root: ["Threefish", "Speck", "Simon", "SM4", "GOST|magma|kuznyechik", "Lucifer", "FEAL", "MD4", "MD2", "Snefru", "Streebog", "SPHINCS+|slh-dsa", "Falcon", "NTRU", "McEliece|classic mceliece", "SIKE", "Rabin", "Paillier", "Merkle-Hellman|knapsack", "Book", "ADFGVX", "Hill", "Scytale", "Trivium", "A5/1", "KASUMI"],
      senior: ["Twofish", "ChaCha20|chacha", "Salsa20", "ECDSA", "Ed25519|eddsa", "Curve25519|x25519", "Argon2", "scrypt", "PBKDF2", "RC4|arcfour", "Serpent", "Camellia", "Poly1305", "Whirlpool", "RIPEMD-160|ripemd", "BLAKE2|blake3|blake", "ElGamal", "DSA", "Kyber|ml-kem", "Dilithium|ml-dsa", "Enigma", "Playfair", "Rail fence", "Atbash", "Skipjack", "IDEA", "CAST-128|cast5", "Tiger"],
      junior: ["SHA-256|sha 256", "MD5", "SHA-1", "DES|data encryption standard", "Triple DES|3des|tdea", "Diffie-Hellman|dh", "Elliptic-curve cryptography|ecc", "bcrypt", "Blowfish", "SHA-3", "SHA-512", "HMAC", "Vigenère|vigenere", "ROT13", "One-time pad"],
      copy: ["Caesar|caesar shift"],
      hello: ["AES|advanced encryption standard|rijndael", "RSA"]
    }
  },
  {
    id: "cy-protocol",
    theme: "cyber",
    prompt: "Name a network protocol",
    strip: ["protocol"],
    tiers: {
      zero: "IP over Avian Carriers|ipoac|avian carriers|rfc 1149",
      root: ["IS-IS", "VRRP", "HSRP", "LLDP", "CDP", "SCTP", "DCCP", "RSVP", "MPLS", "LACP", "IGMP", "PIM", "DNP3", "Gopher", "Finger", "WHOIS", "NNTP", "IRC", "UUCP", "Kermit", "DECnet", "AppleTalk", "IPX", "NetBEUI", "X.25", "Frame Relay", "CARP", "BOOTP", "RARP", "SLIP", "HDLC", "TACACS+|tacacs", "Diameter"],
      senior: ["OSPF", "RIP", "LDAP", "Kerberos", "RDP", "SMB|cifs", "NTP", "SIP", "RTP", "QUIC", "IPsec", "MQTT", "WebSocket|websockets", "TFTP", "NFS", "RADIUS", "Syslog", "EIGRP", "NetBIOS", "mDNS", "WireGuard", "OpenVPN", "PPP", "L2TP", "PPTP", "GRE", "STP|spanning tree", "CoAP", "AMQP", "XMPP", "gRPC", "Modbus"],
      junior: ["TCP", "UDP", "IP|internet protocol", "DNS", "FTP", "SSH", "SMTP", "DHCP", "TLS|ssl", "ICMP", "IMAP", "POP3|pop", "ARP", "Telnet", "SNMP", "BGP", "SFTP", "IPv6", "IPv4"],
      copy: ["TCP/IP"],
      hello: ["HTTP", "HTTPS"]
    }
  },
  {
    id: "cy-hacker",
    theme: "cyber",
    prompt: "Name a famous hacker or hacking group",
    tiers: {
      zero: "Joybubbles|joe engressia|josef engressia",
      root: ["John Draper|captain crunch|capn crunch", "Phiber Optik|mark abene", "Markus Hess", "The 414s|414s", "Vladimir Levin", "Onel de Guzman", "Raphael Gray|curador", "Datastream Cowboy|richard pryce", "Ehud Tenenbaum|the analyzer", "Dark Avenger", "Gigabyte", "Turla|snake|venomous bear", "Kimsuky", "OceanLotus|apt32", "APT41|double dragon", "Volt Typhoon", "Salt Typhoon"],
      senior: ["Equation Group", "Shadow Brokers", "Sandworm|voodoo bear|apt44", "Charming Kitten|apt35", "APT1|comment crew|unit 61398", "Cult of the Dead Cow|cdc", "L0pht|lopht", "Sabu|hector monsegur", "Jeremy Hammond", "Guccifer", "Mafiaboy|michael calce", "Lizard Squad", "Scattered Spider|octo tempest", "REvil|sodinokibi", "Conti", "LockBit", "DarkSide", "Phineas Fisher", "Max Butler|iceman", "Tsutomu Shimomura|shimomura", "Samy Kamkar", "Charlie Miller", "Dan Kaminsky|kaminsky", "Barnaby Jack", "Mudge|peiter zatko"],
      junior: ["Lazarus Group|lazarus|hidden cobra", "Gary McKinnon", "Adrian Lamo", "Kevin Poulsen|dark dante", "Robert Tappan Morris|robert morris", "Albert Gonzalez", "Jonathan James|c0mrade", "Fancy Bear|apt28|sofacy|strontium|forest blizzard", "Cozy Bear|apt29|nobelium|midnight blizzard", "Lapsus$|lapsus", "Julian Assange|assange", "Chaos Computer Club|ccc", "Legion of Doom", "Masters of Deception", "George Hotz|geohot", "Marcus Hutchins|malwaretech"],
      copy: ["LulzSec"],
      hello: ["Anonymous", "Kevin Mitnick|mitnick"]
    }
  },
  {
    id: "cy-auth",
    theme: "cyber",
    prompt: "Name an authentication method or factor",
    strip: ["authentication"],
    tiers: {
      zero: "Shibboleth",
      root: ["Keystroke dynamics|typing biometrics", "Gait recognition", "NTLM", "CHAP", "PAP", "EAP", "S/KEY", "SRP|secure remote password", "Zero-knowledge proof|zkp", "Grid card|bingo card", "Signature recognition", "Geolocation|location-based", "Risk-based|adaptive", "Heartbeat|ecg", "DNA", "TAN list|transaction authentication number|tan", "Graphical password|picture password"],
      senior: ["Iris scan|iris recognition", "Retina scan", "Voice recognition|voiceprint", "Smart card|cac|piv", "Client certificate|certificate|mutual tls|mtls|x.509", "Kerberos", "SAML", "OpenID Connect|oidc|openid", "FIDO2|webauthn|u2f", "HOTP", "RSA SecurID|securid", "Push notification|push approval", "Pattern lock|unlock pattern", "API key", "SSH key|ssh keys|public key", "LDAP", "RADIUS", "Behavioral biometrics", "Palm vein|palm scan|vein recognition", "Knowledge-based|kba", "Challenge-response", "JWT|json web token", "Basic auth|http basic", "Digest"],
      junior: ["Face recognition|facial recognition|face id", "PIN|pin code", "Security question|security questions", "SMS code|sms|text message code|sms otp", "Authenticator app|totp|google authenticator", "Biometrics|biometric", "Single sign-on|sso", "OAuth|oauth2", "One-time password|otp", "Security key|hardware key|yubikey|hardware token", "Passkey|passkeys", "Magic link|email link"],
      copy: ["Fingerprint|fingerprint scan|fingerprint scanner|touch id"],
      hello: ["Password", "Two-factor authentication|2fa|two factor|mfa|multi-factor|multifactor"]
    }
  },
  {
    id: "cy-namedvuln",
    theme: "cyber",
    prompt: "Name a vulnerability or exploit with a famous nickname",
    tiers: {
      zero: "Misfortune Cookie",
      root: ["Thunderstrike", "Thunderclap", "Thunderspy", "RAMBleed", "NetSpectre", "CacheOut", "Hertzbleed", "GoFetch", "Zenbleed", "Reptar", "LogoFAIL", "BootHole", "Sinkclose", "TunnelVision", "EFAIL", "Lucky Thirteen|lucky 13", "Bar Mitzvah", "Ticketbleed", "Cloudbleed", "Badlock", "ImageTragick", "SambaCry|eternalred", "Kr00k", "FragAttacks", "Dragonblood", "Trojan Source"],
      senior: ["BEAST", "CRIME", "BREACH", "FREAK", "Logjam", "DROWN", "ROBOT", "Foreshadow|l1tf", "ZombieLoad", "RIDL", "Fallout", "Plundervolt", "SMBGhost|coronablue", "ProxyShell", "Follina", "HiveNightmare|serioussam", "GHOST", "Dirty Pipe", "Baron Samedit", "BlueBorne", "Ripple20", "URGENT/11|urgent11", "Citrix Bleed|citrixbleed", "regreSSHion|regresshion", "Terrapin", "Downfall", "Inception", "Retbleed", "PwnKit", "Looney Tunables", "Text4Shell", "Sweet32"],
      junior: ["Meltdown", "Shellshock|bashdoor", "EternalBlue", "POODLE", "BlueKeep", "Stagefright", "KRACK", "Dirty COW|dirtycow", "ProxyLogon", "PrintNightmare", "Zerologon", "Rowhammer", "Spring4Shell|springshell", "xz backdoor|xz utils backdoor|cve-2024-3094"],
      copy: ["Spectre"],
      hello: ["Heartbleed", "Log4Shell|log4j|cve-2021-44228"]
    }
  },
  {
    id: "cy-cert",
    theme: "cyber",
    prompt: "Name a cybersecurity certification",
    tiers: {
      zero: "OSEE|offensive security exploitation expert",
      root: ["OSWP", "OSDA", "OSMR", "GSE|giac security expert", "GCTI", "GMON", "GNFA", "CRT|crest registered tester", "CCT|crest certified tester", "OSWA", "CPTS|htb cpts", "CBBH|htb cbbh", "eWPTX", "CPENT", "LPT|licensed penetration tester", "ISSEP|cissp-issep", "ISSMP|cissp-issmp", "CDPSE", "CIPP|cipp/e", "CIPT"],
      senior: ["OSCE|osce3", "OSWE", "OSEP", "OSED", "GPEN", "GCIH", "GCFA", "GREM", "GXPN", "eJPT", "eCPPT", "CRTP", "CRTO", "PNPT", "CASP+|casp|securityx", "CRISC", "CGEIT", "CHFI", "CCSK", "AWS Certified Security|aws security specialty", "AZ-500", "ISSAP|cissp-issap", "CSSLP"],
      junior: ["OSCP", "CISM", "CISA", "CompTIA Network+|network+", "CompTIA CySA+|cysa+", "CompTIA PenTest+|pentest+", "CCNA", "GSEC", "CCSP", "SSCP"],
      copy: ["CEH|certified ethical hacker"],
      hello: ["CompTIA Security+|security+|security plus|sec+", "CISSP"]
    }
  }
);
