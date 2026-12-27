export interface SystemComponentNode {
  id: string;
  name: string;
  role: string;
  handles: string;
  ifItFails: string;
  canFailover: boolean;
}

export interface SystemDesignBlueprint {
  id: string;
  title: string;
  summary: string;
  functionalRequirements: string[];
  nonFunctionalRequirements: string[];
  components: SystemComponentNode[];
  apis: string[];
  dbSchema: string;
  requestFlow: string[];
  scalingAndBottlenecks: string;
  securityNotes: string;
  tradeOffs: string;
}

export const SYSTEM_DESIGN_CONCEPTS = [
  { name: "Client-Server", desc: "Clients request resources; servers process and return responses over HTTP/TCP." },
  { name: "Monolith vs Microservices", desc: "Monolith deploys one unified codebase (great for startups); Microservices split by domain for independent scaling." },
  { name: "API Gateway & Reverse Proxy", desc: "Single entry point handling TLS, rate limiting, auth, and routing to backend services." },
  { name: "Load Balancer", desc: "Distributes traffic across healthy servers (Round-Robin, Least Connections) to prevent overload." },
  { name: "Caching (Redis)", desc: "Stores hot reads in RAM to cut DB load by 80-95% and drop latency to sub-millisecond." },
  { name: "DB Replication & Sharding", desc: "Replication copies data to read replicas for scale/HA; Sharding splits rows across servers by key." },
  { name: "Message Queues", desc: "Decouples slow work (emails, video encoding) asynchronously via Kafka/RabbitMQ/Celery." },
  { name: "Horizontal vs Vertical Scaling", desc: "Vertical = bigger machine (CPU/RAM limit); Horizontal = more machines behind a Load Balancer." },
  { name: "Stateless vs Stateful", desc: "Stateless APIs store no user session in RAM, allowing any server to handle any request." },
  { name: "CAP Theorem", desc: "During a Network Partition (P), a distributed DB must choose Consistency (CP) or Availability (AP)." },
];

