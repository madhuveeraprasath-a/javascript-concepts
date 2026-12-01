"use client";
import { useState } from "react";
import Link from "next/link";

const promiseBasicsSnippet = `// Creating a Promise
const p = new Promise((resolve, reject) => {
  // pending → ...
  if (condition) resolve("success value");  // → fulfilled
  else           reject(new Error("oops")); // → rejected
});

// Consuming — .then/.catch/.finally
p
  .then(val => console.log("Resolved:", val))
  .catch(err => console.error("Rejected:", err.message))
  .finally(() => console.log("Always runs"));`;

const chainingSnippet = `// Promise chaining — each .then returns a new Promise
// returning a value wraps it in Promise.resolve(value)
Promise.resolve(1)
  .then(n => n + 1)        // 2
  .then(n => n * 3)        // 6
  .then(n => \`Result: \${n}\`) // "Result: 6"
  .then(msg => console.log(msg));

// Real-world: fetch chain
fetch("/api/user")
  .then(res  => res.json())
  .then(user => fetch(\`/api/posts/\${user.id}\`))
  .then(res  => res.json())
  .then(posts => console.log(posts))
  .catch(err => console.error(err)); // catches any error above`;

const allSnippet = `// Promise.all — ALL must succeed; fails fast on first rejection
const [user, posts] = await Promise.all([
  fetchUser(),   // runs in parallel
  fetchPosts(),  // runs in parallel
]);
// If fetchPosts() rejects, .catch fires immediately
// fetchUser() result is discarded

// Promise.allSettled — waits for ALL; never rejects
const results = await Promise.allSettled([p1, p2, p3]);
results.forEach(r => {
  if (r.status === "fulfilled") console.log(r.value);
  if (r.status === "rejected")  console.log(r.reason);
});`;

type PromiseState = "idle" | "pending" | "fulfilled" | "rejected";

interface SettledResult {
  id: number;
  label: string;
  delay: number;
  fail?: boolean;
  status: "pending" | "fulfilled" | "rejected";
  value?: string;
  reason?: string;
}

interface ChainStep {
  step: number;
  input: number;
  output: number | string;
  code: string;
}

