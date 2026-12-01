"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

const SAMPLE_ARRAY = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const USERS = [
  { name: "Alice", age: 28, role: "engineer" },
  { name: "Bob", age: 34, role: "designer" },
  { name: "Carol", age: 25, role: "engineer" },
  { name: "Dave", age: 41, role: "manager" },
  { name: "Eve", age: 31, role: "engineer" },
];

type Method = "map" | "filter" | "reduce" | "find" | "findIndex" | "every" | "some" | "flat" | "sort" | "includes";

const METHOD_CONFIGS: Record<Method, { label: string; desc: string; run: () => { result: string; original: string } }> = {
  map: {
    label: "map",
    desc: "Returns new array of same length by transforming each element.",
    run: () => ({
      original: JSON.stringify(SAMPLE_ARRAY),
      result: JSON.stringify(SAMPLE_ARRAY.map((n) => n * n)),
    }),
  },
  filter: {
    label: "filter",
    desc: "Returns a new array with only elements that pass the test.",
    run: () => ({
      original: JSON.stringify(SAMPLE_ARRAY),
      result: JSON.stringify(SAMPLE_ARRAY.filter((n) => n % 2 === 0)),
    }),
  },
  reduce: {
    label: "reduce",
    desc: "Accumulates all elements into a single value (can be any type).",
    run: () => ({
      original: JSON.stringify(USERS.map((u) => u.role)),
      result: JSON.stringify(
        USERS.reduce<Record<string, number>>((acc, user) => {
          acc[user.role] = (acc[user.role] || 0) + 1;
          return acc;
        }, {})
      ),
    }),
  },
  find: {
    label: "find",
    desc: "Returns the FIRST element that passes the test, or undefined.",
    run: () => ({
      original: JSON.stringify(USERS.map((u) => u.name)),
      result: JSON.stringify(USERS.find((u) => u.role === "engineer")),
    }),
  },
  findIndex: {
    label: "findIndex",
    desc: "Returns the INDEX of the first match, or -1 if not found.",
    run: () => ({
      original: JSON.stringify(USERS.map((u) => u.name)),
      result: String(USERS.findIndex((u) => u.name === "Carol")),
    }),
  },
  every: {
    label: "every",
    desc: "Returns true only if ALL elements pass the test.",
    run: () => ({
      original: JSON.stringify(SAMPLE_ARRAY),
      result: `every(n > 0): ${SAMPLE_ARRAY.every((n) => n > 0)}  |  every(n > 5): ${SAMPLE_ARRAY.every((n) => n > 5)}`,
    }),
  },
  some: {
    label: "some",
    desc: "Returns true if AT LEAST ONE element passes the test.",
    run: () => ({
      original: JSON.stringify(SAMPLE_ARRAY),
      result: `some(n > 9): ${SAMPLE_ARRAY.some((n) => n > 9)}  |  some(n > 10): ${SAMPLE_ARRAY.some((n) => n > 10)}`,
    }),
  },
  flat: {
    label: "flat / flatMap",
    desc: "flat() flattens nested arrays. flatMap() maps then flattens one level.",
    run: () => ({
      original: JSON.stringify([[1, 2], [3, [4, 5]], [6]]),
      result: `flat(1): ${JSON.stringify([[1, 2], [3, [4, 5]], [6]].flat())}  |  flat(Infinity): ${JSON.stringify([[1, 2], [3, [4, 5]], [6]].flat(Infinity))}`,
    }),
  },
  sort: {
    label: "sort",
    desc: "Sorts IN PLACE (mutates!). Needs comparator for numbers.",
    run: () => ({
      original: JSON.stringify([10, 2, 21, 1, 9]),
      result: `default sort: ${JSON.stringify([10, 2, 21, 1, 9].sort())}  |  numeric sort: ${JSON.stringify([10, 2, 21, 1, 9].sort((a, b) => a - b))}`,
    }),
  },
  includes: {
    label: "includes / indexOf",
    desc: "includes() returns boolean. indexOf() returns index (-1 if missing).",
    run: () => ({
      original: JSON.stringify(SAMPLE_ARRAY),
      result: `includes(5): ${SAMPLE_ARRAY.includes(5)}  |  includes(11): ${SAMPLE_ARRAY.includes(11)}  |  indexOf(7): ${SAMPLE_ARRAY.indexOf(7)}`,
    }),
  },
};

