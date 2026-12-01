"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

const globalSnippet = `// Rule 1: Default binding — global or undefined
function showThis() {
  console.log(this); // window (browser) or global (Node) or undefined (strict)
}
showThis();

// Rule 2: Implicit binding — object method
const obj = {
  name: "Alice",
  greet() {
    return this.name; // 'this' = obj
  }
};
obj.greet(); // "Alice"

// Rule 3: Explicit binding — call / apply / bind
function intro(greeting) {
  return \`\${greeting}, I'm \${this.name}\`;
}
intro.call({ name: "Bob" }, "Hello");   // "Hello, I'm Bob"
intro.apply({ name: "Eve" }, ["Hi"]);   // "Hi, I'm Eve"
const boundIntro = intro.bind({ name: "Carol" });
boundIntro("Hey");                       // "Hey, I'm Carol"`;

const constructorSnippet = `// Rule 4: new binding — constructor call
function Person(name) {
  this.name = name; // 'this' = newly created object
}
const alice = new Person("Alice");
alice.name; // "Alice"`;

const arrowSnippet = `// Rule 5: Arrow functions — lexical this
const timer = {
  name: "Timer",
  start() {
    // Arrow inherits 'this' from start()'s scope
    setTimeout(() => {
      console.log(this.name); // "Timer" ✅
    }, 1000);
  },
  startBroken() {
    // Regular function loses 'this'
    setTimeout(function() {
      console.log(this.name); // undefined ❌
    }, 1000);
  }
};`;

const lostThisSnippet = `// Lost 'this' problem — common gotcha
const user = {
  name: "Alice",
  greet() { return \`Hi, I'm \${this.name}\`; }
};

const fn = user.greet;   // detached from object
fn(); // "Hi, I'm undefined" ❌ — 'this' is now global/undefined

// Fix 1: bind
const bound = user.greet.bind(user);
bound(); // "Hi, I'm Alice" ✅

// Fix 2: Arrow wrapper
const arrow = () => user.greet();

// Fix 3: Call/apply
fn.call(user); // "Hi, I'm Alice" ✅`;

