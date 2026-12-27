import type { LessonTopic } from "../types/curriculum";

export const SECURITY_TOPICS: LessonTopic[] = [
  {
    id: "auth-jwt-sessions-oauth",
    title: "Authentication, Sessions, JWT & OAuth 2.0",
    category: "Security",
    weekNumber: 2,
    estimatedMinutes: 35,
    prerequisites: ["rest-apis-lifecycle"],
    leadsTo: ["web-vulnerabilities"],
    visualizationId: "auth-jwt-flow",
    whatIsIt:
      "Authentication verifies *who* a user is; Authorization verifies *what* they are allowed to do (RBAC). Sessions and JWTs keep users logged in across stateless HTTP requests.",
    whyCreated:
      "HTTP is stateless — without a session cookie or signed token, a user would have to type their password on every single click.",
    whereUsed: ["Login systems, API bearer auth, 'Sign in with Google' (OAuth 2.0)"],
    howItWorksInternally:
      "**Session-based**: Server stores `session_id -> user` in Redis/DB and sends `session_id` in an `HttpOnly` cookie.\n**JWT-based**: Server signs a 3-part token (`Header.Payload.Signature`) using a secret key (HMAC) or private key (RSA). Any server with the key can verify the signature without a DB lookup — though Payload is Base64-encoded (readable!), NOT encrypted!",
    nativeExamples: [
      {
        title: "Signing & Verifying a JWT in Python (PyJWT)",
        language: "python",
        code: `import jwt
from datetime import datetime, timedelta, timezone

SECRET = "super-secret-env-key"

# 1. Issue token after verifying password
token = jwt.encode(
    {"sub": "user_101", "role": "student", "exp": datetime.now(timezone.utc) + timedelta(minutes=15)},
    SECRET,
    algorithm="HS256",
)

# 2. Verify token on protected endpoint
payload = jwt.decode(token, SECRET, algorithms=["HS256"])
print(payload["sub"], payload["role"])`,
        expectedOutput: `user_101 student`,
        lineByLineExplanation:
          'If an attacker edits "role": "admin" in the Base64 payload, the HMAC signature won\'t match SECRET and jwt.decode throws InvalidSignatureError.',
      },
    ],
    practicalScenarioTitle: "Why Short-Lived Access Tokens + Refresh Tokens Matter",
    practicalScenarioDescription:
      "Because JWTs are stateless, you cannot easily revoke a stolen JWT before it expires. Keep access tokens short (15 min) and store revocable refresh tokens securely.",
    practicalScenarioCode: `// Always set HttpOnly, Secure, SameSite=Lax on auth cookies.`,
    comparisons: [
      {
        technology: "Sessions vs JWT",
        whenToUse: "Sessions for instant server-side revocation; JWT for stateless microservices",
        keyDifference: "Sessions store state on the server (easy logout/revoke); JWTs store signed claims on the client.",
      },
    ],
    advantages: ["Stateless verification across multiple backend instances with JWT."],
    limitations: ["JWTs cannot be revoked instantly without a Redis blacklist."],
    commonMisconceptions: ["JWT payload is Base64-encoded, NOT encrypted — never put passwords or secrets inside a JWT payload!"],
    interviewQuestions: [
      {
        id: "iq-auth-1",
        category: "Security",
        difficulty: "Beginner",
        question: "What are the three parts of a JWT, and is a JWT encrypted by default?",
        timeLimitSeconds: 75,
        expectedKeywords: ["Header", "Payload", "Signature", "Base64", "not encrypted", "tampering"],
        expectedAnswer:
          "A JWT has three Base64Url-encoded parts separated by dots: Header, Payload, and Signature. It is NOT encrypted by default — anyone can decode the Payload to read it. The Signature only guarantees integrity (proving it wasn't tampered with).",
        followUpQuestion: "How do you log a user out if you are using stateless JWTs?",
      },
    ],
    explainItPrompt: "Explain the difference between Authentication and Authorization, and how JWT prevents tampering.",
    explainItRequiredConcepts: ["who you are", "permissions", "signature", "secret", "Base64"],
    explainItReference:
      "Authentication proves who you are, while Authorization checks what you can access. A JWT prevents tampering using its cryptographic Signature: if anyone alters the Base64 payload, the signature check fails on the server.",
    recallTest: [
      {
        question: "Can a user read the claims inside a standard signed JWT?",
        options: [
          "No, it is AES-encrypted",
          "Yes, the payload is only Base64Url-encoded",
          "Only if they have the server's secret key",
          "Only over HTTPS",
        ],
        correctIndex: 1,
        explanation: "Standard JWS/JWT payloads are Base64Url-encoded, so never store sensitive secrets in them.",
      },
    ],
  },
  {
    id: "web-vulnerabilities",
    title: "Password Hashing, SQLi, XSS, CSRF & CORS",
    category: "Security",
    weekNumber: 2,
    estimatedMinutes: 35,
    prerequisites: ["sql-fundamentals", "auth-jwt-sessions-oauth"],
    leadsTo: ["system-design-foundations"],
    whatIsIt:
      "Core web application security defends user credentials (bcrypt/Argon2 + salt) and blocks injection/browser attacks (SQL Injection, XSS, CSRF, misconfigured CORS).",
    whyCreated:
      "Trusting user input or browser defaults allows attackers to dump databases, steal session cookies, or force unintended actions.",
    whereUsed: ["Every login endpoint, SQL query, HTML template, and API CORS middleware"],
    howItWorksInternally:
      "- **Password Hashing**: Slow one-way hash (`bcrypt`/`argon2`) + unique random **salt** per user defeats rainbow tables.\n- **SQLi**: String concatenation mixes code and data; **parameterized queries** keep data strictly separate.\n- **XSS**: Unescaped `<script>` runs in victims' browsers; escape output + `HttpOnly` cookies.\n- **CSRF**: Malicious site triggers a browser request with cookies attached; prevent with `SameSite` cookies + CSRF tokens.",
    nativeExamples: [
      {
        title: "Vulnerable vs Parameterized SQL Query",
        language: "python",
        code: `# VULNERABLE: Attacker enters "' OR '1'='1"
cursor.execute(f"SELECT * FROM users WHERE email = '{user_input}'")

# SAFE: Parameterized query treats input strictly as data, never SQL code
cursor.execute("SELECT * FROM users WHERE email = ?", (user_input,))`,
        expectedOutput: `// Parameterized query safely searches for literal string "' OR '1'='1"`,
        lineByLineExplanation:
          "Prepared statements/parameterized queries compile the SQL structure first, then bind user input as a literal parameter.",
      },
    ],
    practicalScenarioTitle: "Why SHA-256 Is NOT Enough for Passwords",
    practicalScenarioDescription:
      "SHA-256 is designed to be fast (billions of guesses/sec on a GPU). Always use intentionally slow, salted adaptive hashes like `bcrypt` or `Argon2id`.",
    practicalScenarioCode: `// Always use bcrypt / argon2id + per-user random salt.`,
    comparisons: [
      {
        technology: "XSS vs CSRF",
        whenToUse: "Both must be defended separately",
        keyDifference:
          "XSS injects malicious JS into *your* site; CSRF tricks a victim's browser into sending an unwanted authenticated request from *another* site.",
      },
    ],
    advantages: ["Defense-in-depth protects user data and prevents data breaches."],
    limitations: ["Security is only as strong as the weakest endpoint."],
    commonMisconceptions: ["CORS is a browser security feature, NOT a replacement for server-side authentication (curl ignores CORS!)."],
    interviewQuestions: [
      {
        id: "iq-sec-1",
        category: "Security",
        difficulty: "Beginner",
        question: "What is SQL Injection and how do parameterized queries prevent it?",
        timeLimitSeconds: 60,
        expectedKeywords: ["concatenation", "parameterized", "prepared statement", "data", "code"],
        expectedAnswer:
          "SQL Injection happens when untrusted user input is concatenated directly into a SQL string, allowing the input to alter the query logic. Parameterized queries (prepared statements) send the SQL template and the user values separately, so the database treats input strictly as data, never executable SQL.",
        followUpQuestion: "Why do we add a random salt before hashing passwords?",
      },
    ],
    explainItPrompt: "Explain why we salt and hash passwords with bcrypt instead of encrypting them or using plain SHA-256.",
    explainItRequiredConcepts: ["one-way", "salt", "rainbow table", "slow", "bcrypt"],
    explainItReference:
      "Passwords are hashed one-way so even admins cannot decrypt them. A unique random salt stops precomputed rainbow tables, and slow algorithms like bcrypt make brute-force GPU guessing impractical.",
    recallTest: [
      {
        question: "Which cookie flag prevents client-side JavaScript (`document.cookie`) from reading a session cookie during an XSS attack?",
        options: ["Secure", "HttpOnly", "SameSite", "Path=/"],
        correctIndex: 1,
        explanation: "`HttpOnly` blocks JavaScript access to the cookie.",
      },
    ],
  },
];
