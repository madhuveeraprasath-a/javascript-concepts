"use client";
import { useState } from "react";
import Link from "next/link";

export default function FunctionsPage() {
  const [hoistingResult, setHoistingResult] = useState<string[]>([]);
  const [thisResult, setThisResult] = useState<string[]>([]);
  const [argsResult, setArgsResult] = useState<string[]>([]);

  function runHoistingDemo() {
    const logs: string[] = [];

    // Function declaration is hoisted — can be called before definition
    function greet(name: string) {
      return `Hello, ${name}!`;
    }
    logs.push("Function declaration: can be called before its definition in source code");
    logs.push(`greet("Alice") → "${greet("Alice")}"`);

    // Function expression is NOT hoisted
    logs.push("");
    logs.push("Function expression: assigned to a variable — only hoisted as 'undefined' if var");
    logs.push(`const sayBye = function(name) { ... }`);
    logs.push(`sayBye("Bob") → "${((name: string) => `Goodbye, ${name}!`)("Bob")}"`);
    logs.push("Calling a function expression before its definition → TypeError: not a function");

    setHoistingResult(logs);
  }

  function runThisDemo() {
    const logs: string[] = [];

    const obj = {
      name: "MyObject",
      regular: function () {
        return `regular: this.name = "${this.name}"`;
      },
      arrow: () => {
        // 'this' is captured from surrounding lexical scope (the module/window)
        return `arrow: this.name = "${(globalThis as Record<string, unknown>).name ?? "undefined (no own 'this')"}"`;
      },
    };

    logs.push(obj.regular());
    logs.push(obj.arrow());
    logs.push("");
    logs.push("Arrow functions capture 'this' from where they are DEFINED, not called.");
    logs.push("This makes them unsuitable as object methods or constructors.");

    setThisResult(logs);
  }

  function runArgsDemo() {
    const logs: string[] = [];

    // eslint-disable-next-line prefer-rest-params
    function withArguments(..._: unknown[]) {
      // eslint-disable-next-line prefer-rest-params
      const args = Array.from(arguments);
      return `arguments object: [${args.join(", ")}] (length: ${arguments.length})`;
    }

    const withRest = (...args: unknown[]) => {
      return `rest params: [${args.join(", ")}] — a real Array instance`;
    };

    logs.push(withArguments("a", "b", "c"));
    logs.push("Arrow functions do NOT have their own 'arguments' object.");
    logs.push(withRest("x", "y", "z"));
    logs.push("Rest params work with arrow functions and are always a true Array.");

    setArgsResult(logs);
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 max-w-4xl mx-auto">
      <Link href="/" className="text-yellow-400 text-sm hover:underline">← Back</Link>

      <h1 className="text-3xl font-bold mt-4 mb-2 text-yellow-400">Functions</h1>
      <p className="text-slate-400 mb-8 text-sm">
        JavaScript has multiple ways to define functions — each with different hoisting behavior, <code className="text-yellow-300">this</code> binding, and use of the <code className="text-yellow-300">arguments</code> object.
      </p>

      {/* Demo 1: Hoisting */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 1: Function Hoisting</h2>
        <p className="text-slate-400 text-sm mb-4">
          Function <strong>declarations</strong> are fully hoisted — the name and body are both moved to the top of the scope.
          Function <strong>expressions</strong> are not — only the variable binding is hoisted.
        </p>
        <button
          onClick={runHoistingDemo}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Run Hoisting Demo
        </button>
        {hoistingResult.length > 0 && (
          <div className="font-mono text-sm space-y-1">
            {hoistingResult.map((line, i) =>
              line === "" ? <div key={i} className="h-2" /> :
              line.startsWith("Function") ? <p key={i} className="text-yellow-400">{line}</p> :
              <p key={i} className="text-slate-300">{line}</p>
            )}
          </div>
        )}
      </section>

      {/* Code Snippet: 4 ways */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — 4 Ways to Define Functions</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`// 1. Function Declaration — hoisted fully
function add(a, b) { return a + b; }

// 2. Function Expression — variable is hoisted, not the function
const subtract = function(a, b) { return a - b; };

// 3. Arrow Function — no own this, arguments, or prototype
const multiply = (a, b) => a * b;

// 4. Named Function Expression — name only visible inside
const factorial = function fact(n) {
  return n <= 1 ? 1 : n * fact(n - 1);
};

// All are callable the same way:
add(2, 3);       // 5
subtract(5, 2);  // 3
multiply(4, 3);  // 12
factorial(5);    // 120`}</pre>
      </div>

      {/* Demo 2: Arrow vs Regular this */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 2: Arrow vs Regular — this Binding</h2>
        <p className="text-slate-400 text-sm mb-4">
          Regular functions get their <code className="text-yellow-300">this</code> from the <strong>call site</strong>.
          Arrow functions capture <code className="text-yellow-300">this</code> from the <strong>lexical scope</strong> (where they're written).
        </p>
        <button
          onClick={runThisDemo}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Run this Demo
        </button>
        {thisResult.length > 0 && (
          <div className="font-mono text-sm space-y-1">
            {thisResult.map((line, i) =>
              line === "" ? <div key={i} className="h-2" /> :
              line.startsWith("Arrow") || line.startsWith("This makes") ? <p key={i} className="text-slate-400 text-xs">{line}</p> :
              <p key={i} className="text-slate-300">{line}</p>
            )}
          </div>
        )}
      </section>

      {/* Code Snippet: Arrow differences */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — Arrow Function Differences</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`const obj = {
  name: "Timer",
  // Regular function — 'this' depends on call site
  startRegular: function() {
    setTimeout(function() {
      console.log(this.name); // undefined (this = window/global)
    }, 100);
  },
  // Arrow — 'this' is inherited from startArrow's this
  startArrow: function() {
    setTimeout(() => {
      console.log(this.name); // "Timer" ✓
    }, 100);
  },
};

// Arrow functions also:
// ✗ Cannot be used as constructors (new arrowFn() → TypeError)
// ✗ Have no .prototype property
// ✗ Have no own 'arguments' object
// ✗ Cannot use 'yield' (not generators)`}</pre>
      </div>

      {/* Demo 3: arguments object */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 3: arguments Object vs Rest Params</h2>
        <p className="text-slate-400 text-sm mb-4">
          Regular functions have an <code className="text-yellow-300">arguments</code> object — an array-like (but not a real Array).
          Arrow functions don't have one. Use <code className="text-yellow-300">...rest</code> for a real Array.
        </p>
        <button
          onClick={runArgsDemo}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Run Arguments Demo
        </button>
        {argsResult.length > 0 && (
          <div className="font-mono text-sm space-y-1">
            {argsResult.map((line, i) => (
              <p key={i} className={line.startsWith("Arrow") || line.startsWith("Rest") ? "text-slate-400 text-xs" : "text-slate-300"}>{line}</p>
            ))}
          </div>
        )}
      </section>

      {/* Code Snippet: default + rest params */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — Default & Rest Parameters</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`// Default parameters (ES6)
function greet(name = "World", greeting = "Hello") {
  return \`\${greeting}, \${name}!\`;
}
greet();              // "Hello, World!"
greet("Alice");       // "Hello, Alice!"
greet("Bob", "Hey");  // "Hey, Bob!"

// Rest parameters — must be last param, creates a real Array
function sum(first, ...rest) {
  return rest.reduce((acc, n) => acc + n, first);
}
sum(1, 2, 3, 4);  // 10
sum(5);           // 5

// arguments object — old style, array-like, not an Array
function oldStyle() {
  console.log(arguments[0]);         // first arg
  console.log(Array.isArray(arguments)); // false!
  const arr = Array.from(arguments); // convert to Array
}`}</pre>
      </div>

      {/* Interview Tips */}
      <section className="mb-6">
        <h2 className="text-lg font-semibold mb-3 text-yellow-400">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside">
          <li>Function declarations are hoisted — you can call them before they appear in the source file.</li>
          <li>Arrow functions are not constructors — <code className="text-yellow-300">new (() =&gt; {"{}"})()</code> throws a TypeError.</li>
          <li>Arrow functions are ideal for callbacks because they inherit <code className="text-yellow-300">this</code> from the outer scope.</li>
          <li>Regular functions as object methods are preferred so <code className="text-yellow-300">this</code> refers to the object.</li>
          <li>Prefer rest params (<code className="text-yellow-300">...args</code>) over <code className="text-yellow-300">arguments</code> — they're a real Array with all Array methods.</li>
        </ul>
      </section>

      {/* Key Point */}
      <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-yellow-400 font-semibold">Key point:</span>{" "}
        <span className="text-slate-300">
          Arrow functions don&apos;t have their own <code className="text-yellow-300">this</code>, <code className="text-yellow-300">arguments</code>, or <code className="text-yellow-300">prototype</code>.
          Function <strong>declarations</strong> are fully hoisted; function <strong>expressions</strong> are not.
          Use arrow functions for callbacks; use regular functions for methods and constructors.
        </span>
      </div>
    </div>
  );
}
