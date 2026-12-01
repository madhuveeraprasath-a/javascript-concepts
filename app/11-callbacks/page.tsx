"use client";
import { useState } from "react";
import Link from "next/link";

const simpleCallbackSnippet = `// Simple callback — function passed as argument
function greet(name, callback) {
  const message = \`Hello, \${name}!\`;
  callback(message); // invoke it when done
}

greet("Alice", (msg) => console.log(msg));
// "Hello, Alice!"

// Real-world: Array methods use callbacks
[1, 2, 3].forEach((n) => console.log(n * 2));
// 2, 4, 6

[1, 2, 3].map((n) => n * n);
// [1, 4, 9]`;

const asyncCallbackSnippet = `// Async callback via setTimeout
function doLater(callback) {
  console.log("1. Setting up async task...");
  setTimeout(() => {
    // callback fires after the delay
    callback("Task complete!");
  }, 1500);
  console.log("2. Continuing — JS doesn't wait!");
}

doLater((result) => {
  console.log("3. Callback fired:", result);
});
// Output order: 1 → 2 → (1500ms) → 3`;

const callbackHellSnippet = `// Callback hell — the "pyramid of doom"
getUser(userId, (err, user) => {
  if (err) return handleError(err);

  getPosts(user.id, (err, posts) => {
    if (err) return handleError(err);

    getComments(posts[0].id, (err, comments) => {
      if (err) return handleError(err);
      // ← deeper and deeper...
      console.log(comments);
    });
  });
});`;

const namedFnsSnippet = `// Solution: named functions flatten the pyramid
function handleComments(err, comments) {
  if (err) return handleError(err);
  console.log(comments); // ← flat, readable
}

function handlePosts(err, posts) {
  if (err) return handleError(err);
  getComments(posts[0].id, handleComments);
}

function handleUser(err, user) {
  if (err) return handleError(err);
  getPosts(user.id, handlePosts);
}

getUser(userId, handleUser); // flat! top-to-bottom

// Even better: Promises or async/await`;

