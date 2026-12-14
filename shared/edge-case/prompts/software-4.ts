// Curated software engineering prompts, part 4: web plumbing, platforms, process and everyday vocabulary.
// Same format as software.ts: "Display name|alias|alias...", tiers rarest first, exactly one Zero-Day.
import type { Prompt } from "../types";

export const SOFTWARE_PROMPTS_4: Prompt[] = [
  {
    id: "se-httpmethod",
    theme: "software",
    prompt: "Name an HTTP request method",
    strip: ["method", "request"],
    tiers: {
      zero: "BREW|htcpcp",
      root: ["WHEN", "PROPFIND", "PROPPATCH", "MKCOL", "COPY", "MOVE", "LOCK", "UNLOCK", "SEARCH", "REPORT", "MKCALENDAR", "ACL", "LINK", "UNLINK", "PURGE", "QUERY", "BIND", "REBIND", "UNBIND", "ORDERPATCH", "MKACTIVITY", "CHECKOUT", "CHECKIN", "MERGE", "VERSION-CONTROL", "LABEL", "UPDATE", "BASELINE-CONTROL", "MKWORKSPACE", "UNCHECKOUT", "PRI"],
      senior: ["HEAD", "OPTIONS", "TRACE", "CONNECT"],
      junior: ["DELETE", "PATCH"],
      copy: ["PUT"],
      hello: ["GET", "POST"]
    }
  },
  {
    id: "se-cache",
    theme: "software",
    prompt: "Name a caching strategy, eviction policy or cache term",
    tiers: {
      zero: "Bélády's algorithm|belady|beladys optimal|clairvoyant replacement",
      root: ["ARC|adaptive replacement cache", "CLOCK|clock algorithm", "2Q", "LIRS", "TinyLFU|w-tinylfu", "SLRU|segmented lru", "Second chance", "NRU|not recently used", "Bloom filter", "Negative caching", "Request coalescing|request collapsing", "Probabilistic early expiration|xfetch", "Refresh-ahead", "Cache coherence", "MESI", "Victim cache", "Set-associative|set associative", "Direct-mapped|direct mapped", "Fully associative", "Cache poisoning", "Cache busting", "Fingerprinting|content hash", "Surrogate keys|surrogate key", "Vary header|vary", "Last-Modified", "304 Not Modified|304", "Tiered caching|tiered cache", "Caffeine", "Guava cache", "Cache line", "Write-allocate|write allocate", "Inclusive cache", "Hot key|hot keys"],
      senior: ["Cache-aside|lazy loading|cache aside", "Read-through", "Write-around", "Cache stampede|thundering herd|dogpile", "Cache warming|warm cache|prewarming", "Memoization|memoize", "Stale-while-revalidate|swr", "ETag", "Cache-Control", "MRU|most recently used", "Random replacement", "Eviction", "Hit ratio|hit rate", "Memcached", "Redis", "Varnish", "Edge caching|edge cache", "Browser cache"],
      junior: ["Cache hit|hit", "Cache miss|miss", "CDN|content delivery network", "Write-through", "Write-back|write-behind", "LFU|least frequently used", "FIFO|first in first out"],
      copy: ["Cache invalidation|invalidation"],
      hello: ["LRU|least recently used", "TTL|time to live|expiry"]
    }
  },
  {
    id: "se-azure",
    theme: "software",
    prompt: "Name a Microsoft Azure service",
    strip: ["azure", "microsoft", "service"],
    tiers: {
      zero: "Azure Sphere|sphere",
      root: ["Azure Batch|batch", "Service Fabric", "Azure Spring Apps|spring apps", "Azure Red Hat OpenShift|aro", "HDInsight", "Stream Analytics", "Azure Data Explorer|kusto|adx", "Microsoft Purview|purview", "Azure Maps|maps", "Communication Services", "SignalR Service|signalr", "Web PubSub", "Notification Hubs", "IoT Hub", "IoT Central", "Digital Twins", "Time Series Insights", "Azure Quantum|quantum", "Lab Services", "DevTest Labs", "Dev Box|microsoft dev box", "Deployment Environments", "Managed Grafana", "Chaos Studio", "Load Testing", "Azure Automation|automation", "Azure Lighthouse|lighthouse", "Azure Blueprints|blueprints", "Azure Advisor|advisor", "Cost Management", "Resource Graph", "Azure Resource Manager|arm", "Azure AI Search|cognitive search", "Bot Service", "Video Indexer", "Translator", "Document Intelligence|form recognizer", "Custom Vision", "Database for PostgreSQL|azure postgres", "Database for MySQL|azure mysql", "SQL Managed Instance|managed instance", "NetApp Files", "Data Box", "Data Lake Storage|adls", "ExpressRoute", "VPN Gateway", "Traffic Manager", "Private Link", "NAT Gateway", "Virtual WAN", "DDoS Protection", "Confidential Ledger", "Managed HSM", "Azure Stack|stack hub", "Azure Arc|arc", "Site Recovery", "Azure Backup|backup", "Azure Bastion|bastion", "Azure Firewall|firewall", "Azure Policy|policy", "Microsoft Sentinel|sentinel", "Defender for Cloud", "Queue Storage", "Table Storage", "Azure Files|files", "Azure DNS|dns", "Application Gateway", "Load Balancer", "Virtual Network|vnet"],
      senior: ["Azure Monitor|monitor", "Application Insights|app insights", "Log Analytics", "Logic Apps", "Service Bus", "Event Hubs", "Event Grid", "Container Apps", "Container Instances|aci", "Container Registry|acr", "API Management|apim", "Front Door", "Azure Cache for Redis|redis cache", "Static Web Apps", "Azure OpenAI|openai service", "Data Factory|adf", "Synapse Analytics|synapse", "Azure Databricks|databricks", "Azure Pipelines|pipelines", "Azure Repos|repos", "Azure Boards|boards", "Azure Machine Learning|azure ml"],
      junior: ["Blob Storage|blob|azure storage|storage account", "App Service|web apps", "Azure SQL Database|azure sql|sql database", "Cosmos DB|cosmosdb", "Azure Kubernetes Service|aks", "Microsoft Entra ID|entra id|azure ad|azure active directory", "Key Vault"],
      copy: ["Azure DevOps|devops"],
      hello: ["Azure Virtual Machines|virtual machines|vm|vms", "Azure Functions|functions"]
    }
  },
  {
    id: "se-gcp",
    theme: "software",
    prompt: "Name a Google Cloud service",
    strip: ["google", "cloud", "gcp", "service"],
    tiers: {
      zero: "Cloud Datalab|datalab",
      root: ["Cloud Endpoints|endpoints", "Apigee", "Cloud Interconnect|interconnect", "Cloud NAT", "Cloud Router", "Network Intelligence Center", "Cloud IDS", "Identity Platform", "Security Command Center|scc", "Chronicle|google secops", "Binary Authorization", "Assured Workloads", "Dataplex", "Data Catalog", "Dataform", "Datastream", "Data Fusion", "Dataprep", "Cloud Healthcare API|healthcare api", "Cloud Workstations|workstations", "Bare Metal Solution", "Migrate to Virtual Machines|migrate for compute engine", "Storage Transfer Service|transfer service", "Transfer Appliance", "Database Migration Service|dms", "Cloud Trace|trace", "Cloud Profiler|profiler", "Error Reporting", "Cloud Debugger|debugger", "Deployment Manager", "Config Connector", "Service Directory", "Cloud Asset Inventory|asset inventory", "Recommender", "AutoML", "Document AI", "Cloud Vision API|vision api|vision ai", "Speech-to-Text", "Text-to-Speech", "Cloud Translation|translation api", "Natural Language API", "Dialogflow", "Contact Center AI|ccai", "Cloud TPU|tpu", "Deep Learning VM", "Colab Enterprise", "Traffic Director", "Cloud Armor|armor", "Filestore", "Datastore", "Anthos|gke enterprise", "Cloud Composer|composer", "Workflows", "Eventarc", "AlloyDB", "Cloud Deploy", "Cloud Shell", "Looker", "Looker Studio|data studio", "Cloud CDN", "Cloud DNS", "Memorystore", "Cloud Scheduler", "Cloud Tasks", "Cloud KMS|kms"],
      senior: ["Bigtable", "Spanner", "Dataflow", "Dataproc", "Cloud Build", "Artifact Registry", "Container Registry|gcr", "Vertex AI|vertex", "Cloud Load Balancing|load balancing", "Cloud Logging|logging|stackdriver", "Cloud Monitoring|monitoring", "Secret Manager", "Cloud IAM|iam", "VPC|virtual private cloud", "Gemini"],
      junior: ["Cloud Storage|gcs", "Cloud Run", "Cloud Functions|functions", "App Engine", "Cloud SQL", "Pub/Sub|pubsub", "Firestore", "Firebase"],
      copy: ["Google Kubernetes Engine|gke|kubernetes engine"],
      hello: ["Compute Engine|gce", "BigQuery"]
    }
  },
  {
    id: "se-browser",
    theme: "software",
    prompt: "Name a web browser or browser engine",
    strip: ["browser"],
    tiers: {
      zero: "WorldWideWeb|nexus",
      root: ["Line Mode Browser|line mode", "ViolaWWW", "Erwise", "Cello", "MidasWWW", "Arena", "Amaya", "Links", "ELinks", "w3m", "Dillo", "NetSurf", "Camino", "Flock", "Maxthon", "Avant", "Sleipnir", "Shiira", "OmniWeb", "iCab", "Cyberdog", "HotJava", "Mozilla Suite|mozilla application suite", "K-Meleon", "Galeon", "Phoenix|firebird", "Opera Mini", "Sidekick", "SigmaOS", "Beaker", "Nyxt", "surf", "Goanna", "NetFront", "Kiwi", "Via", "Iceweasel", "GNU IceCat|icecat", "Puffin", "Dolphin", "Amazon Silk|silk", "Thorium", "Ungoogled Chromium|ungoogled-chromium", "Floorp", "Mullvad Browser|mullvad", "Orion", "Min", "Midori", "GNOME Web|epiphany", "Falkon", "qutebrowser", "Servo", "KHTML", "Mosaic|ncsa mosaic", "Ladybird", "Pale Moon", "SeaMonkey", "Waterfox", "LibreWolf", "Zen", "UC Browser|uc", "Yandex Browser|yandex", "Konqueror", "Lynx"],
      senior: ["Vivaldi", "Arc", "Tor Browser|tor", "Samsung Internet", "DuckDuckGo", "Opera GX", "Netscape Navigator|netscape", "WebKit", "Blink", "Gecko", "Trident", "EdgeHTML", "Presto"],
      junior: ["Safari", "Microsoft Edge|edge", "Opera", "Brave", "Chromium"],
      copy: ["Internet Explorer|ie|internet exploder"],
      hello: ["Google Chrome|chrome", "Firefox|mozilla firefox"]
    }
  },
  {
    id: "se-runtime",
    theme: "software",
    prompt: "Name a language runtime, compiler or interpreter",
    tiers: {
      zero: "TraceMonkey",
      root: ["Hermes", "QuickJS", "Duktape", "JerryScript", "Rhino", "Nashorn", "Boa", "MicroPython", "CircuitPython", "Pyodide", "Brython", "Skulpt", "Cython", "Nuitka", "Codon", "Numba", "Pyston", "Cinder", "Stackless Python|stackless", "RustPython", "mruby", "Rubinius", "Opal", "Dalvik", "ART|android runtime", "Azul Zing|azul prime", "Kaffe", "GCJ", "Jikes", "CoreCLR", "Native AOT|nativeaot", "IL2CPP", "Intel C++ Compiler|icc|icx", "lcc", "pcc", "SDCC", "Watcom|open watcom", "Turbo C", "Borland C++", "chibicc", "CompCert", "Free Pascal|fpc", "gfortran", "GNAT", "gccgo", "TinyGo", "GopherJS", "Kotlin/Native", "Scala Native", "Scala.js", "ClojureScript", "Fable", "ReScript|bucklescript", "WAMR", "wasm3", "WasmEdge", "Ignition", "TurboFan", "Maglev", "Sparkplug", "JägerMonkey|jaegermonkey", "SquirrelFish|nitro", "Graal.js", "Jython", "IronPython", "JRuby", "TruffleRuby", "tcc|tiny c compiler", "Emscripten", "Chez Scheme", "SBCL", "Wasmer", "Wasmtime", "HHVM", "Zend Engine"],
      senior: ["PyPy", "GraalVM", "HotSpot", "OpenJ9", "Mono", "MSVC|visual c++", "SpiderMonkey", "JavaScriptCore|jsc", "Chakra|chakracore", "LuaJIT", "YJIT", "CRuby|mri|yarv", "BEAM|erlang vm", "Roslyn", "GHC", "Racket"],
      junior: ["CPython", "Clang|llvm", "V8", ".NET CLR|clr|.net runtime|common language runtime", "Deno", "Bun", "javac", "rustc", "Go compiler|gc"],
      copy: ["GCC|gnu compiler collection"],
      hello: ["Node.js|node|nodejs", "JVM|java virtual machine"]
    }
  },
  {
    id: "se-terminal",
    theme: "software",
    prompt: "Name a terminal emulator",
    strip: ["terminal", "emulator"],
    tiers: {
      zero: "cool-retro-term|cool retro term",
      root: ["rxvt", "Eterm", "aterm", "mrxvt", "Extraterm", "Upterm", "Fluent Terminal|fluent", "Zutty", "SecureCRT", "hterm", "a-Shell", "Prompt (Panic)|panic prompt", "Linux console|virtual console|tty", "Ptyxis", "GNOME Console|kgx", "Sakura", "Tilda", "Contour", "Rio", "Wave", "Mintty", "MobaXterm", "Termius", "Blink Shell|blink", "Termux", "MATE Terminal|mate", "LXTerminal", "Xfce Terminal|xfce4-terminal", "Terminology", "foot", "st|suckless terminal", "URxvt|rxvt-unicode", "Yakuake", "Guake", "Tilix"],
      senior: ["Konsole", "PuTTY", "xterm", "Terminator", "Tabby", "cmder", "ConEmu", "Hyper", "Ghostty", "Warp", "WezTerm"],
      junior: ["GNOME Terminal|gnome-terminal", "Terminal.app|macos terminal|mac terminal", "kitty"],
      copy: ["Alacritty"],
      hello: ["iTerm2|iterm", "Windows Terminal"]
    }
  },
  {
    id: "se-observe",
    theme: "software",
    prompt: "Name a logging, monitoring or observability tool",
    tiers: {
      zero: "MRTG",
      root: ["Cacti", "Munin", "Ganglia", "Monit", "Sensu", "Riemann", "Wavefront", "Instana", "Chronosphere", "Axiom", "Highlight.io|highlight", "LogRocket", "SigNoz", "Uptrace", "Pyroscope", "Parca", "Coroot", "Pixie", "Kiali", "Hubble", "Grafana Alloy|grafana agent", "Alertmanager", "Collectd", "Icinga", "Checkmk", "PRTG", "LogicMonitor", "Sumo Logic", "Papertrail", "Loggly", "Logz.io", "Rollbar", "Bugsnag", "Raygun", "Better Stack|logtail", "Pingdom", "StatusCake", "Telegraf", "Chronograf", "Kapacitor", "Cortex", "Thanos", "Mimir", "VictoriaMetrics", "Elastic APM", "Graphite", "StatsD", "Opsgenie", "Uptime Kuma"],
      senior: ["Logstash", "Fluentd", "Fluent Bit", "Vector", "Graylog", "Honeycomb", "Lightstep", "Dynatrace", "AppDynamics", "Zipkin", "Grafana Tempo|tempo", "InfluxDB", "Netdata", "PagerDuty", "Nagios", "Zabbix", "Azure Monitor"],
      junior: ["ELK Stack|elk|elastic stack|elasticsearch", "Kibana", "Splunk", "New Relic", "Sentry", "Jaeger", "OpenTelemetry|otel", "Grafana Loki|loki", "Amazon CloudWatch|cloudwatch"],
      copy: ["Datadog"],
      hello: ["Grafana", "Prometheus"]
    }
  },
  {
    id: "se-cms",
    theme: "software",
    prompt: "Name a content management system (CMS)",
    strip: ["cms"],
    tiers: {
      zero: "Mambo",
      root: ["PHP-Nuke", "PostNuke", "XOOPS", "e107", "b2|cafelog", "Textpattern", "Bolt", "Backdrop", "ExpressionEngine", "Movable Type", "MODX", "Plone", "Liferay", "Alfresco", "Documentum", "Magnolia", "Bloomreach", "Mezzanine", "Keystatic", "TinaCMS|tina", "Decap|netlify cms", "Prismic", "Hygraph|graphcms", "DatoCMS", "Contentstack", "Builder.io", "KeystoneJS|keystone", "Payload", "Directus", "October", "Statamic", "Kirby", "Grav", "ProcessWire", "Silverstripe", "Concrete|concrete5", "DNN|dotnetnuke", "Sitefinity", "Kentico", "Wagtail", "Django CMS"],
      senior: ["TYPO3", "Umbraco", "Craft", "Sitecore", "Adobe Experience Manager|aem", "Storyblok", "Webflow", "HubSpot|hubspot cms", "SharePoint", "Blogger", "Magento|adobe commerce"],
      junior: ["Wix", "Squarespace", "Contentful", "Strapi", "Ghost", "Sanity", "Shopify"],
      copy: ["Joomla"],
      hello: ["WordPress", "Drupal"]
    }
  },
  {
    id: "se-ssg",
    theme: "software",
    prompt: "Name a static site generator",
    tiers: {
      zero: "Hakyll",
      root: ["Metalsmith", "Harp", "Wintersmith", "Assemble", "Octopress", "Nikola", "Lektor", "Cobalt", "Bridgetown", "Nanoc", "Publii", "Scully", "Lume", "Docsify", "mdBook", "Jigsaw", "Sculpin", "Cecil", "Franklin.jl|franklin", "Quarto", "Jupyter Book", "Antora", "Slate", "Phenomic", "React Static", "Middleman", "Pelican", "Gridsome", "Sphinx", "GitBook"],
      senior: ["Eleventy|11ty", "Hexo", "Docusaurus", "MkDocs", "VuePress", "VitePress", "Zola|gutenberg", "SvelteKit|sveltekit static"],
      junior: ["Astro", "Next.js|next|next export", "Nuxt|nuxt generate"],
      copy: ["Gatsby"],
      hello: ["Jekyll", "Hugo"]
    }
  },
  {
    id: "se-orm",
    theme: "software",
    prompt: "Name an ORM or database toolkit",
    strip: ["orm"],
    tiers: {
      zero: "TopLink",
      root: ["Ebean", "Exposed", "Ent", "SeaORM|sea", "Objection.js|objection", "Bookshelf.js|bookshelf", "Waterline", "Pony", "Tortoise", "SQLModel", "Sequel", "ROM|rom-rb|ruby object mapper", "GRDB", "LINQ to SQL", "linq2db", "RepoDB", "PetaPoco", "ServiceStack.OrmLite|ormlite", "Propel", "RedBeanPHP|redbean", "Cycle", "Slick", "Quill", "Doobie", "Esqueleto", "Persistent", "sqlc", "XORM", "SQLBoiler", "JDBI", "Apache Cayenne|cayenne", "EclipseLink", "OpenJPA", "DataMapper", "Storm", "Kysely", "Knex", "MikroORM|mikro", "Realm", "Core Data", "Room", "sqlx", "Diesel", "Peewee", "Ecto", "Spring Data JPA|spring data|jpa"],
      senior: ["Dapper", "NHibernate", "MyBatis|ibatis", "jOOQ", "GORM", "Drizzle", "Mongoose"],
      junior: ["Entity Framework|ef core|ef", "Sequelize", "TypeORM", "Django ORM|django", "ActiveRecord|active record|rails", "Eloquent|laravel", "Doctrine"],
      copy: ["SQLAlchemy"],
      hello: ["Hibernate", "Prisma"]
    }
  },
  {
    id: "se-encoding",
    theme: "software",
    prompt: "Name a character encoding or text/binary encoding scheme",
    strip: ["encoding"],
    tiers: {
      zero: "WTF-8",
      root: ["Code page 437|cp437", "Mac Roman|macroman", "ISO-2022-JP", "UTF-1", "UTF-EBCDIC", "CESU-8", "Modified UTF-8", "TIS-620", "VISCII", "Baudot code|ita2|baudot", "Morse code|morse", "Gray code", "BCD|binary-coded decimal", "yEnc", "BinHex", "Base45", "Base36", "Base62", "Bech32", "Crockford Base32|crockford", "z-base-32", "Manchester", "NRZ|non-return-to-zero", "8b/10b", "LEB128|varint", "ZigZag", "Punycode", "Quoted-printable", "Base58", "Base85|ascii85", "uuencode", "UTF-7", "UCS-2", "KOI8-R|koi8", "EUC-KR", "EUC-JP", "GB18030", "Big5", "GB2312|gbk"],
      senior: ["Windows-1252|cp1252", "EBCDIC", "Shift JIS|sjis|shift_jis", "Base32", "HTML entities|html entity|character references", "UTF-32"],
      junior: ["UTF-16", "Base64", "URL encoding|percent-encoding|percent encoding|urlencode", "Latin-1|iso-8859-1|latin1", "Hexadecimal|hex"],
      copy: ["Unicode"],
      hello: ["UTF-8|utf8", "ASCII"]
    }
  },
  {
    id: "se-bug",
    theme: "software",
    prompt: "Name a type or nickname of software bug",
    strip: ["bug"],
    tiers: {
      zero: "Scunthorpe problem|scunthorpe",
      root: ["Hindenbug", "Higgs-bugson|higgs bugson", "Phase of the moon", "Mojibake", "Lost update", "Dirty read", "Torn write", "ABA problem", "Byzantine fault", "Split brain", "Clock skew", "Leap second", "Daylight saving time|dst", "Turkish I problem|turkish i", "Unicode normalization", "Integer truncation", "Signedness", "Endianness", "Format string", "TOCTOU|time-of-check to time-of-use", "Double free", "Heap corruption", "Resource leak|handle leak", "Zombie process", "Busy waiting|busy wait", "Bobby Tables|little bobby tables", "Billion-dollar mistake|billion dollar mistake"],
      senior: ["Bohrbug", "Mandelbug", "Schrödinbug|schrodinbug", "Fencepost error|fencepost", "Use-after-free|use after free", "Integer overflow", "Dangling pointer", "Floating-point error|rounding error|0.1 + 0.2", "Y2K|millennium|year 2000 problem", "Year 2038 problem|y2k38|epochalypse", "Time zone|timezone", "Leap year", "Uninitialized variable", "Variable shadowing|shadowing", "Copy-paste error", "Flaky test|flaky", "Bit rot|software rot", "Livelock", "Deadlock", "Stack overflow"],
      junior: ["Infinite loop", "Memory leak", "Race condition", "Typo", "Regression", "Buffer overflow", "Edge case", "Logic error", "Syntax error"],
      copy: ["Heisenbug"],
      hello: ["Off-by-one error|off by one|obo|off-by-one", "Null pointer|null reference|null pointer dereference|npe"]
    }
  },
  {
    id: "se-slang",
    theme: "software",
    prompt: "Name a piece of developer slang or jargon",
    tiers: {
      zero: "Hysterical raisins|historical reasons",
      root: ["Bozo bit", "Yoda conditions|yoda condition", "Pokémon exception handling|pokemon exception handling|gotta catch em all", "Mushroom management", "Smurf naming|smurf naming convention", "Hungarian notation", "Bit bucket", "Magic smoke", "Baklava code", "Banana problem|gorilla banana problem", "Architecture astronaut|astronaut architect", "Wombat", "FizzBuzz", "YOLO deploy", "Friday deploy|don't deploy on friday", "Rewrite it in Rust|riir", "Lasagna code", "Ravioli code", "Big ball of mud", "Golden hammer", "Not invented here|nih", "Second-system effect|second system effect", "Gold plating", "Dependency hell", "DLL hell", "Callback hell", "Shotgun debugging", "Printf debugging|print debugging|console.log debugging", "Code golf", "Cowboy coding", "Death march", "Kludge|kluge", "Cruft", "Grok", "Foobar|foo|bar", "PEBKAC", "RTFM", "Greenfield", "Brownfield", "Snowflake server", "Pets vs cattle|pets versus cattle", "Toil", "Tribal knowledge", "Nit|nitpick", "Rubber stamping|rubber stamp", "Stack Overflow driven development", "Bit rot"],
      senior: ["Yak shaving|yak shave", "Bikeshedding|bikeshed|law of triviality", "Bus factor|truck factor|bus number", "Dogfooding|eat your own dog food|dogfood", "Footgun", "Cargo cult programming|cargo cult", "Monkey patching|monkey patch", "Duck typing", "Syntactic sugar", "Code monkey", "10x engineer|10x developer|10x", "Vibe coding", "Scope creep|feature creep", "Happy path"],
      junior: ["Boilerplate", "LGTM|looks good to me", "Works on my machine|it works on my machine", "Hotfix", "Edge case", "Copypasta|copy-paste", "It's not a bug, it's a feature|not a bug its a feature", "Hello World"],
      copy: ["Rubber duck debugging|rubber ducking|rubber duck"],
      hello: ["Spaghetti code|spaghetti", "Technical debt|tech debt"]
    }
  },
  {
    id: "se-agile",
    theme: "software",
    prompt: "Name a Scrum or agile ceremony, role or artifact",
    tiers: {
      zero: "Pigs and chickens|pig|chicken",
      root: ["PI planning|program increment planning", "Agile Release Train|art", "Release Train Engineer|rte", "Scrum of scrums", "Nexus", "LeSS|large-scale scrum", "Inspect and adapt", "Lean Coffee", "Kaizen", "Gemba", "Value stream mapping", "Cycle time", "Lead time", "Throughput", "Sprint zero", "Hardening sprint", "Impediment", "Parking lot", "Fist of five", "Starfish retrospective|starfish", "Mad Sad Glad", "Sailboat retrospective|sailboat", "Elephant carpaccio", "Walking skeleton", "Three Cs|card conversation confirmation", "Given-When-Then|given when then|gherkin", "Working agreement", "Team charter", "Agile coach", "Product increment", "Iteration"],
      senior: ["Definition of Done|dod", "Definition of Ready|dor", "Increment", "Sprint goal", "Sprint backlog", "Product goal", "Acceptance criteria", "Planning poker|scrum poker", "Spike", "Burnup chart|burn-up chart|burnup", "WIP limit|work in progress limit", "Cumulative flow diagram|cfd", "T-shirt sizing", "INVEST", "Three amigos", "Story mapping|user story map", "Release planning", "Timebox|timeboxing", "Swarming", "MVP|minimum viable product"],
      junior: ["Sprint planning", "Product backlog|backlog", "User story|user stories", "Scrum master", "Product owner|po", "Story points", "Kanban board|kanban", "Burndown chart|burn-down chart|burndown", "Sprint review|sprint demo|demo", "Backlog refinement|backlog grooming|grooming", "Epic", "Velocity"],
      copy: ["Retrospective|retro|sprint retrospective"],
      hello: ["Daily standup|standup|stand-up|daily scrum", "Sprint"]
    }
  },
  {
    id: "se-react",
    theme: "software",
    prompt: "Name a React hook or React API",
    tiers: {
      zero: "dangerouslySetInnerHTML",
      root: ["Activity", "useEffectEvent", "cache", "flushSync", "cloneElement", "Children", "isValidElement", "createElement", "PureComponent", "shouldComponentUpdate", "getDerivedStateFromProps", "getSnapshotBeforeUpdate", "componentDidMount", "componentWillUnmount", "componentDidUpdate", "UNSAFE_componentWillMount|componentwillmount", "setState", "forceUpdate", "defaultProps", "propTypes|prop-types", "contextType", "renderToString", "renderToPipeableStream", "preload", "preinit", "prefetchDNS", "preconnect", "act", "findDOMNode", "unmountComponentAtNode", "ReactDOM.render|render", "createClass|mixins", "useFormState", "key prop|key", "ref", "children prop", "className"],
      senior: ["useLayoutEffect", "useId", "useTransition", "useDeferredValue", "useImperativeHandle", "useDebugValue", "useSyncExternalStore", "useInsertionEffect", "Suspense", "lazy|react.lazy", "forwardRef", "createPortal|portal", "StrictMode", "Fragment|react.fragment", "Profiler", "createContext", "createRoot", "hydrateRoot", "startTransition", "Error boundary|componentdidcatch|getderivedstatefromerror", "Higher-order component|hoc", "Render props|render prop", "Server Components|rsc|react server components", "Server Actions|server functions", "use", "useActionState", "useFormStatus", "useOptimistic"],
      junior: ["useContext", "useRef", "useCallback", "useReducer", "Props", "JSX", "Context API|context", "Component|components", "React.memo|memo"],
      copy: ["useMemo"],
      hello: ["useState", "useEffect"]
    }
  },
  {
    id: "se-sql",
    theme: "software",
    prompt: "Name a SQL keyword or clause",
    tiers: {
      zero: "SKIP LOCKED",
      root: ["WITH|cte|common table expression", "RECURSIVE|with recursive", "OVER", "PARTITION BY", "WINDOW", "ROW_NUMBER", "RANK", "DENSE_RANK", "LAG", "LEAD", "LATERAL", "PIVOT", "UNPIVOT", "MERGE", "ON CONFLICT|upsert", "RETURNING", "INTERSECT", "EXCEPT|minus", "NATURAL JOIN", "USING", "SAVEPOINT", "EXPLAIN", "ANALYZE", "VACUUM", "COLLATE", "CAST", "FETCH FIRST|fetch", "TOP", "NULLIF", "GROUPING SETS", "ROLLUP", "CUBE", "FILTER", "WITHIN GROUP", "TABLESAMPLE", "ESCAPE", "ANY", "ALL", "SOME", "DEFERRABLE", "CASCADE", "RESTRICT", "TRIGGER|create trigger", "PROCEDURE|stored procedure", "FUNCTION|create function", "CURSOR", "DECLARE", "LOCK", "FOR UPDATE", "NOWAIT", "MATERIALIZED VIEW", "SEQUENCE", "SCHEMA", "USE", "SHOW", "DESCRIBE", "PRAGMA"],
      senior: ["HAVING", "UNION|union all", "LEFT JOIN|left outer join", "INNER JOIN", "FULL OUTER JOIN|full join|outer join", "RIGHT JOIN|right outer join", "CROSS JOIN", "ALTER TABLE|alter", "INDEX|create index", "PRIMARY KEY", "FOREIGN KEY|references", "BETWEEN", "LIKE", "IN", "EXISTS", "CASE|case when", "COALESCE", "TRUNCATE", "VIEW|create view", "BEGIN|transaction|begin transaction|start transaction", "COMMIT", "ROLLBACK", "GRANT", "REVOKE", "OFFSET", "VALUES", "SET", "IS NULL", "NOT", "DEFAULT", "UNIQUE", "CHECK", "CONSTRAINT", "AUTO_INCREMENT|autoincrement|serial|identity", "SUM", "AVG", "MIN", "MAX", "ASC|ascending", "DESC|descending"],
      junior: ["FROM", "INSERT|insert into", "UPDATE", "DELETE", "JOIN", "ORDER BY", "GROUP BY", "CREATE TABLE|create", "AND", "OR", "NULL", "LIMIT", "COUNT|count(*)", "DISTINCT", "AS"],
      copy: ["DROP TABLE|drop|drop database"],
      hello: ["SELECT", "WHERE"]
    }
  }
];
