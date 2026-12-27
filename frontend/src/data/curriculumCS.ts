import type { LessonTopic } from "../types/curriculum";

export const CS_FUNDAMENTALS_TOPICS: LessonTopic[] = [
  {
    id: "oop-solid",
    title: "Object-Oriented Programming & SOLID Principles",
    category: "CS Fundamentals",
    weekNumber: 1,
    estimatedMinutes: 30,
    prerequisites: ["java-oop-jvm"],
    leadsTo: ["spring-boot-fundamentals"],
    whatIsIt:
      "OOP models software around objects combining state and behavior using Encapsulation, Abstraction, Inheritance, and Polymorphism, guided by SOLID design principles.",
    whyCreated:
      "Large procedural codebases become fragile when global data is modified everywhere. OOP groups data with the methods that own it and decouples modules via interfaces.",
    whereUsed: ["Java, C++, Python, TypeScript backend services and domain models"],
    howItWorksInternally:
      "Polymorphism works via **virtual method tables (vtables)** in C++/JVM: at runtime, the JVM inspects the actual object type on the Heap and dispatches to the overridden method.",
    nativeExamples: [
      {
        title: "Composition over Inheritance + Dependency Inversion (SOLID)",
        language: "java",
        code: `interface PaymentProcessor {
    void charge(double amount);
}

class StripeProcessor implements PaymentProcessor {
    public void charge(double amount) {
        System.out.println("Charged $" + amount + " via Stripe");
    }
}

class CheckoutService {
    private final PaymentProcessor processor; // Composition + Dependency Inversion

    public CheckoutService(PaymentProcessor processor) {
        this.processor = processor;
    }

    public void completeOrder(double total) {
        processor.charge(total);
    }
}`,
        expectedOutput: `Charged $49.99 via Stripe`,
        lineByLineExplanation:
          "`CheckoutService` depends on the `PaymentProcessor` abstraction, not `StripeProcessor` directly (Dependency Inversion Principle).",
      },
    ],
    practicalScenarioTitle: "Why Composition Beats Deep Inheritance Trees",
    practicalScenarioDescription:
      "Deep `Animal -> Mammal -> Dog -> PoliceDog` hierarchies break when requirements change. Favor Composition (`has-a` interface field) over Inheritance (`is-a`).",
    practicalScenarioCode: `// Prefer: class Car { private Engine engine; } over class Car extends Engine`,
    comparisons: [
      {
        technology: "Compile-time vs Runtime Polymorphism",
        whenToUse: "Overloading for convenience; Overriding for extensibility",
        keyDifference: "Method overloading is resolved at compile time; method overriding is resolved at runtime via dynamic dispatch.",
      },
    ],
    advantages: ["Modular, testable, and extensible architectures."],
    limitations: ["Over-engineering small scripts with unnecessary interfaces adds boilerplate."],
    commonMisconceptions: ["OOP is NOT just creating classes with getters/setters for every field — true encapsulation protects invariants."],
    interviewQuestions: [
      {
        id: "iq-oop-1",
        category: "OOP",
        difficulty: "Beginner",
        question: "Why is Composition often preferred over Inheritance?",
        timeLimitSeconds: 60,
        expectedKeywords: ["coupling", "flexible", "has-a", "is-a", "runtime"],
        expectedAnswer:
          "Inheritance creates tight coupling between parent and child classes and locks you into a single parent hierarchy. Composition ('has-a') lets you swap behaviors at runtime via interfaces without breaking subclasses when a parent class changes.",
        followUpQuestion: "Explain the Single Responsibility and Open/Closed principles.",
      },
    ],
    explainItPrompt: "Explain the four pillars of OOP with a quick real-world example.",
    explainItRequiredConcepts: ["encapsulation", "abstraction", "inheritance", "polymorphism"],
    explainItReference:
      "Encapsulation hides internal state behind methods; Abstraction exposes only essential interfaces; Inheritance shares behavior from a parent; Polymorphism lets different classes respond to the same interface method differently.",
    recallTest: [
      {
        question: "Which SOLID principle says high-level modules should depend on abstractions (interfaces) rather than concrete classes?",
        options: ["Single Responsibility", "Liskov Substitution", "Dependency Inversion", "Interface Segregation"],
        correctIndex: 2,
        explanation: "Dependency Inversion decouples business logic from concrete implementations.",
      },
    ],
  },
  {
    id: "os-processes-threads-memory",
    title: "Operating Systems: Processes, Threads, Memory & Deadlocks",
    category: "CS Fundamentals",
    weekNumber: 1,
    estimatedMinutes: 35,
    prerequisites: [],
    leadsTo: ["docker-containers"],
    whatIsIt:
      "An Operating System manages CPU scheduling, isolated virtual memory, and synchronization between concurrent processes and threads.",
    whyCreated:
      "Multiple programs need to share limited CPU cores and RAM safely without crashing or reading each other's memory.",
    whereUsed: ["Every backend server, JVM, Python runtime, and Docker container"],
    howItWorksInternally:
      "A **Process** has its own isolated Virtual Memory space (via Page Tables) and file descriptors. **Threads** inside a process share the same Heap and code, but each thread has its own Stack and CPU registers. Context switching between threads is much faster than switching processes because memory mappings (TLB/Page Table) don't need to be flushed.",
    nativeExamples: [
      {
        title: "Preventing Deadlock via Consistent Lock Ordering",
        language: "python",
        code: `import threading

lock_a = threading.Lock()
lock_b = threading.Lock()

# SAFE: Both threads acquire lock_a BEFORE lock_b (breaks circular wait!)
def safe_worker():
    with lock_a:
        with lock_b:
            print("Acquired both locks without deadlock")`,
        expectedOutput: `Acquired both locks without deadlock`,
        lineByLineExplanation:
          "Deadlock requires 4 Coffman conditions (Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait). Always acquiring locks in the same global order breaks Circular Wait.",
      },
    ],
    practicalScenarioTitle: "Mutex vs Semaphore",
    practicalScenarioDescription:
      "Use a Mutex (binary ownership lock) to protect a critical section so only 1 thread edits a bank balance. Use a Semaphore (counter) to limit a DB connection pool to max 10 concurrent connections.",
    practicalScenarioCode: `// Mutex = ownership (1 thread locks & unlocks)
// Semaphore = signaling / counting N available permits`,
    comparisons: [
      {
        technology: "Process vs Thread",
        whenToUse: "Processes for isolation; Threads for shared-memory concurrency",
        keyDifference: "Processes have separate virtual memory; Threads share Heap memory within one process.",
      },
    ],
    advantages: ["Virtual memory protects processes and enables memory overcommit via paging."],
    limitations: ["Excessive threads cause heavy context-switching overhead."],
    commonMisconceptions: ["Thrashing happens when the OS spends more time swapping memory pages to disk than running code."],
    interviewQuestions: [
      {
        id: "iq-os-1",
        category: "OS",
        difficulty: "Beginner",
        question: "What is the difference between a Process and a Thread, and what are the 4 conditions for a Deadlock?",
        timeLimitSeconds: 90,
        expectedKeywords: ["virtual memory", "shared heap", "mutual exclusion", "hold and wait", "no preemption", "circular wait"],
        expectedAnswer:
          "A Process is an independent program with its own isolated virtual memory space, while Threads are lightweight execution units inside a process that share the Heap but have separate Stacks. Deadlock occurs when Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait all hold simultaneously.",
        followUpQuestion: "What is Virtual Memory and Paging?",
      },
    ],
    explainItPrompt: "Explain what happens during a context switch and why threads are lighter than processes.",
    explainItRequiredConcepts: ["virtual memory", "stack", "heap", "registers", "context switch"],
    explainItReference:
      "During a context switch, the OS saves the current CPU registers and loads the next task's state. Threads are lighter than processes because they share the same virtual memory and Heap, only switching their Stack and registers.",
    recallTest: [
      {
        question: "Which memory region is shared among all threads of the same process?",
        options: ["Thread Stack", "CPU Registers", "Heap Memory", "Program Counter"],
        correctIndex: 2,
        explanation: "All threads in a process share the Heap and global/static data.",
      },
    ],
  },
  {
    id: "computer-networks-tcp-http",
    title: "Computer Networks: DNS, TCP Handshake, TLS & HTTP",
    category: "CS Fundamentals",
    weekNumber: 1,
    estimatedMinutes: 35,
    prerequisites: [],
    leadsTo: ["rest-apis-lifecycle", "nginx-reverse-proxy"],
    visualizationId: "tcp-handshake",
    whatIsIt:
      "Computer networking layers (OSI / TCP-IP) move bytes reliably from your browser to a remote server using DNS, IP routing, TCP connections, TLS encryption, and HTTP.",
    whyCreated:
      "Raw internet packets can be dropped, duplicated, or arrive out of order. TCP adds reliability on top of IP, and TLS adds encryption.",
    whereUsed: ["Every API call, browser request, database connection, and microservice"],
    howItWorksInternally:
      "1. **DNS** resolves `api.example.com` -> IP address.\n2. **TCP 3-Way Handshake**: Client sends `SYN` -> Server replies `SYN-ACK` -> Client sends `ACK`.\n3. **TLS Handshake** negotiates encryption keys and verifies the server's certificate.\n4. **HTTP** sends `GET /users` over that encrypted stream.",
    nativeExamples: [
      {
        title: "Inspecting DNS, TCP & HTTP Headers from CLI",
        language: "bash",
        code: `# 1. Resolve domain name to IP
nslookup github.com

# 2. Trace full HTTP + TLS connection timing
curl -Iv https://api.github.com`,
        expectedOutput: `* Connected to api.github.com port 443
* TLSv1.3 (OUT), TLS handshake, Client hello
> GET / HTTP/2
< HTTP/2 200`,
        lineByLineExplanation:
          "`curl -Iv` reveals the DNS resolution, TCP port 443 connection, TLS 1.3 handshake, and HTTP response headers.",
      },
    ],
    practicalScenarioTitle: "TCP vs UDP in Real Applications",
    practicalScenarioDescription:
      "Use **TCP** for HTTP, REST APIs, and PostgreSQL where every byte must arrive in order. Use **UDP** for video calls (WebRTC) and gaming where low latency matters more than retransmitting one lost frame.",
    practicalScenarioCode: `// HTTP/1.1 & HTTP/2 -> TCP (port 80/443)
// DNS lookup -> UDP (port 53)`,
    comparisons: [
      {
        technology: "TCP vs UDP",
        whenToUse: "TCP for reliability; UDP for real-time low-latency streams",
        keyDifference: "TCP is connection-oriented with ACKs and retransmissions; UDP is connectionless and fire-and-forget.",
      },
    ],
    advantages: ["Layered abstraction means HTTP doesn't worry about Wi-Fi packet loss."],
    limitations: ["TCP + TLS handshakes add round-trip latency on new connections (mitigated by Keep-Alive / HTTP/3)."],
    commonMisconceptions: ["HTTPS is NOT a separate protocol from HTTP — it is HTTP running inside an encrypted TLS tunnel."],
    interviewQuestions: [
      {
        id: "iq-net-1",
        category: "Networking",
        difficulty: "Beginner",
        question: "Walk through what happens when you type `https://google.com` in a browser.",
        timeLimitSeconds: 90,
        expectedKeywords: ["DNS", "TCP", "SYN", "TLS", "HTTP", "DOM"],
        expectedAnswer:
          "The browser looks up the IP via DNS, opens a TCP connection using the 3-way handshake (SYN, SYN-ACK, ACK), completes a TLS handshake to establish encryption, sends an HTTP GET request, and parses the returned HTML into the DOM.",
        followUpQuestion: "Why does TCP need a 3-way handshake instead of 2-way?",
      },
    ],
    explainItPrompt: "Explain the TCP 3-way handshake and why HTTPS needs TLS on top of TCP.",
    explainItRequiredConcepts: ["SYN", "SYN-ACK", "ACK", "encryption", "certificate"],
    explainItReference:
      "TCP establishes a reliable connection using SYN, SYN-ACK, and ACK so both sides confirm they can send and receive. TLS then runs on top to verify the server's certificate and encrypt the HTTP traffic.",
    recallTest: [
      {
        question: "Which transport protocol is connectionless and prioritizes speed over guaranteed delivery?",
        options: ["TCP", "UDP", "HTTPS", "SMTP"],
        correctIndex: 1,
        explanation: "UDP skips handshakes and retransmissions, making it ideal for real-time audio/video.",
      },
    ],
  },
  {
    id: "dbms-acid-normalization",
    title: "DBMS: Normalization, ACID Properties & Isolation Levels",
    category: "CS Fundamentals",
    weekNumber: 1,
    estimatedMinutes: 30,
    prerequisites: ["sql-fundamentals"],
    leadsTo: ["db-indexing-btree"],
    whatIsIt:
      "DBMS fundamentals explain how relational databases avoid duplicate data (Normalization) and guarantee reliable concurrent transactions (ACID & Isolation Levels).",
    whyCreated:
      "Storing duplicate customer addresses in 100 order rows causes update anomalies, and concurrent users editing the same row can corrupt data without isolation.",
    whereUsed: ["Database schema design, banking, inventory systems"],
    howItWorksInternally:
      "**ACID**:\n- **Atomicity**: All or nothing (Undo log).\n- **Consistency**: Constraints/foreign keys always valid.\n- **Isolation**: Concurrent transactions don't corrupt each other (Locks / MVCC).\n- **Durability**: Committed data survives crashes (Write-Ahead Log / WAL).",
    nativeExamples: [
      {
        title: "Normalizing a Table to 3NF",
        language: "sql",
        code: `-- Before (Unnormalized): customer_email repeated in every order row
-- After (3NF): Separate customers and orders linked by foreign key
CREATE TABLE customers (
    id INTEGER PRIMARY KEY,
    email TEXT UNIQUE NOT NULL
);

CREATE TABLE orders (
    id INTEGER PRIMARY KEY,
    customer_id INTEGER REFERENCES customers(id),
    total_cents INTEGER NOT NULL
);`,
        expectedOutput: `// Updating a customer's email now updates 1 row instead of 1,000 order rows`,
        lineByLineExplanation:
          "3NF removes transitive dependencies so every non-key column depends only on the primary key ('the key, the whole key, and nothing but the key').",
      },
    ],
    practicalScenarioTitle: "Understanding Isolation Levels",
    practicalScenarioDescription:
      "Read Committed prevents Dirty Reads; Repeatable Read prevents Non-Repeatable Reads; Serializable prevents Phantom Reads at the cost of lower concurrency.",
    practicalScenarioCode: `SET TRANSACTION ISOLATION LEVEL READ COMMITTED;`,
    comparisons: [
      {
        technology: "Normalization vs Denormalization",
        whenToUse: "Normalize for write integrity; Denormalize selectively for read speed",
        keyDifference: "Normalization eliminates redundancy; Denormalization duplicates data intentionally to avoid expensive JOINs.",
      },
    ],
    advantages: ["Prevents update/delete anomalies and guarantees data integrity."],
    limitations: ["Over-normalization can require many JOINs on high-read dashboards."],
    commonMisconceptions: ["Durability is achieved via the Write-Ahead Log (WAL) BEFORE data pages are even flushed to disk."],
    interviewQuestions: [
      {
        id: "iq-dbms-1",
        category: "DBMS",
        difficulty: "Beginner",
        question: "Explain ACID properties in DBMS with a practical example.",
        timeLimitSeconds: 75,
        expectedKeywords: ["Atomicity", "Consistency", "Isolation", "Durability", "transaction"],
        expectedAnswer:
          "Atomicity ensures all steps in a transaction succeed or all roll back. Consistency keeps database rules/constraints valid. Isolation ensures concurrent transactions don't interfere. Durability guarantees committed changes survive power loss via the Write-Ahead Log.",
        followUpQuestion: "What is a Dirty Read?",
      },
    ],
    explainItPrompt: "Explain what ACID stands for and why Normalization (1NF-3NF) matters.",
    explainItRequiredConcepts: ["Atomicity", "Consistency", "Isolation", "Durability", "redundancy"],
    explainItReference:
      "ACID guarantees reliable transactions: Atomicity (all or nothing), Consistency (valid constraints), Isolation (safe concurrency), Durability (survives crashes). Normalization reduces data redundancy and update anomalies.",
    recallTest: [
      {
        question: "Which ACID property guarantees that committed data is not lost even if the server crashes 1ms later?",
        options: ["Atomicity", "Consistency", "Isolation", "Durability"],
        correctIndex: 3,
        explanation: "Durability persists committed transactions to non-volatile storage (via WAL).",
      },
    ],
  },
  {
    id: "dsa-java-fundamentals",
    title: "DSA in Java: Arrays, HashMaps, Binary Search & Complexity",
    category: "CS Fundamentals",
    weekNumber: 1,
    estimatedMinutes: 40,
    prerequisites: ["java-oop-jvm"],
    leadsTo: ["system-design-foundations"],
    whatIsIt:
      "Data Structures & Algorithms (DSA) teach how to organize data in memory and choose algorithms with optimal Time and Space Complexity (Big-O).",
    whyCreated:
      "A naive O(n^2) nested loop on 100,000 items takes 10 billion operations (~10 seconds), while an O(n) HashMap solution takes 100,000 operations (~1 millisecond).",
    whereUsed: ["Technical coding interviews, search engines, caching, routing"],
    howItWorksInternally:
      "`HashMap<K, V>` computes `key.hashCode()`, maps it to a bucket array index, and stores entries (converting long chains to balanced trees in Java 8+ for O(log n) worst-case). **Binary Search** halves a sorted array each step for O(log n) lookup.",
    nativeExamples: [
      {
        title: "Two Sum in O(n) Using Java HashMap + Binary Search O(log n)",
        language: "java",
        code: `import java.util.HashMap;
import java.util.Map;

public class DsaPatterns {
    // Time: O(n), Space: O(n)
    public static int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int needed = target - nums[i];
            if (seen.containsKey(needed)) {
                return new int[] { seen.get(needed), i };
            }
            seen.put(nums[i], i);
        }
        return new int[] {};
    }

    // Time: O(log n), Space: O(1) on sorted array
    public static int binarySearch(int[] sorted, int target) {
        int left = 0, right = sorted.length - 1;
        while (left <= right) {
            int mid = left + (right - left) / 2; // Avoids integer overflow
            if (sorted[mid] == target) return mid;
            if (sorted[mid] < target) left = mid + 1;
            else right = mid - 1;
        }
        return -1;
    }
}`,
        expectedOutput: `twoSum([2, 7, 11, 15], 9) -> [0, 1]`,
        lineByLineExplanation:
          "Using `left + (right - left) / 2` avoids `(left + right)` integer overflow. `HashMap.containsKey` turns a nested O(n^2) search into O(n).",
      },
    ],
    practicalScenarioTitle: "Why Space-Time Trade-offs Appear Everywhere",
    practicalScenarioDescription:
      "Two Sum trades O(n) extra RAM for a HashMap to drop time from O(n^2) to O(n). Caching in Redis is the exact same trade-off at system scale!",
    practicalScenarioCode: `// ArrayList: O(1) random access, O(n) middle insert
// LinkedList: O(n) access, O(1) head/tail insert
// HashMap: O(1) avg lookup, unordered`,
    comparisons: [
      {
        technology: "ArrayList vs LinkedList vs HashMap (Java)",
        whenToUse: "ArrayList for indexed reads; HashMap for key-value lookups",
        keyDifference: "ArrayList is cache-friendly contiguous memory; HashMap gives O(1) key lookup.",
      },
    ],
    advantages: ["Builds strong problem-solving and Big-O reasoning for interviews."],
    limitations: ["Always check edge cases: empty input, duplicates, negative numbers, integer overflow."],
    commonMisconceptions: ["`HashMap` is O(1) *average*, not guaranteed worst-case if all keys collide."],
    interviewQuestions: [
      {
        id: "iq-dsa-1",
        category: "General SWE",
        difficulty: "Beginner",
        question: "How does a `HashMap` achieve O(1) average lookup in Java, and what happens on a hash collision?",
        timeLimitSeconds: 75,
        expectedKeywords: ["hashCode", "bucket", "collision", "equals", "O(1)"],
        expectedAnswer:
          "HashMap calls `key.hashCode()` to compute an array bucket index in O(1). If two keys land in the same bucket (a collision), Java stores them in a linked list (or balanced red-black tree if the bucket exceeds 8 items) and uses `.equals()` to find the exact key.",
        followUpQuestion: "Why must you override both `equals()` and `hashCode()` together?",
      },
    ],
    explainItPrompt: "Explain why Binary Search is O(log n) and when you can and cannot use it.",
    explainItRequiredConcepts: ["sorted", "halves", "O(log n)", "middle"],
    explainItReference:
      "Binary Search only works on sorted data. It checks the middle element and discards half of the remaining search space on every step, reducing n items to 1 in log2(n) steps.",
    recallTest: [
      {
        question: "What is the time complexity of looking up an element in a sorted array of 1,000,000 items using Binary Search?",
        options: ["O(1)", "O(log n) (~20 comparisons)", "O(n)", "O(n log n)"],
        correctIndex: 1,
        explanation: "2^20 is ~1,048,576, so Binary Search takes at most ~20 steps!",
      },
    ],
  },
];
