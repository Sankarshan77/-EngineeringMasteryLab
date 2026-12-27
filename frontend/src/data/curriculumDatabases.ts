import type { LessonTopic } from "../types/curriculum";

export const DATABASE_TOPICS: LessonTopic[] = [
  {
    id: "redis-fundamentals",
    title: "Redis In-Memory Store, Caching & Rate Limiting",
    category: "Databases",
    weekNumber: 2,
    estimatedMinutes: 30,
    prerequisites: ["rest-apis-lifecycle"],
    leadsTo: ["system-design-foundations"],
    visualizationId: "redis-engine",
    interactiveSandbox: "redis",
    whatIsIt:
      "Redis (Remote Dictionary Server) is an ultra-fast, in-memory key-value data store supporting strings, lists, hashes, sets, and sorted sets.",
    whyCreated:
      "Disk-based databases (MySQL/PostgreSQL) take milliseconds per query. High-traffic apps need sub-millisecond reads for session tokens, hot caches, and atomic counters.",
    whereUsed: [
      "API response caching (Cache-Aside pattern)",
      "Distributed rate limiting (`INCR` + `EXPIRE`)",
      "Session storage, leaderboards, and Celery/BullMQ job queues",
    ],
    howItWorksInternally:
      "Redis stores all data in **RAM** using an O(1) hash table for keys. It processes commands on a **single-threaded event loop** using I/O multiplexing, which means every command (`INCR`, `SET`) is **atomic** with zero lock contention. Keys with TTL are removed via both lazy expiration (on access) and periodic active sampling.",
    nativeExamples: [
      {
        title: "Core Redis CLI Commands (Strings, Atomic Counters & TTL)",
        language: "redis",
        code: `SET user:101 "Sankarshan"
GET user:101
INCR api:requests:101
EXPIRE api:requests:101 60
TTL api:requests:101`,
        expectedOutput: `OK
"Sankarshan"
(integer) 1
(integer) 1
(integer) 60`,
        lineByLineExplanation:
          "`SET` writes to RAM in O(1). `INCR` atomically increments a counter. `EXPIRE` attaches a 60-second Time-To-Live so stale rate-limit counters clean themselves up automatically.",
      },
    ],
    practicalScenarioTitle: "Building a 100-Requests/Minute Rate Limiter with Redis",
    practicalScenarioDescription:
      "Every time user IP `1.2.3.4` hits your API, increment `rate:1.2.3.4`. If count == 1, set `EXPIRE 60`. If count > 100, return HTTP 429 Too Many Requests.",
    practicalScenarioCode: `count = redis.incr(f"rate:{ip}")
if count == 1:
    redis.expire(f"rate:{ip}", 60)
if count > 100:
    raise HTTPException(status_code=429, detail="Rate limit exceeded")`,
    comparisons: [
      {
        technology: "Redis vs MySQL",
        whenToUse: "Redis for sub-ms cache/counters/sessions; MySQL for durable relational data",
        keyDifference: "Redis lives in RAM (fast, volatile unless AOF/RDB enabled); MySQL persists structured tables on disk with joins & ACID.",
      },
    ],
    advantages: ["Sub-millisecond latency (~0.1-0.5ms)", "Atomic operations without race conditions", "Built-in TTL expiration"],
    limitations: ["Limited by RAM capacity (expensive for TBs of data)", "Not suited for complex SQL JOINs"],
    commonMisconceptions: ["Redis is NOT only a simple key-value string cache — it supports Lists, Hashes, Sets, Sorted Sets, and Streams."],
    interviewQuestions: [
      {
        id: "iq-redis-1",
        category: "Redis",
        difficulty: "Beginner",
        question: "Why is Redis so fast, and why does `INCR` not suffer from race conditions?",
        timeLimitSeconds: 75,
        expectedKeywords: ["in-memory", "RAM", "single-threaded", "atomic", "event loop"],
        expectedAnswer:
          "Redis stores data directly in RAM (avoiding slow disk seeks) and uses a single-threaded event loop with I/O multiplexing. Because commands execute sequentially one at a time on that single thread, `INCR` is completely atomic — two clients cannot interleave read-and-write.",
        followUpQuestion: "What is the Cache-Aside pattern and what happens on a cache miss?",
      },
    ],
    explainItPrompt: "Explain how Redis caching works and how you would use Redis to rate-limit an API.",
    explainItRequiredConcepts: ["RAM", "cache miss", "TTL", "INCR", "EXPIRE", "atomic"],
    explainItReference:
      "In caching, the app checks Redis (RAM) first. On a cache miss, it queries the SQL database, stores the result in Redis with a TTL, and returns it. For rate limiting, it uses atomic `INCR` with `EXPIRE` per user/IP.",
    recallTest: [
      {
        question: "What does `TTL mykey` return in Redis if `mykey` exists and has NO expiration?",
        options: ["0", "-1", "-2", "null"],
        correctIndex: 1,
        explanation: "`-1` means the key exists with no expiration; `-2` means the key does not exist.",
      },
    ],
  },
  {
    id: "db-indexing-btree",
    title: "Database Indexing, B-Trees & Query Optimization",
    category: "Databases",
    weekNumber: 2,
    estimatedMinutes: 30,
    prerequisites: ["sql-fundamentals"],
    leadsTo: ["dbms-internals"],
    visualizationId: "btree-index",
    interactiveSandbox: "sql",
    whatIsIt:
      "A database index is a separate sorted data structure (usually a B+ Tree) that lets the database find rows in O(log n) time instead of scanning every row in O(n) time.",
    whyCreated:
      "Scanning 10 million rows sequentially on disk takes seconds. Indexes work like the index at the back of a textbook, jumping straight to the page containing the record.",
    whereUsed: ["Primary keys, foreign keys, email/username lookups, sorted `ORDER BY` queries"],
    howItWorksInternally:
      "A **B+ Tree** keeps keys sorted in balanced tree nodes sized to disk pages (e.g. 8KB/16KB). Internal nodes hold routing keys; leaf nodes hold the indexed value plus a pointer (row ID / primary key) to the actual table row. Searching 10 million rows takes only ~3–4 tree hops.",
    nativeExamples: [
      {
        title: "Creating an Index & Inspecting Query Plan with EXPLAIN",
        language: "sql",
        code: `-- Without index: Full Table Scan O(n)
EXPLAIN QUERY PLAN SELECT * FROM users WHERE email = 'sankarshan@example.com';

-- Create a B-Tree index on email
CREATE INDEX idx_users_email ON users(email);

-- With index: Index Lookup O(log n)
EXPLAIN QUERY PLAN SELECT * FROM users WHERE email = 'sankarshan@example.com';`,
        expectedOutput: `SEARCH users USING INDEX idx_users_email (email=?)`,
        lineByLineExplanation:
          "`EXPLAIN` / `EXPLAIN QUERY PLAN` reveals whether the database is scanning the whole table or using your index.",
      },
    ],
    practicalScenarioTitle: "Why You Shouldn't Index Every Column",
    practicalScenarioDescription:
      "Every index speeds up `SELECT` reads, but slows down `INSERT`, `UPDATE`, and `DELETE` because the database must update every B-Tree on every write.",
    practicalScenarioCode: `-- Index columns used frequently in WHERE, JOIN, and ORDER BY.
-- Avoid indexing low-cardinality booleans (e.g. is_active).`,
    comparisons: [
      {
        technology: "B-Tree Index vs Hash Index",
        whenToUse: "B-Tree for range queries (`>`, `<`, `BETWEEN`) & `=`; Hash only for `=`",
        keyDifference: "B-Tree keeps keys sorted so range queries work; Hash indexes only support exact equality.",
      },
    ],
    advantages: ["Turns slow O(n) table scans into fast O(log n) lookups."],
    limitations: ["Extra disk/RAM space and slower write (`INSERT`/`UPDATE`/`DELETE`) performance."],
    commonMisconceptions: ["Wrapping an indexed column in a function (`WHERE LOWER(email) = ...`) often prevents the database from using the index!"],
    interviewQuestions: [
      {
        id: "iq-idx-1",
        category: "Database",
        difficulty: "Basic Intermediate",
        question: "How does a B-Tree index speed up reads, and what is its trade-off on writes?",
        timeLimitSeconds: 75,
        expectedKeywords: ["B-Tree", "O(log n)", "full table scan", "INSERT", "overhead"],
        expectedAnswer:
          "A B-Tree index stores indexed column values in a sorted, balanced tree pointing to table rows, turning O(n) full table scans into O(log n) lookups. The trade-off is extra storage and slower writes, because every INSERT, UPDATE, or DELETE must also update the B-Tree.",
        followUpQuestion: "What is a composite index and why does column order matter?",
      },
    ],
    explainItPrompt: "Explain why adding an index makes SELECT faster but INSERT slightly slower.",
    explainItRequiredConcepts: ["B-tree", "sorted", "full table scan", "write overhead"],
    explainItReference:
      "An index keeps a separate sorted B-Tree of column values so SELECT avoids a full table scan. However, on every INSERT or UPDATE, the database must also update that B-Tree, adding write overhead.",
    recallTest: [
      {
        question: "Which operation becomes SLOWER when you add many indexes to a table?",
        options: ["SELECT with WHERE", "INSERT / UPDATE", "COUNT(*) on indexed column", "ORDER BY"],
        correctIndex: 1,
        explanation: "Every write must maintain all indexes on the table.",
      },
    ],
  },
  {
    id: "relational-nosql-vector-dbs",
    title: "MySQL, PostgreSQL, SQLite, MongoDB & ChromaDB",
    category: "Databases",
    weekNumber: 2,
    estimatedMinutes: 30,
    prerequisites: ["sql-fundamentals"],
    leadsTo: ["rag-embeddings"],
    whatIsIt:
      "Modern systems use different database engines—relational (PostgreSQL/MySQL/SQLite), document (MongoDB), key-value (Redis), and vector (ChromaDB)—because no single storage model fits every workload.",
    whyCreated:
      "Rigid relational tables excel at transactions, while flexible JSON documents, sub-ms caches, and AI semantic similarity search each need specialized storage structures.",
    whereUsed: [
      "PostgreSQL/MySQL: User accounts, orders, financial systems",
      "SQLite: Local desktop/mobile apps and embedded prototypes",
      "MongoDB: Product catalogs with varying attributes, logs",
      "ChromaDB: AI RAG pipelines searching text by meaning",
    ],
    howItWorksInternally:
      "Relational DBs store rows in fixed-schema pages with B-Tree indexes and ACID locks/MVCC. MongoDB stores BSON documents so related nested data sits together. ChromaDB stores high-dimensional float vectors and uses HNSW (Hierarchical Navigable Small World) graphs for fast nearest-neighbor similarity search.",
    nativeExamples: [
      {
        title: "MongoDB Document Query vs ChromaDB Vector Search",
        language: "python",
        code: `# MongoDB (Document model: flexible JSON/BSON per item)
db.products.insert_one({
    "name": "Mechanical Keyboard",
    "specs": {"switches": "Brown", "wireless": True}
})

# ChromaDB (Vector model: search by semantic meaning)
collection.add(
    documents=["Redis stores keys in RAM for sub-millisecond caching."],
    ids=["doc-redis-1"]
)
results = collection.query(query_texts=["fast in-memory cache"], n_results=1)`,
        expectedOutput: `// ChromaDB returns "doc-redis-1" even though exact words differ!`,
        lineByLineExplanation:
          "MongoDB lets each product have different `specs` without `ALTER TABLE`. ChromaDB converts text to embeddings and finds the closest vector match.",
      },
    ],
    practicalScenarioTitle: "Choosing the Right Database in an Interview",
    practicalScenarioDescription:
      "Never say 'I used MongoDB because it's modern.' Say: 'I chose PostgreSQL for orders because we need ACID transactions and foreign-key integrity, and Redis for rate-limiting because we need atomic O(1) counters with TTL.'",
    practicalScenarioCode: `// Decision rule:
// Structured + Transactions -> PostgreSQL / MySQL
// Local single-file app -> SQLite
// Flexible nested JSON -> MongoDB
// Sub-ms cache / counters -> Redis
// Semantic AI search -> ChromaDB`,
    comparisons: [
      {
        technology: "PostgreSQL vs SQLite",
        whenToUse: "PostgreSQL for multi-user network servers; SQLite for local/embedded apps",
        keyDifference: "PostgreSQL runs as a client-server process with high write concurrency; SQLite is a single local file.",
      },
    ],
    advantages: ["Polyglot persistence lets each workload use the optimal data model."],
    limitations: ["Using too many databases increases operational complexity."],
    commonMisconceptions: ["SQLite is NOT just a toy — it handles huge read traffic on a single node, but struggles with heavy concurrent network writes."],
    interviewQuestions: [
      {
        id: "iq-db-choice-1",
        category: "Database",
        difficulty: "Beginner",
        question: "Why would you choose PostgreSQL over MongoDB for an e-commerce payment/order system?",
        timeLimitSeconds: 75,
        expectedKeywords: ["ACID", "transactions", "relationships", "schema", "consistency"],
        expectedAnswer:
          "An e-commerce order system has strict relationships (users, orders, payments) and requires multi-row ACID transactions so inventory and payments stay consistent. PostgreSQL enforces schema integrity, foreign keys, and strong transactional consistency.",
        followUpQuestion: "When would SQLite be a better choice than PostgreSQL?",
      },
    ],
    explainItPrompt: "Explain when you would pick SQLite, PostgreSQL, Redis, or ChromaDB.",
    explainItRequiredConcepts: ["SQLite", "PostgreSQL", "ACID", "Redis", "RAM", "vector"],
    explainItReference:
      "Use SQLite for local single-file apps, PostgreSQL for multi-user backends needing ACID and joins, Redis for fast RAM caching/rate-limiting, and ChromaDB for AI semantic vector search.",
    recallTest: [
      {
        question: "Which database is best suited for finding documents by semantic meaning rather than exact keyword match?",
        options: ["SQLite", "MySQL", "ChromaDB", "Memcached"],
        correctIndex: 2,
        explanation: "ChromaDB is a vector database built for embedding similarity search.",
      },
    ],
  },
];
