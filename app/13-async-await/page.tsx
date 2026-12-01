"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

export default function AsyncAwaitPage() {
  const [fetchResult, setFetchResult] = useState<string[]>([]);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [fetchError, setFetchError] = useState(false);
  const [timingResult, setTimingResult] = useState<string[]>([]);
  const [timingRunning, setTimingRunning] = useState(false);
  const [tryCatchResult, setTryCatchResult] = useState<string[]>([]);

  async function runFetchDemo(shouldError: boolean) {
    setFetchLoading(true);
    setFetchError(false);
    setFetchResult(["Fetching data..."]);
    try {
      if (shouldError) {
        throw new Error("Network request failed: 404 Not Found");
      }
      // Simulate a real fetch with delay
      await new Promise((r) => setTimeout(r, 1200));
      const data = { userId: 1, name: "Alice", role: "Engineer" };
      setFetchResult([
        "✓ fetch() called",
        "✓ await paused execution here...",
        `✓ Response received: ${JSON.stringify(data)}`,
        "✓ Execution resumed after await",
      ]);
    } catch (err: unknown) {
      setFetchError(true);
      setFetchResult([
        "✓ fetch() called",
        `✗ Error caught in catch block: ${err instanceof Error ? err.message : String(err)}`,
        "✓ Program continues — crash avoided",
      ]);
    } finally {
      setFetchLoading(false);
    }
  }

  async function runTimingDemo() {
    setTimingRunning(true);
    setTimingResult([]);
    const logs: string[] = [];

    // Serial
    const serialStart = Date.now();
    logs.push("--- Serial (sequential awaits) ---");
    setTimingResult([...logs]);
    await new Promise((r) => setTimeout(r, 600));
    logs.push("  Task 1 done (600ms)");
    setTimingResult([...logs]);
    await new Promise((r) => setTimeout(r, 600));
    logs.push("  Task 2 done (600ms)");
    const serialTime = Date.now() - serialStart;
    logs.push(`  Total serial time: ~${serialTime}ms`);
    setTimingResult([...logs]);

    logs.push("");
    logs.push("--- Parallel (Promise.all) ---");
    setTimingResult([...logs]);
    const parallelStart = Date.now();
    await Promise.all([
      new Promise((r) => setTimeout(r, 600)),
      new Promise((r) => setTimeout(r, 600)),
    ]);
    const parallelTime = Date.now() - parallelStart;
    logs.push("  Task 1 + Task 2 done simultaneously");
    logs.push(`  Total parallel time: ~${parallelTime}ms`);
    logs.push(`  Saved: ~${serialTime - parallelTime}ms`);
    setTimingResult([...logs]);
    setTimingRunning(false);
  }

  function runTryCatchDemo() {
    const logs: string[] = [];

    // Show what happens without try/catch
    logs.push("Without try/catch — unhandled rejection:");
    logs.push('  async function bad() { await Promise.reject("oops"); }');
    logs.push("  bad() → UnhandledPromiseRejectionWarning ✗");
    logs.push("");
    logs.push("With try/catch — controlled error handling:");
    logs.push("  try { await riskyOperation(); }");
    logs.push("  catch(err) { console.error(err); } ✓");
    logs.push("");
    logs.push("With .catch() chaining:");
    logs.push("  riskyOperation().catch(err => handleError(err)) ✓");
    logs.push("");
    logs.push("Common mistake — forgetting await before the Promise:");
    logs.push("  const result = fetchData(); // Promise, not the value!");
    logs.push("  const result = await fetchData(); // correct ✓");
    setTryCatchResult(logs);
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 max-w-4xl mx-auto">
      <Link href="/" className="text-yellow-400 text-sm hover:underline">← Back</Link>

      <h1 className="text-3xl font-bold mt-4 mb-2 text-yellow-400">async / await</h1>
      <p className="text-slate-400 mb-8 text-sm">
        Syntactic sugar over Promises — write async code that reads like synchronous code, while understanding the pitfalls of sequential vs parallel execution.
      </p>

      {/* Demo 1: Live fetch */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 1: Live fetch with loading & error states</h2>
        <p className="text-slate-400 text-sm mb-4">
          Watch how <code className="text-yellow-300">await</code> pauses execution inside the async function while the rest of the program keeps running.
        </p>
        <div className="flex gap-3 mb-4 flex-wrap">
          <button
            onClick={() => runFetchDemo(false)}
            disabled={fetchLoading}
            className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm disabled:opacity-50"
          >
            {fetchLoading ? "Fetching..." : "Fetch Success"}
          </button>
          <button
            onClick={() => runFetchDemo(true)}
            disabled={fetchLoading}
            className="bg-slate-700 text-slate-100 font-semibold px-4 py-2 rounded-lg hover:bg-slate-600 transition text-sm disabled:opacity-50 border border-slate-600"
          >
            Simulate Error
          </button>
        </div>
        {fetchResult.length > 0 && (
          <div className={`space-y-1 p-3 rounded-lg ${fetchError ? "bg-red-900/20 border border-red-800/40" : "bg-slate-900/60 border border-slate-700"}`}>
            {fetchResult.map((line, i) => (
              <p key={i} className={`text-sm font-mono ${fetchError && line.startsWith("✗") ? "text-red-400" : "text-slate-300"}`}>{line}</p>
            ))}
          </div>
        )}
      </section>

      {/* Code Snippet: basic async/await */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — Basic async/await + try/catch</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`async function getUser(id) {
  try {
    const response = await fetch(\`/api/users/\${id}\`);
    if (!response.ok) throw new Error(\`HTTP \${response.status}\`);
    const user = await response.json(); // second await!
    return user;
  } catch (err) {
    console.error("Failed to fetch user:", err);
    throw err; // re-throw so caller can handle it too
  }
}

// Calling an async function always returns a Promise
const user = await getUser(1);  // inside another async fn
getUser(1).then(user => ...).catch(err => ...); // or with .then()`}</pre>
      </div>

      {/* Demo 2: Serial vs Parallel timing */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 2: Serial vs Parallel timing</h2>
        <p className="text-slate-400 text-sm mb-4">
          Two tasks each take 600ms. Sequential awaits take ~1200ms. <code className="text-yellow-300">Promise.all</code> runs them in parallel — ~600ms total.
        </p>
        <button
          onClick={runTimingDemo}
          disabled={timingRunning}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4 disabled:opacity-50"
        >
          {timingRunning ? "Running..." : "Run Timing Comparison"}
        </button>
        {timingResult.length > 0 && (
          <div className="space-y-1 font-mono text-sm">
            {timingResult.map((line, i) => (
              <p key={i} className={`${line.startsWith("---") ? "text-yellow-400 font-semibold mt-2" : line.includes("Saved") ? "text-green-400" : "text-slate-300"}`}>{line}</p>
            ))}
          </div>
        )}
      </section>

      {/* Code Snippet: Promise.all */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — Serial vs Parallel with Promise.all</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`// ✗ Serial — slow! Each await waits for the previous one
const user    = await fetchUser(id);    // 300ms
const orders  = await fetchOrders(id);  // 300ms
const reviews = await fetchReviews(id); // 300ms
// Total: ~900ms

// ✓ Parallel — fast! All start at the same time
const [user, orders, reviews] = await Promise.all([
  fetchUser(id),    // ┐
  fetchOrders(id),  // ├─ all start simultaneously
  fetchReviews(id), // ┘
]);
// Total: ~300ms (time of the slowest)

// Promise.allSettled — doesn't reject if one fails
const results = await Promise.allSettled([p1, p2, p3]);
results.forEach(r => {
  if (r.status === "fulfilled") console.log(r.value);
  if (r.status === "rejected")  console.log(r.reason);
});`}</pre>
      </div>

      {/* Demo 3: Try/catch patterns */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 3: Error handling patterns</h2>
        <p className="text-slate-400 text-sm mb-4">
          Common async error handling patterns and the most frequent mistakes developers make.
        </p>
        <button
          onClick={runTryCatchDemo}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Show Error Patterns
        </button>
        {tryCatchResult.length > 0 && (
          <div className="space-y-1 font-mono text-sm">
            {tryCatchResult.map((line, i) => (
              <p key={i} className={`${line.includes("✗") ? "text-red-400" : line.includes("✓") ? "text-green-400" : line.startsWith("  ") ? "text-slate-400" : "text-yellow-400"}`}>{line}</p>
            ))}
          </div>
        )}
      </section>

      {/* Code Snippet: common mistakes */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — Common async/await mistakes</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`// Mistake 1: forgetting await
const data = fetchData(); // ← Promise object, not the value!
console.log(data.name);  // undefined

// Mistake 2: await in non-async function
function bad() {
  const result = await fetch(url); // SyntaxError
}

// Mistake 3: not catching errors
async function risky() {
  const data = await mightFail(); // unhandled rejection!
}

// Mistake 4: awaiting in forEach (doesn't work as expected)
ids.forEach(async (id) => {
  await fetchUser(id); // forEach doesn't await these!
});
// Fix: use for...of or Promise.all
for (const id of ids) { await fetchUser(id); }         // serial
await Promise.all(ids.map(id => fetchUser(id)));        // parallel`}</pre>
      </div>

      {/* Interview Tips */}
      <section className="mb-6">
        <h2 className="text-lg font-semibold mb-3 text-yellow-400">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside">
          <li><code className="text-yellow-300">async</code> functions always return a Promise — even if you return a plain value.</li>
          <li><code className="text-yellow-300">await</code> can only be used inside <code className="text-yellow-300">async</code> functions (or at the top-level module scope).</li>
          <li>Sequential awaits are a common performance bug — when tasks are independent, use <code className="text-yellow-300">Promise.all</code>.</li>
          <li>Use <code className="text-yellow-300">Promise.allSettled</code> when you want all results even if some fail.</li>
          <li><code className="text-yellow-300">await</code> in a <code className="text-yellow-300">forEach</code> callback does NOT make the forEach itself await — use <code className="text-yellow-300">for...of</code> or <code className="text-yellow-300">Promise.all</code> instead.</li>
        </ul>
      </section>

      {/* Key Point */}
      <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-yellow-400 font-semibold">Key point:</span>{" "}
        <span className="text-slate-300">
          async/await is syntactic sugar over Promises. <code className="text-yellow-300">await</code> only pauses the current async function, not the whole program. For parallel operations, use <code className="text-yellow-300">Promise.all</code> — not sequential awaits.
        </span>
      </div>
    </div>
  );
}
