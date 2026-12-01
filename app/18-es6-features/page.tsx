"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

export default function ES6FeaturesPage() {
  const [chainInput, setChainInput] = useState(`{ "user": { "profile": { "name": "Alice", "age": 28 } } }`);
  const [chainResult, setChainResult] = useState<string[]>([]);
  const [nullishResult, setNullishResult] = useState<string[]>([]);
  const [templateResult, setTemplateResult] = useState<string[]>([]);

  function runOptionalChaining() {
    const logs: string[] = [];
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(chainInput);
    } catch {
      logs.push("Invalid JSON — using default object");
      parsed = { user: { profile: { name: "Alice", age: 28 } } };
    }

    logs.push("--- Optional Chaining (?.) ---");
    logs.push(`Input: ${JSON.stringify(parsed)}`);
    logs.push("");

    // Safe navigation
    type DeepUser = { user?: { profile?: { name?: string; age?: number; email?: string } }; missing?: { deep?: { key?: string } } };
    const p = parsed as DeepUser;
    logs.push(`parsed?.user?.profile?.name = "${p?.user?.profile?.name ?? "undefined"}"`);
    logs.push(`parsed?.user?.profile?.email = "${p?.user?.profile?.email ?? "undefined"}" (key missing — no throw)`);
    logs.push(`parsed?.missing?.deep?.key = "${p?.missing?.deep?.key ?? "undefined"}" (safe)`);
    logs.push("");

    // Without optional chaining — crash
    logs.push("Without ?., accessing missing.deep.key throws:");
    logs.push('  TypeError: Cannot read properties of undefined ✗');
    logs.push("");

    // Optional method call
    logs.push("Optional method call:");
    const arr = [1, 2, 3] as unknown;
    logs.push(`  [1,2,3]?.map(n => n*2) = ${(arr as number[])?.map((n) => n * 2)}`);
    logs.push(`  null?.map(n => n*2) = ${(null as unknown as number[])?.map?.((n) => n * 2) ?? "undefined"} (no crash)`);

    setChainResult(logs);
  }

  function runNullishDemo() {
    const logs: string[] = [];

    const values = [null, undefined, 0, "", false, NaN, "hello", 42];

    logs.push("--- ?? (Nullish Coalescing) ---");
    logs.push("Falls back ONLY on null or undefined:");
    logs.push("");
    values.forEach((v) => {
      const nullish = (v ?? "DEFAULT") ;
      logs.push(`${String(v).padEnd(10)} ?? "DEFAULT" = ${JSON.stringify(nullish)}`);
    });

    logs.push("");
    logs.push("--- || (Logical OR) ---");
    logs.push("Falls back on ANY falsy value (0, '', false, NaN):");
    logs.push("");
    values.forEach((v) => {
      const or = (v || "DEFAULT");
      logs.push(`${String(v).padEnd(10)} || "DEFAULT" = ${JSON.stringify(or)}`);
    });

    logs.push("");
    logs.push("Key difference: ?? is safer for 0, empty string, false");
    logs.push('  const port = config.port ?? 3000;  // 0 is valid!');
    logs.push('  const port = config.port || 3000;  // BUG: 0 → 3000');

    setNullishResult(logs);
  }

  function runTemplateDemo() {
    const logs: string[] = [];

    // Template literals
    const name = "Alice";
    const age = 28;
    const role = "engineer";

    logs.push("--- Template Literals ---");
    logs.push(`const name = "${name}", age = ${age}, role = "${role}"`);
    logs.push("");
    logs.push("Interpolation:");
    logs.push('  `Hello, ${name}!` = "' + `Hello, ${name}!` + '"');
    logs.push('  `${name} is ${age} years old` = "' + `${name} is ${age} years old` + '"');
    logs.push("");
    logs.push("Expressions inside ${}:");
    logs.push('  `${age > 18 ? "adult" : "minor"}` = "' + `${age > 18 ? "adult" : "minor"}` + '"');
    logs.push('  `${[1,2,3].map(n => n*2).join(", ")}` = "' + `${[1, 2, 3].map((n) => n * 2).join(", ")}` + '"');
    logs.push("");
    logs.push("Multi-line strings:");
    logs.push('  `Line 1');
    logs.push('   Line 2` — no \\n needed');
    logs.push("");
    logs.push("--- Logical Assignment Operators (ES2021) ---");
    let a = null;
    a ??= "default";
    logs.push(`let a = null; a ??= "default" → a = "${a}"`);
    let b = 0;
    b ||= 42;
    logs.push(`let b = 0;    b ||= 42       → b = ${b}`);
    let c = 5;
    c &&= c * 2;
    logs.push(`let c = 5;    c &&= c * 2    → c = ${c}`);

    setTemplateResult(logs);
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 max-w-4xl mx-auto">
      <Link href="/" className="text-yellow-400 text-sm hover:underline">← Back</Link>

      <h1 className="text-3xl font-bold mt-4 mb-2 text-yellow-400">ES6+ Features</h1>
      <p className="text-slate-400 mb-8 text-sm">
        Modern JavaScript features that make code safer, cleaner, and more expressive: template literals, optional chaining, nullish coalescing, Symbol, Map, Set, and more.
      </p>

      {/* Demo 1: Optional chaining */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 1: Optional Chaining Explorer</h2>
        <p className="text-slate-400 text-sm mb-4">
          <code className="text-yellow-300">?.</code> short-circuits on <code className="text-yellow-300">null</code>/<code className="text-yellow-300">undefined</code> and returns <code className="text-yellow-300">undefined</code> instead of throwing. Edit the JSON to test.
        </p>
        <div className="mb-4">
          <label className="text-xs text-slate-400 uppercase tracking-wide mb-1 block">JSON object to navigate:</label>
          <textarea
            value={chainInput}
            onChange={(e) => setChainInput(e.target.value)}
            className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-xs font-mono text-slate-300 h-20 resize-none focus:outline-none focus:border-yellow-400"
          />
        </div>
        <button
          onClick={runOptionalChaining}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Run Optional Chaining
        </button>
        {chainResult.length > 0 && (
          <div className="space-y-1 font-mono text-xs">
            {chainResult.map((line, i) => (
              <p key={i} className={`${line.startsWith("---") ? "text-yellow-400 font-semibold mt-1" : line.includes("✗") ? "text-red-400" : line.startsWith("  ") ? "text-slate-300" : "text-slate-300"} whitespace-pre`}>{line}</p>
            ))}
          </div>
        )}
      </section>

      {/* Code Snippet: optional chaining */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — Optional Chaining & Nullish Coalescing</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`// Optional chaining — safe property access
const user = { profile: { name: "Alice" } };

user?.profile?.name         // "Alice"
user?.address?.city         // undefined (no throw)
user?.greet?.()             // undefined (optional method call)
user?.friends?.[0]?.name    // undefined (optional index)

// Combine with ?? for defaults
const city = user?.address?.city ?? "Unknown";  // "Unknown"

// Without ?. — dangerous!
user.address.city           // TypeError if address is null/undefined

// Practical: API response navigation
const price = data?.product?.pricing?.discounted ?? data?.product?.price ?? 0;`}</pre>
      </div>

      {/* Demo 2: Nullish coalescing vs OR */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 2: Nullish Coalescing (??) vs Logical OR (||)</h2>
        <p className="text-slate-400 text-sm mb-4">
          <code className="text-yellow-300">??</code> only falls back on <code className="text-yellow-300">null</code>/<code className="text-yellow-300">undefined</code>. <code className="text-yellow-300">||</code> falls back on ANY falsy value — which causes bugs with <code className="text-yellow-300">0</code>, <code className="text-yellow-300">""</code>, <code className="text-yellow-300">false</code>.
        </p>
        <button
          onClick={runNullishDemo}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Compare ?? vs ||
        </button>
        {nullishResult.length > 0 && (
          <div className="space-y-1 font-mono text-xs">
            {nullishResult.map((line, i) => (
              <p key={i} className={`${line.startsWith("---") ? "text-yellow-400 font-semibold mt-2" : line.startsWith("Key") ? "text-blue-400 font-semibold mt-2" : line.startsWith("  const") ? "text-green-400" : line.startsWith("  const port = config.port || ") ? "text-red-400" : line.startsWith("  ") ? "text-slate-400" : line.includes("null") || line.includes("undefined") ? "text-slate-300" : "text-slate-300"} whitespace-pre`}>{line}</p>
            ))}
          </div>
        )}
      </section>

      {/* Code Snippet: nullish + logical assignment */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — Nullish Coalescing & Logical Assignment</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`// ?? vs || — the critical difference
const config = { port: 0, name: "", debug: false };

config.port  ?? 3000  // 0   (0 is valid, not null/undefined)
config.port  || 3000  // 3000 (BUG: treats 0 as falsy)

config.name  ?? "app" // ""   (empty string is valid)
config.name  || "app" // "app" (BUG: treats "" as falsy)

// Logical assignment operators (ES2021)
x ??= defaultVal   // x = x ?? defaultVal  (assign if null/undefined)
x ||= defaultVal   // x = x || defaultVal  (assign if falsy)
x &&= transform(x) // x = x && transform(x) (assign if truthy)

// Examples
let cache = null;
cache ??= loadData();   // only loads if cache is null/undefined

let user = { name: "" };
user.name ||= "Anonymous"; // assigns because "" is falsy`}</pre>
      </div>

      {/* Demo 3: Template literals */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 3: Template Literals & Logical Assignment</h2>
        <p className="text-slate-400 text-sm mb-4">
          Template literals support any JavaScript expression inside <code className="text-yellow-300">${"$"}{"{}"}</code>. Logical assignment operators combine assignment with logic.
        </p>
        <button
          onClick={runTemplateDemo}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Run Template Demo
        </button>
        {templateResult.length > 0 && (
          <div className="space-y-1 font-mono text-xs">
            {templateResult.map((line, i) => (
              <p key={i} className={`${line.startsWith("---") ? "text-yellow-400 font-semibold mt-2" : line.startsWith("  `") ? "text-blue-300" : line.startsWith("  let") ? "text-green-400" : line.startsWith("  ") ? "text-slate-300" : "text-slate-300"} whitespace-pre`}>{line}</p>
            ))}
          </div>
        )}
      </section>

      {/* Code Snippet: Symbol, Map, Set */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — Symbol, Map & Set</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`// Symbol — unique, immutable primitive (great for private-ish keys)
const id = Symbol("id");
const id2 = Symbol("id");
id === id2;  // false — always unique!

const user = { [id]: 123, name: "Alice" };
user[id];    // 123 — symbol key
// Symbol keys don't appear in for...in or JSON.stringify

// Map — key-value pairs with any key type (vs Object's string-only keys)
const map = new Map();
map.set("name", "Alice");
map.set(42, "the answer");
map.set({ key: "obj" }, "object as key!");

map.get("name");   // "Alice"
map.size;          // 3
map.has(42);       // true

// Set — unique values only
const set = new Set([1, 2, 2, 3, 3, 3]);
set.size;          // 3 (duplicates removed)
set.has(2);        // true
[...set];          // [1, 2, 3]

// Deduplicate array
const unique = [...new Set([1, 2, 2, 3, 3])]; // [1, 2, 3]`}</pre>
      </div>

      {/* Interview Tips */}
      <section className="mb-6">
        <h2 className="text-lg font-semibold mb-3 text-yellow-400">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside">
          <li><code className="text-yellow-300">??</code> vs <code className="text-yellow-300">||</code>: use <code className="text-yellow-300">??</code> when <code className="text-yellow-300">0</code>, <code className="text-yellow-300">""</code>, or <code className="text-yellow-300">false</code> are valid values you don't want overwritten.</li>
          <li><code className="text-yellow-300">?.</code> short-circuits the entire chain — <code className="text-yellow-300">a?.b?.c?.d</code> stops at the first <code className="text-yellow-300">null/undefined</code> and returns <code className="text-yellow-300">undefined</code>.</li>
          <li>Template literals support any JS expression — ternaries, function calls, math — not just variables.</li>
          <li><code className="text-yellow-300">Map</code> preserves insertion order and allows any key type. <code className="text-yellow-300">Object</code> coerces keys to strings.</li>
          <li><code className="text-yellow-300">Set</code>'s fastest use case: deduplicate an array in one line — <code className="text-yellow-300">[...new Set(arr)]</code>.</li>
          <li><code className="text-yellow-300">Symbol</code> values are always unique — even with the same description string. Used for well-known protocols like <code className="text-yellow-300">Symbol.iterator</code>.</li>
        </ul>
      </section>

      {/* Key Point */}
      <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-yellow-400 font-semibold">Key point:</span>{" "}
        <span className="text-slate-300">
          Optional chaining (<code className="text-yellow-300">?.</code>) short-circuits on <code className="text-yellow-300">null</code>/<code className="text-yellow-300">undefined</code> and returns <code className="text-yellow-300">undefined</code> instead of throwing. Nullish coalescing (<code className="text-yellow-300">??</code>) only falls back on <code className="text-yellow-300">null</code>/<code className="text-yellow-300">undefined</code> — not on <code className="text-yellow-300">0</code> or empty string like <code className="text-yellow-300">||</code> does.
        </span>
      </div>
    </div>
  );
}