export default function ArrayMethodsPage() {
  const [activeMethod, setActiveMethod] = useState<Method>("map");
  const [methodResult, setMethodResult] = useState<{ result: string; original: string } | null>(null);
  const [chainResult, setChainResult] = useState<string[]>([]);
  const [reduceResult, setReduceResult] = useState<string[]>([]);

  useEffect(() => {
    const config = METHOD_CONFIGS[activeMethod];
    setMethodResult(config.run());
  }, [activeMethod]);

  function runChainDemo() {
    const logs: string[] = [];
    const data = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    logs.push(`Original: ${JSON.stringify(data)}`);
    const step1 = data.filter((n) => n % 2 === 0);
    logs.push(`→ .filter(n % 2 === 0): ${JSON.stringify(step1)}`);
    const step2 = step1.map((n) => n * n);
    logs.push(`→ .map(n => n * n): ${JSON.stringify(step2)}`);
    const step3 = step2.reduce((sum, n) => sum + n, 0);
    logs.push(`→ .reduce((sum, n) => sum + n, 0): ${step3}`);
    logs.push("");
    logs.push("One-liner chain:");
    logs.push(
      `[1..10].filter(n%2===0).map(n=>n*n).reduce((s,n)=>s+n,0) = ${data.filter((n) => n % 2 === 0).map((n) => n * n).reduce((s, n) => s + n, 0)}`
    );
    setChainResult(logs);
  }

  function runReduceObjectDemo() {
    const logs: string[] = [];
    const words = ["apple", "banana", "apple", "cherry", "banana", "apple"];
    logs.push(`Input: ${JSON.stringify(words)}`);
    logs.push("");
    logs.push("reduce to count occurrences:");
    const counts = words.reduce<Record<string, number>>((acc, word) => {
      acc[word] = (acc[word] || 0) + 1;
      return acc;
    }, {});
    logs.push(`Result: ${JSON.stringify(counts, null, 2)}`);
    logs.push("");
    logs.push("reduce to group users by role:");
    const grouped = USERS.reduce<Record<string, string[]>>((acc, user) => {
      if (!acc[user.role]) acc[user.role] = [];
      acc[user.role].push(user.name);
      return acc;
    }, {});
    logs.push(`Result: ${JSON.stringify(grouped, null, 2)}`);
    setReduceResult(logs);
  }

  const methods = Object.keys(METHOD_CONFIGS) as Method[];

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 max-w-4xl mx-auto">
      <Link href="/" className="text-yellow-400 text-sm hover:underline">← Back</Link>

      <h1 className="text-3xl font-bold mt-4 mb-2 text-yellow-400">Array Methods</h1>
      <p className="text-slate-400 mb-8 text-sm">
        Master the functional array methods — map, filter, reduce, and more. These are pure methods: they never mutate the original array (except <code className="text-yellow-300">sort</code> and <code className="text-yellow-300">splice</code>!).
      </p>

      {/* Demo 1: Method playground */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 1: Array Method Playground</h2>
        <p className="text-slate-400 text-sm mb-4">Pick a method to see it in action on real data.</p>
        <div className="flex flex-wrap gap-2 mb-4">
          {methods.map((m) => (
            <button
              key={m}
              onClick={() => setActiveMethod(m)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition ${
                activeMethod === m
                  ? "bg-yellow-400 text-slate-900"
                  : "bg-slate-700 text-slate-300 hover:bg-slate-600 border border-slate-600"
              }`}
            >
              .{METHOD_CONFIGS[m].label}()
            </button>
          ))}
        </div>
        {methodResult && (
          <div className="space-y-3">
            <p className="text-sm text-slate-300">{METHOD_CONFIGS[activeMethod].desc}</p>
            <div className="grid gap-2">
              <div className="bg-slate-900 rounded-lg p-3">
                <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Input</p>
                <p className="font-mono text-xs text-slate-300 break-all">{methodResult.original}</p>
              </div>
              <div className="bg-slate-900 rounded-lg p-3 border border-yellow-400/20">
                <p className="text-xs text-yellow-400 uppercase tracking-wide mb-1">Result</p>
                <p className="font-mono text-xs text-yellow-300 break-all">{methodResult.result}</p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Code Snippet: map, filter, reduce */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — map, filter, reduce</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`const nums = [1, 2, 3, 4, 5];

// map — transform each element, same length
const doubled = nums.map(n => n * 2);         // [2, 4, 6, 8, 10]
const squared = nums.map(n => n ** 2);         // [1, 4, 9, 16, 25]

// filter — keep elements that return true
const evens = nums.filter(n => n % 2 === 0);  // [2, 4]
const big   = nums.filter(n => n > 3);         // [4, 5]

// reduce — accumulate to anything
const sum    = nums.reduce((acc, n) => acc + n, 0);           // 15
const max    = nums.reduce((acc, n) => Math.max(acc, n), -Infinity); // 5

// reduce to object — very powerful!
const users = [{name:"A",role:"eng"},{name:"B",role:"des"},{name:"C",role:"eng"}];
const byRole = users.reduce((acc, user) => {
  acc[user.role] = acc[user.role] || [];
  acc[user.role].push(user.name);
  return acc;
}, {});
// { eng: ["A", "C"], des: ["B"] }`}</pre>
      </div>

      {/* Demo 2: Method chaining */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 2: Method Chaining</h2>
        <p className="text-slate-400 text-sm mb-4">
          Since map/filter return new arrays, you can chain them. Find the sum of squares of even numbers 1–10.
        </p>
        <button
          onClick={runChainDemo}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Run Chaining Demo
        </button>
        {chainResult.length > 0 && (
          <div className="space-y-1 font-mono text-sm">
            {chainResult.map((line, i) => (
              <p key={i} className={`${line.startsWith("One-liner") ? "text-yellow-400 font-semibold mt-2" : line.startsWith("→") ? "text-green-400" : "text-slate-300"}`}>{line}</p>
            ))}
          </div>
        )}
      </section>

      {/* Code Snippet: flat, find, sort */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — flat, flatMap, find, sort</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`// flat — flatten nested arrays
[[1,2],[3,[4,5]]].flat()           // [1, 2, 3, [4, 5]]
[[1,2],[3,[4,5]]].flat(Infinity)   // [1, 2, 3, 4, 5]

// flatMap — map then flat (1 level)
["hello world", "foo bar"].flatMap(s => s.split(" "));
// ["hello", "world", "foo", "bar"]

// find / findIndex
[10, 20, 30].find(n => n > 15)       // 20
[10, 20, 30].findIndex(n => n > 15)  // 1

// every / some
[2, 4, 6].every(n => n % 2 === 0)   // true
[1, 2, 3].some(n => n > 2)          // true

// sort — MUTATES the original! Use spread to avoid
const nums = [3, 1, 2];
const sorted = [...nums].sort((a, b) => a - b); // [1, 2, 3]
// nums is unchanged, sorted is a new array`}</pre>
      </div>

      {/* Demo 3: reduce to object */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 3: reduce — Building Objects</h2>
        <p className="text-slate-400 text-sm mb-4">
          <code className="text-yellow-300">reduce</code> can return anything — strings, numbers, arrays, or objects. It's the most powerful array method.
        </p>
        <button
          onClick={runReduceObjectDemo}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Run reduce Demo
        </button>
        {reduceResult.length > 0 && (
          <div className="space-y-1 font-mono text-xs">
            {reduceResult.map((line, i) => (
              <p key={i} className={`${line.startsWith("reduce") ? "text-yellow-400 font-semibold mt-2" : line.startsWith("Result") ? "text-green-400" : line.startsWith("Input") ? "text-slate-400" : "text-slate-300"} whitespace-pre`}>{line}</p>
            ))}
          </div>
        )}
      </section>

      {/* Interview Tips */}
      <section className="mb-6">
        <h2 className="text-lg font-semibold mb-3 text-yellow-400">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside">
          <li><code className="text-yellow-300">map</code> always returns a new array of the same length. If a callback returns nothing, it returns <code className="text-yellow-300">undefined</code> for that element.</li>
          <li><code className="text-yellow-300">sort</code> MUTATES the original array — use <code className="text-yellow-300">[...arr].sort()</code> to avoid side effects.</li>
          <li><code className="text-yellow-300">reduce</code>'s second argument (initial value) is critical — always include it to avoid bugs on empty arrays.</li>
          <li><code className="text-yellow-300">filter</code> + <code className="text-yellow-300">map</code> can often be replaced by a single <code className="text-yellow-300">reduce</code> for one pass through the data.</li>
          <li>Don't confuse <code className="text-yellow-300">find</code> (returns element) with <code className="text-yellow-300">filter</code> (returns array of all matches).</li>
        </ul>
      </section>

      {/* Key Point */}
      <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-yellow-400 font-semibold">Key point:</span>{" "}
        <span className="text-slate-300">
          <code className="text-yellow-300">map</code> returns a new array of the same length. <code className="text-yellow-300">filter</code> returns a subset. <code className="text-yellow-300">reduce</code> can return anything. These are pure — they don't mutate the original array (except <code className="text-yellow-300">sort</code>!).
        </span>
      </div>
    </div>
  );
}