export default function ThisKeywordPage() {
  const [rule, setRule] = useState<string | null>(null);
  const [bindName, setBindName] = useState("Alice");
  const [bindResult, setBindResult] = useState("");
  const [callApplyInput, setCallApplyInput] = useState("Bob");
  const [callResult, setCallResult] = useState("");
  const [applyResult, setApplyResult] = useState("");
  const [lostThis, setLostThis] = useState("");
  const [fixedThis, setFixedThis] = useState("");

  const rules = [
    {
      id: "default",
      label: "Default",
      title: "Default Binding",
      desc: "Standalone function call. this = window (browser) or undefined (strict mode).",
      code: "function foo() { console.log(this); }\nfoo(); // window / undefined",
      color: "text-red-400",
    },
    {
      id: "implicit",
      label: "Implicit",
      title: "Implicit Binding",
      desc: "Called as a method on an object. this = that object.",
      code: "const obj = { name: 'Alice', greet() { return this.name; } };\nobj.greet(); // 'Alice'",
      color: "text-blue-400",
    },
    {
      id: "explicit",
      label: "Explicit",
      title: "Explicit Binding (call/apply/bind)",
      desc: "You explicitly specify what this should be.",
      code: "fn.call(ctx, arg1);\nfn.apply(ctx, [arg1]);\nconst bound = fn.bind(ctx);",
      color: "text-green-400",
    },
    {
      id: "new",
      label: "new",
      title: "new Binding",
      desc: "Called with new. this = fresh object being constructed.",
      code: "function Person(name) { this.name = name; }\nconst p = new Person('Alice');\np.name; // 'Alice'",
      color: "text-purple-400",
    },
    {
      id: "arrow",
      label: "Arrow",
      title: "Arrow Function (lexical this)",
      desc: "Arrow functions capture this from their enclosing scope at definition time — no own this.",
      code: "const obj = { name: 'T', start() {\n  setTimeout(() => console.log(this.name), 0);\n  // ↑ this = obj (lexical)\n} };",
      color: "text-yellow-400",
    },
  ];

  const selectedRule = rules.find((r) => r.id === rule);

  function runBind() {
    const person = { name: bindName };
    function greet(this: { name: string }) { return `Hi, I'm ${this.name}`; }
    const bound = greet.bind(person);
    setBindResult(bound());
  }

  function runCallApply() {
    function intro(this: { name: string }, greeting: string) {
      return `${greeting}, I'm ${this.name}`;
    }
    setCallResult(intro.call({ name: callApplyInput }, "Hello"));
    setApplyResult(intro.apply({ name: callApplyInput }, ["Howdy"]));
  }

  function runLostThis() {
    const user = { name: "Alice", greet() { return `Hi, I'm ${(this as { name?: string }).name}`; } };
    const fn = user.greet;
    setLostThis(fn() ?? "Hi, I'm undefined");
    const bound = fn.bind(user);
    setFixedThis(bound());
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-mono">
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-10">
        <Link href="/" className="text-yellow-400 text-sm hover:underline">← Back</Link>

        <div>
          <h1 className="text-3xl font-bold text-white mb-2">10 — The <code className="text-yellow-400">this</code> Keyword</h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            <code className="text-yellow-400">this</code> is one of the most confusing parts of JavaScript.
            Its value depends on <strong className="text-white">how</strong> a function is called, not where it&apos;s defined.
            There are 5 rules — arrow functions are the exception.
          </p>
        </div>

        {/* Demo 1: 5 Rules Explorer */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-1">Demo 1 — The 5 Rules of this</h2>
          <p className="text-slate-400 text-xs mb-4">Click each rule to understand when it applies.</p>
          <div className="flex flex-wrap gap-2 mb-4">
            {rules.map((r) => (
              <button
                key={r.id}
                onClick={() => setRule(r.id)}
                className={`text-xs px-3 py-1.5 rounded border transition-all ${
                  rule === r.id
                    ? `border-yellow-400 bg-yellow-400/10 ${r.color} font-semibold`
                    : "border-slate-600 text-slate-400 hover:border-slate-500"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
          {selectedRule && (
            <div className="bg-slate-900 rounded-lg p-4 space-y-2">
              <p className={`font-semibold text-sm ${selectedRule.color}`}>{selectedRule.title}</p>
              <p className="text-xs text-slate-300">{selectedRule.desc}</p>
              <pre className="text-xs text-slate-400 mt-2 overflow-x-auto">{selectedRule.code}</pre>
            </div>
          )}
        </div>

        {/* Demo 2: call / apply / bind */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-1">Demo 2 — call vs apply vs bind</h2>
          <p className="text-slate-400 text-xs mb-4">Set a name and see the difference between call, apply, and bind.</p>
          <div className="flex gap-2 mb-4">
            <input
              value={callApplyInput}
              onChange={(e) => setCallApplyInput(e.target.value)}
              placeholder="name"
              className="bg-slate-700 text-slate-200 text-xs px-2 py-1 rounded border border-slate-600 focus:outline-none focus:border-yellow-400 w-28"
            />
            <button onClick={runCallApply} className="bg-yellow-400 text-slate-900 text-xs px-4 py-1 rounded font-semibold hover:bg-yellow-300">
              Run
            </button>
          </div>
          {(callResult || applyResult) && (
            <div className="space-y-2 text-xs">
              <div className="bg-slate-900 rounded p-2"><span className="text-blue-400">call: </span><span className="text-green-400">{callResult}</span></div>
              <div className="bg-slate-900 rounded p-2"><span className="text-purple-400">apply: </span><span className="text-green-400">{applyResult}</span></div>
            </div>
          )}

          <div className="mt-4">
            <p className="text-slate-400 text-xs mb-2">bind — creates a new permanently bound function:</p>
            <div className="flex gap-2 mb-3">
              <input
                value={bindName}
                onChange={(e) => setBindName(e.target.value)}
                placeholder="name"
                className="bg-slate-700 text-slate-200 text-xs px-2 py-1 rounded border border-slate-600 focus:outline-none focus:border-yellow-400 w-28"
              />
              <button onClick={runBind} className="bg-green-600 text-white text-xs px-3 py-1 rounded hover:bg-green-500">
                bound()
              </button>
            </div>
            {bindResult && (
              <div className="bg-slate-900 rounded p-2 text-xs text-green-400">{bindResult}</div>
            )}
          </div>
        </div>

        {/* Demo 3: Lost this */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-1">Demo 3 — Lost this + Fix</h2>
          <p className="text-slate-400 text-xs mb-4">
            When a method is detached from its object, <code className="text-yellow-400">this</code> is lost.
          </p>
          <button onClick={runLostThis} className="bg-yellow-400 text-slate-900 text-xs px-4 py-2 rounded font-semibold hover:bg-yellow-300 mb-4">
            Run Lost this Demo
          </button>
          {lostThis && (
            <div className="space-y-2 text-xs">
              <div className="bg-slate-900 rounded p-2">
                <span className="text-red-400">fn() (detached): </span>
                <span className="text-orange-400">{lostThis} ← this is lost!</span>
              </div>
              <div className="bg-slate-900 rounded p-2">
                <span className="text-green-400">fn.bind(user)(): </span>
                <span className="text-green-400">{fixedThis} ← fixed with bind</span>
              </div>
            </div>
          )}
        </div>

        {/* Code Snippets */}
        <div className="space-y-4">
          <h2 className="text-white font-semibold">Code Snippets</h2>
          <div>
            <p className="text-slate-400 text-xs mb-2">Default, Implicit, Explicit Binding</p>
            <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{globalSnippet}</pre>
          </div>
          <div>
            <p className="text-slate-400 text-xs mb-2">new Binding</p>
            <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{constructorSnippet}</pre>
          </div>
          <div>
            <p className="text-slate-400 text-xs mb-2">Arrow Function — Lexical this</p>
            <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{arrowSnippet}</pre>
          </div>
          <div>
            <p className="text-slate-400 text-xs mb-2">Lost this Problem + Fixes</p>
            <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{lostThisSnippet}</pre>
          </div>
        </div>

        {/* Interview Tips */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-3">Interview Tips</h2>
          <ul className="space-y-2 text-sm text-slate-300">
            <li className="flex gap-2"><span className="text-yellow-400">▸</span>Priority order: <code className="text-green-400">new</code> &gt; explicit (call/apply/bind) &gt; implicit (method) &gt; default.</li>
            <li className="flex gap-2"><span className="text-yellow-400">▸</span>Arrow functions cannot be used as constructors — calling <code>new arrowFn()</code> throws TypeError.</li>
            <li className="flex gap-2"><span className="text-yellow-400">▸</span>The difference between <code className="text-green-400">call</code> and <code className="text-green-400">apply</code>: call takes individual args, apply takes an array.</li>
            <li className="flex gap-2"><span className="text-yellow-400">▸</span>Event handlers — use arrow functions or bind to preserve this in class methods.</li>
          </ul>
        </div>

        <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
          <span className="text-yellow-400 font-semibold">Key point:</span> <code className="text-green-400">this</code> is determined by HOW a function is called, not where it&apos;s defined — except for arrow functions which inherit <code className="text-green-400">this</code> from their lexical scope.
        </div>
      </div>
    </div>
  );
}
