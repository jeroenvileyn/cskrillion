// Curated software engineering prompts, part 2: the stack around the code (frameworks, tooling, infrastructure).
// Same format as software.ts: "Display name|alias|alias...", tiers rarest first, exactly one Zero-Day.
import type { Prompt } from "../types";

export const SOFTWARE_PROMPTS_2: Prompt[] = [
  {
    id: "se-css",
    theme: "software",
    prompt: "Name a CSS framework, preprocessor or CSS-in-JS library",
    tiers: {
      zero: "Blueprint CSS|blueprint",
      root: ["Pure.css|purecss", "Skeleton", "Milligram", "Spectre.css", "Tachyons", "Basscss", "Primer", "UIkit", "Semantic UI|fomantic ui", "Pico CSS|pico", "Water.css", "Open Props", "UnoCSS", "Windi CSS|windicss", "Panda CSS", "vanilla-extract", "Linaria", "Stitches", "Goober", "Aphrodite", "JSS", "Radium", "StyleX", "Griffel", "Twind", "Stylus", "Lightning CSS|lightningcss", "Materialize", "Halfmoon", "Cirrus", "Compass", "Bourbon", "Susy", "Animate.css", "Normalize.css|normalize", "Carbon Design System|carbon"],
      senior: ["Bulma", "Less", "Emotion", "styled-components|styled components", "Chakra UI|chakra", "DaisyUI|daisy ui", "Mantine", "Ant Design|antd", "Vuetify", "Radix UI|radix", "Headless UI", "Foundation|zurb foundation", "PostCSS", "CSS Modules"],
      junior: ["Sass|scss", "Material UI|mui", "shadcn/ui|shadcn"],
      copy: ["Bootstrap|twitter bootstrap"],
      hello: ["Tailwind CSS|tailwind"]
    }
  },
  {
    id: "se-test",
    theme: "software",
    prompt: "Name a testing framework or testing tool",
    tiers: {
      zero: "QuickCheck",
      root: ["Hypothesis", "fast-check", "proptest", "Spock", "Kotest", "ScalaTest", "Ginkgo", "Testify", "Catch2", "doctest", "Boost.Test", "CppUnit", "Ceedling", "ExUnit", "Hspec", "QUnit", "Tape", "AVA", "Protractor", "Nightwatch", "TestCafe", "WebdriverIO", "Detox", "Espresso", "XCTest", "Robolectric", "Testcontainers", "WireMock", "MockK", "nock", "MSW|mock service worker", "Pact", "Gatling", "Locust", "k6", "Artillery", "Stryker", "PIT|pitest", "Behave", "SpecFlow|reqnroll", "Robot Framework", "Karate", "REST Assured|rest-assured", "Newman", "Percy", "BackstopJS", "Applitools", "bats", "Pester", "Minitest", "Capybara", "Codeception", "Behat", "MSTest", "Moq", "Chromatic"],
      senior: ["Vitest", "Chai", "Jasmine", "Karma", "Testing Library|react testing library|rtl", "Enzyme", "Puppeteer", "SuperTest", "unittest", "Appium", "Mockito", "Sinon|sinon.js", "Cucumber", "RSpec", "PHPUnit", "NUnit", "xUnit.net|xunit", "TestNG", "JMeter|apache jmeter", "Postman", "Storybook"],
      junior: ["Cypress", "Playwright", "JUnit", "Mocha"],
      copy: ["Selenium"],
      hello: ["Jest", "pytest"]
    }
  },
  {
    id: "se-pkgmgr",
    theme: "software",
    prompt: "Name a package manager",
    strip: ["package", "manager"],
    tiers: {
      zero: "CPAN",
      root: ["CTAN|tlmgr", "Cabal", "opam", "Quicklisp", "LuaRocks", "Nimble", "Dub", "Hex", "Shards", "Leiningen", "Ivy", "sbt", "vcpkg", "Conan", "Spack", "Swift Package Manager|swiftpm|spm", "Carthage", "Mix", "Rebar3", "pub", "PEAR", "Bower", "JSR", "Mamba|micromamba", "Pixi", "PDM", "Hatch", "Pipenv", "pipx", "Nix", "Guix", "Portage|emerge", "pkgsrc", "xbps", "apk", "opkg", "zypper", "dpkg", "Scoop", "MacPorts", "yay", "Paket", "Krew"],
      senior: ["pnpm", "Composer", "NuGet", "CocoaPods", "Conda", "Poetry", "uv", "Bundler", "RubyGems|gem", "Go modules|go mod|go get", "Chocolatey|choco", "winget", "Pacman", "dnf", "yum", "rpm", "Snap", "Flatpak", "Helm", "Gradle", "Bun"],
      junior: ["Yarn", "Cargo", "Maven", "Homebrew|brew"],
      copy: ["apt|apt-get"],
      hello: ["npm", "pip"]
    }
  },
  {
    id: "se-cloud",
    theme: "software",
    prompt: "Name a cloud or hosting provider",
    tiers: {
      zero: "SoftLayer",
      root: ["Rackspace", "Linode", "Vultr", "Scaleway", "OVHcloud|ovh", "UpCloud", "Hetzner", "Contabo", "Civo", "Exoscale", "Infomaniak", "IONOS|1&1", "Combell", "Leaseweb", "Backblaze", "Wasabi", "Render", "Railway", "Fly.io", "Koyeb", "Glitch", "Replit", "PythonAnywhere", "Supabase", "Neon", "PlanetScale", "Upstash", "GitLab Pages", "Surge", "Tencent Cloud", "Huawei Cloud", "Yandex Cloud", "IBM Cloud|bluemix", "Alibaba Cloud|aliyun", "CoreWeave", "RunPod", "Paperspace", "Fastly", "Akamai", "WP Engine", "Kinsta", "SiteGround", "Bluehost", "HostGator", "Hostinger", "Namecheap", "DreamHost", "Strato"],
      senior: ["DigitalOcean|digital ocean", "Netlify", "Heroku", "Firebase", "Oracle Cloud|oci", "Cloudflare", "GitHub Pages", "GoDaddy"],
      junior: ["Vercel", "Google Cloud|gcp|google cloud platform"],
      copy: ["Microsoft Azure|azure"],
      hello: ["AWS|amazon web services"]
    }
  },
  {
    id: "se-paradigm",
    theme: "software",
    prompt: "Name a programming paradigm",
    strip: ["programming", "paradigm"],
    tiers: {
      zero: "Literate programming|literate",
      root: ["Aspect-oriented|aop", "Dataflow", "Flow-based|fbp", "Array programming|array", "Concatenative|stack-based", "Tacit|point-free", "Constraint programming|constraint", "Answer set|asp", "Agent-oriented", "Probabilistic", "Differentiable", "Genetic programming|genetic", "Prototype-based|prototypal", "Design by contract|contract", "Data-oriented|dod", "Entity component system|ecs", "Automata-based", "Rule-based", "Visual programming|block-based|visual", "Quantum programming|quantum"],
      senior: ["Reactive|functional reactive|frp", "Event-driven", "Logic|logic programming", "Actor model|actors", "Metaprogramming", "Generic programming|generics|generic", "Structured", "Concurrent", "Asynchronous|async"],
      junior: ["Declarative", "Imperative", "Procedural"],
      copy: ["Functional|fp"],
      hello: ["Object-oriented|oop|oo"]
    }
  },
  {
    id: "se-build",
    theme: "software",
    prompt: "Name a build tool or bundler",
    tiers: {
      zero: "SCons",
      root: ["Autotools|autoconf|automake", "Premake", "xmake", "Buck2|buck", "Pants", "Please", "Tup", "Redo", "Shake", "Rake", "Jake", "Brunch", "Browserify", "Snowpack", "WMR", "Farm", "Rolldown", "tsup", "unbuild", "Microbundle", "Rush", "Moon", "sbt", "Leiningen", "Cake", "FAKE", "Nuke", "xcodebuild", "Tuist", "Just|justfile", "Task|taskfile", "Earthly", "Dagger", "Nix", "Bun", "Closure Compiler", "Terser", "UglifyJS"],
      senior: ["Bazel", "Gulp", "Grunt", "Turborepo", "Nx", "SWC", "Ant|apache ant", "MSBuild", "Meson", "Ninja", "Turbopack", "Rspack", "Lerna"],
      junior: ["Maven", "Gradle", "CMake", "esbuild", "Rollup", "tsc|typescript compiler", "Babel", "Parcel", "Cargo"],
      copy: ["Make|makefile|gnu make"],
      hello: ["Webpack", "Vite"]
    }
  },
  {
    id: "se-container",
    theme: "software",
    prompt: "Name a container, virtualisation or orchestration tool",
    tiers: {
      zero: "chroot",
      root: ["LXC", "LXD|incus", "systemd-nspawn|nspawn", "FreeBSD jails|jails", "Solaris Zones|zones", "OpenVZ", "rkt", "CRI-O", "runc", "crun", "gVisor", "Kata Containers", "Firecracker", "Cloud Hypervisor", "containerd", "Buildah", "Skopeo", "Kaniko", "BuildKit", "ko", "Jib", "Buildpacks|cloud native buildpacks", "Mesos|apache mesos", "Marathon", "k0s", "MicroK8s", "kind", "Talos", "Kubespray", "kubeadm", "Kustomize", "Argo CD|argocd", "Flux", "Istio", "Linkerd", "Cilium", "Calico", "Knative", "Lima", "Colima", "OrbStack", "Rancher Desktop", "Podman Desktop", "Vagrant", "Packer", "QEMU", "KVM", "Xen", "Proxmox", "Hyper-V", "VMware ESXi|esxi|vsphere", "Parallels", "UTM", "WSL|windows subsystem for linux", "Multipass", "Distrobox", "devcontainers|dev containers"],
      senior: ["OpenShift", "Rancher", "Nomad", "Docker Swarm|swarm", "Helm", "k3s", "minikube", "AWS ECS|ecs", "EKS", "GKE", "AKS", "Fargate", "Cloud Run"],
      junior: ["Podman", "VirtualBox", "VMware Workstation|vmware", "Virtual machine|vm", "Docker Desktop"],
      copy: ["Docker Compose|compose"],
      hello: ["Docker", "Kubernetes|k8s|kube"]
    }
  },
  {
    id: "se-mq",
    theme: "software",
    prompt: "Name a message broker, queue or event streaming platform",
    tiers: {
      zero: "ZeroMQ|0mq|zmq",
      root: ["nanomsg", "NNG", "Artemis", "HornetQ", "Qpid", "IBM MQ|websphere mq|mqseries", "TIBCO EMS|tibco", "Solace", "RocketMQ", "Redpanda", "NSQ", "Beanstalkd", "Gearman", "Sidekiq", "Resque", "RQ", "BullMQ|bull", "Faktory", "Hangfire", "Oban", "Temporal", "Mosquitto", "EMQX", "HiveMQ", "VerneMQ", "Azure Event Hubs|event hubs", "Azure Event Grid|event grid", "Amazon EventBridge|eventbridge", "Amazon MQ", "Confluent", "Kafka Streams", "Apache Flink|flink", "Spark Streaming", "Apache Storm|storm", "Debezium", "Benthos|redpanda connect", "Chronicle Queue", "Aeron", "LMAX Disruptor|disruptor"],
      senior: ["ActiveMQ|apache activemq", "Apache Pulsar|pulsar", "Azure Service Bus|service bus", "Amazon Kinesis|kinesis", "Google Pub/Sub|pubsub", "Celery", "MQTT", "AMQP"],
      junior: ["NATS", "Amazon SQS|sqs", "Amazon SNS|sns"],
      copy: ["Redis|redis streams|redis pub/sub"],
      hello: ["Kafka|apache kafka", "RabbitMQ"]
    }
  },
  {
    id: "se-webserver",
    theme: "software",
    prompt: "Name a web server, reverse proxy or application server",
    tiers: {
      zero: "CERN httpd",
      root: ["NCSA HTTPd", "lighttpd", "Cherokee", "Hiawatha", "OpenLiteSpeed|litespeed", "H2O", "thttpd", "Mongoose", "Civetweb", "Undertow", "Netty", "WildFly|jboss", "GlassFish", "Payara", "WebLogic", "WebSphere", "TomEE", "Resin", "uWSGI", "Hypercorn", "Daphne", "Waitress", "Unicorn", "Passenger|phusion passenger", "Thin", "WEBrick", "FrankenPHP", "RoadRunner", "PHP-FPM|php fpm", "OpenResty", "Kong", "Tyk", "Squid", "Pingora", "Nginx Unit", "Apache Traffic Server|traffic server", "http.server|python -m http.server|simplehttpserver"],
      senior: ["HAProxy", "Traefik", "Gunicorn", "Jetty", "Envoy", "Varnish", "Kestrel", "Uvicorn", "Puma"],
      junior: ["IIS|internet information services", "Caddy", "Node.js|node", "Express"],
      copy: ["Tomcat|apache tomcat"],
      hello: ["Nginx|engine x", "Apache HTTP Server|apache|httpd"]
    }
  },
  {
    id: "se-format",
    theme: "software",
    prompt: "Name a data serialisation or config file format",
    strip: ["format"],
    tiers: {
      zero: "S-expressions|s-expression|sexp",
      root: ["EDN", "Dhall", "CUE", "Jsonnet", "Pkl", "KDL", "HOCON", "NestedText", "StrictYAML", "JSONC", "Hjson", "CBOR", "Smile", "Amazon Ion|ion", "UBJSON", "Bencode", "Cap'n Proto|capnproto", "FlatBuffers", "Thrift|apache thrift", "ORC", "Apache Arrow|arrow", "Feather", "HDF5", "NetCDF", "Pickle", "XDR", "ASN.1", "Java properties|.properties", "RON", "Bincode", "RDF", "Turtle", "JSON-LD", "GeoJSON", "TopoJSON", "KML", "GPX", "iCalendar|ics", "vCard", "Front matter"],
      senior: ["TSV", "MessagePack|msgpack", "BSON", "Avro|apache avro", "Parquet|apache parquet", "HCL", "JSON5", "NDJSON|json lines|jsonl", "plist|property list", "dotenv|.env"],
      junior: ["CSV", "TOML", "INI", "Protocol Buffers|protobuf"],
      copy: ["XML"],
      hello: ["JSON", "YAML|yml"]
    }
  },
  {
    id: "se-bigo",
    theme: "software",
    prompt: "Name a time complexity in Big-O notation",
    strip: ["time"],
    tiers: {
      zero: "O(alpha(n))|inverse ackermann|alpha n",
      root: ["O(log log n)|log log n", "O(n log log n)|n log log n", "O(n^1.5)|n to the 1.5|n^(3/2)", "O(n^2.81)|strassen", "O(sqrt n)|sqrt n|square root n|o(sqrt(n))", "O(n log^2 n)|n log squared n", "O(log-star n)|log star|iterated logarithm", "O(n^n)|n to the n", "O(2^(2^n))|double exponential", "O(n + m)|n plus m|v plus e|o(v+e)", "O(nm)|n times m|o(n*m)", "O(n^k)|polynomial", "Pseudo-polynomial|o(nw)"],
      senior: ["O(n factorial)|factorial|n factorial", "O(n^3)|cubic|n cubed", "O(2^n)|exponential|2 to the n"],
      junior: ["O(n log n)|linearithmic|n log n|nlogn", "O(n^2)|quadratic|n squared|n^2"],
      copy: ["O(log n)|logarithmic|log n"],
      hello: ["O(1)|constant|constant time", "O(n)|linear|linear time"]
    }
  },
  {
    id: "se-graph",
    theme: "software",
    prompt: "Name a graph algorithm",
    strip: ["algorithm", "algorithms"],
    tiers: {
      zero: "Stoer–Wagner|stoer wagner|stoer-wagner",
      root: ["Dinic's|dinic|dinitz", "Push–relabel|push relabel|preflow push", "Hopcroft–Karp|hopcroft karp", "Hungarian algorithm|hungarian|kuhn-munkres", "Edmonds' blossom|blossom", "Gabow's|gabow", "Hierholzer's|hierholzer", "Fleury's|fleury", "Borůvka's|boruvka", "Reverse-delete|reverse delete", "Christofides", "Karger's|karger", "Bron–Kerbosch|bron kerbosch", "Welsh–Powell|welsh powell", "DSatur", "Kahn's|kahn", "Yen's|yen", "Suurballe's|suurballe", "Chu–Liu/Edmonds|chu liu", "Brandes", "Girvan–Newman|girvan newman", "Louvain", "Leiden", "Label propagation", "HITS|hubs and authorities", "Jump point search|jps", "IDA*|iterative deepening a-star", "D* Lite", "Theta*", "Contraction hierarchies", "Iterative deepening DFS|iddfs", "Bidirectional search", "Held–Karp|held karp"],
      senior: ["Floyd–Warshall|floyd warshall", "PageRank", "Union-Find|disjoint set|union find", "Tarjan's|tarjan", "Kosaraju's|kosaraju", "Ford–Fulkerson|ford fulkerson", "Edmonds–Karp|edmonds karp", "Johnson's|johnson"],
      junior: ["Depth-first search|dfs|depth first search", "Kruskal's|kruskal", "Prim's|prim", "Bellman–Ford|bellman ford", "Topological sort|toposort|topological sorting"],
      copy: ["A-star (A*)|astar|a star"],
      hello: ["Dijkstra's|dijkstra", "Breadth-first search|bfs|breadth first search"]
    }
  },
  {
    id: "se-api",
    theme: "software",
    prompt: "Name an API style, protocol or spec",
    strip: ["api"],
    tiers: {
      zero: "HATEOAS",
      root: ["JSON:API|jsonapi", "OData", "Falcor", "tRPC", "Connect RPC", "Twirp", "Thrift", "JSON-RPC|jsonrpc", "XML-RPC|xmlrpc", "CORBA", "DCOM", "Java RMI|rmi", "WSDL", "RAML", "API Blueprint", "AsyncAPI", "Smithy", "TypeSpec", "HAL", "Siren", "JSON Schema", "Long polling", "WebSub|pubsubhubbub", "STOMP", "gRPC-Web", "WebTransport", "Model Context Protocol|mcp", "SCIM", "OpenID Connect|oidc", "Richardson Maturity Model|richardson"],
      senior: ["RPC|remote procedure call", "Fetch API|fetch", "Server-Sent Events|sse|eventsource", "MQTT"],
      junior: ["SOAP", "OpenAPI|swagger", "WebSocket|websockets", "Webhooks|webhook", "OAuth|oauth2"],
      copy: ["gRPC"],
      hello: ["REST|restful", "GraphQL"]
    }
  },
  {
    id: "se-mobile",
    theme: "software",
    prompt: "Name a mobile app framework or toolkit",
    strip: ["framework"],
    tiers: {
      zero: "Titanium|appcelerator titanium",
      root: ["PhoneGap", "Sencha Touch", "jQuery Mobile", "Onsen UI", "Framework7", "Tauri", "Kivy", "BeeWare", "Qt", "Uno Platform", "Avalonia", "Compose Multiplatform", "Skip", "Lynx", "Solar2D|corona sdk", "B4A|basic4android", "MIT App Inventor|app inventor", "Thunkable", "FlutterFlow", "Adalo", "Glide"],
      senior: ["Cordova|apache cordova", "NativeScript", "Capacitor", "UIKit", "Android SDK|android views"],
      junior: ["SwiftUI", "Jetpack Compose|compose", ".NET MAUI|maui", "Ionic", "Kotlin Multiplatform|kmp|kmm", "Expo"],
      copy: ["Xamarin"],
      hello: ["React Native|rn", "Flutter"]
    }
  },
  {
    id: "se-engine",
    theme: "software",
    prompt: "Name a game engine",
    strip: ["engine"],
    tiers: {
      zero: "SCUMM",
      root: ["id Tech|quake engine", "Build|build engine", "GoldSrc", "Source 2", "RAGE|rockstar advanced game engine", "Anvil", "Snowdrop", "Dunia", "Decima", "Fox Engine", "RE Engine", "Luminous", "Creation Engine|creation", "Gamebryo", "Lumberyard", "Open 3D Engine|o3de", "Torque|torque 3d", "Ogre|ogre3d", "Irrlicht", "Panda3D", "jMonkeyEngine|jmonkey", "Urho3D", "Stride|xenko", "Flax", "Bevy", "Fyrox", "Macroquad", "Raylib", "LÖVE|love2d", "Defold", "Cocos2d|cocos2d-x|cocos creator", "Phaser", "Babylon.js|babylonjs", "PlayCanvas", "Construct|construct 3", "Clickteam Fusion|multimedia fusion", "Ren'Py|renpy", "Twine", "PICO-8|pico8", "HaxeFlixel", "MonoGame", "XNA", "Adventure Game Studio|ags", "Bitsy", "PuzzleScript", "Ebitengine|ebiten", "Unigine", "Northlight", "Glacier"],
      senior: ["Frostbite", "Pygame", "Three.js|threejs"],
      junior: ["GameMaker|game maker studio|gamemaker studio", "RPG Maker", "Source|source engine", "CryEngine|cryengine", "Roblox Studio|roblox"],
      copy: ["Godot"],
      hello: ["Unity", "Unreal Engine|unreal|ue5|ue4"]
    }
  },
  {
    id: "se-ml",
    theme: "software",
    prompt: "Name a machine-learning or AI framework, library or tool",
    tiers: {
      zero: "Theano",
      root: ["Caffe", "Torch|lua torch", "CNTK|microsoft cognitive toolkit", "Chainer", "MXNet|apache mxnet", "PaddlePaddle", "DyNet", "Lasagne", "Weka", "RapidMiner", "KNIME", "H2O", "MLlib|spark mllib", "Vowpal Wabbit", "Flux.jl", "Burn", "Candle", "tinygrad", "MLX", "llama.cpp", "GGML", "vLLM", "TensorRT", "ONNX Runtime|onnx", "OpenVINO", "Apache TVM|tvm", "DeepSpeed", "Megatron-LM|megatron", "Horovod", "Ray", "Optuna", "Hyperopt", "Weights & Biases|wandb", "MLflow", "DVC", "Kubeflow", "Metaflow", "ZenML", "BentoML", "KServe", "Gradio", "Streamlit", "spaCy", "NLTK", "Gensim", "fastText", "AllenNLP", "OpenCV", "Detectron2", "YOLO|ultralytics", "MediaPipe", "timm", "LightGBM", "CatBoost", "Prophet", "statsmodels", "SHAP", "Stable Baselines3|stable baselines", "Gymnasium|openai gym|gym", "JAX", "Flax", "Optax", "Ollama", "LM Studio", "LlamaIndex", "DSPy", "Haystack", "Semantic Kernel", "AutoGen", "CrewAI", "LangGraph", "Diffusers", "PEFT", "TRL", "Unsloth", "bitsandbytes", "safetensors"],
      senior: ["Keras", "XGBoost", "Hugging Face Transformers|transformers|hugging face", "LangChain", "fast.ai|fastai", "PyTorch Lightning|lightning", "Jupyter|jupyter notebook", "Pandas", "NumPy"],
      junior: ["scikit-learn|sklearn", "TensorFlow"],
      copy: ["PyTorch"],
      hello: ["ChatGPT|openai", "Claude"]
    }
  }
];
