"use client";
import { useState } from "react";
import Link from "next/link";

export default function VarLetConstPage() {
  const [blockScopeResult, setBlockScopeResult] = useState<string[]>([]);
  const [hoistingResult, setHoistingResult] = useState<string[]>([]);
  const [constMutationResult, setConstMutationResult] = useState<string[]>([]);

  function runBlockScopeDemo() {
    const logs: string[] = [];
    // var leaks out of block
    {
      var varInBlock = "I am var";
      let letInBlock = "I am let";
    }
    logs.push(`var after block: "${varInBlock}" ← var leaked out!`);
    try {
      // @ts-expect-error intentional
      logs.push(`let after block: "${letInBlock}"`);
    } catch {
      logs.push(`let after block: ReferenceError — let is block-scoped ✓`);
    }
    setBlockScopeResult(logs);
  }

  function runHoistingDemo() {
    const logs: string[] = [];
    // var is hoisted and initialized to undefined
    // @ts-expect-error intentional hoisting demo
    logs.push(`typeof hoistedVar before declaration: "${typeof hoistedVar}" (hoisted as undefined)`);
    var hoistedVar = "declared now";
    logs.push(`hoistedVar after declaration: "${hoistedVar}"`);

    // let TDZ — we simulate the error message
    logs.push(`typeof letVar before declaration: ReferenceError — TDZ (Temporal Dead Zone)`);
    let letVar = "declared now";
    logs.push(`letVar after declaration: "${letVar}"`);
    setHoistingResult(logs);
  }

  function runConstMutationDemo() {
    const logs: string[] = [];
    const obj = { name: "Alice", age: 30 };
    logs.push(`Initial: ${JSON.stringify(obj)}`);
    obj.name = "Bob"; // mutation is allowed
    logs.push(`After obj.name = "Bob": ${JSON.stringify(obj)} ← mutation allowed!`);
    obj.age = 25;
    logs.push(`After obj.age = 25: ${JSON.stringify(obj)} ← mutation allowed!`);
    logs.push(`Trying to reassign obj = {} → TypeError: Assignment to constant variable`);
    setConstMutationResult(logs);
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 max-w-4xl mx-auto">
      <Link href="/" className="text-yellow-400 text-sm hover:underline">← Back</Link>

      <h1 className="text-3xl font-bold mt-4 mb-2 text-yellow-400">var, let & const</h1>
      <p className="text-slate-400 mb-8 text-sm">
        Understand hoisting, block scope, and the temporal dead zone — three concepts that trip up most JS interviews.
      </p>

      {/* Demo 1: Block Scope */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 1: Block Scope</h2>
        <p className="text-slate-400 text-sm mb-4">
          <code className="text-yellow-300">var</code> leaks out of block scope.{" "}
          <code className="text-yellow-300">let</code> and <code className="text-yellow-300">const</code> are confined to the block they're defined in.
        </p>
        <button
          onClick={runBlockScopeDemo}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Run Block Scope Demo
        </button>
        {blockScopeResult.length > 0 && (
          <div className="space-y-1">
            {blockScopeResult.map((line, i) => (
              <p key={i} className="text-sm font-mono text-slate-300">{line}</p>
            ))}
          </div>
        )}
      </section>

      {/* Code Snippet: Block Scope */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — Block Scope Comparison</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`{
  var x = "I am var";
  let y = "I am let";
  const z = "I am const";
}

console.log(x); // "I am var" ← leaked!
console.log(y); // ReferenceError: y is not defined
console.log(z); // ReferenceError: z is not defined`}</pre>
      </div>

      {/* Demo 2: Hoisting */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 2: Hoisting & TDZ</h2>
        <p className="text-slate-400 text-sm mb-4">
          <code className="text-yellow-300">var</code> is hoisted and initialized to <code>undefined</code>.
          <code className="text-yellow-300"> let</code>/<code className="text-yellow-300">const</code> are hoisted
          but NOT initialized — accessing them before declaration causes a ReferenceError (TDZ).
        </p>
        <button
          onClick={runHoistingDemo}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Run Hoisting Demo
        </button>
        {hoistingResult.length > 0 && (
          <div className="space-y-1">
            {hoistingResult.map((line, i) => (
              <p key={i} className="text-sm font-mono text-slate-300">{line}</p>
            ))}
          </div>
        )}
      </section>

      {/* Code Snippet: Hoisting */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — var Hoisting</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`// What you write:
console.log(name); // undefined (not an error!)
var name = "Alice";
console.log(name); // "Alice"

// What JS sees internally (after hoisting):
var name;           // declaration hoisted to top
console.log(name);  // undefined
name = "Alice";     // assignment stays in place
console.log(name);  // "Alice"

// TDZ example:
console.log(city); // ReferenceError: Cannot access 'city' before initialization
let city = "Delhi";`}</pre>
      </div>

      {/* Demo 3: const mutation */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 3: const with Objects</h2>
        <p className="text-slate-400 text-sm mb-4">
          <code className="text-yellow-300">const</code> prevents <strong>reassignment</strong>, not <strong>mutation</strong>.
          You can still change properties of a const object.
        </p>
        <button
          onClick={runConstMutationDemo}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Run const Mutation Demo
        </button>
        {constMutationResult.length > 0 && (
          <div className="space-y-1">
            {constMutationResult.map((line, i) => (
              <p key={i} className="text-sm font-mono text-slate-300">{line}</p>
            ))}
          </div>
        )}
      </section>

      {/* Code Snippet: const */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — const with Objects & Arrays</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`const person = { name: "Alice" };
person.name = "Bob";       // ✓ allowed — mutation
person.age = 30;           // ✓ allowed — adding property
person = { name: "Bob" };  // ✗ TypeError — reassignment

const arr = [1, 2, 3];
arr.push(4);               // ✓ allowed — mutation
arr = [1, 2, 3, 4];        // ✗ TypeError — reassignment

// To truly freeze: use Object.freeze()
const frozen = Object.freeze({ x: 1 });
frozen.x = 99;             // silently ignored in non-strict mode`}</pre>
      </div>

      {/* Interview Tips */}
      <section className="mb-6">
        <h2 className="text-lg font-semibold mb-3 text-yellow-400">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside">
          <li>Always prefer <code className="text-yellow-300">const</code> by default; use <code className="text-yellow-300">let</code> only when you need to reassign.</li>
          <li>Explain that <code className="text-yellow-300">var</code> is function-scoped, not block-scoped — a common gotcha in loops.</li>
          <li>TDZ exists for <code className="text-yellow-300">let</code>, <code className="text-yellow-300">const</code>, and even <code className="text-yellow-300">class</code> declarations.</li>
          <li>The classic interview trick: <code className="text-yellow-300">{"for (var i = 0; i < 3; i++) setTimeout(() => console.log(i))"}</code> — logs 3,3,3. Fix with <code className="text-yellow-300">let</code>.</li>
        </ul>
      </section>

      {/* Key Point */}
      <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-yellow-400 font-semibold">Key point:</span>{" "}
        <span className="text-slate-300">
          <code className="text-yellow-300">var</code> is function-scoped and hoisted (initialized to <code>undefined</code>).{" "}
          <code className="text-yellow-300">let</code> and <code className="text-yellow-300">const</code> are block-scoped and in the TDZ until their declaration.{" "}
          <code className="text-yellow-300">const</code> prevents reassignment but NOT mutation of objects/arrays.
        </span>
      </div>
    </div>
  );
}