export default function PromisesPage() {
  // Demo 1: even/odd resolve/reject
  const [inputNum, setInputNum] = useState("4");
  const [promiseState, setPromiseState] = useState<PromiseState>("idle");
  const [promiseResult, setPromiseResult] = useState("");

  // Demo 2: Promise.all — 3 fetches, all succeed
  const [allItems, setAllItems] = useState<SettledResult[]>([]);
  const [allRunning, setAllRunning] = useState(false);
  const [allOutcome, setAllOutcome] = useState<"idle" | "done" | "failed">("idle");

  // Demo 3: Promise.allSettled — one rejects
  const [settledItems, setSettledItems] = useState<SettledResult[]>([]);
  const [settledRunning, setSettledRunning] = useState(false);
  const [settledDone, setSettledDone] = useState(false);

  // Demo 4: Promise chaining
  const [chainSteps, setChainSteps] = useState<ChainStep[]>([]);
  const [chainRunning, setChainRunning] = useState(false);

  function runPromiseDemo() {
    const n = parseInt(inputNum, 10);
    if (isNaN(n)) return;

    setPromiseState("pending");
    setPromiseResult("");

    new Promise<string>((resolve, reject) => {
      setTimeout(() => {
        if (n % 2 === 0) resolve(`${n} is even → resolved with "${n} is even!"`);
        else reject(new Error(`${n} is odd → rejected: "Only even numbers allowed"`));
      }, 800);
    })
      .then((val) => {
        setPromiseState("fulfilled");
        setPromiseResult(val);
      })
      .catch((err: Error) => {
        setPromiseState("rejected");
        setPromiseResult(err.message);
      });
  }

  function runAllDemo() {
    const apis = [
      { id: 1, label: "Users API", delay: 900 },
      { id: 2, label: "Posts API", delay: 1400 },
      { id: 3, label: "Tags API", delay: 600 },
    ];
    const initial: SettledResult[] = apis.map((a) => ({ ...a, status: "pending" as const }));
    setAllItems(initial);
    setAllRunning(true);
    setAllOutcome("idle");

    const promises = apis.map(
      (api) =>
        new Promise<string>((resolve) =>
          setTimeout(() => {
            resolve(`${api.label}: 200 OK`);
          }, api.delay)
        )
    );

    // Update each as it resolves (for visual effect)
    apis.forEach((api, i) => {
      promises[i].then((val) => {
        setAllItems((prev) =>
          prev.map((item) => (item.id === api.id ? { ...item, status: "fulfilled", value: val } : item))
        );
      });
    });

    Promise.all(promises)
      .then(() => {
        setAllOutcome("done");
        setAllRunning(false);
      })
      .catch(() => {
        setAllOutcome("failed");
        setAllRunning(false);
      });
  }

  function runSettledDemo() {
    const apis = [
      { id: 1, label: "Service A", delay: 700, fail: false },
      { id: 2, label: "Service B", delay: 1100, fail: true },
      { id: 3, label: "Service C", delay: 500, fail: false },
    ];
    const initial: SettledResult[] = apis.map((a) => ({ ...a, status: "pending" as const }));
    setSettledItems(initial);
    setSettledRunning(true);
    setSettledDone(false);

    const promises = apis.map(
      (api) =>
        new Promise<string>((resolve, reject) =>
          setTimeout(() => {
            if (api.fail) reject(new Error(`${api.label} returned 500`));
            else resolve(`${api.label}: 200 OK`);
          }, api.delay)
        )
    );

    apis.forEach((api, i) => {
      promises[i]
        .then((val) => {
          setSettledItems((prev) =>
            prev.map((item) =>
              item.id === api.id ? { ...item, status: "fulfilled", value: val } : item
            )
          );
        })
        .catch((err: Error) => {
          setSettledItems((prev) =>
            prev.map((item) =>
              item.id === api.id ? { ...item, status: "rejected", reason: err.message } : item
            )
          );
        });
    });

    Promise.allSettled(promises).then(() => {
      setSettledRunning(false);
      setSettledDone(true);
    });
  }

  function runChainDemo() {
    setChainSteps([]);
    setChainRunning(true);

    const steps: ChainStep[] = [];

    Promise.resolve(5)
      .then((n) => {
        steps.push({ step: 1, input: 5, output: n + 10, code: "n + 10" });
        setChainSteps([...steps]);
        return n + 10;
      })
      .then((n) => {
        steps.push({ step: 2, input: steps[0].output as number, output: n * 2, code: "n * 2" });
        setChainSteps([...steps]);
        return n * 2;
      })
      .then((n) => {
        const out = `Result: ${n}`;
        steps.push({ step: 3, input: steps[1].output as number, output: out, code: "`Result: ${n}`" });
        setChainSteps([...steps]);
        setChainRunning(false);
        return out;
      });
  }

  const stateColors: Record<PromiseState, string> = {
    idle: "border-slate-700 text-slate-600",
    pending: "border-yellow-400 text-yellow-400",
    fulfilled: "border-green-400 text-green-400",
    rejected: "border-red-400 text-red-400",
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-mono">
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-10">
        <Link href="/" className="text-yellow-400 text-sm hover:underline">← Back</Link>

        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold text-white">🤝 Promises</h1>
            <span className="text-xs bg-slate-700 text-slate-300 px-2 py-0.5 rounded">Async</span>
          </div>
          <p className="text-slate-400 text-sm leading-relaxed">
            A Promise represents a value that will be available in the future. It has three states: pending, fulfilled,
            or rejected. Promises solve callback hell with composable chaining — each{" "}
            <code className="text-yellow-300">.then()</code> returns a new Promise, letting you transform data step by
            step and catch all errors in one place.
          </p>
        </div>

        {/* Demo 1: even/odd resolve/reject */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-1">Demo 1 — Resolve vs Reject: Even or Odd?</h2>
          <p className="text-slate-400 text-xs mb-4">
            Enter a number. If it&apos;s even the Promise resolves (<code className="text-green-400">.then</code>). If
            odd it rejects (<code className="text-red-400">.catch</code>). Watch the state transition.
          </p>
          <div className="flex gap-3 items-center mb-4">
            <input
              type="number"
              value={inputNum}
              onChange={(e) => setInputNum(e.target.value)}
              className="bg-slate-900 border border-slate-600 text-slate-100 text-xs px-3 py-2 rounded w-24 focus:outline-none focus:border-yellow-400"
              placeholder="number"
            />
            <button
              onClick={runPromiseDemo}
              disabled={promiseState === "pending"}
              className="bg-yellow-400 text-slate-900 text-xs px-4 py-2 rounded font-semibold hover:bg-yellow-300 disabled:opacity-50"
            >
              {promiseState === "pending" ? "Pending..." : "Create Promise"}
            </button>
          </div>

          {/* State badges */}
          <div className="flex gap-2 mb-4">
            {(["pending", "fulfilled", "rejected"] as PromiseState[]).map((s) => (
              <span
                key={s}
                className={`text-xs px-3 py-1 rounded border transition-all ${
                  s === promiseState ? stateColors[s] : "border-slate-700 text-slate-700"
                }`}
              >
                {s}
              </span>
            ))}
          </div>

          {promiseResult && (
            <div
              className={`text-xs px-4 py-2 rounded ${
                promiseState === "fulfilled"
                  ? "bg-green-900/30 text-green-400"
                  : "bg-red-900/30 text-red-400"
              }`}
            >
              {promiseState === "fulfilled" ? ".then:" : ".catch:"} {promiseResult}
            </div>
          )}
          <div className="mt-4">
            <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{promiseBasicsSnippet}</pre>
          </div>
        </div>

        {/* Demo 2: Promise.all */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-1">Demo 2 — Promise.all: All or Nothing</h2>
          <p className="text-slate-400 text-xs mb-4">
            Three simulated fetches run in parallel with different delays. Promise.all waits for all to succeed. If any
            rejects, the entire operation fails fast — the other results are discarded.
          </p>
          <button
            onClick={runAllDemo}
            disabled={allRunning}
            className="bg-yellow-400 text-slate-900 text-xs px-4 py-2 rounded font-semibold hover:bg-yellow-300 disabled:opacity-50 mb-4"
          >
            {allRunning ? "Fetching all..." : "Run Promise.all"}
          </button>
          <div className="space-y-2">
            {allItems.map((item) => (
              <div
                key={item.id}
                className={`text-xs px-3 py-2 rounded flex items-center justify-between ${
                  item.status === "fulfilled"
                    ? "bg-green-900/30 text-green-400"
                    : item.status === "rejected"
                    ? "bg-red-900/30 text-red-400"
                    : "bg-slate-900 text-slate-500"
                }`}
              >
                <span>{item.label} ({item.delay}ms)</span>
                <span>
                  {item.status === "pending"
                    ? "pending..."
                    : item.status === "fulfilled"
                    ? `✓ ${item.value}`
                    : `✗ ${item.reason}`}
                </span>
              </div>
            ))}
          </div>
          {allOutcome === "done" && (
            <div className="mt-3 text-xs text-green-400">
              Promise.all resolved — all 3 results available as an array simultaneously.
            </div>
          )}
          {allOutcome === "failed" && (
            <div className="mt-3 text-xs text-red-400">
              Promise.all rejected — one failure cancelled the whole thing.
            </div>
          )}
        </div>

        {/* Demo 3: Promise.allSettled */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-1">Demo 3 — Promise.allSettled: Handle Both</h2>
          <p className="text-slate-400 text-xs mb-4">
            Three fetches — Service B will reject. Promise.allSettled waits for all three regardless, returning an
            array of <code className="text-yellow-300">{`{ status, value | reason }`}</code> objects.
          </p>
          <button
            onClick={runSettledDemo}
            disabled={settledRunning}
            className="bg-purple-500 text-white text-xs px-4 py-2 rounded font-semibold hover:bg-purple-400 disabled:opacity-50 mb-4"
          >
            {settledRunning ? "Settling..." : "Run Promise.allSettled"}
          </button>
          <div className="space-y-2">
            {settledItems.map((item) => (
              <div
                key={item.id}
                className={`text-xs px-3 py-2 rounded flex items-center justify-between ${
                  item.status === "fulfilled"
                    ? "bg-green-900/30 text-green-400"
                    : item.status === "rejected"
                    ? "bg-red-900/30 text-red-400"
                    : "bg-slate-900 text-slate-500"
                }`}
              >
                <span>{item.label} ({item.delay}ms){item.fail ? " — will fail" : ""}</span>
                <span>
                  {item.status === "pending"
                    ? "pending..."
                    : item.status === "fulfilled"
                    ? `✓ ${item.value}`
                    : `✗ ${item.reason}`}
                </span>
              </div>
            ))}
          </div>
          {settledDone && (
            <div className="mt-3 text-xs text-blue-300">
              allSettled resolved — all 3 results returned. Check each status individually.
            </div>
          )}
          <div className="mt-4">
            <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{allSnippet}</pre>
          </div>
        </div>

        {/* Demo 4: Promise chaining */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-1">Demo 4 — Promise Chaining: Transform Data</h2>
          <p className="text-slate-400 text-xs mb-4">
            Start with <code className="text-yellow-300">Promise.resolve(5)</code> and pass the value through multiple
            transformation steps. Each <code className="text-yellow-300">.then()</code> receives the previous
            return value.
          </p>
          <button
            onClick={runChainDemo}
            disabled={chainRunning}
            className="bg-yellow-400 text-slate-900 text-xs px-4 py-2 rounded font-semibold hover:bg-yellow-300 disabled:opacity-50 mb-4"
          >
            {chainRunning ? "Chaining..." : "Run Chain Demo"}
          </button>
          <div className="space-y-2">
            {chainSteps.map((step, i) => (
              <div key={i} className="bg-slate-900 rounded-lg px-4 py-2 flex items-center gap-4 text-xs">
                <span className="text-slate-500">.then #{step.step}</span>
                <span className="text-slate-400">input: <span className="text-blue-300">{step.input}</span></span>
                <span className="text-slate-400">code: <span className="text-yellow-300">{step.code}</span></span>
                <span className="text-slate-400">output: <span className="text-green-400">{String(step.output)}</span></span>
              </div>
            ))}
          </div>
          {chainSteps.length === 3 && (
            <div className="mt-3 text-xs text-green-400">
              Chain complete — data transformed through 3 steps: 5 → 15 → 30 → &quot;Result: 30&quot;
            </div>
          )}
          <div className="mt-4">
            <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{chainingSnippet}</pre>
          </div>
        </div>

        {/* Interview Tips */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-3">Interview Tips</h2>
          <ul className="space-y-2 text-sm text-slate-300">
            <li className="flex gap-2">
              <span className="text-yellow-400">▸</span>
              A settled Promise (fulfilled or rejected) cannot change state — it&apos;s immutable once settled.
            </li>
            <li className="flex gap-2">
              <span className="text-yellow-400">▸</span>
              <code className="text-green-400">Promise.all</code> short-circuits on the first rejection.{" "}
              <code className="text-green-400">Promise.allSettled</code> always waits for all, never rejects.
            </li>
            <li className="flex gap-2">
              <span className="text-yellow-400">▸</span>
              <code className="text-green-400">Promise.race</code> resolves OR rejects with the first to settle.{" "}
              <code className="text-green-400">Promise.any</code> resolves with the first to fulfill (ignores
              rejections unless all reject).
            </li>
            <li className="flex gap-2">
              <span className="text-yellow-400">▸</span>
              Returning a value from <code className="text-green-400">.then()</code> automatically wraps it in{" "}
              <code>Promise.resolve(value)</code> — this is what enables chaining.
            </li>
            <li className="flex gap-2">
              <span className="text-yellow-400">▸</span>
              Unhandled promise rejections crash Node.js and log warnings in browsers — always add{" "}
              <code className="text-green-400">.catch()</code>.
            </li>
          </ul>
        </div>

        <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
          <span className="text-yellow-400 font-semibold">Key point:</span> A Promise represents an eventual value.
          States: pending → fulfilled/rejected.{" "}
          <code className="text-green-400">Promise.all</code> fails fast;{" "}
          <code className="text-green-400">Promise.allSettled</code> waits for all. Chain{" "}
          <code className="text-green-400">.then()</code>s to transform data,{" "}
          <code className="text-green-400">.catch()</code> at the end for errors.
        </div>
      </div>
    </div>
  );
}
