import { useState } from "react";
import { ShieldAlert, ShieldCheck, Lock } from "lucide-react";
import { CodeBlock } from "../components/common/CodeBlock";

const SECURITY_REFERENCE_TOPICS = [
  {
    name: "CSRF (Cross-Site Request Forgery)",
    vuln: "A malicious site tricks your browser into sending a POST request to bank.com while your session cookie is auto-attached.",
    fix: "Set `SameSite=Lax` (or `Strict`) on cookies and validate anti-CSRF tokens on state-changing requests.",
    question: "Why does `SameSite=Lax` stop most CSRF attacks?",
  },
  {
    name: "CORS (Cross-Origin Resource Sharing)",
    vuln: "Setting `Access-Control-Allow-Origin: *` with `Allow-Credentials: true` exposes private API responses to any website.",
    fix: "Whitelist explicit trusted origins (e.g., `http://localhost:5173`, `https://app.domain.com`).",
    question: "Does CORS protect your API from `curl` or Python scripts?",
  },
  {
    name: "OAuth 2.0 & RBAC (Least Privilege)",
    vuln: "Giving a microservice or user full admin permissions when it only needs read-only access.",
    fix: "Enforce Role-Based Access Control (RBAC) on every endpoint and scope OAuth tokens to minimal permissions.",
    question: "What is the difference between OAuth 2.0 Authorization and Authentication?",
  },
  {
    name: "HTTPS / TLS & Secrets Management",
    vuln: "Sending JWTs over plain HTTP or committing `.env` / AWS keys to GitHub.",
    fix: "Terminate TLS 1.3 at Nginx/ALB, keep `.env` in `.gitignore`, and use IAM Roles or Secrets Manager.",
    question: "What happens if an API key is committed once and deleted in the next commit?",
  },
];

