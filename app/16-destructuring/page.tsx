"use client";
import { useState } from "react";
import Link from "next/link";

export default function DestructuringPage() {
  const [arrayLog, setArrayLog] = useState<string[]>([]);
  const [objectLog, setObjectLog] = useState<string[]>([]);
  const [paramLog, setParamLog] = useState<string[]>([]);
  const [jsonInput, setJsonInput] = useState(
    `{ "name": "Alice", "age": 28, "address": { "city": "NYC", "zip": "10001" } }`
  );
  const [interactiveResult, setInteractiveResult] = useState<string[]>([]);
  const [jsonError, setJsonError] = useState("");

  function runArrayDemo() {
    const logs: string[] = [];

    // Swap two variables
    let a = 1,
      b = 2;
    logs.push("// Swap two variables without a temp");
    logs.push(`let a = ${a}, b = ${b};`);
    [a, b] = [b, a];
    logs.push("[a, b] = [b, a];");
    logs.push(`→ a = ${a}, b = ${b}`);
    logs.push("");

    // Skip elements
    const colors = ["red", "green", "blue", "yellow"];
    logs.push("// Skip elements with empty commas");
    logs.push(`const colors = ${JSON.stringify(colors)};`);
    const [first, , third] = colors;
    logs.push("const [first, , third] = colors;");
    logs.push(`→ first = "${first}", third = "${third}"`);
    logs.push("");

    // Default values
    logs.push("// Default values (z is missing from array)");
    logs.push("const [x, y, z = 0] = [10, 20];");
    const [x, y, z = 0] = [10, 20];
    logs.push(`→ x = ${x}, y = ${y}, z = ${z}  (default applied)`);
    logs.push("");

    // Rest in arrays
    const nums = [1, 2, 3, 4, 5];
    logs.push("// Rest pattern — collect remainder");
    logs.push(`const nums = ${JSON.stringify(nums)};`);
    const [head, ...tail] = nums;
    logs.push("const [head, ...tail] = nums;");
    logs.push(`→ head = ${head}, tail = ${JSON.stringify(tail)}`);

    setArrayLog(logs);
  }

  function runObjectDemo() {
    const logs: string[] = [];

    const user = { name: "Bob", age: 30, role: "engineer", city: "NYC" };
    logs.push(`// Source object: ${JSON.stringify(user)}`);
    logs.push("");

    // Basic
    const { name, age } = user;
    logs.push("// Basic extraction");
    logs.push("const { name, age } = user;");
    logs.push(`→ name = "${name}", age = ${age}`);
    logs.push("");

    // Rename
    const { name: userName, role: jobTitle } = user;
    logs.push("// Rename: { key: newVar }");
    logs.push("const { name: userName, role: jobTitle } = user;");
    logs.push(`→ userName = "${userName}", jobTitle = "${jobTitle}"`);
    logs.push("");

    // Default
    const { city, country = "USA" } = user as typeof user & { country?: string };
    logs.push("// Default value (country not in object)");
    logs.push('const { city, country = "USA" } = user;');
    logs.push(`→ city = "${city}" (from obj), country = "${country}" (default)`);
    logs.push("");

    // Nested
    const profile = { id: 1, address: { city: "London", zip: "EC1A" } };
    logs.push(`// Nested: ${JSON.stringify(profile)}`);
    logs.push("const { address: { city: homeCity, zip } } = profile;");
    const {
      address: { city: homeCity, zip },
    } = profile;
    logs.push(`→ homeCity = "${homeCity}", zip = "${zip}"`);
    logs.push("");

    // Rest
    const { id: _, ...rest } = profile;
    logs.push("// Rest — collect remaining props");
    logs.push("const { id, ...rest } = profile;");
    logs.push(`→ rest = ${JSON.stringify(rest)}`);

    setObjectLog(logs);
  }

  function runParamDemo() {
    const logs: string[] = [];

    function greet({ name, age }: { name: string; age: number }) {
      return `Hello, ${name}! You are ${age} years old.`;
    }
    logs.push("// Destructure directly in function signature");
    logs.push("function greet({ name, age }) {");
    logs.push('  return `Hello, ${name}! You are ${age} years old.`;');
    logs.push("}");
    logs.push(`→ greet({ name: "Alice", age: 28 })`);
    logs.push(`   = "${greet({ name: "Alice", age: 28 })}"`);
    logs.push("");

    function connect({
      host = "localhost",
      port = 3000,
      secure = false,
    }: { host?: string; port?: number; secure?: boolean } = {}) {
      return `${secure ? "https" : "http"}://${host}:${port}`;
    }
    logs.push("// With defaults — entire arg optional too");
    logs.push('function connect({ host="localhost", port=3000, secure=false } = {}) { ... }');
    logs.push(`→ connect()                              = "${connect()}"`);
    logs.push(`→ connect({ port: 8080 })                = "${connect({ port: 8080 })}"`);
    logs.push(`→ connect({ host:"api.co", secure:true }) = "${connect({ host: "api.co", secure: true })}"`);
    logs.push("");

    function firstAndLast([first, ...rest]: number[]) {
      const last = rest[rest.length - 1] ?? first;
      return { first, last };
    }
    logs.push("// Array destructuring in function params");
    logs.push("function firstAndLast([first, ...rest]) {");
    logs.push("  return { first, last: rest[rest.length - 1] };");
    logs.push("}");
    const fl = firstAndLast([10, 20, 30, 40]);
    logs.push(`→ firstAndLast([10, 20, 30, 40]) = ${JSON.stringify(fl)}`);

    setParamLog(logs);
  }

  function runInteractive() {
    setJsonError("");
    setInteractiveResult([]);
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(jsonInput);
    } catch {
      setJsonError("Invalid JSON — fix it and try again.");
      return;
    }
    if (typeof parsed !== "object" || Array.isArray(parsed) || parsed === null) {
      setJsonError("Please provide a JSON object (not an array or primitive).");
      return;
    }

    const logs: string[] = [];
    const keys = Object.keys(parsed);

    logs.push("// Your object:");
    logs.push(JSON.stringify(parsed, null, 2));
    logs.push("");
    logs.push(`// Destructure all top-level keys:`);
    logs.push(`const { ${keys.join(", ")} } = obj;`);
    logs.push("");

    keys.forEach((k) => {
      const v = parsed[k];
      if (v !== null && typeof v === "object" && !Array.isArray(v)) {
        const nestedKeys = Object.keys(v as Record<string, unknown>);
        logs.push(`→ ${k} = [object]  — destructure nested:`);
        logs.push(`   const { ${nestedKeys.join(", ")} } = ${k};`);
        nestedKeys.forEach((nk) => {
          logs.push(
            `   → ${nk} = ${JSON.stringify((v as Record<string, unknown>)[nk])}`
          );
        });
      } else {
        logs.push(`→ ${k} = ${JSON.stringify(v)}`);
      }
    });

    logs.push("");
    logs.push("// Rename + default example:");
    const firstKey = keys[0];
    if (firstKey) {
      logs.push(`const { ${firstKey}: alias, missingProp = "fallback" } = obj;`);
      logs.push(`→ alias = ${JSON.stringify(parsed[firstKey])}`);
      logs.push(`→ missingProp = "fallback"  (key not in object)`);
    }

    setInteractiveResult(logs);
  }

  function lineClass(line: string) {
    if (line.startsWith("//")) return "text-slate-500";
    if (line.startsWith("→") || line.startsWith("   →")) return "text-green-400";
    if (line === "") return "";
    return "text-slate-300";
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 max-w-4xl mx-auto">
      <Link href="/" className="text-yellow-400 text-sm hover:underline">
        ← Back
      </Link>

      <h1 className="text-3xl font-bold mt-4 mb-2 text-yellow-400">
        📂 Destructuring
      </h1>
      <p className="text-slate-400 mb-2 text-sm">
        <span className="inline-block bg-slate-700 text-slate-300 text-xs px-2 py-0.5 rounded mr-2">Arrays</span>
      </p>
      <p className="text-slate-400 mb-8 text-sm">
        Destructuring lets you unpack values from arrays or properties from objects into distinct variables. It is syntax sugar over indexed/property access — no mutation, no magic. Supports defaults, renaming, nesting, and rest patterns.
      </p>

      {/* Demo 1: Array Destructuring */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">
          Demo 1: Array Destructuring
        </h2>
        <p className="text-slate-400 text-sm mb-4">
          Swap variables in one line, skip positions with commas, set defaults for missing indices, and collect the rest.
        </p>
        <button
          onClick={runArrayDemo}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Run Array Destructuring
        </button>
        {arrayLog.length > 0 && (
          <div className="font-mono text-xs space-y-0.5">
            {arrayLog.map((line, i) => (
              <p key={i} className={line === "" ? "h-2" : lineClass(line)}>
                {line}
              </p>
            ))}
          </div>
        )}
      </section>

      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">
          Code — Array Destructuring
        </h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{`const [a, b, c] = [1, 2, 3];            // a=1, b=2, c=3

// Swap without a temp variable
let x = 1, y = 2;
[x, y] = [y, x];                         // x=2, y=1

// Skip elements — use empty commas
const [first, , third] = [10, 20, 30];   // first=10, third=30

// Default values (only when index is undefined)
const [p, q, r = 99] = [1, 2];           // r=99 (index 2 missing)

// Rest — collects remaining elements
const [head, ...tail] = [1, 2, 3, 4];    // head=1, tail=[2,3,4]

// Nested arrays
const [[a1, a2], [b1, b2]] = [[1, 2], [3, 4]];`}</pre>
      </div>

      {/* Demo 2: Object Destructuring */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">
          Demo 2: Object Destructuring
        </h2>
        <p className="text-slate-400 text-sm mb-4">
          Rename variables on extraction, set defaults for missing keys, go nested, and collect remaining props with rest.
        </p>
        <button
          onClick={runObjectDemo}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Run Object Destructuring
        </button>
        {objectLog.length > 0 && (
          <div className="font-mono text-xs space-y-0.5">
            {objectLog.map((line, i) => (
              <p key={i} className={line === "" ? "h-2" : lineClass(line)}>
                {line}
              </p>
            ))}
          </div>
        )}
      </section>

      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">
          Code — Object Destructuring
        </h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{`const user = { name: "Alice", age: 28, role: "eng" };

// Basic
const { name, age } = user;              // name="Alice", age=28

// Rename: { key: newVarName }
const { name: userName } = user;         // userName="Alice"

// Default (only when key is undefined — not null/""/0)
const { name, score = 0 } = user;        // score=0

// Rename + default
const { title: jobTitle = "Staff" } = user; // jobTitle="Staff"

// Nested
const { address: { city, zip } } = { address: { city: "NYC", zip: "10001" } };

// Rest — collect remaining props into new object
const { name: n, ...rest } = user;       // rest = { age:28, role:"eng" }

// Computed property name
const key = "name";
const { [key]: val } = user;            // val = "Alice"`}</pre>
      </div>

      {/* Demo 3: Function Parameter Destructuring */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">
          Demo 3: Function Parameter Destructuring
        </h2>
        <p className="text-slate-400 text-sm mb-4">
          Destructure directly in the function signature for clean, self-documenting APIs. Combine with defaults so the entire argument is optional.
        </p>
        <button
          onClick={runParamDemo}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Run Param Destructuring
        </button>
        {paramLog.length > 0 && (
          <div className="font-mono text-xs space-y-0.5">
            {paramLog.map((line, i) => (
              <p key={i} className={line === "" ? "h-2" : lineClass(line)}>
                {line}
              </p>
            ))}
          </div>
        )}
      </section>

      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">
          Code — Param Destructuring
        </h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{`// Without destructuring (verbose)
function greet(user) {
  return \`Hello, \${user.name}! Age: \${user.age}\`;
}

// With destructuring (clean)
function greet({ name, age }) {
  return \`Hello, \${name}! Age: \${age}\`;
}
greet({ name: "Alice", age: 28 });  // "Hello, Alice! Age: 28"

// With defaults — entire arg optional too
function connect({ host = "localhost", port = 3000, secure = false } = {}) {
  return \`\${secure ? "https" : "http"}://\${host}:\${port}\`;
}
connect();                               // "http://localhost:3000"
connect({ port: 8080 });               // "http://localhost:8080"
connect({ host: "api.co", secure: true }); // "https://api.co:3000"

// Array param destructuring
function firstAndLast([first, ...rest]) {
  return { first, last: rest[rest.length - 1] };
}
firstAndLast([10, 20, 30, 40]);  // { first: 10, last: 40 }`}</pre>
      </div>

      {/* Demo 4: Interactive */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">
          Demo 4: Interactive — Destructure Your JSON
        </h2>
        <p className="text-slate-400 text-sm mb-4">
          Paste any JSON object below. See how destructuring would extract each key, including nested objects, plus a rename + default example.
        </p>
        <textarea
          value={jsonInput}
          onChange={(e) => setJsonInput(e.target.value)}
          rows={4}
          spellCheck={false}
          className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 font-mono text-xs text-slate-300 focus:outline-none focus:border-yellow-400 mb-3 resize-none"
        />
        {jsonError && (
          <p className="text-red-400 text-xs mb-3">{jsonError}</p>
        )}
        <button
          onClick={runInteractive}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Destructure It
        </button>
        {interactiveResult.length > 0 && (
          <div className="font-mono text-xs space-y-0.5">
            {interactiveResult.map((line, i) => (
              <p
                key={i}
                className={
                  line === ""
                    ? "h-2"
                    : line.startsWith("   →")
                    ? "text-blue-400"
                    : lineClass(line)
                }
              >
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
            Destructuring is <span className="text-yellow-300">pure syntax sugar</span> — it never mutates the source array or object.
          </li>
          <li>
            Object destructuring uses <span className="text-yellow-300">key names</span> (order does not matter). Array destructuring uses <span className="text-yellow-300">position</span> (order matters, skip with commas).
          </li>
          <li>
            Default values only apply when the extracted value is exactly{" "}
            <code className="text-yellow-300">undefined</code> — not{" "}
            <code className="text-yellow-300">null</code>,{" "}
            <code className="text-yellow-300">0</code>, or{" "}
            <code className="text-yellow-300">""</code>.
          </li>
          <li>
            Rename + default together:{" "}
            <code className="text-yellow-300">
              {"const { key: alias = fallback } = obj"}
            </code>
            .
          </li>
          <li>
            Always default the whole options object when destructuring in params:{" "}
            <code className="text-yellow-300">
              {"function f({ a = 1 } = {}) {}"}
            </code>{" "}
            — otherwise calling <code className="text-yellow-300">f()</code> throws a TypeError.
          </li>
          <li>
            Rest in destructuring (<code className="text-yellow-300">...rest</code>) must always be <span className="text-yellow-300">last</span> and creates a new shallow copy of the remaining elements/properties.
          </li>
        </ul>
      </section>

      {/* Key Point */}
      <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-yellow-400 font-semibold">Key point:</span>{" "}
        <span className="text-slate-300">
          Destructuring extracts values from arrays/objects into variables. It is syntax sugar for indexed/property access — no mutation. Supports defaults (
          <code className="text-yellow-300">= val</code>), renaming (
          <code className="text-yellow-300">key: alias</code>), nesting, and rest patterns (
          <code className="text-yellow-300">...rest</code>).
        </span>
      </div>
    </div>
  );
}
