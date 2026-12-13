// Curated software-engineering prompts. Same format as cyber.js.
window.EDGECASE_PROMPTS = window.EDGECASE_PROMPTS || [];
window.EDGECASE_PROMPTS.push(
  {
    id: "se-lang",
    theme: "software",
    prompt: "Name a programming language",
    strip: ["language", "programming"],
    tiers: {
      zero: "Plankalkül|plankalkul",
      root: ["APL", "Forth", "Simula", "ALGOL|algol 60|algol 68", "BCPL", "Modula-2", "Oberon", "Eiffel", "Self", "Io", "Factor", "Rebol", "Idris", "Agda", "Coq|rocq", "Lean", "Hack", "Pony", "Chapel", "Odin", "Gleam", "Unison", "Vala", "Ballerina", "PL/I", "RPG", "MUMPS", "Logo", "SNOBOL", "Befunge", "Whitespace", "Malbolge", "INTERCAL", "LOLCODE", "Shakespeare", "Piet", "ArnoldC", "Carbon", "Hare", "Roc", "Koka", "Miranda", "Standard ML|sml|ml"],
      senior: ["Haskell", "Elixir", "Erlang", "Clojure", "F#|fsharp", "OCaml", "Lisp|common lisp", "Scheme", "Racket", "Julia", "Fortran", "COBOL", "Pascal", "Delphi|object pascal", "Ada", "Prolog", "Objective-C|objc", "Groovy", "Zig", "Nim", "Crystal", "Elm", "Smalltalk", "Solidity", "BASIC", "Haxe", "Tcl", "PowerShell", "Apex", "ABAP", "Mojo"],
      junior: ["Java", "C", "C++|cpp", "C#|csharp|c sharp", "TypeScript|ts", "Go|golang", "Rust", "PHP", "Ruby", "Swift", "Kotlin", "SQL", "R", "MATLAB", "Perl", "Assembly|asm", "Bash|shell", "Visual Basic|vb|vb.net", "Dart", "Scala", "Lua"],
      copy: ["Brainfuck|brainf*ck|bf"],
      hello: ["Python", "JavaScript|js"]
    }
  },
  {
    id: "se-sort",
    theme: "software",
    prompt: "Name a sorting algorithm",
    strip: ["sort", "algorithm", "sorting"],
    tiers: {
      zero: "Spaghetti sort",
      root: ["Spreadsort", "Flashsort", "Burstsort", "Cubesort", "Tournament sort", "Bead sort|gravity sort", "Slowsort", "Stalin sort", "Quantum bogosort", "Merge-insertion sort|ford-johnson", "Batcher odd-even mergesort|batcher", "Postman sort", "Proxmap sort", "Binary insertion sort", "Exchange sort", "Bozosort", "Intelligent design sort", "Miracle sort", "Shearsort|shear sort", "Polyphase merge sort", "Cascade merge sort", "Samplesort|sample sort", "American flag sort", "Powersort", "Glidesort"],
      senior: ["Shellsort|shell sort", "Timsort", "Introsort|introspective sort", "Cocktail shaker sort|cocktail sort|shaker sort|bidirectional bubble sort", "Comb sort", "Gnome sort", "Odd-even sort|brick sort", "Tree sort", "Cycle sort", "Pancake sort|pancake sorting", "Sleep sort", "Stooge sort", "Bitonic sort", "Block sort|wikisort", "Patience sort|patience sorting", "Smoothsort", "Strand sort", "Library sort|gapped insertion sort", "Pigeonhole sort", "pdqsort|pattern-defeating quicksort", "Dual-pivot quicksort"],
      junior: ["Merge sort|mergesort", "Insertion sort", "Selection sort", "Heapsort|heap sort", "Radix sort", "Counting sort", "Bucket sort|bin sort"],
      copy: ["Bogosort|bogo sort|monkey sort|permutation sort|stupid sort"],
      hello: ["Bubble sort", "Quicksort|quick sort"]
    }
  },
  {
    id: "se-pattern",
    theme: "software",
    prompt: "Name a software design pattern",
    strip: ["pattern", "design"],
    tiers: {
      zero: "Balking",
      root: ["Double-checked locking", "Monostate|borg", "Specification", "Strangler fig|strangler", "Sidecar", "Ambassador", "Bulkhead", "Anti-corruption layer", "Backends for frontends|bff", "Transactional outbox|outbox", "Servant", "Blackboard", "Reactor", "Proactor", "Half-sync/half-async", "Leader/followers", "Active object", "Guarded suspension", "Type object", "Extension object", "Marker interface", "CRTP|curiously recurring template", "RAII", "Pimpl|opaque pointer", "Dirty flag", "Double buffer", "Game loop", "Entity component system|ecs", "Fluent interface", "Interceptor", "Registry"],
      senior: ["Visitor", "Mediator", "Memento", "State", "Chain of responsibility", "Template method", "Bridge", "Flyweight", "Interpreter", "MVVM|model-view-viewmodel", "MVP|model-view-presenter", "Publish-subscribe|pub/sub|pubsub", "Object pool", "Lazy loading|lazy initialization", "Unit of work", "Active record", "Data mapper", "Service locator", "CQRS", "Event sourcing", "Circuit breaker", "Saga", "Null object", "Module", "Mixin", "Multiton", "Front controller", "Thread pool"],
      junior: ["Observer", "Strategy", "Decorator", "Adapter", "Builder", "Facade", "Proxy", "Iterator", "Abstract factory", "Prototype", "Command", "Composite", "Dependency injection|di", "Repository"],
      copy: ["MVC|model-view-controller"],
      hello: ["Singleton", "Factory|factory method"]
    }
  },
  {
    id: "se-git",
    theme: "software",
    prompt: "Name a git command (e.g. git ___)",
    strip: ["git"],
    tiers: {
      zero: "git instaweb|instaweb",
      root: ["filter-branch", "filter-repo", "cat-file", "hash-object", "update-index", "write-tree", "commit-tree", "rev-parse", "rev-list", "ls-files", "ls-tree", "ls-remote", "for-each-ref", "symbolic-ref", "update-ref", "merge-base", "name-rev", "range-diff", "request-pull", "send-email", "bundle", "fast-import", "fast-export", "whatchanged", "citool", "gui", "annotate", "verify-commit", "count-objects", "prune", "repack", "pack-objects", "var", "stripspace", "column", "interpret-trailers", "replace", "mergetool", "difftool"],
      senior: ["cherry-pick", "bisect", "reflog", "rm", "mv", "show", "config", "submodule", "worktree", "clean", "am", "apply", "format-patch", "describe", "grep", "shortlog", "archive", "gc", "fsck", "notes", "sparse-checkout", "maintenance", "rerere"],
      junior: ["pull", "clone", "add", "status", "merge", "branch", "checkout", "init", "log", "fetch", "rebase", "diff", "stash", "reset", "revert", "tag", "remote", "switch", "restore"],
      copy: ["blame"],
      hello: ["commit", "push"]
    }
  },
  {
    id: "se-ds",
    theme: "software",
    prompt: "Name a data structure",
    tiers: {
      zero: "Dancing links|dlx",
      root: ["Van Emde Boas tree|veb tree", "Cuckoo hash table|cuckoo hashing", "Count-min sketch", "HyperLogLog", "Pairing heap", "Leftist heap", "Skew heap", "Soft heap", "Finger tree", "Zipper", "Scapegoat tree", "Cartesian tree", "Gap buffer", "Piece table", "Hash array mapped trie|hamt", "Judy array", "Unrolled linked list", "XOR linked list", "Fusion tree", "Y-fast trie", "X-fast trie", "Wavelet tree", "Link-cut tree", "Euler tour tree", "Quotient filter", "Cuckoo filter", "BK-tree", "Ternary search tree", "LSM tree|log-structured merge tree", "Persistent data structure", "CRDT", "Bitboard", "Dope vector"],
      senior: ["Red-black tree", "AVL tree", "B-tree", "B+ tree|b+tree", "Skip list", "Bloom filter", "Segment tree", "Fenwick tree|binary indexed tree", "Disjoint set|union-find|union find", "Circular buffer|ring buffer", "Suffix tree", "Suffix array", "Splay tree", "Treap", "Quadtree", "Octree", "K-d tree|kd tree", "Rope", "Adjacency list", "Adjacency matrix", "Binomial heap", "Fibonacci heap", "Sparse matrix", "Bit array|bitset|bitmap", "Radix tree|patricia tree", "LRU cache", "Merkle tree|hash tree", "Interval tree", "R-tree"],
      junior: ["Stack", "Queue", "Hash table|hash map|hashmap|dictionary|dict|map", "Tree", "Binary tree", "Binary search tree|bst", "Graph", "Heap|priority queue", "Set", "Tuple", "Matrix", "Struct|record", "Dynamic array|vector|arraylist|list", "Deque|double-ended queue", "Trie|prefix tree", "Doubly linked list"],
      copy: ["Blockchain"],
      hello: ["Array", "Linked list"]
    }
  },
  {
    id: "se-js",
    theme: "software",
    prompt: "Name a JavaScript framework or library",
    tiers: {
      zero: "Vanilla JS|vanilla javascript|vanilla",
      root: ["MooTools", "Dojo", "YUI", "Ext JS|sencha", "Prototype|prototype.js", "script.aculo.us|scriptaculous", "Riot|riot.js", "Marko", "Hyperapp", "Cycle.js", "Choo", "Crank", "Ractive", "Batman.js", "CanJS", "Durandal", "Enyo", "Sammy.js", "Million.js", "petite-vue", "Stimulus", "Hotwire", "Fresh", "Analog", "Bluebird", "Async.js", "left-pad"],
      senior: ["SolidJS|solid", "Preact", "Remix", "Astro", "Qwik", "Alpine.js|alpine", "Lit", "Stencil", "Mithril", "Knockout", "Meteor", "Underscore", "RxJS", "MobX", "Zustand", "Fastify", "Koa", "Hapi", "Socket.IO", "Mocha", "Cypress", "Playwright", "Webpack", "Vite", "Babel", "Polymer", "Aurelia", "Inferno", "htmx", "Hono", "Ramda", "Immutable.js", "GSAP", "Anime.js", "Leaflet", "Ionic", "Expo", "SvelteKit", "RedwoodJS|redwood"],
      junior: ["Vue|vue.js|vuejs", "Svelte", "Next.js|next", "Node.js|node", "Express|express.js", "Lodash", "D3|d3.js", "Three.js", "Bootstrap", "Redux", "Nuxt", "Ember|ember.js", "Backbone|backbone.js", "Gatsby", "Axios", "Moment.js|moment", "Chart.js", "NestJS", "Jest", "Electron", "React Native"],
      copy: ["jQuery"],
      hello: ["React|react.js|reactjs", "Angular|angularjs"]
    }
  },
  {
    id: "se-db",
    theme: "software",
    prompt: "Name a database",
    strip: ["database", "db"],
    tiers: {
      zero: "/dev/null|dev null",
      root: ["FoxPro|visual foxpro", "dBase", "Paradox", "FileMaker", "Ingres", "Berkeley DB|bdb", "IMS", "IDMS", "Adabas", "Datomic", "XTDB|crux", "Mnesia", "kdb+|kdb", "VoltDB", "SingleStore|memsql", "NuoDB", "OrientDB", "Dgraph", "JanusGraph", "TigerGraph", "Tokyo Cabinet", "LMDB", "Bitcask", "Apache Pinot|pinot", "QuestDB", "Greenplum", "Vertica", "MonetDB", "CrateDB", "Turso|libsql", "Kùzu|kuzu", "EdgeDB|gel", "Fauna|faunadb", "Cloudant", "MarkLogic", "HSQLDB", "Apache Derby|derby", "InterSystems IRIS|cache|iris"],
      senior: ["CouchDB", "Couchbase", "Neo4j", "InfluxDB", "CockroachDB", "Snowflake", "BigQuery", "Redshift", "ClickHouse", "DuckDB", "Cosmos DB", "Db2|ibm db2", "Memcached", "HBase", "Riak", "RethinkDB", "TimescaleDB", "Teradata", "Sybase", "Informix", "FoundationDB", "ScyllaDB", "ArangoDB", "Firebird", "H2", "Realm", "LevelDB", "RocksDB", "etcd", "Pinecone", "Milvus", "Weaviate", "SurrealDB", "PlanetScale", "Vitess", "TiDB", "YugabyteDB", "Spanner|cloud spanner", "Aurora|amazon aurora", "Hive|apache hive", "Druid", "Neon"],
      junior: ["MongoDB|mongo", "SQLite", "Oracle", "SQL Server|microsoft sql server|mssql", "Redis", "MariaDB", "Firebase|firestore", "DynamoDB", "Cassandra|apache cassandra", "Elasticsearch", "Microsoft Access|access", "Supabase"],
      copy: ["Excel|microsoft excel|spreadsheet"],
      hello: ["MySQL", "PostgreSQL|postgres"]
    }
  },
  {
    id: "se-method",
    theme: "software",
    prompt: "Name a software development methodology or practice",
    tiers: {
      zero: "Sashimi model|sashimi",
      root: ["Literate programming", "Big bang model|big bang", "Cleanroom software engineering|cleanroom", "Disciplined Agile", "LeSS|large-scale scrum", "Nexus", "Personal Software Process|psp", "Team Software Process|tsp", "Agile Unified Process|aup", "Joint application development|jad", "Cowboy coding", "Cargo cult programming", "Formal methods", "Design by contract", "Model-driven engineering|model-driven development|mde", "PRINCE2", "Water-scrum-fall|wagile", "Chaos model", "Mikado method", "Software craftsmanship"],
      senior: ["Domain-driven design|ddd", "Feature-driven development|fdd", "Mob programming|ensemble programming", "Trunk-based development", "Continuous delivery", "Continuous deployment", "Scrumban", "SAFe|scaled agile framework", "Crystal|crystal clear", "DSDM", "Rational Unified Process|rup|unified process", "Shape Up", "DevSecOps", "GitOps", "Shift left", "Rubber duck debugging|rubber ducking", "Refactoring", "Dogfooding", "Feature flags|feature toggles", "Blue-green deployment", "Canary release", "Chaos engineering", "Site reliability engineering|sre", "Incremental model", "Inner source", "Timeboxing", "Lean startup", "Design thinking"],
      junior: ["Kanban", "DevOps", "Test-driven development|tdd", "Extreme programming|xp", "Pair programming", "Lean|lean software development", "Continuous integration|ci", "CI/CD", "Code review", "Spiral model|spiral", "V-model", "Behavior-driven development|bdd", "Rapid application development|rad", "Prototyping", "Iterative development"],
      copy: ["Waterfall"],
      hello: ["Agile", "Scrum"]
    }
  },
  {
    id: "se-editor",
    theme: "software",
    prompt: "Name a code editor or IDE",
    tiers: {
      zero: "ed",
      root: ["Acme", "Sam", "TECO", "Turbo Pascal", "Turbo C", "Borland C++|borland", "QBasic", "Lazarus", "KDevelop", "Anjuta", "MonoDevelop", "SharpDevelop", "JBuilder", "JCreator", "DrJava", "DrRacket", "Squeak", "Pharo", "Bluefish", "Leafpad", "Mousepad", "jEdit", "UltraEdit", "EditPlus", "PSPad", "Notepad2", "Coda", "JOE|joe's own editor", "mg", "Jed", "Theia|eclipse theia", "Xi"],
      senior: ["CLion", "Rider", "GoLand", "PhpStorm", "RubyMine", "DataGrip", "Zed", "Brackets", "Code::Blocks|codeblocks", "Dev-C++|devcpp", "Kate", "gedit", "Geany", "Spyder", "RStudio|posit", "Qt Creator", "Helix", "Kakoune", "Fleet", "Lapce", "Replit", "CodeSandbox", "Thonny", "IDLE", "BlueJ", "Komodo", "TextMate", "BBEdit", "Windsurf", "Light Table", "Nova", "Micro", "Pico", "Arduino IDE|arduino", "Cloud9", "Gitpod"],
      junior: ["Vim|vi", "Emacs", "Visual Studio", "Eclipse", "Sublime Text|sublime", "Atom", "PyCharm", "Notepad++|notepad plus plus", "Android Studio", "Xcode", "NetBeans", "Neovim|nvim", "WebStorm", "nano", "Cursor", "Jupyter|jupyter notebook"],
      copy: ["Notepad|microsoft notepad"],
      hello: ["Visual Studio Code|vs code|vscode|code", "IntelliJ IDEA|intellij"]
    }
  },
  {
    id: "se-http",
    theme: "software",
    prompt: "Name an HTTP status code (number or name)",
    tiers: {
      zero: "451 Unavailable For Legal Reasons|451|unavailable for legal reasons",
      root: ["102 Processing|102|processing", "103 Early Hints|103|early hints", "203 Non-Authoritative Information|203|non-authoritative information", "205 Reset Content|205|reset content", "207 Multi-Status|207|multi-status", "208 Already Reported|208|already reported", "226 IM Used|226|im used", "300 Multiple Choices|300|multiple choices", "303 See Other|303|see other", "305 Use Proxy|305|use proxy", "402 Payment Required|402|payment required", "407 Proxy Authentication Required|407|proxy authentication required", "411 Length Required|411|length required", "412 Precondition Failed|412|precondition failed", "414 URI Too Long|414|uri too long", "416 Range Not Satisfiable|416|range not satisfiable", "417 Expectation Failed|417|expectation failed", "421 Misdirected Request|421|misdirected request", "423 Locked|423|locked", "424 Failed Dependency|424|failed dependency", "425 Too Early|425|too early", "426 Upgrade Required|426|upgrade required", "428 Precondition Required|428|precondition required", "431 Request Header Fields Too Large|431|request header fields too large", "505 HTTP Version Not Supported|505|http version not supported", "506 Variant Also Negotiates|506|variant also negotiates", "507 Insufficient Storage|507|insufficient storage", "508 Loop Detected|508|loop detected", "510 Not Extended|510|not extended", "511 Network Authentication Required|511|network authentication required"],
      senior: ["304 Not Modified|304|not modified", "307 Temporary Redirect|307|temporary redirect", "308 Permanent Redirect|308|permanent redirect", "405 Method Not Allowed|405|method not allowed", "409 Conflict|409|conflict", "429 Too Many Requests|429|too many requests", "504 Gateway Timeout|504|gateway timeout", "202 Accepted|202|accepted", "422 Unprocessable Content|422|unprocessable content|unprocessable entity", "410 Gone|410|gone", "408 Request Timeout|408|request timeout", "413 Content Too Large|413|content too large|payload too large", "415 Unsupported Media Type|415|unsupported media type", "501 Not Implemented|501|not implemented", "100 Continue|100|continue", "101 Switching Protocols|101|switching protocols", "206 Partial Content|206|partial content", "406 Not Acceptable|406|not acceptable"],
      junior: ["500 Internal Server Error|500|internal server error", "403 Forbidden|403|forbidden", "401 Unauthorized|401|unauthorized", "301 Moved Permanently|301|moved permanently", "302 Found|302|found", "400 Bad Request|400|bad request", "503 Service Unavailable|503|service unavailable", "201 Created|201|created", "502 Bad Gateway|502|bad gateway", "204 No Content|204|no content"],
      copy: ["418 I'm a teapot|418|im a teapot|teapot"],
      hello: ["404 Not Found|404|not found", "200 OK|200|ok"]
    }
  }
);
