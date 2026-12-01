"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

export default function CurryingPage() {
  const [addResult, setAddResult] = useState<string[]>([]);
  const [partialResult, setPartialResult] = useState<string[]>([]);
  const [realWorldResult, setRealWorldResult] = useState<string[]>([]);
  const [curriedA, setCurriedA] = useState<number>(2);
  const [curriedB, setCurriedB] = useState<number>(3);
  const [curriedC, setCurriedC] = useState<number>(4);
  const [liveResult, setLiveResult] = useState<string>("");

  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const curry = (fn: (...args: any[]) => any) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return function curried(...args: any[]): any {
        if (args.length >= fn.length) return fn(...args);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return (...more: any[]) => curried(...args, ...more);
      };
    };
    const add = curry((a: number, b: number, c: number) => a + b + c);
    const result = add(curriedA)(curriedB)(curriedC) as number;
    setLiveResult(`add(${curriedA})(${curriedB})(${curriedC}) = ${result}`);
  }, [curriedA, curriedB, curriedC]);

  function runAddDemo() {
    const logs: string[] = [];

    // Manual curry
    function add(a: number) {
      return function (b: number) {
        return function (c: number) {
          return a + b + c;
        };
      };
    }

    logs.push(`add(1)(2)(3) = ${add(1)(2)(3)}`);
    logs.push(`add(10)(20)(30) = ${add(10)(20)(30)}`);

    const addFive = add(5);
    logs.push(`const addFive = add(5)  ← returns a function`);
    logs.push(`addFive(3)(2) = ${addFive(3)(2)}`);
    logs.push(`addFive(10)(10) = ${addFive(10)(10)}`);
    setAddResult(logs);
  }

  function runPartialDemo() {
    const logs: string[] = [];

    function multiply(a: number, b: number) {
      return a * b;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    function partial(fn: (...args: any[]) => any, ...presetArgs: any[]) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (...laterArgs: any[]) => fn(...presetArgs, ...laterArgs);
    }

    const double = partial(multiply, 2);
    const triple = partial(multiply, 3);

    logs.push(`const double = partial(multiply, 2)`);
    logs.push(`double(5) = ${double(5)}`);
    logs.push(`double(10) = ${double(10)}`);
    logs.push(`const triple = partial(multiply, 3)`);
    logs.push(`triple(5) = ${triple(5)}`);
    logs.push(`triple(10) = ${triple(10)}`);

    // formatCurrency
    function formatCurrency(currency: string, amount: number) {
      return `${currency}${amount.toFixed(2)}`;
    }
    const formatUSD = partial(formatCurrency, "$");
    const formatEUR = partial(formatCurrency, "€");
    logs.push(``);
    logs.push(`formatUSD(99.9) = ${formatUSD(99.9)}`);
    logs.push(`formatEUR(42.5) = ${formatEUR(42.5)}`);
    setPartialResult(logs);
  }

  function runRealWorldDemo() {
    const logs: string[] = [];

    // Curried validator
    const validate = (minLen: number) => (maxLen: number) => (value: string) => {
      if (value.length < minLen) return `Too short (min ${minLen})`;
      if (value.length > maxLen) return `Too long (max ${maxLen})`;
      return `Valid ✓`;
    };

    const validateUsername = validate(3)(20);
    const validatePassword = validate(8)(50);

    logs.push(`validateUsername("ab") = "${validateUsername("ab")}"`);
    logs.push(`validateUsername("alice") = "${validateUsername("alice")}"`);
    logs.push(`validatePassword("short") = "${validatePassword("short")}"`);
    logs.push(`validatePassword("securePass123") = "${validatePassword("securePass123")}"`);

    // Curried logger
    logs.push(``);
    const logger = (level: string) => (context: string) => (message: string) =>
      `[${level.toUpperCase()}] [${context}] ${message}`;

    const errorLogger = logger("error");
    const warnLogger = logger("warn");
    const authError = errorLogger("auth");
    const dbWarn = warnLogger("database");

    logs.push(`authError("Invalid token") = "${authError("Invalid token")}"`);
    logs.push(`authError("Session expired") = "${authError("Session expired")}"`);
    logs.push(`dbWarn("Slow query detected") = "${dbWarn("Slow query detected")}"`);
    setRealWorldResult(logs);
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 max-w-4xl mx-auto">
      <Link href="/" className="text-yellow-400 text-sm hover:underline">← Back</Link>

      <h1 className="text-3xl font-bold mt-4 mb-2 text-yellow-400">Currying & Partial Application</h1>
      <p className="text-slate-400 mb-8 text-sm">
        Transform multi-argument functions into chains of single-argument functions. Enable powerful code reuse through partial application.
      </p>

      {/* Live Interactive Demo */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Live Curry Calculator</h2>
        <p className="text-slate-400 text-sm mb-4">Adjust the values and watch the curried function evaluate in real time.</p>
        <div className="flex flex-wrap gap-4 mb-4">
          {[{ label: "a", val: curriedA, set: setCurriedA }, { label: "b", val: curriedB, set: setCurriedB }, { label: "c", val: curriedC, set: setCurriedC }].map(({ label, val, set }) => (
            <div key={label} className="flex flex-col gap-1">
              <label className="text-xs text-slate-400 font-mono">arg {label}</label>
              <input
                type="number"
                value={val}
                onChange={(e) => set(Number(e.target.value))}
                className="bg-slate-900 border border-slate-600 text-yellow-400 rounded-lg px-3 py-2 w-20 text-sm font-mono focus:outline-none focus:border-yellow-400"
              />
            </div>
          ))}
        </div>
        <div className="bg-slate-900 rounded-lg p-3 font-mono text-sm text-yellow-300">{liveResult}</div>
      </section>

      {/* Demo 1: Basic Curry */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 1: Curried add(a)(b)(c)</h2>
        <p className="text-slate-400 text-sm mb-4">
          Each call returns a new function waiting for the next argument until all args are collected.
        </p>
        <button
          onClick={runAddDemo}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Run Curry Demo
        </button>
        {addResult.length > 0 && (
          <div className="space-y-1">
            {addResult.map((line, i) => (
              <p key={i} className="text-sm font-mono text-slate-300">{line || " "}</p>
            ))}
          </div>
        )}
      </section>

      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — Manual Curry & Generic Curry</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`// Manual curry
function add(a) {
  return function(b) {
    return function(c) {
      return a + b + c;
    };
  };
}
add(1)(2)(3); // 6

// Arrow function style
const add = a => b => c => a + b + c;

// Generic curry function
function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) {
      return fn(...args);     // enough args — call it
    }
    return (...more) => curried(...args, ...more); // wait for more
  };
}

const curriedAdd = curry((a, b, c) => a + b + c);
curriedAdd(1)(2)(3);   // 6
curriedAdd(1, 2)(3);   // 6  ← also works!
curriedAdd(1)(2, 3);   // 6  ← also works!`}</pre>
      </div>

      {/* Demo 2: Partial Application */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 2: Partial Application</h2>
        <p className="text-slate-400 text-sm mb-4">
          Lock in some arguments now, supply the rest later. Create specialized functions from general ones.
        </p>
        <button
          onClick={runPartialDemo}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Run Partial Application Demo
        </button>
        {partialResult.length > 0 && (
          <div className="space-y-1">
            {partialResult.map((line, i) => (
              <p key={i} className="text-sm font-mono text-slate-300">{line || " "}</p>
            ))}
          </div>
        )}
      </section>

      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — Partial Application & formatCurrency</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`// Partial application helper
function partial(fn, ...presetArgs) {
  return (...laterArgs) => fn(...presetArgs, ...laterArgs);
}

const multiply = (a, b) => a * b;
const double = partial(multiply, 2);  // locks in a=2
const triple = partial(multiply, 3);  // locks in a=3

double(5);  // 10
triple(5);  // 15

// Real-world: format currency
const formatCurrency = (currency, amount) =>
  currency + amount.toFixed(2);

const formatUSD = partial(formatCurrency, "$");
const formatEUR = partial(formatCurrency, "€");

formatUSD(99.9);  // "$99.90"
formatEUR(42.5);  // "€42.50"`}</pre>
      </div>

      {/* Demo 3: Real World */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 3: Real-World — Curried Validator & Logger</h2>
        <p className="text-slate-400 text-sm mb-4">
          Currying shines when configuring reusable utilities. Lock in config, reuse with different data.
        </p>
        <button
          onClick={runRealWorldDemo}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Run Real-World Demo
        </button>
        {realWorldResult.length > 0 && (
          <div className="space-y-1">
            {realWorldResult.map((line, i) => (
              <p key={i} className="text-sm font-mono text-slate-300">{line || " "}</p>
            ))}
          </div>
        )}
      </section>

      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — Curried Validator & Logger</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`// Curried validator
const validate = minLen => maxLen => value => {
  if (value.length < minLen) return \`Too short (min \${minLen})\`;
  if (value.length > maxLen) return \`Too long (max \${maxLen})\`;
  return "Valid ✓";
};

const validateUsername = validate(3)(20);
const validatePassword = validate(8)(50);

validateUsername("ab");          // "Too short (min 3)"
validateUsername("alice");       // "Valid ✓"
validatePassword("short");       // "Too short (min 8)"

// Curried logger
const logger = level => context => message =>
  \`[\${level.toUpperCase()}] [\${context}] \${message}\`;

const errorLogger = logger("error");
const authError   = errorLogger("auth");

authError("Invalid token");      // "[ERROR] [auth] Invalid token"`}</pre>
      </div>

      {/* Interview Tips */}
      <section className="mb-6">
        <h2 className="text-lg font-semibold mb-3 text-yellow-400">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside">
          <li>Distinguish currying (always unary chains) from partial application (fix N args, return function for the rest).</li>
          <li>Curried functions enable point-free style and work naturally with <code className="text-yellow-300">compose</code>/<code className="text-yellow-300">pipe</code>.</li>
          <li><code className="text-yellow-300">Function.prototype.bind</code> is the built-in partial application tool: <code className="text-yellow-300">fn.bind(null, firstArg)</code>.</li>
          <li>Libraries like Ramda and lodash/fp auto-curry all their functions for composability.</li>
          <li>In React, event handlers often use currying: <code className="text-yellow-300">const handleChange = field =&gt; e =&gt; setState(...)</code>.</li>
        </ul>
      </section>

      <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-yellow-400 font-semibold">Key point:</span>{" "}
        <span className="text-slate-300">
          Currying transforms <code className="text-yellow-300">f(a,b,c)</code> into <code className="text-yellow-300">f(a)(b)(c)</code>. Each call returns a new function waiting for the next argument. Enables partial application and function composition.
        </span>
      </div>
    </div>
  );
}
