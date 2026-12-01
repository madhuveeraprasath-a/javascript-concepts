"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

type LogEntry = { text: string; type: "sync" | "micro" | "macro" | "header" };

export default function EventLoopPage() {
  const [quizResult, setQuizResult] = useState<string[]>([]);
  const [simLog, setSimLog] = useState<LogEntry[]>([]);
  const [simRunning, setSimRunning] = useState(false);
  const [simStep, setSimStep] = useState(0);
  const [compareResult, setCompareResult] = useState<string[]>([]);

  function runQuizDemo() {
    const logs: string[] = [];
    // Simulate the classic event loop quiz output
    logs.push('console.log("1 — sync")           → "1 — sync"');
    logs.push('setTimeout(() => log("4 — macro"), 0) → queued as macrotask');
    logs.push('Promise.resolve().then(() => log("3 — micro")) → queued as microtask');
    logs.push('console.log("2 — sync")           → "2 — sync"');
    logs.push("");
    logs.push("Call stack empties. Now event loop checks queues:");
    logs.push('  Microtask queue: runs "3 — micro" first');
    logs.push('  Macrotask queue: runs "4 — macro" next');
    logs.push("");
    logs.push("Final output order:");
    logs.push('  "1 — sync"');
    logs.push('  "2 — sync"');
    logs.push('  "3 — micro"  ← Promise .then()');
    logs.push('  "4 — macro"  ← setTimeout(..., 0)');
    setQuizResult(logs);
  }

  async function runSimulator() {
    setSimRunning(true);
    setSimStep(0);
    setSimLog([]);

    const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

    const addLog = async (entry: LogEntry, stepNum: number) => {
      await delay(600);
      setSimLog((prev) => [...prev, entry]);
      setSimStep(stepNum);
    };

    await addLog({ text: "▶ Script starts executing (Call Stack)", type: "header" }, 1);
    await addLog({ text: '1. console.log("start") → logs: "start"', type: "sync" }, 2);
    await addLog({ text: "2. setTimeout(cb, 0) → cb queued in Macrotask Queue", type: "macro" }, 3);
    await addLog({ text: "3. Promise.resolve().then(cb) → cb queued in Microtask Queue", type: "micro" }, 4);
    await addLog({ text: '4. console.log("end") → logs: "end"', type: "sync" }, 5);
    await addLog({ text: "▶ Call stack is now empty. Event loop takes over.", type: "header" }, 6);
    await addLog({ text: "5. Microtask queue drains FIRST → logs: Promise (micro)", type: "micro" }, 7);
    await addLog({ text: "6. ALL microtasks done. Now pick next macrotask.", type: "header" }, 8);
    await addLog({ text: "7. Macrotask (setTimeout cb) → logs: setTimeout (macro)", type: "macro" }, 9);
    await addLog({ text: "▶ Done. Full order: start → end → Promise → setTimeout", type: "header" }, 10);

    setSimRunning(false);
  }

  function runCompareDemo() {
    const logs: string[] = [];
    logs.push("Microtask sources (run before next macrotask):");
    logs.push("  • Promise .then() / .catch() / .finally()");
    logs.push("  • queueMicrotask(fn)");
    logs.push("  • async/await (await creates a microtask checkpoint)");
    logs.push("  • MutationObserver callbacks");
    logs.push("");
    logs.push("Macrotask sources (one per event loop tick):");
    logs.push("  • setTimeout / setInterval callbacks");
    logs.push("  • setImmediate (Node.js only)");
    logs.push("  • I/O events (click, keypress, etc.)");
    logs.push("  • MessageChannel");
    logs.push("");
    logs.push("Rule: ALL microtasks drain before the next macrotask begins.");
    logs.push("This means a microtask can queue another microtask, which runs");
    logs.push("before ANY macrotask — potentially starving the macrotask queue.");
    setCompareResult(logs);
  }

  const logColors: Record<string, string> = {
    sync: "text-blue-400",
    micro: "text-green-400",
    macro: "text-orange-400",
    header: "text-yellow-400 font-semibold",
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 max-w-4xl mx-auto">
      <Link href="/" className="text-yellow-400 text-sm hover:underline">← Back</Link>

      <h1 className="text-3xl font-bold mt-4 mb-2 text-yellow-400">The Event Loop</h1>
      <p className="text-slate-400 mb-8 text-sm">
        JavaScript is single-threaded — the event loop is how it handles concurrency. Understanding call stack, microtask queue, and macrotask queue order is a core interview topic.
      </p>

      {/* Demo 1: Classic quiz */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 1: Classic Event Loop Quiz</h2>
        <p className="text-slate-400 text-sm mb-3">
          What order do these log? Walk through the execution step by step.
        </p>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg mb-4">{`console.log("1 — sync");
setTimeout(() => console.log("4 — macro"), 0);
Promise.resolve().then(() => console.log("3 — micro"));
console.log("2 — sync");`}</pre>
        <button
          onClick={runQuizDemo}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Reveal Execution Order
        </button>
        {quizResult.length > 0 && (
          <div className="space-y-1 font-mono text-sm">
            {quizResult.map((line, i) => (
              <p key={i} className={`${line.startsWith("Final") || line.startsWith("Call stack") ? "text-yellow-400 font-semibold mt-2" : line.startsWith("  \"") ? "text-green-400 pl-4" : line.startsWith("  ") ? "text-slate-400" : "text-slate-300"}`}>{line}</p>
            ))}
          </div>
        )}
      </section>

      {/* Code Snippet: event loop quiz */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — Event Loop Execution Order</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`// What is the output order?
console.log("A");                        // 1st — sync

setTimeout(() => console.log("B"), 0);  // macrotask queue

Promise.resolve()
  .then(() => console.log("C"))          // microtask queue
  .then(() => console.log("D"));         // microtask (queued after C runs)

queueMicrotask(() => console.log("E")); // microtask queue

console.log("F");                        // 2nd — sync

// Output: A, F, C, E, D, B
// A and F: synchronous (call stack)
// C, E, D: microtasks (all drain before macrotask)
// B: macrotask (setTimeout)`}</pre>
      </div>

      {/* Demo 2: Animated step-through */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 2: Animated Event Loop Walkthrough</h2>
        <p className="text-slate-400 text-sm mb-4">
          Watch the event loop execute step by step — sync code first, then microtasks, then macrotasks.
        </p>
        <div className="flex items-center gap-4 mb-4">
          <button
            onClick={runSimulator}
            disabled={simRunning}
            className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm disabled:opacity-50"
          >
            {simRunning ? `Step ${simStep}/10...` : "Run Simulator"}
          </button>
          <div className="flex gap-3 text-xs">
            <span className="text-blue-400">■ Sync</span>
            <span className="text-green-400">■ Microtask</span>
            <span className="text-orange-400">■ Macrotask</span>
            <span className="text-yellow-400">■ Event Loop</span>
          </div>
        </div>
        {simLog.length > 0 && (
          <div className="space-y-2 font-mono text-sm">
            {simLog.map((entry, i) => (
              <div key={i} className={`flex items-start gap-2 ${logColors[entry.type]}`}>
                <span className="opacity-50 text-xs mt-0.5 w-4 shrink-0">{i + 1}.</span>
                <span>{entry.text}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Code Snippet: microtask priority */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — Microtask Priority & Starvation</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`// Microtasks can queue more microtasks (starvation risk!)
function infiniteLoop() {
  Promise.resolve().then(infiniteLoop); // queues itself
}
// infiniteLoop() would starve the macrotask queue entirely!

// await creates microtask checkpoints
async function example() {
  console.log("before await");   // sync
  await Promise.resolve();       // microtask checkpoint
  console.log("after await");    // resumes as microtask
}

// Practical: why setTimeout doesn't fire at exact time
setTimeout(() => console.log("timer"), 0);
// Many microtasks can delay the timer callback:
for (let i = 0; i < 1000; i++) {
  Promise.resolve().then(() => {}); // 1000 microtasks run first!
}`}</pre>
      </div>

      {/* Demo 3: Microtask vs Macrotask sources */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 3: Microtask vs Macrotask Sources</h2>
        <p className="text-slate-400 text-sm mb-4">
          Know which APIs feed which queue — this determines execution priority.
        </p>
        <button
          onClick={runCompareDemo}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Show Queue Sources
        </button>
        {compareResult.length > 0 && (
          <div className="space-y-1 font-mono text-sm">
            {compareResult.map((line, i) => (
              <p key={i} className={`${line.startsWith("Microtask") ? "text-green-400 font-semibold" : line.startsWith("Macrotask") ? "text-orange-400 font-semibold" : line.startsWith("Rule") ? "text-yellow-400 font-semibold mt-2" : line.startsWith("  •") ? "text-slate-300" : "text-slate-400"}`}>{line}</p>
            ))}
          </div>
        )}
      </section>

      {/* Interview Tips */}
      <section className="mb-6">
        <h2 className="text-lg font-semibold mb-3 text-yellow-400">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside">
          <li>The event loop order: synchronous code → microtasks (all) → one macrotask → microtasks again → repeat.</li>
          <li>Even <code className="text-yellow-300">setTimeout(fn, 0)</code> is a macrotask — it always runs after all Promises resolve.</li>
          <li>Nested <code className="text-yellow-300">.then()</code> chains create new microtasks each time — they still run before any macrotask.</li>
          <li>In Node.js, <code className="text-yellow-300">process.nextTick</code> runs before even Promises in the microtask queue.</li>
          <li>JavaScript being single-threaded means the event loop, not threads, enables concurrency.</li>
        </ul>
      </section>

      {/* Key Point */}
      <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-yellow-400 font-semibold">Key point:</span>{" "}
        <span className="text-slate-300">
          Microtasks (Promises, <code className="text-yellow-300">queueMicrotask</code>) always run before macrotasks (<code className="text-yellow-300">setTimeout</code>, <code className="text-yellow-300">setInterval</code>). The event loop processes ALL microtasks before picking the next macrotask.
        </span>
      </div>
    </div>
  );
}
