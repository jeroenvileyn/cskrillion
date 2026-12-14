// Curated software engineering prompts, part 3: craft, history and the culture around code.
// Same format as software.ts: "Display name|alias|alias...", tiers rarest first, exactly one Zero-Day.
import type { Prompt } from "../types";

export const SOFTWARE_PROMPTS_3: Prompt[] = [
  {
    id: "se-distro",
    theme: "software",
    prompt: "Name a Linux distribution",
    strip: ["linux", "gnu"],
    tiers: {
      zero: "Softlanding Linux System|sls",
      root: ["Yggdrasil", "MCC Interim", "Red Hat Linux", "Caldera OpenLinux|caldera", "Mandrake|mandriva", "Mageia", "PCLinuxOS", "Yellow Dog", "Turbolinux", "Corel Linux", "Linspire|lindows", "Xandros", "Knoppix", "Puppy Linux|puppy", "Damn Small Linux|dsl", "Sabayon", "Solus", "Deepin", "Bodhi", "antiX", "Peppermint", "Lubuntu", "Xubuntu", "Kubuntu", "Ubuntu MATE", "Trisquel", "Parabola", "Devuan", "Artix", "Chimera", "Bedrock", "Guix System|guix", "Fedora Silverblue|silverblue", "Bazzite", "Nobara", "CachyOS", "KaOS", "LMDE|linux mint debian edition", "Scientific Linux", "Clear Linux", "Linux From Scratch|lfs", "Tiny Core|tinycore", "Slax", "Porteus", "Mabox", "Garuda", "EndeavourOS", "MX Linux|mx", "Zorin OS|zorin", "Oracle Linux", "Amazon Linux", "SteamOS", "Raspberry Pi OS|raspbian", "Parrot OS|parrot", "Tails"],
      senior: ["Gentoo", "Slackware", "Alpine", "NixOS|nix", "Void", "elementary OS|elementary", "Rocky Linux|rocky", "AlmaLinux|alma", "openSUSE|suse|opensuse tumbleweed|tumbleweed", "Manjaro", "Pop!_OS|pop os|popos", "CentOS", "Red Hat Enterprise Linux|rhel"],
      junior: ["Fedora", "Linux Mint|mint", "Kali Linux|kali"],
      copy: ["Arch Linux|arch|i use arch btw"],
      hello: ["Ubuntu", "Debian"]
    }
  },
  {
    id: "se-shell",
    theme: "software",
    prompt: "Name a command-line shell",
    strip: ["shell"],
    tiers: {
      zero: "Thompson shell|v6 shell",
      root: ["PWB shell|mashey shell", "rc", "es", "mksh", "oksh", "pdksh", "yash", "Oils|osh|ysh|oil shell", "ion", "scsh", "Almquist shell|ash", "Hilbish", "Murex", "Ammonite", "Closh", "Rash", "Eshell", "4DOS", "Take Command", "COMMAND.COM|command.com"],
      senior: ["tcsh", "dash", "Nushell|nu", "Elvish", "Xonsh", "BusyBox|busybox sh"],
      junior: ["sh|bourne shell|bourne", "PowerShell|pwsh", "KornShell|ksh|korn shell", "csh|c shell", "cmd|cmd.exe|command prompt"],
      copy: ["fish"],
      hello: ["Bash|bourne again shell", "Zsh|z shell"]
    }
  },
  {
    id: "se-license",
    theme: "software",
    prompt: "Name a software license",
    strip: ["license", "licence"],
    tiers: {
      zero: "JSON License|good not evil",
      root: ["Beerware", "CeCILL", "Ms-PL|microsoft public license", "Ms-RL|microsoft reciprocal license", "OpenSSL License|openssl", "SSLeay", "PHP License|php", "Python Software Foundation License|psf|psfl", "Ruby License", "Zope Public License|zpl", "Sleepycat", "X11", "Unicode License", "SIL Open Font License|ofl|sil ofl", "Blue Oak Model License|blue oak", "PolyForm|polyform noncommercial", "Hippocratic License|hippocratic", "Anti-996 License|anti-996", "Fair Source", "CPAL", "Open Software License|osl", "Academic Free License|afl", "NCSA|university of illinois", "PostgreSQL License|postgresql", "Charityware|vim license", "Common Public License|cpl", "IBM Public License|ipl", "Q Public License|qpl", "Netscape Public License|npl", "Sun Industry Standards Source License|sissl", "CC BY-NC|noncommercial", "GFDL|gnu free documentation license", "Do What The F*ck You Want|wtfpl", "Elastic License|elastic license 2.0|elv2", "Commons Clause", "SSPL|server side public license", "Business Source License|bsl|busl", "EUPL", "0BSD|zero-clause bsd"],
      senior: ["ISC", "Eclipse Public License|epl", "CDDL", "Artistic License|artistic", "zlib", "Boost Software License|boost|bsl-1.0", "CC0|creative commons zero", "Public domain"],
      junior: ["BSD|bsd 3-clause|bsd 2-clause|bsd-3-clause|bsd-2-clause", "LGPL|lesser gpl", "AGPL|affero gpl|agplv3", "MPL|mozilla public license|mpl 2.0", "Creative Commons|cc by|cc by-sa", "Unlicense|the unlicense", "Proprietary|closed source|eula"],
      copy: ["Apache 2.0|apache|apache-2.0|apache license"],
      hello: ["MIT|expat", "GPL|gnu gpl|gplv3|gplv2|gnu general public license"]
    }
  },
  {
    id: "se-principle",
    theme: "software",
    prompt: "Name a software design principle or acronym (like DRY)",
    strip: ["principle"],
    tiers: {
      zero: "Parse, don't validate|parse dont validate",
      root: ["WET|write everything twice", "DAMP|descriptive and meaningful phrases", "AHA|avoid hasty abstractions", "SPOT|single point of truth", "Single source of truth|ssot", "Rule of three", "Worse is better", "Release early, release often|release early release often", "Unix philosophy|do one thing well", "Stable dependencies", "Acyclic dependencies|adp", "Reuse/release equivalence|rep", "Common closure|ccp", "Common reuse|crp", "Stable abstractions", "Uniform access", "Make illegal states unrepresentable", "Functional core, imperative shell|functional core imperative shell", "Hexagonal architecture|ports and adapters", "Information hiding", "Orthogonality", "Idempotence|idempotency", "CUPID", "Postel's law|robustness principle", "Principle of least privilege|least privilege", "Defensive programming", "Design by contract", "Clean architecture", "Twelve-Factor App|12 factor|twelve factor"],
      senior: ["Law of Demeter|lod|principle of least knowledge", "Composition over inheritance|favor composition over inheritance", "Tell, don't ask|tell dont ask", "GRASP", "Principle of least astonishment|least surprise|pola", "Fail fast", "Convention over configuration", "Loose coupling|high cohesion|low coupling", "Command-query separation|cqs", "Hollywood principle|don't call us we'll call you", "Boy Scout rule|boy scout", "Inversion of control|ioc", "Encapsulation"],
      junior: ["YAGNI|you aren't gonna need it", "Single responsibility|srp", "Open/closed|open closed|ocp", "Liskov substitution|lsp|liskov", "Interface segregation|isp", "Dependency inversion|dip", "Separation of concerns|soc"],
      copy: ["SOLID"],
      hello: ["DRY|don't repeat yourself|dont repeat yourself", "KISS|keep it simple stupid|keep it simple"]
    }
  },
  {
    id: "se-smell",
    theme: "software",
    prompt: "Name a code smell",
    strip: ["smell"],
    tiers: {
      zero: "Oddball solution",
      root: ["Mysterious name", "Global data|global variables", "Mutable data", "Loops", "Repeated switches", "Insider trading", "Combinatorial explosion", "Boolean blindness", "Flag argument|boolean parameter", "Yo-yo problem|yo-yo", "Arrow anti-pattern|arrow code", "Train wreck", "Stringly typed", "Indecent exposure", "Solution sprawl", "Conditional complexity", "Inconsistent names", "Vertical separation", "Hidden temporal coupling|temporal coupling", "Base class depends on subclass", "Callback hell|pyramid of doom"],
      senior: ["Feature envy", "Shotgun surgery", "Divergent change", "Data clumps", "Primitive obsession", "Switch statements|switch statement", "Refused bequest", "Lazy class|freeloader", "Speculative generality", "Message chains", "Middle man", "Inappropriate intimacy", "Temporary field", "Alternative classes with different interfaces", "Data class", "Parallel inheritance hierarchies"],
      junior: ["Magic numbers|magic number|magic strings", "Large class|god class|god object|blob", "Long parameter list|too many parameters", "Dead code|unused code", "Comments|excessive comments", "Deep nesting|nested ifs"],
      copy: ["Spaghetti code|spaghetti"],
      hello: ["Duplicate code|duplicated code|copy-paste code|duplication", "Long method|long function"]
    }
  },
  {
    id: "se-refactor",
    theme: "software",
    prompt: "Name a refactoring (from Fowler's catalogue or your IDE)",
    tiers: {
      zero: "Split Phase",
      root: ["Replace Primitive with Object", "Encapsulate Collection", "Encapsulate Record", "Replace Loop with Pipeline", "Separate Query from Modifier", "Parameterize Function|parameterize method", "Remove Flag Argument", "Replace Parameter with Query", "Replace Query with Parameter", "Remove Setting Method", "Replace Error Code with Exception", "Replace Exception with Precheck|replace exception with test", "Introduce Assertion", "Introduce Special Case|introduce null object", "Replace Type Code with Subclasses", "Replace Subclass with Delegate", "Replace Superclass with Delegate", "Pull Up Constructor Body", "Change Value to Reference", "Change Reference to Value", "Combine Functions into Transform", "Replace Derived Variable with Query", "Replace Command with Function", "Replace Function with Command|replace method with method object", "Move Statements into Function", "Move Statements to Callers", "Replace Inline Code with Function Call", "Collapse Hierarchy", "Replace Inheritance with Delegation", "Preserve Whole Object", "Replace Constructor with Factory Function|replace constructor with factory method", "Substitute Algorithm", "Remove Middle Man", "Hide Delegate"],
      senior: ["Replace Conditional with Polymorphism", "Replace Magic Number with Symbolic Constant|replace magic number with constant", "Introduce Parameter Object", "Pull Up Method", "Push Down Method", "Decompose Conditional", "Replace Temp with Query", "Split Loop", "Split Variable", "Extract Superclass", "Extract Interface", "Replace Nested Conditional with Guard Clauses|guard clauses|guard clause", "Consolidate Conditional Expression", "Move Field", "Remove Dead Code", "Slide Statements", "Combine Functions into Class"],
      junior: ["Inline Function|inline method", "Inline Variable|inline temp", "Move Function|move method", "Extract Class", "Change Function Declaration|change signature|rename method signature", "Encapsulate Field|encapsulate variable"],
      copy: ["Extract Variable|introduce explaining variable"],
      hello: ["Rename|rename variable|rename symbol", "Extract Method|extract function"]
    }
  },
  {
    id: "se-vcs",
    theme: "software",
    prompt: "Name a version control system",
    tiers: {
      zero: "SCCS|source code control system",
      root: ["RCS|revision control system", "Monotone", "GNU arch|tla", "Vesta", "Code Co-op", "AccuRev", "StarTeam", "PVCS", "Dimensions CM", "Rational Synergy|synergy", "Surround SCM", "SourceGear Vault|vault", "Piper", "Veracity", "Gitless", "Game of Trees|got", "Aegis", "Codeville", "SVK"],
      senior: ["Fossil", "Bazaar|bzr", "Darcs", "Pijul", "Plastic SCM|unity version control", "BitKeeper", "ClearCase|rational clearcase", "Visual SourceSafe|sourcesafe|vss", "Jujutsu|jj", "Sapling"],
      junior: ["Perforce|helix core|p4", "CVS|concurrent versions system", "Team Foundation Version Control|tfvc|tfs"],
      copy: ["Mercurial|hg"],
      hello: ["Git", "Subversion|svn"]
    }
  },
  {
    id: "se-forge",
    theme: "software",
    prompt: "Name a code-hosting site or git forge",
    tiers: {
      zero: "Gitorious",
      root: ["CodePlex", "BerliOS", "Tigris", "Radicle", "OneDev", "GitBucket", "Kiln", "Unfuddle", "Apache Allura|allura", "Gitblit", "Google Cloud Source Repositories|cloud source repositories", "RhodeCode", "Kallithea", "Pagure", "GNU Savannah|savannah", "Assembla", "Beanstalk", "Gitee", "Harness Code|gitness"],
      senior: ["Codeberg", "Forgejo", "Gogs", "Launchpad", "Google Code", "Phabricator|phorge", "Gerrit", "SourceHut|sr.ht", "Bitbucket Server|stash"],
      junior: ["Azure DevOps|azure repos|vsts", "SourceForge", "Gitea", "AWS CodeCommit|codecommit"],
      copy: ["Bitbucket"],
      hello: ["GitHub", "GitLab"]
    }
  },
  {
    id: "se-concurrency",
    theme: "software",
    prompt: "Name a concurrency primitive, problem or concept",
    tiers: {
      zero: "Peterson's algorithm|peterson",
      root: ["Seqlock", "RCU|read-copy-update", "Hazard pointers", "Ticket lock", "MCS lock", "Dekker's algorithm|dekker", "Lamport's bakery algorithm|bakery algorithm", "Software transactional memory|stm", "ABA problem", "False sharing", "Work stealing", "Fork/join|fork join", "Rendezvous", "CSP|communicating sequential processes", "Dining philosophers", "Sleeping barber", "Cigarette smokers problem|cigarette smokers", "Readers–writers problem|readers writers", "Double-checked locking", "Lock-free", "Wait-free", "Exchanger", "Phaser", "Continuation", "Structured concurrency", "Virtual threads|project loom", "Tuple space", "Lamport clock|logical clock", "Vector clock", "Happens-before"],
      senior: ["Condition variable|condvar", "Spinlock|spin lock", "Read-write lock|rwlock|readers-writer lock", "Barrier", "Monitor", "Channel|channels", "Actor|actor model|actors", "Green threads", "Goroutine|goroutines", "Fiber|fibers", "Event loop", "Compare-and-swap|cas|compare and swap", "Memory barrier|memory fence|fence", "Livelock", "Starvation", "Priority inversion", "Critical section", "Volatile", "Futex", "Latch|countdownlatch", "Producer–consumer|producer consumer|bounded buffer"],
      junior: ["Semaphore", "Race condition|data race", "Async/await|async await|async", "Promise|future|futures|promises", "Atomic|atomics", "Thread pool|threadpool", "Coroutine|coroutines", "Process"],
      copy: ["Deadlock"],
      hello: ["Thread|threads|multithreading", "Mutex|lock|mutual exclusion"]
    }
  },
  {
    id: "se-error",
    theme: "software",
    prompt: "Name an exception or runtime error type",
    tiers: {
      zero: "Guru Meditation",
      root: ["NoClassDefFoundError", "ClassNotFoundException", "UnsatisfiedLinkError", "ExceptionInInitializerError", "AbstractMethodError", "IncompatibleClassChangeError", "ArrayStoreException", "NegativeArraySizeException", "CloneNotSupportedException", "InvalidOperationException", "ObjectDisposedException", "AggregateException", "OperationCanceledException", "BrokenPipeError|epipe|broken pipe", "EOFError", "UnicodeDecodeError", "FloatingPointError", "OverflowError", "GeneratorExit", "SystemExit", "MemoryError", "IndentationError", "TabError", "LookupError", "EvalError", "URIError", "AggregateError", "DOMException", "std::bad_alloc|bad_alloc", "std::out_of_range|out_of_range", "std::bad_cast|bad_cast", "General protection fault|gpf", "Kernel panic", "ENOENT", "EACCES", "EADDRINUSE|address already in use", "ECONNREFUSED|connection refused", "ConnectionResetError|econnreset|connection reset by peer", "Double free", "Illegal instruction|sigill", "Abort|sigabrt", "Floating point exception|sigfpe"],
      senior: ["ConcurrentModificationException", "ClassCastException", "IllegalArgumentException", "IllegalStateException", "ArithmeticException", "NumberFormatException", "AttributeError", "ImportError|modulenotfounderror", "NameError", "RecursionError|maximum recursion depth exceeded", "StopIteration", "KeyboardInterrupt", "AssertionError", "NotImplementedError|notimplementedexception", "IOException", "RuntimeException", "panic", "Bus error|sigbus", "RangeError", "UnsupportedOperationException", "NoSuchElementException", "TimeoutError|timeoutexception", "InterruptedException", "NullReferenceException", "ArgumentNullException", "Blue Screen of Death|bsod"],
      junior: ["IndexOutOfBoundsException|indexerror|arrayindexoutofboundsexception|index out of range", "TypeError", "KeyError", "ValueError", "SyntaxError", "OutOfMemoryError|out of memory|oom", "ZeroDivisionError|division by zero|divide by zero", "FileNotFoundException|filenotfounderror|file not found", "ReferenceError|undefined is not a function|cannot read properties of undefined"],
      copy: ["Stack overflow|stackoverflowerror|stackoverflowexception"],
      hello: ["NullPointerException|npe|null pointer exception", "Segmentation fault|segfault|sigsegv"]
    }
  },
  {
    id: "se-cpu",
    theme: "software",
    prompt: "Name a CPU architecture or instruction set",
    tiers: {
      zero: "Transputer",
      root: ["VAX", "PDP-11", "PDP-8", "PDP-10", "System/360|s/360|ibm 360", "6809", "65816", "8051", "Z8000", "NS32000", "i860", "i960", "Clipper", "Am29000|29k", "Elbrus", "MicroBlaze", "Nios II", "OpenRISC", "Hexagon", "Blackfin", "SHARC", "TMS320", "CDC 6600", "Burroughs B5000|b5000", "Mill", "SPARC64", "Cell|cell be", "Emotion Engine", "Propeller", "eBPF", "PTX", "SPIR-V", "Apollo Guidance Computer|agc", "4004|intel 4004", "8008", "PIC", "MSP430", "SuperH|sh-4|sh4", "z/Architecture|z/arch|s390x", "LoongArch", "Xtensa", "ARC", "Thumb", "8080", "Z80", "6502", "68000|m68k|motorola 68000|68k"],
      senior: ["Itanium|ia-64", "Alpha|dec alpha", "PA-RISC", "AVR", "POWER|ibm power", "WebAssembly|wasm", "8086", "JVM bytecode|java bytecode"],
      junior: ["x86-64|amd64|x64|x86_64", "AArch64|arm64|armv8", "MIPS", "PowerPC|ppc", "SPARC"],
      copy: ["RISC-V|riscv"],
      hello: ["x86|ia-32|i386", "ARM"]
    }
  },
  {
    id: "se-book",
    theme: "software",
    prompt: "Name a classic programming or software-engineering book",
    tiers: {
      zero: "Why's (Poignant) Guide to Ruby|whys poignant guide|poignant guide",
      root: ["The Little Schemer", "How to Design Programs|htdp", "Types and Programming Languages|tapl", "Crafting Interpreters", "Software Tools", "The Practice of Programming", "The Unix Programming Environment", "Lions' Commentary on UNIX|lions book", "Algorithms + Data Structures = Programs", "Thinking Forth", "Purely Functional Data Structures|okasaki", "Paradigms of Artificial Intelligence Programming|paip", "On Lisp", "Let Over Lambda", "Real World Haskell", "Programming Erlang", "The Elements of Programming Style", "The Psychology of Computer Programming", "Writing Solid Code", "Beautiful Code", "Coders at Work", "Masters of Doom", "Dreaming in Code", "The Soul of a New Machine", "Joel on Software", "The Art of Unix Programming", "Modern Operating Systems", "Database System Concepts", "Seven Languages in Seven Weeks", "Growing Object-Oriented Software, Guided by Tests|goos", "xUnit Test Patterns", "Continuous Delivery", "Building Microservices", "Team Topologies", "Shape Up", "Kill It with Fire", "Tidy First?|tidy first", "Software Engineering at Google", "The Elements of Computing Systems|nand2tetris", "The C++ Programming Language", "Effective C++", "Effective Modern C++", "Python Crash Course", "Think Python", "Learn Python the Hard Way", "Practical Object-Oriented Design in Ruby|poodr", "Hacker's Delight", "Computer Systems: A Programmer's Perspective|csapp", "Operating System Concepts|dinosaur book", "Compilers: Principles, Techniques, and Tools|dragon book", "A Philosophy of Software Design", "Grokking Algorithms", "Fluent Python", "The Rust Programming Language", "Learn You a Haskell for Great Good|lyah", "Release It!|release it", "Site Reliability Engineering|sre book", "Accelerate", "Peopleware", "Gödel, Escher, Bach|godel escher bach|geb", "Code: The Hidden Language of Computer Hardware and Software|code petzold", "Programming Pearls", "Patterns of Enterprise Application Architecture|poeaa", "The Clean Coder", "Clean Architecture"],
      senior: ["The Art of Computer Programming|taocp", "Domain-Driven Design|ddd|blue book", "Working Effectively with Legacy Code", "Designing Data-Intensive Applications|ddia", "Test-Driven Development: By Example|tdd by example", "Effective Java", "JavaScript: The Good Parts", "Head First Design Patterns", "Eloquent JavaScript", "You Don't Know JS|ydkjs", "Automate the Boring Stuff with Python|automate the boring stuff", "The Phoenix Project"],
      junior: ["Code Complete", "Introduction to Algorithms|clrs", "Structure and Interpretation of Computer Programs|sicp|wizard book", "The Mythical Man-Month|mythical man month", "Refactoring", "Cracking the Coding Interview", "The C Programming Language|k&r|kernighan and ritchie"],
      copy: ["Design Patterns|gang of four|gof"],
      hello: ["Clean Code", "The Pragmatic Programmer|pragmatic programmer"]
    }
  },
  {
    id: "se-esolang",
    theme: "software",
    prompt: "Name an esoteric programming language",
    tiers: {
      zero: "Lenguage",
      root: ["Glass", "Hexagony", "Labyrinth", "Fish", "Grass", "Wierd", "SNUSP", "Bitwise Cyclic Tag", "Underload", "Smallfuck", "Boolfuck", "Unary", "Whirl", "Taxi", "Beatnik", "Dis", "Folders", "Chicken", "JSFuck", "Rail", "Zombie", "var'aq|varaq", "TrumpScript", "Kipple", "Aheui", "Brainloller", "Stack Cats", "Retina", "Husk", "Stax", "Japt", "Thue", "Fractran", "Velato", "Deadfish", "Brain-Flak", "Emojicode", "GolfScript", "Jelly", "05AB1E", "Pyth", "Vyxal", "Cow"],
      senior: ["Unlambda", "FALSE", "HQ9+", "Ook!", "Chef", "Rockstar", "ArnoldC", "Befunge"],
      junior: ["Whitespace", "Shakespeare|spl|shakespeare programming language", "Piet", "INTERCAL"],
      copy: ["Malbolge"],
      hello: ["Brainfuck|brainf*ck|bf", "LOLCODE"]
    }
  },
  {
    id: "se-dataunit",
    theme: "software",
    prompt: "Name a unit of digital information",
    tiers: {
      zero: "Crumb|dibit",
      root: ["Ronnabyte", "Quettabyte", "Pebibyte|pib", "Exbibyte|eib", "Zebibyte|zib", "Yobibyte|yib", "Nat|nit|natural unit of information", "Shannon", "Hartley|ban|dit", "Trit", "Qubit", "Qutrit", "Tryte", "Sector", "Page|memory page", "Cache line", "Yottabit", "Petabit", "Terabit", "Exabit"],
      senior: ["Kibibyte|kib", "Mebibyte|mib", "Gibibyte|gib", "Tebibyte|tib", "Exabyte", "Zettabyte", "Yottabyte", "Octet", "Double word|dword", "Quad word|qword", "Megabit", "Gigabit", "Kilobit"],
      junior: ["Kilobyte", "Megabyte", "Gigabyte", "Terabyte", "Petabyte", "Word"],
      copy: ["Nibble|nybble"],
      hello: ["Byte", "Bit"]
    }
  },
  {
    id: "se-programmer",
    theme: "software",
    prompt: "Name a famous programmer or computer scientist",
    tiers: {
      zero: "Mel Kaye|the story of mel",
      root: ["Frances Allen|fran allen", "Jean Sammet", "Adele Goldberg", "Radia Perlman", "Kathleen Booth", "Betty Holberton", "Jean Bartik", "Kay McNulty", "Mary Allen Wilkes", "Sophie Wilson", "Steve Furber", "Seymour Cray", "Gary Kildall", "Bill Joy", "Bram Moolenaar", "Fabrice Bellard", "Peter Norvig", "Paul Graham", "Joe Armstrong", "Simon Peyton Jones", "Philip Wadler", "Robin Milner", "Haskell Curry", "Alonzo Church", "Kristen Nygaard", "Ole-Johan Dahl", "John Backus", "Peter Naur", "Jim Gray", "Edgar F. Codd|ted codd|edgar codd", "Michael Stonebraker", "Butler Lampson", "Ivan Sutherland", "Doug McIlroy", "Ward Cunningham", "why the lucky stiff|_why", "Jamie Zawinski|jwz", "Salvatore Sanfilippo|antirez", "Daniel Stenberg", "Tim Peters", "Raymond Hettinger", "Mitchell Hashimoto", "Solomon Hykes", "Jeff Atwood", "Joel Spolsky", "Steve Yegge", "Kelsey Hightower", "Lynn Conway", "Shafi Goldwasser", "Hal Abelson", "Gerald Sussman", "Guy Steele", "Richard Hamming", "Konrad Zuse", "Tommy Flowers", "Maurice Wilkes", "Tim Paterson", "Markus Persson|notch", "Satoshi Nakamoto", "Terry A. Davis|terry davis", "John Romero", "Michael Abrash", "Tim Sweeney", "Jeff Dean", "Rich Hickey", "Chris Lattner", "Graydon Hoare", "Ryan Dahl", "John Resig", "Evan You", "Jordan Walke", "Dan Abramov", "Andrej Karpathy", "Geoffrey Hinton", "David Heinemeier Hansson|dhh", "Vint Cerf", "Bob Kahn", "Douglas Engelbart", "Fred Brooks"],
      senior: ["Edsger Dijkstra|dijkstra", "John von Neumann|von neumann", "John McCarthy|mccarthy", "Alan Kay", "Barbara Liskov|liskov", "Niklaus Wirth|wirth", "Larry Wall", "Yukihiro Matsumoto|matz", "Rasmus Lerdorf", "Anders Hejlsberg", "Rob Pike", "Brian Kernighan|kernighan", "Martin Fowler", "Kent Beck", "Robert C. Martin|uncle bob|robert martin", "Tony Hoare|c. a. r. hoare", "Leslie Lamport|lamport", "Claude Shannon|shannon", "Charles Babbage|babbage"],
      junior: ["Grace Hopper", "Dennis Ritchie|ritchie", "Ken Thompson", "Bill Gates", "Guido van Rossum|guido", "Tim Berners-Lee|timbl", "Donald Knuth|knuth", "Steve Wozniak|woz", "John Carmack|carmack", "Margaret Hamilton", "Bjarne Stroustrup|stroustrup", "James Gosling|gosling", "Richard Stallman|rms|stallman", "Brendan Eich"],
      copy: ["Ada Lovelace|lovelace"],
      hello: ["Linus Torvalds|torvalds|linus", "Alan Turing|turing"]
    }
  },
  {
    id: "se-shortcut",
    theme: "software",
    prompt: "Name a keyboard shortcut every developer uses",
    tiers: {
      zero: "Shift Shift|double shift|search everywhere",
      root: ["Ctrl+K Z|zen mode", "Win+L|lock screen", "Win+V|clipboard history", "Ctrl+Shift+Esc|task manager", "Ctrl+U|view source", "Shift+Alt+F|alt+shift+f|format document", "Ctrl+Shift+L|select all occurrences", "Ctrl+Alt+L|reformat code", "Ctrl+E|recent files", "F9|toggle breakpoint", "F10|step over", "F11|step into", "Shift+F5|stop debugging", "Ctrl+Shift+B|build", "Ctrl+Z (suspend)|suspend|ctrl+z in terminal", "Ctrl+X Ctrl+S|emacs save", "Ctrl+B|toggle sidebar", "Ctrl+G|go to line", "Ctrl+Space|autocomplete|trigger suggest", "Ctrl+Shift+I|devtools", "Ctrl+Shift+R|hard refresh", "Ctrl+Shift+K|delete line", "Alt+Up|alt+down|move line", "Shift+Alt+Down|copy line down|duplicate line", "Ctrl+Tab", "Ctrl+W|close tab", "Ctrl+T|new tab", "Ctrl+Shift+T|reopen closed tab", "Ctrl+L|clear terminal", "Ctrl+R|reverse search", "Ctrl+D (EOF)|eof|ctrl+d in terminal"],
      senior: ["Ctrl+D|add next occurrence|multi cursor", "Ctrl+Shift+F|find in files|search in files", "F5|run|refresh|start debugging", "F12|go to definition", "F2|rename symbol", "Ctrl+H|find and replace|replace", ":wq|save and quit vim", ":q!|quit vim|exit vim"],
      junior: ["Ctrl+S|cmd+s|save", "Ctrl+F|cmd+f|find", "Ctrl+X|cmd+x|cut", "Ctrl+A|cmd+a|select all", "Alt+Tab|cmd+tab|switch windows", "Ctrl+Shift+P|cmd+shift+p|command palette", "Ctrl+/|toggle comment|comment line", "Ctrl+P|cmd+p|quick open", "Ctrl+Y|ctrl+shift+z|redo"],
      copy: ["Ctrl+Z|cmd+z|undo"],
      hello: ["Ctrl+C|cmd+c|copy", "Ctrl+V|cmd+v|paste"]
    }
  },
  {
    id: "se-backend",
    theme: "software",
    prompt: "Name a backend web framework",
    strip: ["framework"],
    tiers: {
      zero: "Seaside",
      root: ["Pyramid", "Bottle", "Tornado", "Falcon", "Sanic", "Starlette", "Litestar", "CherryPy", "web2py", "TurboGears", "Zope", "Grails", "Struts|apache struts", "JSF|jakarta faces", "Wicket", "Vert.x|vertx", "Javalin", "Dropwizard", "Helidon", "Spark (Java)|sparkjava", "Lift", "http4s", "Akka HTTP", "Yesod", "Servant", "Scotty", "Cowboy", "Chi", "Gorilla|gorilla mux", "Beego", "Revel", "Buffalo", "Kemal", "Lucky", "Hanami", "Padrino", "Roda", "Yii", "CakePHP", "Slim", "Lumen", "Laminas|zend framework|zend", "Phalcon", "Catalyst", "Mojolicious", "Dancer", "Elysia", "Nitro", "Feathers|feathersjs", "LoopBack", "Restify", "Drogon", "Crow", "Oat++", "Wt", "Nancy", "ServiceStack", "Giraffe", "Ocsigen", "Dream", "Oak", "Loco", "Warp", "Tide", "Poem", "Perfect", "Kitura", "Spring WebFlux|webflux"],
      senior: ["Gin", "Echo", "Fiber", "Phoenix", "Symfony", "Koa", "Hapi", "Fastify", "Sinatra", "CodeIgniter", "Quarkus", "Micronaut", "Ktor", "Play Framework|play", "Actix Web|actix", "Axum", "Rocket", "Vapor", "Hono", "AdonisJS|adonis", "Sails.js|sails", "Meteor"],
      junior: ["Flask", "Ruby on Rails|rails|ror", "Laravel", "ASP.NET Core|asp.net|aspnet", "FastAPI", "NestJS|nest", "Spring|spring framework|spring mvc"],
      copy: ["Spring Boot"],
      hello: ["Express|express.js|expressjs", "Django"]
    }
  },
  {
    id: "se-html",
    theme: "software",
    prompt: "Name an HTML element (tag)",
    strip: ["tag", "element"],
    tiers: {
      zero: "<xmp>",
      root: ["<blink>", "<center>", "<font>", "<frame>", "<frameset>", "<noframes>", "<applet>", "<acronym>", "<big>", "<tt>", "<strike>", "<isindex>", "<listing>", "<plaintext>", "<basefont>", "<dir>", "<nobr>", "<spacer>", "<multicol>", "<keygen>", "<menuitem>", "<rb>", "<rtc>", "<nextid>", "<bgsound>", "<layer>", "<ilayer>", "<wbr>", "<bdi>", "<bdo>", "<ruby>", "<rt>", "<rp>", "<data>", "<dfn>", "<hgroup>", "<search>", "<address>", "<optgroup>", "<colgroup>", "<col>", "<caption>", "<tfoot>", "<map>", "<area>", "<object>", "<embed>", "<track>", "<datalist>", "<output>", "<samp>", "<var>", "<kbd>", "<q>", "<cite>", "<abbr>", "<del>", "<ins>", "<s>", "<menu>", "<base>", "<slot>", "<template>", "<noscript>", "<dl>", "<dt>", "<dd>", "<fieldset>", "<legend>", "<meter>", "<progress>", "<time>", "<mark>", "<sup>", "<sub>", "<picture>", "<dialog>", "<details>", "<summary>"],
      senior: ["<main>", "<aside>", "<figure>", "<figcaption>", "<label>", "<select>", "<option>", "<textarea>", "<iframe>", "<canvas>", "<video>", "<audio>", "<source>", "<svg>", "<ol>", "<tr>", "<td>", "<th>", "<thead>", "<tbody>", "<strong>", "<em>", "<b>", "<i>", "<u>", "<hr>", "<pre>", "<code>", "<blockquote>", "<small>"],
      junior: ["<a>|anchor", "<img>|image", "<span>", "<h1>|heading|h2|h3", "<ul>", "<li>", "<table>", "<form>", "<input>", "<button>", "<body>", "<head>", "<html>", "<script>", "<style>", "<br>", "<link>", "<meta>", "<title>", "<header>", "<footer>", "<nav>", "<section>", "<article>"],
      copy: ["<marquee>"],
      hello: ["<div>", "<p>|paragraph"]
    }
  }
];