export default function CallbacksPage() {
  // Demo 1: simple callback
  const [simpleLog, setSimpleLog] = useState<string[]>([]);

  // Demo 2: async callback
  const [asyncLog, setAsyncLog] = useState<string[]>([]);
  const [asyncRunning, setAsyncRunning] = useState(false);

  // Demo 3: callback hell visualizer
  const [hellDepth, setHellDepth] = useState(0);
  const [hellRunning, setHellRunning] = useState(false);

  // Demo 4: named functions refactor
  const [namedLog, setNamedLog] = useState<string[]>([]);

  function runSimpleDemo() {
    const logs: string[] = [];
    function greet(name: string, callback: (msg: string) => void) {
      const message = `Hello, ${name}!`;
      callback(message);
    }

    greet("Alice", (msg) => {
      logs.push(`callback received: "${msg}"`);
    });

    logs.push('greet("Alice", callback)  →  callback is called immediately');
    logs.push('callback("Hello, Alice!")  →  "Hello, Alice!"');
    logs.push("");
    logs.push("Array methods also use callbacks:");
    const doubled = [1, 2, 3].map((n) => n * 2);
    logs.push(`[1, 2, 3].map(n => n * 2)  →  [${doubled}]`);

    setSimpleLog(logs);
  }

  function runAsyncDemo() {
    const logs: string[] = ["1. Script starts — registering setTimeout"];
    setAsyncLog([...logs]);
    setAsyncRunning(true);

    setTimeout(() => {
      logs.push("3. Callback fires! (1500ms later) ✓");
      setAsyncLog([...logs]);
      setAsyncRunning(false);
    }, 1500);

    logs.push("2. setTimeout registered — callback scheduled. JS moves on.");
    setAsyncLog([...logs]);
  }

  function runCallbackHell() {
    setHellDepth(0);
    setHellRunning(true);
    [0, 1, 2, 3, 4].forEach((i) => {
      setTimeout(() => {
        setHellDepth(i + 1);
        if (i === 4) setHellRunning(false);
      }, i * 500);
    });
  }

  function runNamedFnsDemo() {
    setNamedLog([
      "// Same logic, but each step is a named function",
      "getUser(userId, handleUser)        ← clean entry point",
      "  handleUser  →  getPosts(user.id, handlePosts)",
      "    handlePosts  →  getComments(posts[0].id, handleComments)",
      "      handleComments  →  console.log(comments) ✓",
      "",
      "Result: flat call stack, easy to test each function independently",
    ]);
  }

  const hellLines = [
    { text: "getUser(userId, (err, user) => {", depth: 0, color: "text-red-400" },
    { text: "  getPosts(user.id, (err, posts) => {", depth: 1, color: "text-orange-400" },
    { text: "    getComments(posts[0].id, (err, comments) => {", depth: 2, color: "text-yellow-400" },
    { text: "      console.log(comments); // ← 3 levels deep!", depth: 3, color: "text-green-400" },
    { text: "    });", depth: 2, color: "text-yellow-400" },
    { text: "  });", depth: 1, color: "text-orange-400" },
    { text: "});", depth: 0, color: "text-red-400" },
  ];

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-mono">
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-10">
        <Link href="/" className="text-yellow-400 text-sm hover:underline">← Back</Link>

        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold text-white">📞 Callbacks</h1>
            <span className="text-xs bg-slate-700 text-slate-300 px-2 py-0.5 rounded">Async</span>
          </div>
          <p className="text-slate-400 text-sm leading-relaxed">
            Callbacks are functions passed as arguments to be called when something completes. They are the foundation of
            async JavaScript — predating Promises — and still power every array method and event handler you write.
            Deep nesting creates "callback hell," the pyramid of doom.
          </p>
        </div>

        {/* Demo 1: Simple callback */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-1">Demo 1 — Simple Callback</h2>
          <p className="text-slate-400 text-xs mb-4">
            Pass a function as an argument. The receiving function calls it when it&apos;s ready. This is synchronous —
            the callback runs immediately inside the call.
          </p>
          <button
            onClick={runSimpleDemo}
            className="bg-yellow-400 text-slate-900 text-xs px-4 py-2 rounded font-semibold hover:bg-yellow-300 mb-4"
          >
            Run Simple Callback
          </button>
          <div className="space-y-1">
            {simpleLog.map((line, i) =>
              line === "" ? (
                <div key={i} className="h-1" />
              ) : (
                <div
                  key={i}
                  className={`text-xs px-3 py-1.5 rounded ${
                    line.startsWith("callback received")
                      ? "bg-green-900/30 text-green-400"
                      : line.startsWith("Array")
                      ? "text-slate-400"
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
          <div className="mt-4">
            <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{simpleCallbackSnippet}</pre>
          </div>
        </div>

        {/* Demo 2: Async callback */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-1">Demo 2 — Async Callback (setTimeout)</h2>
          <p className="text-slate-400 text-xs mb-4">
            Click the button, then watch step 2 appear immediately — JavaScript doesn&apos;t wait. The callback fires
            after 1.5 seconds once the event loop picks it up.
          </p>
          <button
            onClick={runAsyncDemo}
            disabled={asyncRunning}
            className="bg-yellow-400 text-slate-900 text-xs px-4 py-2 rounded font-semibold hover:bg-yellow-300 disabled:opacity-50 mb-4"
          >
            {asyncRunning ? "Waiting 1.5s..." : "Run Async Callback"}
          </button>
          <div className="space-y-1">
            {asyncLog.map((line, i) => (
              <div
                key={i}
                className={`text-xs px-3 py-1.5 rounded transition-all ${
                  line.includes("✓")
                    ? "bg-green-900/30 text-green-400"
                    : line.startsWith("2.")
                    ? "bg-blue-900/30 text-blue-300"
                    : "bg-slate-900 text-slate-300"
                }`}
              >
                {line}
              </div>
            ))}
          </div>
          <div className="mt-4">
            <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{asyncCallbackSnippet}</pre>
          </div>
        </div>

        {/* Demo 3: Callback hell */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-1">Demo 3 — Callback Hell: The Pyramid of Doom</h2>
          <p className="text-slate-400 text-xs mb-4">
            Watch the pyramid build as async operations nest inside each other. Each level handles its own error
            and passes control inward — making it hard to read, debug, and maintain.
          </p>
          <button
            onClick={runCallbackHell}
            disabled={hellRunning}
            className="bg-orange-500 text-white text-xs px-4 py-2 rounded font-semibold hover:bg-orange-400 disabled:opacity-50 mb-4"
          >
            {hellRunning ? "Building pyramid..." : "Build the Pyramid of Doom"}
          </button>
          <div className="bg-slate-900 rounded-lg p-4 overflow-x-auto">
            {hellLines.map((line, i) => (
              <div
                key={i}
                className={`text-xs transition-all duration-300 leading-6 ${
                  i < hellDepth ? line.color : "text-slate-700"
                }`}
              >
                {line.text}
              </div>
            ))}
          </div>
          {hellDepth >= hellLines.length && (
            <div className="mt-3 text-xs text-orange-400">
              Pyramid complete. Each nesting level = more indentation, more error handling, harder to follow the logic.
            </div>
          )}
          <div className="mt-4">
            <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{callbackHellSnippet}</pre>
          </div>
        </div>

        {/* Demo 4: Named functions escape */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-1">Demo 4 — Escape the Pyramid: Named Functions</h2>
          <p className="text-slate-400 text-xs mb-4">
            Same async logic, but each callback is a named top-level function. The code becomes flat, readable, and each
            piece is independently testable.
          </p>
          <button
            onClick={runNamedFnsDemo}
            className="bg-green-600 text-white text-xs px-4 py-2 rounded font-semibold hover:bg-green-500 mb-4"
          >
            Show Refactored Version
          </button>
          <div className="space-y-1">
            {namedLog.map((line, i) =>
              line === "" ? (
                <div key={i} className="h-1" />
              ) : (
                <div
                  key={i}
                  className={`text-xs px-3 py-1.5 rounded ${
                    line.includes("✓")
                      ? "bg-green-900/30 text-green-400"
                      : line.startsWith("//")
                      ? "text-slate-500"
                      : line.startsWith("Result")
                      ? "text-blue-300"
                      : "bg-slate-900 text-slate-300"
                  }`}
                >
                  {line}
                </div>
              )
            )}
          </div>
          <div className="mt-4">
            <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto">{namedFnsSnippet}</pre>
          </div>
        </div>

        {/* Interview Tips */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-3">Interview Tips</h2>
          <ul className="space-y-2 text-sm text-slate-300">
            <li className="flex gap-2">
              <span className="text-yellow-400">▸</span>
              Callbacks are synchronous or asynchronous —{" "}
              <code className="text-green-400">Array.map</code> uses a sync callback,{" "}
              <code className="text-green-400">setTimeout</code> uses async.
            </li>
            <li className="flex gap-2">
              <span className="text-yellow-400">▸</span>
              Callback hell problems: hard to read, error handling duplicated at every level, no way to return values,
              stack traces are confusing.
            </li>
            <li className="flex gap-2">
              <span className="text-yellow-400">▸</span>
              The Node.js error-first convention: <code className="text-green-400">callback(err, data)</code> — always
              check the error parameter before using data.
            </li>
            <li className="flex gap-2">
              <span className="text-yellow-400">▸</span>
              Callbacks predate Promises — many native Node.js APIs still use them. Use{" "}
              <code className="text-green-400">util.promisify()</code> to convert them.
            </li>
            <li className="flex gap-2">
              <span className="text-yellow-400">▸</span>
              Inversion of control is a risk: you hand control to a third-party function and trust it will call your
              callback correctly. Promises solve this.
            </li>
          </ul>
        </div>

        <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
          <span className="text-yellow-400 font-semibold">Key point:</span> Callbacks are functions passed as arguments
          to be called later. They enabled async JS before Promises, but deep nesting creates &quot;callback hell&quot;
          — hard to read and error-prone. Named functions or Promises/async-await are the solutions.
        </div>
      </div>
    </div>
  );
}
