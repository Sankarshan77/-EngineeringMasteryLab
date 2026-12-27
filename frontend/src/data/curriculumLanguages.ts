import type { LessonTopic } from "../types/curriculum";

export const LANGUAGE_TOPICS: LessonTopic[] = [
  {
    id: "java-oop-jvm",
    title: "Java OOP, JVM Internals & Memory",
    category: "Programming Languages",
    weekNumber: 1,
    estimatedMinutes: 35,
    prerequisites: [],
    leadsTo: ["dsa-java-fundamentals", "spring-boot-fundamentals"],
    visualizationId: "java-memory",
    whatIsIt:
      "Java is a statically typed, object-oriented language compiled into platform-independent bytecode that runs on the Java Virtual Machine (JVM).",
    whyCreated:
      "Before Java, C/C++ programs had to be recompiled for every CPU/OS and developers had to manually free memory, causing crashes and memory leaks. Java introduced 'Write Once, Run Anywhere' plus automatic Garbage Collection.",
    whereUsed: [
      "Enterprise backend microservices (Spring Boot)",
      "Android applications & FinTech payment systems",
      "High-throughput distributed systems (Kafka, Elasticsearch)",
    ],
    howItWorksInternally:
      "1. `javac` compiles `.java` source into `.class` bytecode.\n2. The JVM ClassLoader loads bytecode into memory.\n3. Method call frames and primitive local variables live on the **Stack** (one per thread).\n4. All objects (`new User(...)`) live on the **Heap** (shared across threads).\n5. The Garbage Collector (GC) frees Heap objects that no longer have any Stack/static references.",
    nativeExamples: [
      {
        title: "Classes, Encapsulation, Inheritance & Polymorphism",
        language: "java",
        code: `interface Notifier {
    void send(String message);
}

class EmailNotifier implements Notifier {
    private final String senderAddress; // Encapsulated field

    public EmailNotifier(String senderAddress) {
        this.senderAddress = senderAddress;
    }

    @Override
    public void send(String message) {
        System.out.println("Email from " + senderAddress + ": " + message);
    }
}

public class Main {
    public static void main(String[] args) {
        // Stack holds 'notifier' reference; Heap holds the EmailNotifier object
        Notifier notifier = new EmailNotifier("noreply@lab.dev");
        notifier.send("Welcome to Engineering Mastery Lab!");
    }
}`,
        expectedOutput: `Email from noreply@lab.dev: Welcome to Engineering Mastery Lab!`,
        lineByLineExplanation:
          "`Notifier` defines a contract (abstraction). `EmailNotifier` encapsulates `senderAddress` as `private final` and implements `send()`. At runtime, the JVM uses dynamic dispatch to call `EmailNotifier.send()`.",
      },
      {
        title: "Thread Synchronization with synchronized",
        language: "java",
        code: `class RequestCounter {
    private int count = 0;

    // 'synchronized' acquires the object's monitor lock so two threads
    // cannot interleave read-modify-write on 'count'.
    public synchronized void increment() {
        count++;
    }

    public synchronized int getCount() {
        return count;
    }
}`,
        expectedOutput: `// Thread-safe counter: 2 threads x 1000 increments = 2000 guaranteed`,
        lineByLineExplanation:
          "Without `synchronized`, `count++` is 3 separate CPU steps (read, add, write), causing lost updates under concurrency.",
      },
    ],
    practicalScenarioTitle: "Designing a Thread-Safe Payment Notification Service",
    practicalScenarioDescription:
      "In a backend service, multiple worker threads process orders concurrently and send notifications through an interface so you can swap Email for SMS without changing order logic.",
    practicalScenarioCode: `// Compile and run from terminal:
// javac Main.java && java Main`,
    comparisons: [
      {
        technology: "JDK vs JRE vs JVM",
        whenToUse: "JDK to develop/compile; JRE/JVM to run",
        keyDifference:
          "JVM executes bytecode. JRE = JVM + standard libraries. JDK = JRE + compiler (`javac`) and dev tools.",
      },
      {
        technology: "Interface vs Abstract Class",
        whenToUse: "Interface for capabilities; Abstract class for shared state",
        keyDifference:
          "A class can implement multiple interfaces, but extend only one abstract class (which can hold instance fields).",
      },
    ],
    advantages: [
      "Strong static typing catches bugs at compile time.",
      "Automatic Garbage Collection eliminates manual `free()` bugs.",
      "Mature multithreading and enterprise ecosystem.",
    ],
    limitations: [
      "Higher baseline memory footprint than C++ or Go.",
      "GC pauses can affect ultra-low-latency systems if untuned.",
    ],
    commonMisconceptions: [
      "Java is NOT purely pass-by-reference — Java is strictly pass-by-value (for objects, the value passed is a copy of the reference).",
      "Stack memory is NOT shared across threads; each thread has its own Stack, while Heap is shared.",
    ],
    interviewQuestions: [
      {
        id: "iq-java-1",
        category: "Java",
        difficulty: "Beginner",
        question: "Explain the difference between Stack and Heap memory in Java.",
        timeLimitSeconds: 90,
        expectedKeywords: ["stack", "heap", "thread", "object", "reference", "garbage collection"],
        expectedAnswer:
          "Each thread has its own Stack, which stores method call frames, local primitives, and references to objects. The Heap is shared across all threads and stores the actual objects created with `new`. Stack frames are freed automatically when a method returns, while Heap objects are reclaimed by the Garbage Collector when no references point to them.",
        followUpQuestion: "What causes a StackOverflowError vs an OutOfMemoryError?",
      },
    ],
    explainItPrompt:
      "Explain how Java executes a program from `.java` file to JVM execution, including Stack vs Heap.",
    explainItRequiredConcepts: ["javac", "bytecode", "JVM", "stack", "heap", "garbage collection"],
    explainItReference:
      "First `javac` compiles `.java` into `.class` bytecode. The JVM loads the bytecode. Method calls and local variables go on each thread's Stack, while `new` objects live on the shared Heap and are cleaned up by Garbage Collection when unreachable.",
    recallTest: [
      {
        question: "Where is an object created with `new User()` stored in Java?",
        options: ["Thread Stack", "Heap Memory", "CPU Register only", "Constant Pool"],
        correctIndex: 1,
        explanation: "All objects created with `new` live on the shared Heap; only the reference variable lives on the Stack.",
      },
      {
        question: "Which component converts `.java` source code into `.class` bytecode?",
        options: ["JVM", "Garbage Collector", "javac compiler", "JIT"],
        correctIndex: 2,
        explanation: "`javac` compiles Java source code into platform-independent bytecode.",
      },
    ],
  },
  {
    id: "python-fundamentals",
    title: "Python Internals, Data Structures & Async",
    category: "Programming Languages",
    weekNumber: 1,
    estimatedMinutes: 30,
    prerequisites: [],
    leadsTo: ["fastapi-backend", "react-agents"],
    whatIsIt:
      "Python is a dynamically typed, interpreted, high-level language prized for readability, rapid backend development, and AI/data engineering.",
    whyCreated:
      "Created to emphasize code readability and developer productivity over verbose boilerplate, making complex systems faster to build and maintain.",
    whereUsed: [
      "REST APIs & backends (FastAPI, Flask, Django)",
      "AI/ML pipelines, LLM agents & automation scripts",
      "CI/CD tooling and data processing",
    ],
    howItWorksInternally:
      "CPython compiles `.py` files into Python bytecode (`.pyc`), then executes it on the CPython Virtual Machine. Every variable is a reference to a `PyObject` on the heap. Memory is managed by **reference counting** plus a cyclic garbage collector. Because of the **Global Interpreter Lock (GIL)**, only one thread executes Python bytecode at a time per process — so CPU-bound work uses `multiprocessing`, while I/O-bound work uses `asyncio`.",
    nativeExamples: [
      {
        title: "List Comprehension, Dictionary Lookup & Generator",
        language: "python",
        code: `# Dict lookup is O(1) average using a hash table
user_roles = {"sankarshan": "student", "priya": "mentor"}
print(user_roles.get("sankarshan", "guest"))

# Generator yields items lazily (O(1) memory instead of building a full list)
def stream_even_squares(limit: int):
    for number in range(limit):
        if number % 2 == 0:
            yield number * number

print(list(stream_even_squares(6)))`,
        expectedOutput: `student
[0, 4, 16]`,
        lineByLineExplanation:
          "Dictionaries use open-addressing hash tables for O(1) lookups. Generators pause at `yield`, saving memory when streaming large datasets.",
      },
    ],
    practicalScenarioTitle: "Streaming Large Log Files Without Running Out of RAM",
    practicalScenarioDescription:
      "If a server log file is 2 GB, loading it with `readlines()` crashes small containers. A Python generator reads one line at a time.",
    practicalScenarioCode: `def read_errors(log_lines):
    for line in log_lines:
        if "ERROR" in line:
            yield line.strip()`,
    comparisons: [
      {
        technology: "List vs Tuple",
        whenToUse: "List for mutable collections; Tuple for fixed records",
        keyDifference:
          "Lists are mutable (`append` allowed); Tuples are immutable, slightly smaller in memory, and can be dictionary keys.",
      },
      {
        technology: "Threading vs Asyncio vs Multiprocessing",
        whenToUse: "Asyncio for high-concurrency I/O; Multiprocessing for CPU",
        keyDifference:
          "Asyncio runs many I/O tasks on one thread; Multiprocessing spawns separate OS processes to bypass the GIL.",
      },
    ],
    advantages: [
      "Clean, readable syntax speeds up prototyping and interviews.",
      "Unmatched ecosystem for web backends (FastAPI) and AI.",
    ],
    limitations: [
      "Slower raw CPU execution than compiled languages like C++ or Java.",
      "Dynamic typing can hide bugs unless you use type hints + Pydantic/mypy.",
    ],
    commonMisconceptions: [
      "Python IS strongly typed (you cannot add `'5' + 3`), even though it is dynamically typed.",
      "The GIL does NOT stop `asyncio` or I/O concurrency — it only limits parallel CPU bytecode execution in threads.",
    ],
    interviewQuestions: [
      {
        id: "iq-py-1",
        category: "Python",
        difficulty: "Beginner",
        question: "What is the GIL in Python, and how do you handle CPU-bound vs I/O-bound tasks?",
        timeLimitSeconds: 90,
        expectedKeywords: ["GIL", "Global Interpreter Lock", "thread", "multiprocessing", "asyncio", "I/O"],
        expectedAnswer:
          "The Global Interpreter Lock (GIL) in CPython allows only one thread to execute Python bytecode at a time to protect reference counts. For I/O-bound tasks (network, DB), threads or `asyncio` work well because the GIL is released while waiting on I/O. For CPU-bound tasks, we use `multiprocessing` so each process has its own Python interpreter and GIL.",
        followUpQuestion: "Why is a Python `dict` lookup O(1) on average?",
      },
    ],
    explainItPrompt:
      "Explain why Python has the GIL and when you would use asyncio vs multiprocessing.",
    explainItRequiredConcepts: ["GIL", "one thread", "I/O-bound", "CPU-bound", "multiprocessing", "asyncio"],
    explainItReference:
      "The GIL ensures only one thread runs Python bytecode at a time. For waiting on network or databases (I/O-bound), asyncio lets one thread juggle thousands of tasks. For heavy math (CPU-bound), multiprocessing uses multiple OS processes across CPU cores.",
    recallTest: [
      {
        question: "Which Python feature allows iterating over a billion rows without loading them all into RAM?",
        options: ["List comprehension", "Generator (`yield`)", "Tuple unpacking", "Set"],
        correctIndex: 1,
        explanation: "Generators compute one item at a time lazily instead of allocating the entire collection in memory.",
      },
    ],
  },
  {
    id: "cpp-memory-stl",
    title: "C++ Pointers, Memory Management & STL",
    category: "Programming Languages",
    weekNumber: 1,
    estimatedMinutes: 30,
    prerequisites: [],
    leadsTo: ["os-processes-memory"],
    whatIsIt:
      "C++ is a compiled systems programming language giving direct control over hardware memory, pointers, and zero-overhead abstractions.",
    whyCreated:
      "Built to add object-oriented and generic programming features to C without sacrificing raw execution speed.",
    whereUsed: [
      "Game engines, browsers (Chromium/V8), and database engines (MySQL, RocksDB)",
      "Competitive programming and low-latency trading systems",
    ],
    howItWorksInternally:
      "C++ compiles directly to native machine code (no VM). Local variables live on the Stack; dynamic allocations (`new` / `make_unique`) live on the Heap. Modern C++ uses **RAII (Resource Acquisition Is Initialization)** so smart pointers (`std::unique_ptr`) automatically free Heap memory when they go out of scope.",
    nativeExamples: [
      {
        title: "References, Smart Pointers & STL Vector/Unordered Map",
        language: "cpp",
        code: `#include <iostream>
#include <memory>
#include <unordered_map>
#include <vector>

int main() {
    // Dynamic array on heap managed automatically by std::vector
    std::vector<int> scores = {10, 20, 30};
    scores.push_back(40);

    // Hash map for O(1) average lookup
    std::unordered_map<std::string, int> freq;
    freq["cache_hit"] = 5;

    // RAII smart pointer: automatically freed when main() ends
    auto ptr = std::make_unique<int>(99);
    std::cout << "Value: " << *ptr << ", Hits: " << freq["cache_hit"] << "\\n";
    return 0;
}`,
        expectedOutput: `Value: 99, Hits: 5`,
        lineByLineExplanation:
          "`std::make_unique` allocates an `int` on the Heap and wraps it in `unique_ptr`, guaranteeing `delete` is called automatically when `ptr` leaves scope.",
      },
    ],
    practicalScenarioTitle: "Preventing Memory Leaks with RAII",
    practicalScenarioDescription:
      "If a function returns early on an error after calling `new`, raw pointers leak memory. `std::unique_ptr` frees it automatically on every return path.",
    practicalScenarioCode: `std::unique_ptr<Connection> conn = std::make_unique<Connection>();
if (!conn->isOpen()) return; // No leak: destructor runs automatically`,
    comparisons: [
      {
        technology: "Pointer (`int*`) vs Reference (`int&`)",
        whenToUse: "Reference when non-null alias suffices; Pointer when nullable/reassigned",
        keyDifference:
          "A reference must be initialized and cannot be null or rebound; a pointer holds a memory address and can be `nullptr`.",
      },
    ],
    advantages: ["Predictable, blazing-fast native machine code.", "Deterministic resource cleanup via RAII."],
    limitations: ["Steeper learning curve; manual memory bugs if raw pointers are misused."],
    commonMisconceptions: [
      "`std::vector` stores its elements contiguously on the Heap, NOT on the Stack (only its small header struct is on the Stack).",
    ],
    interviewQuestions: [
      {
        id: "iq-cpp-1",
        category: "C++",
        difficulty: "Beginner",
        question: "What is RAII in C++ and why are smart pointers preferred over raw `new`/`delete`?",
        timeLimitSeconds: 90,
        expectedKeywords: ["RAII", "scope", "destructor", "memory leak", "unique_ptr"],
        expectedAnswer:
          "RAII (Resource Acquisition Is Initialization) ties resource lifetime to object scope: the constructor acquires the resource and the destructor releases it automatically when the object goes out of scope. Smart pointers like `std::unique_ptr` prevent memory leaks even when exceptions or early returns occur.",
        followUpQuestion: "What is the difference between `unique_ptr` and `shared_ptr`?",
      },
    ],
    explainItPrompt: "Explain what a pointer is and how RAII prevents memory leaks in C++.",
    explainItRequiredConcepts: ["memory address", "heap", "scope", "destructor", "memory leak"],
    explainItReference:
      "A pointer stores a memory address. When you allocate on the Heap, forgetting to free it causes a memory leak. RAII binds that Heap memory to a Stack object whose destructor automatically frees it when the scope ends.",
    recallTest: [
      {
        question: "Which smart pointer expresses exclusive ownership of a Heap object in C++?",
        options: ["std::shared_ptr", "std::unique_ptr", "std::weak_ptr", "void*"],
        correctIndex: 1,
        explanation: "`std::unique_ptr` enforces single ownership and cannot be copied, only moved.",
      },
    ],
  },
  {
    id: "javascript-async-event-loop",
    title: "JavaScript Closures, Promises & Event Loop",
    category: "Programming Languages",
    weekNumber: 1,
    estimatedMinutes: 35,
    prerequisites: [],
    leadsTo: ["typescript-types", "react-fundamentals"],
    visualizationId: "js-event-loop",
    whatIsIt:
      "JavaScript is a single-threaded, non-blocking, asynchronous language that powers web browsers and Node.js servers.",
    whyCreated:
      "Created to make web pages interactive in the browser without freezing the UI thread while waiting for network requests or timers.",
    whereUsed: [
      "All browser frontends (React, DOM manipulation)",
      "Backend APIs and real-time servers (Node.js)",
    ],
    howItWorksInternally:
      "JS has ONE **Call Stack**. Synchronous functions push/pop on the Call Stack. Async operations (`fetch`, `setTimeout`) are handed off to **Web APIs** (browser/libuv). When done, Promise `.then()` callbacks go to the **Microtask Queue** (higher priority), while `setTimeout` callbacks go to the **Callback/Macrotask Queue**. The **Event Loop** waits until the Call Stack is empty, drains ALL Microtasks first, then takes one Macrotask.",
    nativeExamples: [
      {
        title: "Execution Order: Sync vs Microtask (Promise) vs Macrotask (setTimeout)",
        language: "javascript",
        code: `console.log("1. Sync start");

setTimeout(() => {
  console.log("4. Macrotask (setTimeout)");
}, 0);

Promise.resolve().then(() => {
  console.log("3. Microtask (Promise.then)");
});

console.log("2. Sync end");`,
        expectedOutput: `1. Sync start
2. Sync end
3. Microtask (Promise.then)
4. Macrotask (setTimeout)`,
        lineByLineExplanation:
          "Even with `0ms` delay, `setTimeout` waits in the Macrotask Queue. The Event Loop always drains the Microtask Queue (`Promise.then`) before picking up `setTimeout`.",
      },
      {
        title: "Async/Await with Error Handling",
        language: "javascript",
        code: `async function fetchUserProfile(userId) {
  try {
    const response = await fetch(\`/api/users/\${userId}\`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Request failed:", error);
  }
}`,
        expectedOutput: `// Pauses this async function at 'await' without blocking the browser UI`,
        lineByLineExplanation:
          "`async/await` is syntactic sugar over Promises. While waiting for `fetch`, the Call Stack is free to handle clicks and animations.",
      },
    ],
    practicalScenarioTitle: "Why a `while(true)` Loop Freezes the Entire Browser Tab",
    practicalScenarioDescription:
      "Because JavaScript has only one Call Stack, an infinite synchronous loop never lets the Event Loop run, blocking clicks, rendering, and Promises.",
    practicalScenarioCode: `// Never block the main thread with heavy synchronous loops.
// Offload heavy work or break it into async chunks.`,
    comparisons: [
      {
        technology: "Microtask Queue vs Callback Queue",
        whenToUse: "Microtasks for Promises; Macrotasks for timers/UI events",
        keyDifference:
          "Microtasks (Promise callbacks) always run immediately after the current Call Stack clears, before any `setTimeout` macrotask.",
      },
    ],
    advantages: ["Non-blocking I/O on a single thread.", "Runs natively in every browser."],
    limitations: ["Single-threaded CPU execution; dynamic typing without TypeScript."],
    commonMisconceptions: [
      "`setTimeout(fn, 0)` does NOT run immediately — it runs only after the Call Stack and all Microtasks finish.",
    ],
    interviewQuestions: [
      {
        id: "iq-js-1",
        category: "JavaScript",
        difficulty: "Beginner",
        question: "Explain how the JavaScript Event Loop handles `setTimeout` vs `Promise.then()`.",
        timeLimitSeconds: 90,
        expectedKeywords: ["call stack", "microtask", "macrotask", "event loop", "single-threaded"],
        expectedAnswer:
          "JavaScript executes synchronous code on a single Call Stack. Async callbacks from `Promise.then` are placed in the Microtask Queue, while `setTimeout` callbacks go to the Callback (Macrotask) Queue. Once the Call Stack is empty, the Event Loop drains the entire Microtask Queue before executing the next Macrotask.",
        followUpQuestion: "What is a closure in JavaScript?",
      },
    ],
    explainItPrompt:
      "Explain how JavaScript can handle asynchronous network requests even though it is single-threaded.",
    explainItRequiredConcepts: ["call stack", "web apis", "microtask", "event loop", "non-blocking"],
    explainItReference:
      "JS runs code on one Call Stack, but hands off slow work like `fetch` or `setTimeout` to browser Web APIs. When those finish, their callbacks wait in queues, and the Event Loop pushes them onto the Call Stack once it is empty.",
    recallTest: [
      {
        question: "Which queue has higher priority when the Call Stack becomes empty?",
        options: ["Callback (Macrotask) Queue", "Microtask Queue (Promises)", "Render Queue", "Network Queue"],
        correctIndex: 1,
        explanation: "The Event Loop always drains all Microtasks before taking one Macrotask.",
      },
    ],
  },
  {
    id: "typescript-types",
    title: "TypeScript Interfaces, Unions & Generics",
    category: "Programming Languages",
    weekNumber: 1,
    estimatedMinutes: 25,
    prerequisites: ["javascript-async-event-loop"],
    leadsTo: ["react-fundamentals"],
    whatIsIt:
      "TypeScript is a statically typed superset of JavaScript that compiles down to plain JavaScript.",
    whyCreated:
      "Large JavaScript codebases suffer from runtime `undefined is not a function` errors. TypeScript catches type mismatches in your editor before the code ever runs.",
    whereUsed: ["Modern React & Next.js apps", "Node.js backends & shared API contracts"],
    howItWorksInternally:
      "The TypeScript compiler (`tsc`) checks types at build time and then **erases** all type annotations, emitting standard JavaScript. Zero type overhead exists at runtime.",
    nativeExamples: [
      {
        title: "Interfaces, Discriminated Unions & Generics",
        language: "typescript",
        code: `// Generic API wrapper reusable for any data type T
interface ApiResponse<T> {
  success: boolean;
  data: T;
}

// Discriminated union for safe state handling
type LoadState =
  | { status: "loading" }
  | { status: "ready"; items: string[] }
  | { status: "error"; message: string };

function renderStatus(state: LoadState): string {
  if (state.status === "loading") return "Loading...";
  if (state.status === "error") return \`Error: \${state.message}\`;
  return \`Loaded \${state.items.length} items\`;
}`,
        expectedOutput: `// Compiled to clean JS with all interfaces erased`,
        lineByLineExplanation:
          "Type narrowing checks `state.status` so TypeScript knows `state.items` only exists when `status === 'ready'`.",
      },
    ],
    practicalScenarioTitle: "Preventing API Contract Drift",
    practicalScenarioDescription:
      "Defining `interface TopicProgress` ensures every component accessing `topic.quiz_score` gets autocomplete and compile-time safety.",
    practicalScenarioCode: `const response: ApiResponse<{ id: number }> = { success: true, data: { id: 1 } };`,
    comparisons: [
      {
        technology: "interface vs type",
        whenToUse: "interface for object shapes; type for unions/primitives",
        keyDifference: "`type` supports unions (`A | B`) and intersections; `interface` supports declaration merging.",
      },
    ],
    advantages: ["Catches typos and null bugs at compile time.", "Self-documenting APIs."],
    limitations: ["Types disappear at runtime; external JSON still needs runtime validation (e.g., Pydantic or Zod)."],
    commonMisconceptions: ["TypeScript does NOT validate API JSON at runtime — it only checks types at compile time."],
    interviewQuestions: [
      {
        id: "iq-ts-1",
        category: "TypeScript",
        difficulty: "Beginner",
        question: "What are Generics in TypeScript and why do we use them instead of `any`?",
        timeLimitSeconds: 75,
        expectedKeywords: ["reusable", "type safety", "any", "compile time"],
        expectedAnswer:
          "Generics let us write reusable functions or interfaces that work with multiple types while preserving type safety. Unlike `any`, which disables type checking, a generic `<T>` remembers the exact type passed in.",
        followUpQuestion: "Does TypeScript exist at runtime in the browser?",
      },
    ],
    explainItPrompt: "Explain what happens to TypeScript interfaces when your code runs in the browser.",
    explainItRequiredConcepts: ["compile time", "erased", "javascript", "runtime"],
    explainItReference:
      "TypeScript checks all types at compile time, then erases interfaces and type annotations to output plain JavaScript. At runtime in the browser, only JavaScript executes.",
    recallTest: [
      {
        question: "What happens to a TypeScript `interface` after compilation?",
        options: [
          "It becomes a JavaScript class",
          "It is completely erased from the emitted JavaScript",
          "It runs in a separate Web Worker",
          "It converts to JSON Schema",
        ],
        correctIndex: 1,
        explanation: "TypeScript performs structural type checking at compile time and erases type annotations in the output JS.",
      },
    ],
  },
  {
    id: "sql-fundamentals",
    title: "SQL Queries, Joins & Transactions",
    category: "Programming Languages",
    weekNumber: 1,
    estimatedMinutes: 35,
    prerequisites: [],
    leadsTo: ["db-indexing-btree", "relational-dbs"],
    interactiveSandbox: "sql",
    whatIsIt:
      "SQL (Structured Query Language) is the declarative language used to define schemas, query data, and manage transactions in relational databases.",
    whyCreated:
      "Instead of writing procedural loops to scan files on disk, SQL lets you declare *what* data you want, and the database query planner figures out *how* to fetch it efficiently.",
    whereUsed: ["MySQL, PostgreSQL, SQLite, SQL Server", "Backend analytics, user accounts, financial ledgers"],
    howItWorksInternally:
      "The DB parses SQL -> checks permissions/schema -> Query Optimizer picks an execution plan (index scan vs sequential scan) -> Storage Engine reads pages from disk/buffer pool -> returns rows.",
    nativeExamples: [
      {
        title: "JOIN, GROUP BY & Atomic Transaction",
        language: "sql",
        code: `-- Join users with enrollments and compute average progress
SELECT u.name, COUNT(e.id) AS total_courses, AVG(e.progress_percent) AS avg_progress
FROM users u
INNER JOIN enrollments e ON u.id = e.user_id
GROUP BY u.id, u.name
HAVING AVG(e.progress_percent) >= 50;

-- Atomic transaction: either both updates succeed or neither does
BEGIN TRANSACTION;
UPDATE enrollments SET progress_percent = 100 WHERE user_id = 1 AND course_id = 1;
COMMIT;`,
        expectedOutput: `name       | total_courses | avg_progress
Sankarshan | 2             | 90.0
Priya      | 1             | 95.0`,
        lineByLineExplanation:
          "`INNER JOIN` matches rows using foreign keys. `GROUP BY` aggregates per user, and `HAVING` filters groups *after* aggregation (unlike `WHERE`, which filters rows *before* grouping).",
      },
    ],
    practicalScenarioTitle: "Safe Bank Transfer Using Transactions",
    practicalScenarioDescription:
      "Debiting Account A and crediting Account B must happen together. If the server crashes in between, `ROLLBACK` restores Account A.",
    practicalScenarioCode: `BEGIN TRANSACTION;
UPDATE accounts SET balance = balance - 500 WHERE id = 1;
UPDATE accounts SET balance = balance + 500 WHERE id = 2;
COMMIT;`,
    comparisons: [
      {
        technology: "WHERE vs HAVING",
        whenToUse: "WHERE for individual rows; HAVING for aggregated groups",
        keyDifference: "`WHERE` filters rows before `GROUP BY`; `HAVING` filters grouped results after `GROUP BY`.",
      },
      {
        technology: "INNER JOIN vs LEFT JOIN",
        whenToUse: "INNER for matching pairs; LEFT to keep all left-table rows",
        keyDifference: "`LEFT JOIN` keeps unmatched rows from the left table with `NULL`s on the right.",
      },
    ],
    advantages: ["Declarative, standardized, and backed by ACID guarantees."],
    limitations: ["Rigid schema requires migrations when data structure changes frequently."],
    commonMisconceptions: ["SQL execution order starts with `FROM` and `JOIN`, not `SELECT`!"],
    interviewQuestions: [
      {
        id: "iq-sql-1",
        category: "Database",
        difficulty: "Beginner",
        question: "What is the difference between `WHERE` and `HAVING` in SQL?",
        timeLimitSeconds: 60,
        expectedKeywords: ["WHERE", "HAVING", "GROUP BY", "aggregate", "rows"],
        expectedAnswer:
          "`WHERE` filters individual rows before grouping happens, so it cannot use aggregate functions like `COUNT()` or `AVG()`. `HAVING` runs after `GROUP BY` and filters the aggregated groups.",
        followUpQuestion: "What is the difference between `DELETE`, `TRUNCATE`, and `DROP`?",
      },
    ],
    explainItPrompt: "Explain what a SQL JOIN does and why transactions use COMMIT and ROLLBACK.",
    explainItRequiredConcepts: ["foreign key", "combine tables", "atomic", "commit", "rollback"],
    explainItReference:
      "A JOIN combines rows from two tables based on a matching column like a foreign key. Transactions group multiple SQL statements into one atomic unit: COMMIT saves all changes permanently, while ROLLBACK undoes them all if an error happens.",
    recallTest: [
      {
        question: "Which SQL clause is evaluated FIRST when executing a query?",
        options: ["SELECT", "ORDER BY", "FROM", "LIMIT"],
        correctIndex: 2,
        explanation: "SQL logically evaluates `FROM` (and `JOIN`s) first to gather the working dataset before `WHERE`, `GROUP BY`, `SELECT`, and `ORDER BY`.",
      },
    ],
  },
];
