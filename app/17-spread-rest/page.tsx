"use client";
import { useState } from "react";
import Link from "next/link";

export default function SpreadRestPage() {
  const [arraySpreadLog, setArraySpreadLog] = useState<string[]>([]);
  const [objectSpreadLog, setObjectSpreadLog] = useState<string[]>([]);
  const [restLog, setRestLog] = useState<string[]>([]);
  const [spreadArgsLog, setSpreadArgsLog] = useState<string[]>([]);
  const [numsInput, setNumsInput] = useState("3, 1, 4, 1, 5, 9, 2, 6");
  const [interactiveResult, setInteractiveResult] = useState<string[]>([]);
  const [inputError, setInputError] = useState("");

  function runArraySpreadDemo() {
    const logs: string[] = [];

    const a = [1, 2, 3];
    const b = [4, 5, 6];
    logs.push("// Clone an array — original unchanged");
    logs.push(`const a = ${JSON.stringify(a)};`);
    const clone = [...a];
    clone.push(99);
    logs.push("const clone = [...a];");
    logs.push("clone.push(99);");
    logs.push(`→ a     = ${JSON.stringify(a)}         (unchanged)`);
    logs.push(`→ clone = ${JSON.stringify(clone)}`);
    logs.push("");

    logs.push("// Merge arrays");
    logs.push(`const b = ${JSON.stringify(b)};`);
    const merged = [...a, ...b];
    logs.push("const merged = [...a, ...b];");
    logs.push(`→ merged = ${JSON.stringify(merged)}`);
    logs.push("");

    logs.push("// Insert in the middle");
    const withMiddle = [0, ...a, 99, ...b];
    logs.push("const withMiddle = [0, ...a, 99, ...b];");
    logs.push(`→ ${JSON.stringify(withMiddle)}`);
    logs.push("");

    logs.push("// String spread — string is iterable");
    const chars = [..."hello"];
    logs.push('const chars = [..."hello"];');
    logs.push(`→ ${JSON.stringify(chars)}`);

    setArraySpreadLog(logs);
  }

  function runObjectSpreadDemo() {
    const logs: string[] = [];

    const defaults = { theme: "dark", lang: "en", fontSize: 14 };
    const userPrefs = { lang: "fr", fontSize: 18 };
    logs.push("// Merge objects — later spread wins");
    logs.push(`const defaults  = ${JSON.stringify(defaults)};`);
    logs.push(`const userPrefs = ${JSON.stringify(userPrefs)};`);
    const merged = { ...defaults, ...userPrefs };
    logs.push("const merged = { ...defaults, ...userPrefs };");
    logs.push(`→ ${JSON.stringify(merged)}`);
    logs.push("  (lang and fontSize overridden by userPrefs)");
    logs.push("");

    logs.push("// Shallow clone gotcha");
    const original = { name: "Alice", address: { city: "London", zip: "EC1" } };
    const copy = { ...original };
    logs.push(`const original = ${JSON.stringify(original)};`);
    logs.push("const copy = { ...original };");
    copy.name = "Bob";
    logs.push('copy.name = "Bob";  // top-level — independent');
    logs.push(`→ original.name = "${original.name}"  (unchanged)`);
    logs.push(`→ copy.name     = "${copy.name}"`);
    logs.push("");
    copy.address.city = "Paris";
    logs.push('copy.address.city = "Paris";  // nested — SHARED reference!');
    logs.push(`→ original.address.city = "${original.address.city}"  ← CHANGED too!`);
    logs.push(`→ copy.address.city     = "${copy.address.city}"`);
    logs.push("");
    logs.push("// Fix: use structuredClone() for deep copy");
    logs.push("const deep = structuredClone(original);");

    setObjectSpreadLog(logs);
  }

  function runRestDemo() {
    const logs: string[] = [];

    function sum(...nums: number[]) {
      return nums.reduce((acc, n) => acc + n, 0);
    }
    logs.push("// Rest params — collect ALL args into a real Array");
    logs.push("function sum(...nums) {");
    logs.push("  return nums.reduce((acc, n) => acc + n, 0);");
    logs.push("}");
    logs.push(`→ sum(1, 2, 3)           = ${sum(1, 2, 3)}`);
    logs.push(`→ sum(1, 2, 3, 4, 5)     = ${sum(1, 2, 3, 4, 5)}`);
    logs.push(`→ sum()                  = ${sum()}  (empty array, reduce returns 0)`);
    logs.push("");

    function logFirst(label: string, ...rest: number[]) {
      return `label="${label}", nums=${JSON.stringify(rest)}, total=${rest.reduce(
        (a, n) => a + n,
        0
      )}`;
    }
    logs.push("// Mix named params with rest (rest must be last)");
    logs.push("function logFirst(label, ...rest) {");
    logs.push('  return `label="${label}", nums=${JSON.stringify(rest)}, ...`;');
    logs.push("}");
    logs.push(`→ logFirst("x", 10, 20, 30)`);
    logs.push(`   = "${logFirst("x", 10, 20, 30)}"`);
    logs.push("");

    logs.push("// arguments vs rest params");
    logs.push('// arguments: array-like, no .map()/.filter(), unavailable in => functions');
    logs.push("// ...rest:   real Array, all methods work, works in arrow functions");

    setRestLog(logs);
  }

  function runSpreadArgsDemo() {
    const logs: string[] = [];

    const nums = [3, 1, 4, 1, 5, 9, 2, 6];
    logs.push("// Spread array as function arguments");
    logs.push(`const nums = ${JSON.stringify(nums)};`);
    logs.push("");
    logs.push("Math.max(...nums)");
    logs.push(`→ ${Math.max(...nums)}`);
    logs.push("");
    logs.push("Math.min(...nums)");
    logs.push(`→ ${Math.min(...nums)}`);
    logs.push("");
    logs.push("// Before ES6 you had to use .apply():");
    logs.push("Math.max.apply(null, nums)   // old way");
    logs.push("Math.max(...nums)             // new way");
    logs.push("");
    const sorted = [...nums].sort((a, b) => a - b);
    logs.push("// Combine with sort to get sorted copy (no mutation)");
    logs.push("const sorted = [...nums].sort((a, b) => a - b);");
    logs.push(`→ sorted = ${JSON.stringify(sorted)}`);
    logs.push(`→ nums   = ${JSON.stringify(nums)}  (unchanged)`);

    setSpreadArgsLog(logs);
  }

  function runInteractive() {
    setInputError("");
    setInteractiveResult([]);
    const parts = numsInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const nums = parts.map(Number);
    if (nums.some(isNaN) || parts.length === 0) {
      setInputError("Please enter comma-separated numbers, e.g. 3, 1, 4, 1, 5");
      return;
    }
    const logs: string[] = [];
    logs.push(`// Your numbers: [${nums.join(", ")}]`);
    logs.push("");
    logs.push("Math.max(...nums)");
    logs.push(`→ ${Math.max(...nums)}`);
    logs.push("");
    logs.push("Math.min(...nums)");
    logs.push(`→ ${Math.min(...nums)}`);
    logs.push("");
    const sum = nums.reduce((a, n) => a + n, 0);
    logs.push("nums.reduce((a, n) => a + n, 0)   // sum");
    logs.push(`→ ${sum}`);
    logs.push("");
    const sorted = [...nums].sort((a, b) => a - b);
    logs.push("[...nums].sort((a, b) => a - b)   // sorted copy");
    logs.push(`→ [${sorted.join(", ")}]`);
    logs.push("");
    logs.push("// Spread into new array with extra element");
    logs.push(`[0, ...nums, 100] =`);
    logs.push(`→ [${[0, ...nums, 100].join(", ")}]`);
    setInteractiveResult(logs);
  }

  function lineClass(line: string) {
    if (line.startsWith("//")) return "text-slate-500";
    if (line.startsWith("→")) return "text-green-400";
    if (line.includes("CHANGED") || line.includes("← CHANGED")) return "text-red-400";
    if (line.includes("unchanged")) return "text-slate-400";
    return "text-slate-300";
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 max-w-4xl mx-auto">
      <Link href="/" className="text-yellow-400 text-sm hover:underline">
        ← Back
      </Link>

      <h1 className="text-3xl font-bold mt-4 mb-2 text-yellow-400">
        💨 Spread &amp; Rest
      </h1>
      <p className="text-slate-400 mb-2 text-sm">
        <span className="inline-block bg-slate-700 text-slate-300 text-xs px-2 py-0.5 rounded mr-2">Arrays</span>
      </p>
      <p className="text-slate-400 mb-8 text-sm">
        Both use <code className="text-yellow-300">...</code> but do opposite things. Spread (<code className="text-yellow-300">...</code>) expands an iterable into individual elements. Rest (<code className="text-yellow-300">...</code>) collects remaining items into a real Array. Context determines which one it is.
      </p>

      {/* Demo 1: Spread arrays */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">
          Demo 1: Spread — Clone &amp; Merge Arrays
        </h2>
        <p className="text-slate-400 text-sm mb-4">
          Clone an array so the original stays untouched, merge multiple arrays, insert items in the middle, and spread a string into characters.
        </p>
        <button
          onClick={runArraySpreadDemo}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Run Array Spread Demo
        </button>
        {arraySpreadLog.length > 0 && (
          <div className="font-mono text-xs space-y-0.5">
            {arraySpreadLog.map((line, i) => (
              <p key={i} className={line === "" ? "h-2" : lineClass(line)}>
                {line}
              </p>
            ))}
          </div>
        )}
      </section>

      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">
          Code — Array Spread
        </h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{`const a = [1, 2, 3];
const b = [4, 5, 6];

// Clone (original untouched)
const copy = [...a];                  // [1, 2, 3]
copy.push(99);                        // a is still [1, 2, 3]

// Merge
const merged = [...a, ...b];         // [1, 2, 3, 4, 5, 6]

// Insert in the middle
const middle = [0, ...a, 99, ...b];  // [0, 1, 2, 3, 99, 4, 5, 6]

// Spread a string (strings are iterable)
const chars = [..."hello"];          // ["h","e","l","l","o"]

// Use with Set to deduplicate
const unique = [...new Set([1, 2, 2, 3, 3])]; // [1, 2, 3]`}</pre>
      </div>

      {/* Demo 2: Spread objects */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">
          Demo 2: Spread — Clone &amp; Merge Objects (Shallow Clone Caveat)
        </h2>
        <p className="text-slate-400 text-sm mb-4">
          Merge config objects with override priority, then see the shallow clone gotcha — nested objects are still shared references.
        </p>
        <button
          onClick={runObjectSpreadDemo}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Run Object Spread Demo
        </button>
        {objectSpreadLog.length > 0 && (
          <div className="font-mono text-xs space-y-0.5">
            {objectSpreadLog.map((line, i) => (
              <p key={i} className={line === "" ? "h-2" : lineClass(line)}>
                {line}
              </p>
            ))}
          </div>
        )}
      </section>

      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">
          Code — Object Spread &amp; Shallow Copy
        </h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{`const defaults = { color: "red", size: "md", debug: false };
const overrides = { size: "xl" };

// Merge — later wins
const merged = { ...defaults, ...overrides }; // { color:"red", size:"xl", debug:false }

// Shallow clone
const obj = { a: 1, nested: { b: 2 } };
const copy = { ...obj };

copy.a = 99;         // OK — independent top-level prop
copy.nested.b = 99;  // BAD — nested is shared reference! obj.nested.b also changes

// Deep copy options
const deep1 = structuredClone(obj);               // modern, recommended
const deep2 = JSON.parse(JSON.stringify(obj));     // loses Date/functions/undefined
const deep3 = { ...obj, nested: { ...obj.nested } }; // manual one level deep`}</pre>
      </div>

      {/* Demo 3: Rest params */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">
          Demo 3: Rest Parameters
        </h2>
        <p className="text-slate-400 text-sm mb-4">
          A function that accepts any number of arguments and sums them all — rest collects them into a real Array with all array methods.
        </p>
        <button
          onClick={runRestDemo}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Run Rest Params Demo
        </button>
        {restLog.length > 0 && (
          <div className="font-mono text-xs space-y-0.5">
            {restLog.map((line, i) => (
              <p key={i} className={line === "" ? "h-2" : lineClass(line)}>
                {line}
              </p>
            ))}
          </div>
        )}
      </section>

      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">
          Code — Rest Parameters
        </h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{`// Accepts any number of arguments
function sum(...nums) {
  return nums.reduce((acc, n) => acc + n, 0);
}
sum(1, 2, 3);       // 6
sum(1, 2, 3, 4, 5); // 15
sum();              // 0 (empty array)

// Mix named params with rest — rest MUST be last
function tag(label, ...values) {
  return \`\${label}: \${values.join(", ")}\`;
}
tag("nums", 10, 20, 30); // "nums: 10, 20, 30"

// SyntaxError — rest must be last:
// function bad(...a, b) {}

// arguments object (old) vs rest:
// - arguments: array-like, no .map()/.filter(), breaks in arrow functions
// - ...rest: real Array, all methods work, works everywhere`}</pre>
      </div>

      {/* Demo 4: Spread as function args */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">
          Demo 4: Spread as Function Arguments
        </h2>
        <p className="text-slate-400 text-sm mb-4">
          Use spread to pass an array to functions that expect individual args — the modern replacement for <code className="text-yellow-300">.apply()</code>.
        </p>
        <button
          onClick={runSpreadArgsDemo}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Run Spread Args Demo
        </button>
        {spreadArgsLog.length > 0 && (
          <div className="font-mono text-xs space-y-0.5">
            {spreadArgsLog.map((line, i) => (
              <p key={i} className={line === "" ? "h-2" : lineClass(line)}>
                {line}
              </p>
            ))}
          </div>
        )}
      </section>

      {/* Demo 5: Interactive */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">
          Demo 5: Interactive — Spread Your Numbers
        </h2>
        <p className="text-slate-400 text-sm mb-4">
          Type comma-separated numbers and see them spread into <code className="text-yellow-300">Math.max</code>, <code className="text-yellow-300">Math.min</code>, and more.
        </p>
        <input
          type="text"
          value={numsInput}
          onChange={(e) => setNumsInput(e.target.value)}
          placeholder="e.g. 3, 1, 4, 1, 5, 9"
          className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 font-mono text-sm text-slate-300 focus:outline-none focus:border-yellow-400 mb-3"
        />
        {inputError && (
          <p className="text-red-400 text-xs mb-3">{inputError}</p>
        )}
        <button
          onClick={runInteractive}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Spread &amp; Compute
        </button>
        {interactiveResult.length > 0 && (
          <div className="font-mono text-xs space-y-0.5">
            {interactiveResult.map((line, i) => (
              <p key={i} className={line === "" ? "h-2" : lineClass(line)}>
                {line}
              </p>
            ))}
          </div>
        )}
      </section>

      {/* Interview Tips */}
      <section className="mb-6">
        <h2 className="text-lg font-semibold mb-3 text-yellow-400">
          Interview Tips
        </h2>
        <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside">
          <li>
            Both use <code className="text-yellow-300">...</code> — in a function definition it is rest; in a function call or literal it is spread.
          </li>
          <li>
            Rest must be the <span className="text-yellow-300">last parameter</span> — <code className="text-yellow-300">fn(a, ...rest, b)</code> is a SyntaxError.
          </li>
          <li>
            Spread creates <span className="text-yellow-300">shallow copies</span> — a very common interview gotcha. Mutating nested objects/arrays in the copy also mutates the original.
          </li>
          <li>
            Object spread order matters:{" "}
            <code className="text-yellow-300">
              {"{ ...defaults, ...overrides }"}
            </code>{" "}
            — later keys win. Put the base first, the overrides last.
          </li>
          <li>
            <code className="text-yellow-300">arguments</code> (old) is array-like but not a real Array and does not work in arrow functions. Rest params (<code className="text-yellow-300">...args</code>) solve both issues.
          </li>
          <li>
            Use <code className="text-yellow-300">structuredClone(obj)</code> for a true deep copy — it handles nested objects, arrays, Dates, and more.
          </li>
        </ul>
      </section>

      {/* Key Point */}
      <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-yellow-400 font-semibold">Key point:</span>{" "}
        <span className="text-slate-300">
          Spread (<code className="text-yellow-300">...</code>) expands an iterable into individual elements. Rest (<code className="text-yellow-300">...</code>) collects remaining items into a real Array. Spread clones are <span className="font-semibold text-yellow-300">SHALLOW</span> — nested objects still share references, so mutating them in the copy mutates the original too.
        </span>
      </div>
    </div>
  );
}