export const SYSTEM_DESIGN_BLUEPRINTS: SystemDesignBlueprint[] = [
  {
    id: "url-shortener",
    title: "1. URL Shortener (bit.ly)",
    summary: "Convert long URLs into 7-character short links and redirect millions of clicks fast.",
    functionalRequirements: [
      "POST /shorten creates a unique short code for a long URL.",
      "GET /{code} redirects (HTTP 301/302) to the original URL.",
    ],
    nonFunctionalRequirements: ["Read-heavy (100:1 read/write ratio)", "< 20ms redirect latency", "High availability"],
    components: [
      { id: "lb", name: "Load Balancer", role: "Routes GET/POST traffic", handles: "10,000+ req/s", ifItFails: "Use active-passive DNS failover.", canFailover: true },
      { id: "api", name: "Stateless API", role: "Generates Base62 short codes", handles: "Encode/Decode", ifItFails: "Other API instances handle traffic.", canFailover: true },
      { id: "redis", name: "Redis Cache", role: "Caches hot short_code -> long_url", handles: "90% of redirects", ifItFails: "Traffic falls back to DB (higher latency, system stays up).", canFailover: true },
      { id: "db", name: "PostgreSQL", role: "Durable mapping storage", handles: "Source of truth", ifItFails: "Read replicas serve redirects; writes pause until primary recovers.", canFailover: false },
    ],
    apis: ["POST /api/shorten { long_url } -> { short_url }", "GET /{short_code} -> 302 Location: long_url"],
    dbSchema: "urls(id BIGINT PK, short_code VARCHAR(10) UNIQUE INDEX, long_url TEXT, created_at TIMESTAMP)",
    requestFlow: [
      "User clicks short.ly/aB3x9",
      "Load Balancer forwards to Stateless API",
      "API checks Redis cache -> if HIT, return 302 immediately",
      "If MISS, query PostgreSQL by indexed short_code, populate Redis with TTL, return 302",
    ],
    scalingAndBottlenecks: "Reads dominate, so Redis caching + DB read replicas solve 99% of bottlenecks.",
    securityNotes: "Validate URLs to block `javascript:` XSS links; rate-limit POST /shorten.",
    tradeOffs: "301 (Permanent) caches in browser (less analytics); 302 (Temporary) hits your server for click analytics.",
  },
  {
    id: "chat-app",
    title: "2. Real-Time Chat Application",
    summary: "Deliver instant 1-to-1 and group messages with online presence.",
    functionalRequirements: ["Send/receive messages in real time", "Persist chat history", "Online/offline status"],
    nonFunctionalRequirements: ["Low latency (< 100ms)", "Ordered message delivery", "No lost messages"],
    components: [
      { id: "ws", name: "WebSocket Gateway", role: "Maintains persistent TCP connections", handles: "Bi-directional frames", ifItFails: "Clients auto-reconnect to another WS server.", canFailover: true },
      { id: "pubsub", name: "Redis Pub/Sub", role: "Routes messages across WS servers", handles: "Cross-node fanout", ifItFails: "Users on different WS servers cannot reach each other.", canFailover: false },
      { id: "db", name: "Message Store (Postgres/Cassandra)", role: "Stores immutable chat history", handles: "Append-heavy writes", ifItFails: "Live chat works briefly, history fails to load.", canFailover: false },
    ],
    apis: ["WS /ws/chat?token=jwt", "GET /api/rooms/{id}/messages?cursor=..."],
    dbSchema: "messages(id BIGINT PK, room_id INT INDEX, sender_id INT, body TEXT, created_at TIMESTAMP)",
    requestFlow: [
      "Alice & Bob open WebSocket connections to WS-1 and WS-2",
      "Alice sends message -> WS-1 saves to DB and publishes to Redis Pub/Sub channel room:42",
      "WS-2 is subscribed to room:42 and pushes the message to Bob instantly",
    ],
    scalingAndBottlenecks: "WebSockets are stateful connections; use Redis Pub/Sub or Kafka so any WS node can message any user.",
    securityNotes: "Authenticate JWT during WebSocket handshake; verify user belongs to room_id.",
    tradeOffs: "WebSockets beat HTTP polling for latency, but require sticky/stateful connection management.",
  },
  {
    id: "file-storage",
    title: "3. File Storage System (Google Drive / S3)",
    summary: "Upload, store, and share large files reliably without overloading API servers.",
    functionalRequirements: ["Upload/download files", "Shareable links", "File metadata & folders"],
    nonFunctionalRequirements: ["Durability (99.9999999%)", "Large file support via chunking"],
    components: [
      { id: "api", name: "Metadata API", role: "Issues S3 Presigned URLs", handles: "Auth & permissions", ifItFails: "No new uploads/downloads.", canFailover: true },
      { id: "s3", name: "Object Storage (S3)", role: "Stores raw file bytes", handles: "Direct client uploads", ifItFails: "Files unavailable.", canFailover: false },
      { id: "db", name: "PostgreSQL", role: "Stores file names, owners, S3 keys", handles: "Metadata queries", ifItFails: "Cannot list folders.", canFailover: false },
    ],
    apis: ["POST /api/files/presign -> { upload_url, file_key }", "GET /api/files/{id}/download"],
    dbSchema: "files(id UUID PK, owner_id INT, filename TEXT, s3_key TEXT, size_bytes BIGINT)",
    requestFlow: [
      "Client asks API for a Presigned S3 URL",
      "Client uploads file bytes DIRECTLY to S3 (API never buffers 500MB in RAM!)",
      "Client notifies API to mark file metadata 'ready' in PostgreSQL",
    ],
    scalingAndBottlenecks: "Never proxy large file bytes through your backend API — use S3 Presigned URLs.",
    securityNotes: "Short-lived presigned URLs (5 min), MIME type checks, private S3 buckets.",
    tradeOffs: "Direct-to-S3 saves backend bandwidth, at the cost of a 2-step upload flow.",
  },
  {
    id: "ecommerce-app",
    title: "4. E-Commerce Application",
    summary: "Browse products fast, manage carts, and process orders without overselling inventory.",
    functionalRequirements: ["Product search", "Shopping cart", "Atomic checkout & payment"],
    nonFunctionalRequirements: ["Strong consistency on inventory", "Fast catalog reads"],
    components: [
      { id: "cache", name: "Redis", role: "Caches product catalog & carts", handles: "High read traffic", ifItFails: "Falls back to DB.", canFailover: true },
      { id: "db", name: "PostgreSQL", role: "ACID inventory & orders", handles: "Row-level locking", ifItFails: "Checkout pauses.", canFailover: false },
      { id: "queue", name: "Message Queue (Celery/Kafka)", role: "Sends order confirmation emails", handles: "Async background jobs", ifItFails: "Orders still succeed; emails are delayed.", canFailover: true },
    ],
    apis: ["GET /api/products", "POST /api/orders (with Idempotency-Key)"],
    dbSchema: "orders(id PK, user_id, status, total_cents), inventory(product_id PK, stock_count INT)",
    requestFlow: [
      "Checkout starts DB transaction",
      "UPDATE inventory SET stock = stock - 1 WHERE product_id = ? AND stock > 0",
      "Insert order + charge payment -> COMMIT -> enqueue email job",
    ],
    scalingAndBottlenecks: "Prevent overselling with atomic conditional `UPDATE ... WHERE stock > 0` inside a transaction.",
    securityNotes: "Never trust prices sent by the frontend — always calculate totals on the server.",
    tradeOffs: "Pessimistic locking prevents overselling under flash sales, slightly reducing write throughput.",
  },
  {
    id: "auth-service",
    title: "5. Authentication & Identity Service",
    summary: "Centralized login, password hashing, JWT issuance, and token refresh.",
    functionalRequirements: ["Register/Login", "Issue Access + Refresh tokens", "RBAC roles"],
    nonFunctionalRequirements: ["Zero plaintext passwords", "Brute-force protection"],
    components: [
      { id: "rl", name: "Redis Rate Limiter", role: "Blocks brute-force login attempts", handles: "5 tries / min / IP", ifItFails: "Fail-open or strict fallback.", canFailover: true },
      { id: "auth", name: "Auth API", role: "Runs bcrypt & signs JWTs", handles: "Stateless verification", ifItFails: "New logins pause; existing valid JWTs still work!", canFailover: true },
      { id: "db", name: "PostgreSQL", role: "Stores users & hashed refresh tokens", handles: "Account truth", ifItFails: "Logins fail.", canFailover: false },
    ],
    apis: ["POST /auth/login", "POST /auth/refresh", "POST /auth/logout"],
    dbSchema: "users(id PK, email UNIQUE, password_hash TEXT, role VARCHAR)",
    requestFlow: ["Rate-limit check -> Fetch user -> bcrypt.verify -> Sign 15m JWT + store Refresh Token"],
    scalingAndBottlenecks: "bcrypt is intentionally CPU-heavy (~100ms); scale Auth API horizontally.",
    securityNotes: "HttpOnly Secure SameSite cookies for refresh tokens; rotate refresh tokens on use.",
    tradeOffs: "Short JWTs reduce revocation risk without hitting Redis on every API request.",
  },
  {
    id: "rate-limiter",
    title: "6. Distributed Rate Limiter",
    summary: "Protect backend APIs from abuse and DDoS spikes using Redis.",
    functionalRequirements: ["Limit requests per user/IP/API key", "Return HTTP 429 with Retry-After"],
    nonFunctionalRequirements: ["< 2ms overhead", "Atomic counting across multiple API servers"],
    components: [
      { id: "gw", name: "API Gateway / Middleware", role: "Intercepts every request", handles: "Extracts IP / User ID", ifItFails: "Requests bypass or stop.", canFailover: true },
      { id: "redis", name: "Redis", role: "Atomic INCR + EXPIRE counters", handles: "Sub-ms state", ifItFails: "Fail-open (allow traffic) so a Redis blip doesn't take down the whole site.", canFailover: true },
    ],
    apis: ["Middleware -> HTTP 429 Too Many Requests"],
    dbSchema: "Redis Key: rate:{user_id}:{minute_window} -> integer count (TTL 60s)",
    requestFlow: ["Middleware calls Redis INCR -> if 1, EXPIRE 60 -> if > limit, return 429"],
    scalingAndBottlenecks: "Use a Redis Lua script to make INCR + EXPIRE a single atomic round-trip.",
    securityNotes: "Use X-Real-IP set by trusted Nginx proxy, not spoofable client headers.",
    tradeOffs: "Fixed Window is simple; Sliding Window / Token Bucket avoids boundary bursts.",
  },
  {
    id: "notification-service",
    title: "7. Notification Service (Email, SMS, Push)",
    summary: "Deliver millions of notifications reliably without blocking user-facing APIs.",
    functionalRequirements: ["Send transactional & bulk alerts", "Retry failed deliveries"],
    nonFunctionalRequirements: ["At-least-once delivery", "Async decoupling"],
    components: [
      { id: "api", name: "Notification API", role: "Validates & enqueues requests", handles: "Fast 202 Accepted", ifItFails: "Callers retry.", canFailover: true },
      { id: "mq", name: "Message Queue (RabbitMQ/Kafka)", role: "Buffers spikes & Dead Letter Queue", handles: "Backpressure", ifItFails: "Events wait in producer.", canFailover: false },
      { id: "worker", name: "Worker Pool", role: "Calls SendGrid/Twilio/FCM", handles: "Retries with exponential backoff", ifItFails: "Auto-restarts; queue retains messages.", canFailover: true },
    ],
    apis: ["POST /api/notifications -> 202 Accepted"],
    dbSchema: "notifications(id PK, user_id, channel, status, retry_count)",
    requestFlow: ["Order Service publishes event -> Queue buffers it -> Worker sends email -> Marks SENT"],
    scalingAndBottlenecks: "Workers scale independently based on queue depth.",
    securityNotes: "Idempotency keys prevent sending duplicate emails on worker retry.",
    tradeOffs: "At-least-once delivery is simple and safe when combined with deduplication.",
  },
  {
    id: "video-streaming",
    title: "8. Video Streaming Platform (YouTube / Netflix)",
    summary: "Transcode uploaded videos into adaptive bitrates and stream globally via CDN.",
    functionalRequirements: ["Upload video", "Adaptive streaming (360p/720p/1080p)"],
    nonFunctionalRequirements: ["Smooth playback without buffering", "High bandwidth efficiency"],
    components: [
      { id: "s3", name: "Object Storage (S3)", role: "Stores raw & transcoded HLS segments", handles: "PB-scale media", ifItFails: "Origin unreachable.", canFailover: false },
      { id: "worker", name: "Transcoding Workers", role: "FFmpeg splits video into 4s chunks", handles: "CPU-heavy encoding", ifItFails: "New uploads wait in queue.", canFailover: true },
      { id: "cdn", name: "CDN (CloudFront)", role: "Caches video chunks near users", handles: "95%+ traffic", ifItFails: "Falls back to S3 origin.", canFailover: true },
    ],
    apis: ["POST /videos/upload", "GET /videos/{id}/master.m3u8"],
    dbSchema: "videos(id PK, title, status, hls_manifest_url)",
    requestFlow: ["Upload to S3 -> Queue triggers FFmpeg workers -> Output .ts chunks to S3 -> CDN serves chunks"],
    scalingAndBottlenecks: "CDN edge caching is mandatory; origin servers alone cannot serve Tbps of video.",
    securityNotes: "Signed CDN cookies/URLs for paid/private videos.",
    tradeOffs: "Pre-transcoding into HLS chunks uses more storage, but enables instant adaptive bitrate switching.",
  },
  {
    id: "api-gateway",
    title: "9. API Gateway Architecture",
    summary: "Centralized front door for microservices handling auth, routing, and observability.",
    functionalRequirements: ["Route `/users/*` and `/orders/*`", "Verify JWTs once at the edge"],
    nonFunctionalRequirements: ["Ultra-low latency", "Circuit breaking"],
    components: [
      { id: "gw", name: "API Gateway", role: "Auth, Rate Limit, Routing, Logging", handles: "Single entry point", ifItFails: "Run multiple replicas behind DNS/ALB.", canFailover: true },
      { id: "svc1", name: "User Service", role: "Domain logic for users", handles: "Private VPC only", ifItFails: "Gateway returns 503 for /users only.", canFailover: true },
      { id: "svc2", name: "Order Service", role: "Domain logic for orders", handles: "Private VPC only", ifItFails: "Circuit breaker trips fast.", canFailover: true },
    ],
    apis: ["ALL /api/{service}/* -> Internal microservice"],
    dbSchema: "Gateway config / routes (YAML or Redis)",
    requestFlow: ["Client -> API Gateway (TLS + JWT + Rate Limit) -> Internal Service -> Response"],
    scalingAndBottlenecks: "Avoid putting heavy business logic inside the Gateway — keep it thin.",
    securityNotes: "Internal microservices sit in private subnets unreachable from the public internet.",
    tradeOffs: "Simplifies clients, but adds one extra network hop.",
  },
  {
    id: "ai-agent-system",
    title: "10. Production AI Agent System",
    summary: "Orchestrate LLM reasoning, RAG vector retrieval, safe tool execution, and memory.",
    functionalRequirements: ["Multi-step ReAct reasoning", "Tool calling & RAG", "Persistent chat memory"],
    nonFunctionalRequirements: ["Sandboxed tool execution", "Step/token budget limits"],
    components: [
      { id: "orch", name: "Agent Orchestrator (FastAPI)", role: "Runs ReAct loop & max_steps", handles: "Streaming SSE", ifItFails: "Session resumes from DB state.", canFailover: true },
      { id: "vec", name: "ChromaDB Vector Store", role: "Semantic RAG retrieval", handles: "Embeddings search", ifItFails: "Agent answers without RAG docs.", canFailover: true },
      { id: "sandbox", name: "Isolated Tool Sandbox", role: "Runs SQL/code safely", handles: "Strict timeouts", ifItFails: "Returns error observation to LLM.", canFailover: true },
    ],
    apis: ["POST /api/agent/run", "GET /api/agent/sessions/{id}"],
    dbSchema: "agent_runs(id PK, goal, steps_json, status), memory_chunks(id, embedding)",
    requestFlow: ["Goal -> Retrieve RAG context -> Thought -> Tool Call -> Sandbox Observation -> Final Answer"],
    scalingAndBottlenecks: "LLM calls are slow (1-5s); stream tokens via SSE and run tools with timeouts.",
    securityNotes: "Never let LLM-generated SQL or shell commands run directly on production databases.",
    tradeOffs: "Multi-step agents are far more accurate than single prompts, at higher latency/token cost.",
  },
];