export function SecurityLabPage() {
  // 1. SQL Injection Interactive Demo
  const [sqliInput, setSqliInput] = useState("' OR '1'='1");
  const [sqliSafeMode, setSqliSafeMode] = useState(false);

  const sqliSimulatedQuery = sqliSafeMode
    ? `SELECT id, email, role FROM users WHERE email = ?   -- Bound param: "${sqliInput}"`
    : `SELECT id, email, role FROM users WHERE email = '${sqliInput}'`;

  const sqliIsExploited =
    !sqliSafeMode &&
    (sqliInput.includes("' OR '1'='1") || sqliInput.toLowerCase().includes(" or 1=1"));

  // 2. XSS Interactive Demo
  const [xssInput, setXssInput] = useState('<img src=x onerror="alert(\'XSS\')">');
  const [xssSafeMode, setXssSafeMode] = useState(false);

  // 3. Rate Limiter Simulation
  const [loginAttempts, setLoginAttempts] = useState(0);
  const isRateLimited = loginAttempts >= 5;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Security Learning Lab
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Test vulnerabilities safely in isolated local simulations, inspect why
          they happen, and see the exact secure fix.
        </p>
      </div>

      {/* Lab 1: SQL Injection */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {sqliSafeMode ? (
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            ) : (
              <ShieldAlert className="w-5 h-5 text-rose-400" />
            )}
            <h2 className="text-lg font-semibold">
              1. SQL Injection (SQLi) Simulator
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setSqliSafeMode(!sqliSafeMode)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
              sqliSafeMode
                ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                : "bg-rose-500/20 text-rose-300 border-rose-500/40"
            }`}
          >
            {sqliSafeMode
              ? "Mode: SAFE (Parameterized Query)"
              : "Mode: VULNERABLE (String Concatenation)"}
          </button>
        </div>

        <div className="space-y-2">
          <label className="block text-xs text-zinc-400">
            Simulated Login Email Input:
          </label>
          <input
            type="text"
            value={sqliInput}
            onChange={(e) => setSqliInput(e.target.value)}
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-xs text-zinc-100"
          />
        </div>

        <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-4 font-mono text-xs space-y-2">
          <div className="text-zinc-400">Resulting SQL Sent to Engine:</div>
          <div className={sqliIsExploited ? "text-rose-400" : "text-emerald-300"}>
            {sqliSimulatedQuery}
          </div>
          <div className="pt-2 border-t border-zinc-800 text-zinc-300 font-sans">
            {sqliIsExploited
              ? "ATTACK SUCCEEDED (Simulated): `'1'='1'` is always true, so the query returns ALL users and logs the attacker in as the first user (Admin)!"
              : sqliSafeMode
              ? "DEFENDED: The database treats `' OR '1'='1` strictly as a literal email string, returning 0 rows."
              : "Try entering `' OR '1'='1` in vulnerable mode to see how string concatenation breaks query logic."}
          </div>
        </div>

        <CodeBlock
          title="Vulnerable vs Fixed Python/SQLite Code"
          language="python"
          code={`# VULNERABLE:
cursor.execute(f"SELECT * FROM users WHERE email = '{email}'")

# FIXED (Parameterized):
cursor.execute("SELECT * FROM users WHERE email = ?", (email,))`}
        />
      </section>

      {/* Lab 2: XSS & Brute-Force Rate Limiting */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">
              2. Cross-Site Scripting (XSS)
            </h2>
            <button
              type="button"
              onClick={() => setXssSafeMode(!xssSafeMode)}
              className={`px-2.5 py-1 rounded text-[11px] font-medium border ${
                xssSafeMode
                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                  : "bg-rose-500/20 text-rose-300 border-rose-500/40"
              }`}
            >
              {xssSafeMode ? "Escaped (Safe)" : "Unescaped (Vulnerable)"}
            </button>
          </div>
          <input
            type="text"
            value={xssInput}
            onChange={(e) => setXssInput(e.target.value)}
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-xs text-zinc-100"
          />
          <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-xs space-y-1">
            <div className="text-zinc-400">Browser Output Behavior:</div>
            {xssSafeMode ? (
              <p className="text-emerald-300 font-mono break-all">
                Rendered safely as plain text: {xssInput}
              </p>
            ) : (
              <p className="text-rose-400">
                If injected via `dangerouslySetInnerHTML` or `innerHTML`, the
                browser executes `alert('XSS')` and can steal non-HttpOnly
                cookies! React `{`{userInput}`}` escapes HTML automatically.
              </p>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <Lock className="w-4 h-4 text-indigo-400" />
              3. Brute-Force Rate Limiter
            </h2>
            <button
              type="button"
              onClick={() => setLoginAttempts(0)}
              className="text-xs text-zinc-400 hover:text-zinc-100"
            >
              Reset Counter
            </button>
          </div>
          <p className="text-xs text-zinc-400">
            Simulate rapid failed login attempts against a Redis-backed rate
            limiter (Limit: 5 attempts / minute).
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setLoginAttempts((c) => c + 1)}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white"
            >
              Send Failed Login ({loginAttempts}/5)
            </button>
            <span
              className={`text-xs font-mono font-semibold ${
                isRateLimited ? "text-rose-400" : "text-emerald-400"
              }`}
            >
              {isRateLimited
                ? "HTTP 429 Too Many Requests (Blocked!)"
                : "HTTP 401 Invalid Credentials"}
            </span>
          </div>
        </section>
      </div>

      {/* Additional Security Concepts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SECURITY_REFERENCE_TOPICS.map((item) => (
          <div
            key={item.name}
            className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 space-y-2"
          >
            <h3 className="text-sm font-semibold text-indigo-300">
              {item.name}
            </h3>
            <p className="text-xs text-rose-300/90">
              <span className="font-semibold">Risk: </span>
              {item.vuln}
            </p>
            <p className="text-xs text-emerald-300/90">
              <span className="font-semibold">Defense: </span>
              {item.fix}
            </p>
            <p className="text-[11px] text-zinc-400 pt-1 border-t border-zinc-800/70">
              Interview Q: {item.question}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
