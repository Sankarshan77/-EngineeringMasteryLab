/**
 * Step-by-step definitions for the 10 Interactive Visual Learning Engine modules.
 *
 * Why data-driven steps:
 * Having a clean step array for each visualization lets our player support
 * Play, Pause, Reset, Previous Step, Next Step, and Speed Control uniformly.
 */

export interface VisualizationNodeState {
  id: string;
  label: string;
  detail: string;
  active?: boolean;
  highlightColor?: "indigo" | "emerald" | "amber" | "rose";
}

export interface VisualizationStep {
  title: string;
  explanation: string;
  nativeCommandOrCode: string;
  nodes: VisualizationNodeState[];
  packetLabel?: string;
  packetFromIndex?: number;
  packetToIndex?: number;
}

export interface VisualizationSpec {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  steps: VisualizationStep[];
}

export const VISUALIZATIONS: VisualizationSpec[] = [
  {
    id: "redis-engine",
    title: "Redis In-Memory Store, Atomic INCR & TTL",
    subtitle: "Watch how Redis stores keys in RAM, increments atomically, and expires keys.",
    category: "Databases",
    steps: [
      {
        title: "1. Client sends SET user:101 \"Sankarshan\"",
        explanation:
          "The client sends a RESP command over TCP port 6379. Redis hashes 'user:101' into its RAM dictionary in O(1) time.",
        nativeCommandOrCode: 'SET user:101 "Sankarshan"',
        packetLabel: "SET user:101",
        packetFromIndex: 0,
        packetToIndex: 1,
        nodes: [
          { id: "client", label: "App / CLI", detail: "Sending SET", active: true, highlightColor: "indigo" },
          { id: "loop", label: "Single-Threaded Loop", detail: "Hashing key O(1)", active: true, highlightColor: "emerald" },
          { id: "ram", label: "RAM Hash Table", detail: 'user:101 -> "Sankarshan" (TTL: -1)' },
        ],
      },
      {
        title: "2. Atomic INCR on Rate-Limit Counter",
        explanation:
          "Two concurrent requests arrive, but Redis runs one command at a time on its single-threaded event loop — zero race conditions.",
        nativeCommandOrCode: "INCR api:req:101  ->  (integer) 1",
        packetLabel: "INCR api:req:101",
        packetFromIndex: 0,
        packetToIndex: 2,
        nodes: [
          { id: "client", label: "App / CLI", detail: "2 concurrent reqs", active: true, highlightColor: "indigo" },
          { id: "loop", label: "Single-Threaded Loop", detail: "Atomic execution", active: true, highlightColor: "emerald" },
          { id: "ram", label: "RAM Hash Table", detail: 'api:req:101 -> "1" (TTL: -1)', active: true, highlightColor: "emerald" },
        ],
      },
      {
        title: "3. EXPIRE attaches a 60s TTL",
        explanation:
          "EXPIRE attaches a Unix expiration timestamp to the key in Redis's secondary expires dictionary.",
        nativeCommandOrCode: "EXPIRE api:req:101 60  ->  TTL: 59s",
        packetLabel: "EXPIRE 60s",
        packetFromIndex: 1,
        packetToIndex: 2,
        nodes: [
          { id: "client", label: "App / CLI", detail: "Waiting" },
          { id: "loop", label: "Single-Threaded Loop", detail: "Setting expiry", active: true, highlightColor: "amber" },
          { id: "ram", label: "RAM Hash Table", detail: 'api:req:101 -> "1" (TTL: 59s)', active: true, highlightColor: "amber" },
        ],
      },
      {
        title: "4. TTL reaches 0 -> Key Evicted",
        explanation:
          "Once 60 seconds pass, Redis removes the expired key (lazily on next GET or via periodic sampling) and returns (nil).",
        nativeCommandOrCode: "GET api:req:101  ->  (nil)",
        packetLabel: "Expired -> (nil)",
        packetFromIndex: 2,
        packetToIndex: 0,
        nodes: [
          { id: "client", label: "App / CLI", detail: "Receives (nil)", active: true, highlightColor: "rose" },
          { id: "loop", label: "Single-Threaded Loop", detail: "Lazy expiration" },
          { id: "ram", label: "RAM Hash Table", detail: "api:req:101 [DELETED]", active: true, highlightColor: "rose" },
        ],
      },
    ],
  },
  {
    id: "java-memory",
    title: "Java Stack, Heap & Garbage Collection",
    subtitle: "See how method frames, object references, and GC work inside the JVM.",
    category: "Programming Languages",
    steps: [
      {
        title: "1. main() pushes Stack Frame",
        explanation:
          "The JVM creates a Stack Frame for `main()`. Local primitive `int count = 5` is stored directly inside the Stack Frame.",
        nativeCommandOrCode: "int count = 5;",
        nodes: [
          { id: "stack", label: "Thread Stack", detail: "main(): count = 5", active: true, highlightColor: "indigo" },
          { id: "heap", label: "Shared Heap", detail: "(empty)" },
          { id: "gc", label: "Garbage Collector", detail: "Idle" },
        ],
      },
      {
        title: "2. new User(\"Sankarshan\") allocates on Heap",
        explanation:
          "The `User` object is allocated on the Heap. The Stack variable `u` only holds a memory reference pointing to that Heap object.",
        nativeCommandOrCode: 'User u = new User("Sankarshan");',
        packetLabel: "ref -> Heap",
        packetFromIndex: 0,
        packetToIndex: 1,
        nodes: [
          { id: "stack", label: "Thread Stack", detail: "main(): u -> @0x4A10", active: true, highlightColor: "indigo" },
          { id: "heap", label: "Shared Heap", detail: '@0x4A10: User("Sankarshan") [REACHABLE]', active: true, highlightColor: "emerald" },
          { id: "gc", label: "Garbage Collector", detail: "Monitoring" },
        ],
      },
      {
        title: "3. Reference set to null -> Unreachable",
        explanation:
          "When `u = null` (or the method returns and pops its Stack Frame), no reference points to `@0x4A10`. It is now eligible for GC.",
        nativeCommandOrCode: "u = null;",
        nodes: [
          { id: "stack", label: "Thread Stack", detail: "main(): u = null", active: true, highlightColor: "amber" },
          { id: "heap", label: "Shared Heap", detail: '@0x4A10: User("Sankarshan") [UNREACHABLE]', active: true, highlightColor: "amber" },
          { id: "gc", label: "Garbage Collector", detail: "Marking unreachable objects", active: true, highlightColor: "amber" },
        ],
      },
      {
        title: "4. Garbage Collector Sweeps Heap",
        explanation:
          "The GC reclaims `@0x4A10` so new objects can reuse that Heap memory without manual `free()` calls.",
        nativeCommandOrCode: "// GC reclaimed @0x4A10 automatically",
        packetLabel: "Sweep @0x4A10",
        packetFromIndex: 2,
        packetToIndex: 1,
        nodes: [
          { id: "stack", label: "Thread Stack", detail: "main(): u = null" },
          { id: "heap", label: "Shared Heap", detail: "[FREED] Ready for new allocations", active: true, highlightColor: "emerald" },
          { id: "gc", label: "Garbage Collector", detail: "Sweep complete", active: true, highlightColor: "emerald" },
        ],
      },
    ],
  },
  {
    id: "js-event-loop",
    title: "JavaScript Event Loop, Microtasks & Callbacks",
    subtitle: "Trace why Promise.then() always runs before setTimeout(fn, 0).",
    category: "Programming Languages",
    steps: [
      {
        title: "1. Synchronous console.log runs on Call Stack",
        explanation:
          "JavaScript pushes `console.log('1. Sync')` onto the single Call Stack and executes it immediately.",
        nativeCommandOrCode: 'console.log("1. Sync");',
        nodes: [
          { id: "stack", label: "Call Stack", detail: 'console.log("1. Sync")', active: true, highlightColor: "indigo" },
          { id: "webapi", label: "Web APIs", detail: "Idle" },
          { id: "micro", label: "Microtask Queue", detail: "(empty)" },
          { id: "macro", label: "Callback Queue", detail: "(empty)" },
        ],
      },
      {
        title: "2. setTimeout & Promise scheduled",
        explanation:
          "`setTimeout(cb, 0)` registers a timer in Web APIs which queues `cb` into the Callback Queue. `Promise.resolve().then(p)` queues `p` into the higher-priority Microtask Queue.",
        nativeCommandOrCode: "setTimeout(cb, 0); Promise.resolve().then(p);",
        packetLabel: "Queue tasks",
        packetFromIndex: 1,
        packetToIndex: 2,
        nodes: [
          { id: "stack", label: "Call Stack", detail: "(empty)" },
          { id: "webapi", label: "Web APIs", detail: "Timer 0ms finished", active: true, highlightColor: "amber" },
          { id: "micro", label: "Microtask Queue", detail: "[Promise.then]", active: true, highlightColor: "emerald" },
          { id: "macro", label: "Callback Queue", detail: "[setTimeout cb]", active: true, highlightColor: "amber" },
        ],
      },
      {
        title: "3. Event Loop Drains Microtask Queue First",
        explanation:
          "Because the Call Stack is empty, the Event Loop checks Microtasks FIRST and pushes `Promise.then` onto the Call Stack.",
        nativeCommandOrCode: '-> Output: "3. Microtask (Promise)"',
        packetLabel: "Microtask -> Stack",
        packetFromIndex: 2,
        packetToIndex: 0,
        nodes: [
          { id: "stack", label: "Call Stack", detail: "Running Promise.then()", active: true, highlightColor: "emerald" },
          { id: "webapi", label: "Web APIs", detail: "Idle" },
          { id: "micro", label: "Microtask Queue", detail: "(drained)" },
          { id: "macro", label: "Callback Queue", detail: "[setTimeout cb] waiting" },
        ],
      },
      {
        title: "4. Event Loop Picks One Macrotask",
        explanation:
          "Only after all Microtasks finish does the Event Loop move `setTimeout cb` from the Callback Queue onto the Call Stack.",
        nativeCommandOrCode: '-> Output: "4. Macrotask (setTimeout)"',
        packetLabel: "Macrotask -> Stack",
        packetFromIndex: 3,
        packetToIndex: 0,
        nodes: [
          { id: "stack", label: "Call Stack", detail: "Running setTimeout cb()", active: true, highlightColor: "indigo" },
          { id: "webapi", label: "Web APIs", detail: "Idle" },
          { id: "micro", label: "Microtask Queue", detail: "(empty)" },
          { id: "macro", label: "Callback Queue", detail: "(empty)" },
        ],
      },
    ],
  },
  {
    id: "http-lifecycle",
    title: "HTTP Request End-to-End Lifecycle",
    subtitle: "Follow a request from Browser -> DNS -> TCP/TLS -> Nginx -> Backend -> DB.",
    category: "Backend",
    steps: [
      {
        title: "1. Browser Resolves Domain via DNS",
        explanation: "The browser asks DNS for the IP address of `api.masterylab.dev`.",
        nativeCommandOrCode: "DNS Query: api.masterylab.dev -> 54.210.12.8",
        packetLabel: "DNS Lookup",
        packetFromIndex: 0,
        packetToIndex: 1,
        nodes: [
          { id: "browser", label: "Browser", detail: "Preparing GET /api/topics", active: true, highlightColor: "indigo" },
          { id: "dns", label: "DNS + TCP/TLS", detail: "54.210.12.8 + TLS 1.3", active: true, highlightColor: "emerald" },
          { id: "nginx", label: "Nginx Proxy", detail: "Listening :443" },
          { id: "api", label: "FastAPI + DB", detail: "Ready" },
        ],
      },
      {
        title: "2. Nginx Terminates TLS & Reverse-Proxies",
        explanation: "Nginx decrypts HTTPS, adds `X-Real-IP`, and forwards HTTP to the backend.",
        nativeCommandOrCode: "proxy_pass http://127.0.0.1:8000;",
        packetLabel: "HTTPS -> HTTP",
        packetFromIndex: 2,
        packetToIndex: 3,
        nodes: [
          { id: "browser", label: "Browser", detail: "Waiting for response" },
          { id: "dns", label: "DNS + TCP/TLS", detail: "Encrypted tunnel open" },
          { id: "nginx", label: "Nginx Proxy", detail: "TLS terminated", active: true, highlightColor: "amber" },
          { id: "api", label: "FastAPI + DB", detail: "Validating JWT & querying SQL", active: true, highlightColor: "indigo" },
        ],
      },
      {
        title: "3. Backend Queries DB & Returns 200 OK JSON",
        explanation: "FastAPI executes the indexed SQL query, serializes Pydantic JSON, and returns 200 OK back through Nginx to the browser.",
        nativeCommandOrCode: "HTTP/2 200 OK  Content-Type: application/json",
        packetLabel: "200 OK JSON",
        packetFromIndex: 3,
        packetToIndex: 0,
        nodes: [
          { id: "browser", label: "Browser", detail: "Renders React UI!", active: true, highlightColor: "emerald" },
          { id: "dns", label: "DNS + TCP/TLS", detail: "Keep-Alive open" },
          { id: "nginx", label: "Nginx Proxy", detail: "Forwarded 200 OK" },
          { id: "api", label: "FastAPI + DB", detail: "Query: 1.8ms" },
        ],
      },
    ],
  },
  {
    id: "docker-lifecycle",
    title: "Docker Build, Image Layers & Container Execution",
    subtitle: "Understand Client -> Daemon -> Image Layers -> Container + Volume.",
    category: "DevOps & Cloud",
    steps: [
      {
        title: "1. Docker Client sends build to Daemon",
        explanation: "`docker build` sends the Dockerfile and build context to the background Docker Daemon (`dockerd`).",
        nativeCommandOrCode: "docker build -t mastery-api:v1 .",
        packetLabel: "Build Context",
        packetFromIndex: 0,
        packetToIndex: 1,
        nodes: [
          { id: "cli", label: "Docker CLI", detail: "docker build", active: true, highlightColor: "indigo" },
          { id: "daemon", label: "Docker Daemon", detail: "Building cached layers", active: true, highlightColor: "amber" },
          { id: "image", label: "Read-Only Image", detail: "Python + deps + app" },
          { id: "container", label: "Running Container", detail: "Not started yet" },
        ],
      },
      {
        title: "2. Daemon creates Container + Mounts Volume",
        explanation: "`docker run` creates an isolated Linux namespace/cgroup container from the image and attaches a persistent Volume.",
        nativeCommandOrCode: "docker run -d -p 8000:8000 -v dbdata:/data mastery-api:v1",
        packetLabel: "Spawn Container",
        packetFromIndex: 2,
        packetToIndex: 3,
        nodes: [
          { id: "cli", label: "Docker CLI", detail: "Container ID returned" },
          { id: "daemon", label: "Docker Daemon", detail: "Managing namespaces" },
          { id: "image", label: "Read-Only Image", detail: "mastery-api:v1 (shared)", active: true, highlightColor: "indigo" },
          { id: "container", label: "Running Container", detail: "PID 1: uvicorn + /data Volume", active: true, highlightColor: "emerald" },
        ],
      },
    ],
  },
  {
    id: "btree-index",
    title: "Full Table Scan O(n) vs B-Tree Index O(log n)",
    subtitle: "Compare scanning every row vs jumping straight to the target page.",
    category: "Databases",
    steps: [
      {
        title: "1. Without Index: Full Table Scan O(n)",
        explanation: "The database must read Row 1, Row 2, Row 3... all the way to Row 1,000,000 to check `email`.",
        nativeCommandOrCode: "SELECT * FROM users WHERE email = 'priya@example.com'; -- 1M rows scanned",
        nodes: [
          { id: "query", label: "SQL Query", detail: "WHERE email = 'priya@...'", active: true, highlightColor: "rose" },
          { id: "scan", label: "Seq Scan", detail: "Checked 1,000,000 rows (slow!)", active: true, highlightColor: "rose" },
          { id: "btree", label: "B-Tree Index", detail: "Not created yet" },
        ],
      },
      {
        title: "2. With B-Tree Index: Root -> Branch -> Leaf O(log n)",
        explanation: "After `CREATE INDEX`, the database checks Root -> Branch -> Leaf in 3 hops and jumps directly to Row #3.",
        nativeCommandOrCode: "CREATE INDEX idx_users_email ON users(email); -- 3 tree hops!",
        packetLabel: "3 Tree Hops",
        packetFromIndex: 0,
        packetToIndex: 2,
        nodes: [
          { id: "query", label: "SQL Query", detail: "Uses idx_users_email", active: true, highlightColor: "emerald" },
          { id: "scan", label: "Table Heap", detail: "Reads ONLY 1 matching page", active: true, highlightColor: "emerald" },
          { id: "btree", label: "B-Tree Index", detail: "Root -> [m..z] -> priya@ -> Row #3", active: true, highlightColor: "emerald" },
        ],
      },
    ],
  },
  {
    id: "auth-jwt-flow",
    title: "Authentication & JWT Verification Flow",
    subtitle: "Trace Login -> bcrypt verify -> JWT issue -> Protected Resource.",
    category: "Security",
    steps: [
      {
        title: "1. Login & bcrypt Password Verification",
        explanation: "User sends email + password over HTTPS. Backend compares password against the salted bcrypt hash in DB.",
        nativeCommandOrCode: "bcrypt.verify(plain_password, user.password_hash) -> True",
        packetLabel: "POST /login",
        packetFromIndex: 0,
        packetToIndex: 1,
        nodes: [
          { id: "user", label: "Client", detail: "Sends credentials", active: true, highlightColor: "indigo" },
          { id: "auth", label: "Auth Service", detail: "Verifying bcrypt hash", active: true, highlightColor: "amber" },
          { id: "api", label: "Protected API", detail: "Waiting" },
        ],
      },
      {
        title: "2. Server Signs Short-Lived JWT",
        explanation: "Auth service signs `{sub: '101', role: 'student', exp: +15m}` with `HS256` secret and returns the token.",
        nativeCommandOrCode: "Authorization: Bearer eyJhbGciOi...",
        packetLabel: "Signed JWT",
        packetFromIndex: 1,
        packetToIndex: 0,
        nodes: [
          { id: "user", label: "Client", detail: "Stores token", active: true, highlightColor: "emerald" },
          { id: "auth", label: "Auth Service", detail: "Signed with SECRET_KEY", active: true, highlightColor: "emerald" },
          { id: "api", label: "Protected API", detail: "Has same SECRET_KEY" },
        ],
      },
      {
        title: "3. Stateless Verification on Protected Endpoint",
        explanation: "Client sends `Authorization: Bearer <jwt>`. Protected API verifies the signature in memory with zero DB lookup.",
        nativeCommandOrCode: "jwt.decode(token, SECRET_KEY) -> 200 OK",
        packetLabel: "Bearer JWT",
        packetFromIndex: 0,
        packetToIndex: 2,
        nodes: [
          { id: "user", label: "Client", detail: "Receives protected data" },
          { id: "auth", label: "Auth Service", detail: "Not even called!" },
          { id: "api", label: "Protected API", detail: "Signature valid -> 200 OK", active: true, highlightColor: "emerald" },
        ],
      },
    ],
  },
  {
    id: "load-balancer",
    title: "Load Balancing & Failover Routing",
    subtitle: "See Round-Robin distribution and automatic failover when a server goes down.",
    category: "DevOps & Cloud",
    steps: [
      {
        title: "1. Request #1 -> Server A (Round-Robin)",
        explanation: "Load balancer receives Request #1 and routes it to healthy Server A.",
        nativeCommandOrCode: "upstream backend { server app-1; server app-2; }",
        packetLabel: "Req #1 -> App-1",
        packetFromIndex: 0,
        packetToIndex: 1,
        nodes: [
          { id: "lb", label: "Load Balancer", detail: "Round-Robin index = 0", active: true, highlightColor: "indigo" },
          { id: "s1", label: "Server App-1", detail: "Handling Req #1 (Healthy)", active: true, highlightColor: "emerald" },
          { id: "s2", label: "Server App-2", detail: "Idle (Healthy)" },
        ],
      },
      {
        title: "2. Request #2 -> Server B",
        explanation: "Next request goes to Server B, spreading CPU load evenly.",
        nativeCommandOrCode: "upstream backend -> next peer: app-2",
        packetLabel: "Req #2 -> App-2",
        packetFromIndex: 0,
        packetToIndex: 2,
        nodes: [
          { id: "lb", label: "Load Balancer", detail: "Round-Robin index = 1", active: true, highlightColor: "indigo" },
          { id: "s1", label: "Server App-1", detail: "Healthy" },
          { id: "s2", label: "Server App-2", detail: "Handling Req #2 (Healthy)", active: true, highlightColor: "emerald" },
        ],
      },
      {
        title: "3. App-1 Crashes -> Health Check Reroutes All Traffic",
        explanation: "App-1 fails its `/health` check. Load balancer removes it from rotation and routes 100% of traffic to App-2.",
        nativeCommandOrCode: "GET /health on app-1 -> Connection Refused -> Marked DOWN",
        packetLabel: "Failover -> App-2",
        packetFromIndex: 0,
        packetToIndex: 2,
        nodes: [
          { id: "lb", label: "Load Balancer", detail: "Failover active", active: true, highlightColor: "amber" },
          { id: "s1", label: "Server App-1", detail: "DOWN (Excluded)", active: true, highlightColor: "rose" },
          { id: "s2", label: "Server App-2", detail: "Serving 100% traffic", active: true, highlightColor: "emerald" },
        ],
      },
    ],
  },
  {
    id: "tcp-handshake",
    title: "TCP 3-Way Handshake (SYN, SYN-ACK, ACK)",
    subtitle: "How two computers agree on sequence numbers before sending HTTP bytes.",
    category: "CS Fundamentals",
    steps: [
      {
        title: "1. Client sends SYN",
        explanation: "Client picks an initial sequence number (seq=100) and sends SYN to Server port 443.",
        nativeCommandOrCode: "Client -> Server: [SYN] seq=100",
        packetLabel: "SYN (seq=100)",
        packetFromIndex: 0,
        packetToIndex: 1,
        nodes: [
          { id: "client", label: "Client", detail: "SYN_SENT", active: true, highlightColor: "indigo" },
          { id: "server", label: "Server :443", detail: "LISTEN" },
        ],
      },
      {
        title: "2. Server replies SYN-ACK",
        explanation: "Server acknowledges client's seq (ack=101) and sends its own sequence number (seq=300).",
        nativeCommandOrCode: "Server -> Client: [SYN, ACK] seq=300 ack=101",
        packetLabel: "SYN-ACK (seq=300, ack=101)",
        packetFromIndex: 1,
        packetToIndex: 0,
        nodes: [
          { id: "client", label: "Client", detail: "SYN_SENT" },
          { id: "server", label: "Server :443", detail: "SYN_RCVD", active: true, highlightColor: "amber" },
        ],
      },
      {
        title: "3. Client sends ACK -> Connection ESTABLISHED",
        explanation: "Client acknowledges server's seq (ack=301). Both sides are now ESTABLISHED and ready for TLS + HTTP!",
        nativeCommandOrCode: "Client -> Server: [ACK] seq=101 ack=301 -> ESTABLISHED",
        packetLabel: "ACK (ack=301)",
        packetFromIndex: 0,
        packetToIndex: 1,
        nodes: [
          { id: "client", label: "Client", detail: "ESTABLISHED", active: true, highlightColor: "emerald" },
          { id: "server", label: "Server :443", detail: "ESTABLISHED", active: true, highlightColor: "emerald" },
        ],
      },
    ],
  },
  {
    id: "react-agent",
    title: "ReAct AI Agent (Thought -> Action -> Observation)",
    subtitle: "Watch how an LLM agent uses tools iteratively to answer a live question.",
    category: "AI & Agents",
    steps: [
      {
        title: "1. Thought: Agent plans what data it needs",
        explanation: "User asks: 'How many keys are in Redis?' The LLM realizes it cannot guess and needs the `redis_keys` tool.",
        nativeCommandOrCode: 'Thought: "I need to inspect live Redis keys using a tool."',
        nodes: [
          { id: "llm", label: "LLM Brain", detail: "Reasoning (Thought)", active: true, highlightColor: "indigo" },
          { id: "runtime", label: "Agent Runtime", detail: "Waiting" },
          { id: "tool", label: "Redis Tool", detail: "Idle" },
        ],
      },
      {
        title: "2. Action: Emit Structured Tool Call",
        explanation: "LLM outputs JSON requesting `redis_cli(command='KEYS *')`. Host runtime validates and executes it.",
        nativeCommandOrCode: 'Action: {"tool": "redis_cli", "args": {"command": "KEYS *"}}',
        packetLabel: "Tool Call",
        packetFromIndex: 0,
        packetToIndex: 2,
        nodes: [
          { id: "llm", label: "LLM Brain", detail: "Paused for tool" },
          { id: "runtime", label: "Agent Runtime", detail: "Executing safely", active: true, highlightColor: "amber" },
          { id: "tool", label: "Redis Tool", detail: "Running KEYS *", active: true, highlightColor: "amber" },
        ],
      },
      {
        title: "3. Observation -> Final Answer",
        explanation: "Runtime feeds Observation (`3 keys found`) back into the prompt. LLM now gives an accurate, grounded Final Answer.",
        nativeCommandOrCode: 'Observation: ["user:101", "api:req", "session:abc"] -> Final Answer: "3 keys."',
        packetLabel: "Observation",
        packetFromIndex: 2,
        packetToIndex: 0,
        nodes: [
          { id: "llm", label: "LLM Brain", detail: "Final Answer ready!", active: true, highlightColor: "emerald" },
          { id: "runtime", label: "Agent Runtime", detail: "Appended observation" },
          { id: "tool", label: "Redis Tool", detail: "Done" },
        ],
      },
    ],
  },
];
