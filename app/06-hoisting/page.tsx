"use client";
import { useState } from "react";
import Link from "next/link";

const varHoistingSnippet = `// var is hoisted and initialized to undefined
console.log(x); // undefined — no error!
var x = 5;
console.log(x); // 5

// What the engine actually sees (after hoisting):
var x;           // declaration moved to top
console.log(x); // undefined
x = 5;           // assignment stays in place
console.log(x); // 5`;

const tdzSnippet = `// let and const are hoisted but NOT initialized
// Accessing them before declaration → ReferenceError (TDZ)
console.log(y); // ReferenceError: Cannot access 'y' before initialization
let y = 10;

// const behaves the same
console.log(z); // ReferenceError
const z = 20;

// The variable EXISTS in the scope from the top,
// but is in the "Temporal Dead Zone" until the declaration line.`;

const fnDeclarationSnippet = `// Function declarations are FULLY hoisted
// (both the name and the body)
sayHello(); // "Hello!" — works before the declaration!

function sayHello() {
  console.log("Hello!");
}

// The engine hoists the entire function, so it's
// available anywhere in its scope from the start.`;

const fnExpressionSnippet = `// Function expressions are NOT hoisted
greet(); // TypeError: greet is not a function

var greet = function() {
  console.log("Hi!");
};

// What the engine sees:
var greet;    // hoisted as undefined
greet();      // greet is undefined → TypeError!
greet = function() { console.log("Hi!"); }; // too late`;

type HoistKind = "var" | "let" | "const";

