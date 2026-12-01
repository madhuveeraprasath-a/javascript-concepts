"use client";
import { useState } from "react";
import Link from "next/link";

export default function DataTypesPage() {
  const [typeofInput, setTypeofInput] = useState("");
  const [typeofResult, setTypeofResult] = useState<string | null>(null);
  const [refDemoResult, setRefDemoResult] = useState<string[]>([]);

  function checkTypeof() {
    try {
      // Use Function constructor to safely evaluate the input
      // eslint-disable-next-line no-new-func
      const result = new Function(`return typeof (${typeofInput})`)();
      setTypeofResult(result);
    } catch {
      setTypeofResult("SyntaxError — could not evaluate expression");
    }
  }

  function runReferenceCopyDemo() {
    const logs: string[] = [];

    // Primitive — copied by value
    let a = 42;
    let b = a;
    b = 100;
    logs.push("--- Primitive (copy by value) ---");
    logs.push(`let a = 42; let b = a; b = 100;`);
    logs.push(`a = ${a}  ← unchanged`);
    logs.push(`b = ${b}`);

    // Reference — copied by reference
    logs.push("");
    logs.push("--- Object (copy by reference) ---");
    const obj1 = { name: "Alice" };
    const obj2 = obj1; // same reference
    obj2.name = "Bob";
    logs.push(`const obj1 = { name: "Alice" }; const obj2 = obj1; obj2.name = "Bob";`);
    logs.push(`obj1.name = "${obj1.name}"  ← CHANGED because obj2 points to the same object`);
    logs.push(`obj2.name = "${obj2.name}"`);

    setRefDemoResult(logs);
  }

  const typeofQuirks = [
    { expression: "typeof undefined", result: '"undefined"' },
    { expression: "typeof null", result: '"object"  ← historic bug!' },
    { expression: "typeof true", result: '"boolean"' },
    { expression: "typeof 42", result: '"number"' },
    { expression: "typeof 'hello'", result: '"string"' },
    { expression: "typeof Symbol()", result: '"symbol"' },
    { expression: "typeof 42n", result: '"bigint"' },
    { expression: "typeof {}", result: '"object"' },
    { expression: "typeof []", result: '"object"  ← not "array"!' },
    { expression: "typeof function(){}", result: '"function"' },
    { expression: "typeof undeclaredVar", result: '"undefined"  ← no error!' },
  ];

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 max-w-4xl mx-auto">
      <Link href="/" className="text-yellow-400 text-sm hover:underline">← Back</Link>

      <h1 className="text-3xl font-bold mt-4 mb-2 text-yellow-400">Data Types</h1>
      <p className="text-slate-400 mb-8 text-sm">
        JavaScript has 7 primitive types and 1 reference type (object). Understanding the difference between value and reference copying is essential for debugging.
      </p>

      {/* Demo 1: typeof checker */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 1: Interactive typeof Checker</h2>
        <p className="text-slate-400 text-sm mb-4">
          Type any JavaScript expression and see what <code className="text-yellow-300">typeof</code> returns.
          Try: <code className="text-slate-300">null</code>, <code className="text-slate-300">[]</code>, <code className="text-slate-300">42n</code>, <code className="text-slate-300">function(){"{}"}</code>
        </p>
        <div className="flex gap-3 mb-4">
          <input
            type="text"
            value={typeofInput}
            onChange={(e) => setTypeofInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && checkTypeof()}
            placeholder='e.g. null, [], "hello", 42n'
            className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-yellow-400"
          />
          <button
            onClick={checkTypeof}
            className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm"
          >
            Check
          </button>
        </div>
        {typeofResult !== null && (
          <div className="bg-slate-900 rounded-lg p-3 font-mono text-sm">
            <span className="text-slate-400">typeof ({typeofInput}) === </span>
            <span className="text-yellow-400 font-bold">"{typeofResult}"</span>
          </div>
        )}
      </section>

      {/* typeof quirks table */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — typeof Quirks</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{typeofQuirks.map(q => `${q.expression.padEnd(28)} // ${q.result}`).join("\n")}</pre>
      </div>

      {/* Demo 2: Reference vs Value */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 2: Primitives vs References</h2>
        <p className="text-slate-400 text-sm mb-4">
          Primitives are copied by <strong>value</strong> — each variable gets its own copy.
          Objects are copied by <strong>reference</strong> — both variables point to the same object in memory.
        </p>
        <button
          onClick={runReferenceCopyDemo}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Run Copy Demo
        </button>
        {refDemoResult.length > 0 && (
          <div className="space-y-1 font-mono text-sm">
            {refDemoResult.map((line, i) =>
              line === "" ? <div key={i} className="h-2" /> :
              line.startsWith("---") ? <p key={i} className="text-yellow-400 font-semibold">{line}</p> :
              line.startsWith("let ") || line.startsWith("const ") ? <p key={i} className="text-slate-500 text-xs">{line}</p> :
              <p key={i} className="text-slate-300">{line}</p>
            )}
          </div>
        )}
      </section>

      {/* Code Snippet: Primitives */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — All Primitive Types</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`// 7 Primitive Types in JavaScript
let undef   = undefined;      // Undefined
let nul     = null;           // Null
let bool    = true;           // Boolean
let num     = 3.14;           // Number (always 64-bit float)
let str     = "hello";        // String
let sym     = Symbol("id");   // Symbol (unique, ES6)
let big     = 9007199254740993n; // BigInt (ES2020)

// Everything else is an Object (reference type)
let obj  = { key: "value" };
let arr  = [1, 2, 3];
let fn   = function() {};
let date = new Date();`}</pre>
      </div>

      {/* Code Snippet: Type checking */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — Reliable Type Checking</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`// typeof is not enough for arrays and null:
typeof null  === "object"  // true ← bug!
typeof []    === "object"  // true ← not helpful

// Better alternatives:
Array.isArray([])                    // true ✓
value === null                       // null check ✓
Object.prototype.toString.call(val)  // most precise:
// "[object Null]", "[object Array]", "[object Date]" etc.

// instanceof (careful with iframes/cross-realm):
[] instanceof Array    // true
{} instanceof Object   // true`}</pre>
      </div>

      {/* Interview Tips */}
      <section className="mb-6">
        <h2 className="text-lg font-semibold mb-3 text-yellow-400">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside">
          <li><code className="text-yellow-300">typeof null === "object"</code> is a historic bug in JS — it cannot be fixed without breaking the web.</li>
          <li>To check for array, always use <code className="text-yellow-300">Array.isArray()</code> — not <code>typeof</code> or <code>instanceof</code>.</li>
          <li>Primitives are immutable — string methods return new strings; they don't modify the original.</li>
          <li>When you pass an object to a function, the function receives a copy of the reference, not the object itself.</li>
          <li><code className="text-yellow-300">NaN</code> is of type <code>number</code> and is the only value not equal to itself (<code>NaN !== NaN</code>). Use <code>Number.isNaN()</code>.</li>
        </ul>
      </section>

      {/* Key Point */}
      <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-yellow-400 font-semibold">Key point:</span>{" "}
        <span className="text-slate-300">
          Primitives are copied by <strong>value</strong> — each variable holds its own independent copy.
          Objects and arrays are copied by <strong>reference</strong> — multiple variables can point to the same object.{" "}
          <code className="text-yellow-300">typeof null === &apos;object&apos;</code> is a historic bug that will never be fixed.
        </span>
      </div>
    </div>
  );
}