export default function HoistingPage() {
  const [varLog, setVarLog] = useState<string[]>([]);
  const [tdzLog, setTdzLog] = useState<string[]>([]);
  const [hoistKind, setHoistKind] = useState<HoistKind>("var");
  const [hoistLog, setHoistLog] = useState<string[]>([]);
  const [fnLog, setFnLog] = useState<string[]>([]);

  function runVarDemo() {
    setVarLog([
      'console.log(x);  →  "undefined"  (not an error — var is hoisted!)',
      "// JavaScript hoisted: var x;  to the top of the scope",
      "// So x exists but hasn't been assigned yet",
      "var x = 5;",
      'console.log(x);  →  5',
    ]);
  }

  function runTdzDemo() {
    setTdzLog([
      "console.log(y);  →  ReferenceError!",
      "// let y is hoisted but lives in the Temporal Dead Zone (TDZ)",
      "// TDZ: variable exists in scope but cannot be read yet",
      "// Accessing it before the declaration line throws a ReferenceError",
      "let y = 10;",
      "console.log(y);  →  10  (now safe — TDZ is over)",
    ]);
  }

  function runHoistDemo(kind: HoistKind) {
    setHoistKind(kind);
    if (kind === "var") {
      setHoistLog([
        'console.log(value);  →  undefined',
        "// var is hoisted and initialized to undefined",
        "// No error — just a stale undefined value",
        "var value = 42;",
        "console.log(value);  →  42",
      ]);
    } else if (kind === "let") {
      setHoistLog([
        "console.log(value);  →  ReferenceError!",
        "// let is hoisted but NOT initialized (Temporal Dead Zone)",
        "// Accessing before declaration is a ReferenceError",
        "let value = 42;",
        "console.log(value);  →  42  (after TDZ)",
      ]);
    } else {
      setHoistLog([
        "console.log(value);  →  ReferenceError!",
        "// const behaves exactly like let for hoisting (TDZ applies)",
        "// Additionally: const must be initialized at declaration",
        "const value = 42;",
        "console.log(value);  →  42  (after TDZ)",
      ]);
    }
  }

  function runFnDemo() {
    setFnLog([
      "// Function DECLARATION — fully hoisted:",
      'sayHello();  →  "Hello!" ✓  (callable before declaration)',
      "function sayHello() { console.log('Hello!'); }",
      "",
      "// Function EXPRESSION — variable hoisted, not the function:",
      "greet();  →  TypeError: greet is not a function ✗",
      "var greet = function() { console.log('Hi!'); };",
      "// At call time, greet === undefined (var hoisted, function not assigned yet)",
    ]);
  }

  const kindStyle: Record<HoistKind, string> = {
    var: "bg-orange-500 text-white",
    let: "bg-blue-500 text-white",
    const: "bg-green-600 text-white",
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-mono">
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-10">
        <Link href="/" className="text-yellow-400 text-sm hover:underline">← Back</Link>

        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold text-white">⬆️ Hoisting</h1>
            <span className="text-xs bg-slate-700 text-slate-300 px-2 py-0.5 rounded">Fundamentals</span>
          </div>
          <p className="text-slate-400 text-sm leading-relaxed">
            Hoisting is JavaScript's default behavior of moving declarations to the top of their scope before code
            executes. <code className="text-orange-300">var</code> declarations are hoisted and initialized to{" "}
            <code className="text-orange-300">undefined</code>. <code className="text-blue-300">let</code> and{" "}
            <code className="text-green-300">const</code> are hoisted but remain in the Temporal Dead Zone (TDZ) until
            their declaration line. Function declarations are fully hoisted — body and all.
          </p>
        </div>

        {/* Demo 1: var hoisting */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-1">Demo 1 — var Hoisting (declare after use)</h2>
          <p className="text-slate-400 text-xs mb-4">
            Using a <code className="text-orange-400">var</code> before its declaration doesn&apos;t throw — it returns{" "}
            <code className="text-orange-400">undefined</code> because the declaration is hoisted to the top of the
            function/global scope and initialized to <code className="text-orange-400">undefined</code>.
          </p>
          <button
            onClick={runVarDemo}
            className="bg-yellow-400 text-slate-900 text-xs px-4 py-2 rounded font-semibold hover:bg-yellow-300 mb-4"
          >
            Run var Hoisting Demo
          </button>
          <div className="space-y-1">
            {varLog.map((line, i) => (
              <div
                key={i}
                className={`text-xs px-3 py-1.5 rounded ${
                  line.includes("undefined") && !line.includes("initialized")
                    ? "bg-orange-900/30 text-orange-300"
                    : line.includes("→  5")
                    ? "bg-green-900/30 text-green-400"
                    : line.startsWith("//")
                    ? "text-slate-500"
                    : "bg-slate-900 text-slate-300"
                }`}
              >
                {line}
              </div>
            ))}
          </div>
          <div className="mt-4">
            <p className="text-slate-500 text-xs mb-1">Code reference:</p>
            <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{varHoistingSnippet}</pre>
          </div>
        </div>

        {/* Demo 2: let TDZ */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-1">Demo 2 — let/const Temporal Dead Zone (TDZ)</h2>
          <p className="text-slate-400 text-xs mb-4">
            <code className="text-blue-400">let</code> and <code className="text-green-400">const</code> are also
            hoisted, but they&apos;re not initialized. Accessing them before their declaration line throws a{" "}
            <code className="text-red-400">ReferenceError</code>. This &quot;gap&quot; is the Temporal Dead Zone.
          </p>
          <button
            onClick={runTdzDemo}
            className="bg-blue-500 text-white text-xs px-4 py-2 rounded font-semibold hover:bg-blue-400 mb-4"
          >
            Show TDZ Demo
          </button>
          <div className="space-y-1">
            {tdzLog.map((line, i) => (
              <div
                key={i}
                className={`text-xs px-3 py-1.5 rounded ${
                  line.includes("ReferenceError")
                    ? "bg-red-900/30 text-red-400"
                    : line.includes("→  10") || line.includes("safe")
                    ? "bg-green-900/30 text-green-400"
                    : line.startsWith("//")
                    ? "text-slate-500"
                    : "bg-slate-900 text-slate-300"
                }`}
              >
                {line}
              </div>
            ))}
          </div>
          <div className="mt-4">
            <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{tdzSnippet}</pre>
          </div>
        </div>

        {/* Demo 3: Interactive toggle */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-1">Demo 3 — Interactive: Toggle var / let / const</h2>
          <p className="text-slate-400 text-xs mb-4">
            Select a declaration keyword to see how it behaves when accessed before its declaration line.
          </p>
          <div className="flex gap-2 mb-4">
            {(["var", "let", "const"] as HoistKind[]).map((kind) => (
              <button
                key={kind}
                onClick={() => runHoistDemo(kind)}
                className={`text-xs px-4 py-2 rounded font-semibold transition-colors ${
                  hoistKind === kind && hoistLog.length > 0
                    ? kindStyle[kind]
                    : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                }`}
              >
                {kind}
              </button>
            ))}
          </div>
          <div className="space-y-1">
            {hoistLog.length === 0 && (
              <p className="text-slate-600 text-xs">Select a keyword above to see the hoisting behavior.</p>
            )}
            {hoistLog.map((line, i) =>
              line === "" ? (
                <div key={i} className="h-1" />
              ) : (
                <div
                  key={i}
                  className={`text-xs px-3 py-1.5 rounded ${
                    line.includes("ReferenceError")
                      ? "bg-red-900/30 text-red-400"
                      : line.includes("undefined")
                      ? "bg-orange-900/30 text-orange-300"
                      : line.includes("→  42")
                      ? "bg-green-900/30 text-green-400"
                      : line.startsWith("//")
                      ? "text-slate-500"
                      : "bg-slate-900 text-slate-300"
                  }`}
                >
                  {line}
                </div>
              )
            )}
          </div>
        </div>

        {/* Demo 4: Function declarations vs expressions */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-1">
            Demo 4 — Function Declaration vs Expression Hoisting
          </h2>
          <p className="text-slate-400 text-xs mb-4">
            Function <strong className="text-white">declarations</strong> are fully hoisted (name + body). Function{" "}
            <strong className="text-white">expressions</strong> assigned to a var are only hoisted as{" "}
            <code className="text-orange-400">undefined</code>.
          </p>
          <button
            onClick={runFnDemo}
            className="bg-yellow-400 text-slate-900 text-xs px-4 py-2 rounded font-semibold hover:bg-yellow-300 mb-4"
          >
            Show Function Hoisting
          </button>
          <div className="space-y-1 mb-4">
            {fnLog.map((line, i) =>
              line === "" ? (
                <div key={i} className="h-1" />
              ) : (
                <div
                  key={i}
                  className={`text-xs px-3 py-1.5 rounded ${
                    line.includes("✓")
                      ? "bg-green-900/30 text-green-400"
                      : line.includes("✗") || line.includes("TypeError")
                      ? "bg-red-900/30 text-red-400"
                      : line.startsWith("//")
                      ? "text-slate-500"
                      : "bg-slate-900 text-slate-300"
                  }`}
                >
                  {line}
                </div>
              )
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-slate-500 text-xs mb-1">Function Declaration (fully hoisted)</p>
              <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{fnDeclarationSnippet}</pre>
            </div>
            <div>
              <p className="text-slate-500 text-xs mb-1">Function Expression (not hoisted)</p>
              <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{fnExpressionSnippet}</pre>
            </div>
          </div>
        </div>

        {/* Interview Tips */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-3">Interview Tips</h2>
          <ul className="space-y-2 text-sm text-slate-300">
            <li className="flex gap-2">
              <span className="text-yellow-400">▸</span>
              <span>
                <code className="text-orange-400">var</code> hoisting is a classic gotcha — it&apos;s why{" "}
                <code className="text-orange-400">var</code> in loops can produce unexpected results. Prefer{" "}
                <code className="text-blue-400">let</code>/<code className="text-green-400">const</code>.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-yellow-400">▸</span>
              <span>
                The TDZ is intentional — it catches bugs where you use a variable before it&apos;s ready.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-yellow-400">▸</span>
              <span>
                Function declarations are hoisted entirely. Arrow functions and function expressions are not.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-yellow-400">▸</span>
              <span>
                Class declarations are hoisted like <code className="text-blue-400">let</code> — in the TDZ. You cannot
                use a class before its declaration.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-yellow-400">▸</span>
              <span>
                Only the declaration is hoisted — not the initializer.{" "}
                <code className="text-orange-400">var x = 5</code> hoists <code>var x</code> but the{" "}
                <code>= 5</code> stays put.
              </span>
            </li>
          </ul>
        </div>

        <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
          <span className="text-yellow-400 font-semibold">Key point:</span>{" "}
          <code className="text-orange-400">var</code> declarations are hoisted and initialized to{" "}
          <code className="text-orange-400">undefined</code>;{" "}
          <code className="text-blue-400">let</code>/<code className="text-green-400">const</code> are hoisted but not
          initialized (TDZ). Function declarations are fully hoisted.
        </div>
      </div>
    </div>
  );
}
