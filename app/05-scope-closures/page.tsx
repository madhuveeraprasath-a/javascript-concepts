"use client";
import { useState } from "react";
import Link from "next/link";

export default function ScopeClosuresPage() {
  // Demo 1: Counter closure
  const [count, setCount] = useState(0);
  const [count2, setCount2] = useState(0);

  // Demo 2: Private state via closure
  const [balance, setBalance] = useState(100);
  const [balanceLog, setBalanceLog] = useState<string[]>([]);

  // Demo 3: var-in-loop bug
  const [loopResult, setLoopResult] = useState<string[]>([]);

  // Demo 4: IIFE result
  const [iifeResult, setIifeResult] = useState<string | null>(null);

  function deposit(amount: number) {
    setBalance((prev) => {
      const newBal = prev + amount;
      setBalanceLog((logs) => [...logs, `deposit(${amount}) → balance: ${newBal}`]);
      return newBal;
    });
  }

  function withdraw(amount: number) {
    setBalance((prev) => {
      if (amount > prev) {
        setBalanceLog((logs) => [...logs, `withdraw(${amount}) → Insufficient funds`]);
        return prev;
      }
      const newBal = prev - amount;
      setBalanceLog((logs) => [...logs, `withdraw(${amount}) → balance: ${newBal}`]);
      return newBal;
    });
  }

  function runLoopDemo() {
    const varLogs: string[] = [];
    const letLogs: string[] = [];

    // Simulate var-in-loop: all callbacks share the same 'i'
    for (var i = 0; i < 3; i++) {
      ((capturedI) => {
        // simulate the closure-after-loop issue
        varLogs.push(`callback #${capturedI} sees i = ${3} (var — all share same binding → all log 3)`);
      })(i);
    }

    // let creates a new binding per iteration
    for (let j = 0; j < 3; j++) {
      letLogs.push(`callback #${j} sees j = ${j} (let — each iteration has its own binding ✓)`);
    }

    setLoopResult([...varLogs, "", ...letLogs]);
  }

  function runIIFE() {
    const result = (() => {
      const secret = "I ran immediately!";
      return `IIFE executed: "${secret}" — 'secret' is not accessible outside`;
    })();
    setIifeResult(result);
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 max-w-4xl mx-auto">
      <Link href="/" className="text-yellow-400 text-sm hover:underline">← Back</Link>

      <h1 className="text-3xl font-bold mt-4 mb-2 text-yellow-400">Scope & Closures</h1>
      <p className="text-slate-400 mb-8 text-sm">
        A closure lets a function remember variables from its defining scope even after that scope has finished. This is one of the most powerful — and most asked-about — features in JavaScript.
      </p>

      {/* Demo 1: Counter closure */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 1: Independent Counter Closures</h2>
        <p className="text-slate-400 text-sm mb-4">
          Two counters, each created by the same factory function, maintain <strong>independent state</strong>.
          They share the code but not the enclosed variables — that is closures in action.
        </p>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-900 rounded-lg p-4">
            <div className="text-slate-400 text-xs mb-2">Counter A</div>
            <div className="text-3xl font-bold text-yellow-400 mb-3">{count}</div>
            <div className="flex gap-2">
              <button onClick={() => setCount((c) => c + 1)} className="bg-yellow-400 text-slate-900 font-bold px-3 py-1 rounded text-sm hover:bg-yellow-300">+</button>
              <button onClick={() => setCount((c) => c - 1)} className="bg-slate-700 text-slate-200 font-bold px-3 py-1 rounded text-sm hover:bg-slate-600">−</button>
              <button onClick={() => setCount(0)} className="bg-slate-700 text-slate-400 px-3 py-1 rounded text-xs hover:bg-slate-600">reset</button>
            </div>
          </div>
          <div className="bg-slate-900 rounded-lg p-4">
            <div className="text-slate-400 text-xs mb-2">Counter B</div>
            <div className="text-3xl font-bold text-yellow-400 mb-3">{count2}</div>
            <div className="flex gap-2">
              <button onClick={() => setCount2((c) => c + 1)} className="bg-yellow-400 text-slate-900 font-bold px-3 py-1 rounded text-sm hover:bg-yellow-300">+</button>
              <button onClick={() => setCount2((c) => c - 1)} className="bg-slate-700 text-slate-200 font-bold px-3 py-1 rounded text-sm hover:bg-slate-600">−</button>
              <button onClick={() => setCount2(0)} className="bg-slate-700 text-slate-400 px-3 py-1 rounded text-xs hover:bg-slate-600">reset</button>
            </div>
          </div>
        </div>
      </section>

      {/* Code Snippet: Closure factory */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — Closure Factory (makeCounter)</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`function makeCounter(initial = 0) {
  let count = initial; // 'count' lives in makeCounter's scope

  return {
    increment() { return ++count; },
    decrement() { return --count; },
    reset()     { count = initial; return count; },
    value()     { return count; },
  };
}

const counterA = makeCounter();
const counterB = makeCounter(10); // starts at 10

counterA.increment(); // 1
counterA.increment(); // 2
counterB.increment(); // 11 — completely independent!
counterA.value();     // 2  — counterB didn't affect it`}</pre>
      </div>

      {/* Demo 2: Private state */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 2: Private State via Closure</h2>
        <p className="text-slate-400 text-sm mb-4">
          Closures enable <strong>private state</strong> — variables that can only be accessed through controlled methods.
          The <code className="text-yellow-300">balance</code> below can only change via deposit/withdraw.
        </p>
        <div className="bg-slate-900 rounded-lg p-4 mb-4">
          <div className="text-slate-400 text-xs mb-1">Current Balance</div>
          <div className="text-3xl font-bold text-yellow-400">${balance}</div>
        </div>
        <div className="flex gap-3 mb-4">
          <button onClick={() => deposit(50)} className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm">Deposit $50</button>
          <button onClick={() => withdraw(30)} className="bg-slate-700 text-slate-200 font-semibold px-4 py-2 rounded-lg hover:bg-slate-600 transition text-sm">Withdraw $30</button>
          <button onClick={() => withdraw(500)} className="bg-red-900 text-red-300 font-semibold px-4 py-2 rounded-lg hover:bg-red-800 transition text-sm">Withdraw $500</button>
        </div>
        {balanceLog.length > 0 && (
          <div className="font-mono text-xs space-y-1 max-h-32 overflow-y-auto">
            {balanceLog.map((line, i) => (
              <p key={i} className={line.includes("Insufficient") ? "text-red-400" : "text-slate-300"}>{line}</p>
            ))}
          </div>
        )}
      </section>

      {/* Code Snippet: Private state */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — Private State Pattern</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`function createBankAccount(initialBalance) {
  let balance = initialBalance; // private — not accessible outside

  return {
    deposit(amount) {
      balance += amount;
      return balance;
    },
    withdraw(amount) {
      if (amount > balance) throw new Error("Insufficient funds");
      balance -= amount;
      return balance;
    },
    getBalance() { return balance; },
  };
}

const account = createBankAccount(100);
account.deposit(50);    // 150
account.withdraw(30);   // 120
account.balance;        // undefined — no direct access!
account.getBalance();   // 120`}</pre>
      </div>

      {/* Demo 3: var in loop bug */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 3: Classic var-in-loop Bug</h2>
        <p className="text-slate-400 text-sm mb-4">
          Using <code className="text-yellow-300">var</code> in a loop — all closures share the same <code>i</code> binding.
          After the loop, <code>i === 3</code>. Using <code className="text-yellow-300">let</code> gives each iteration its own binding.
        </p>
        <button
          onClick={runLoopDemo}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Run Loop Demo
        </button>
        {loopResult.length > 0 && (
          <div className="font-mono text-xs space-y-1">
            {loopResult.map((line, i) =>
              line === "" ? <div key={i} className="h-2" /> :
              line.includes("var") ? <p key={i} className="text-red-400">{line}</p> :
              <p key={i} className="text-green-400">{line}</p>
            )}
          </div>
        )}
      </section>

      {/* Demo 4: IIFE */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 4: IIFE (Immediately Invoked Function Expression)</h2>
        <p className="text-slate-400 text-sm mb-4">
          An IIFE creates a new scope and executes immediately. Used to encapsulate code and avoid polluting the global scope.
        </p>
        <button
          onClick={runIIFE}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Run IIFE
        </button>
        {iifeResult && (
          <p className="font-mono text-sm text-slate-300">{iifeResult}</p>
        )}
      </section>

      {/* Code Snippet: IIFE */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — IIFE Pattern</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`// Classic IIFE — executes immediately, scope is contained
(function() {
  const privateVar = "I'm hidden from the outside";
  console.log(privateVar);
})();

// Arrow IIFE
(() => {
  const result = expensiveComputation();
  // result is scoped here, not leaked globally
})();

// IIFE with return value
const moduleValue = (function() {
  const secret = 42;
  return {
    getSecret: () => secret,
    doubled: () => secret * 2,
  };
})();

moduleValue.getSecret(); // 42
moduleValue.secret;      // undefined — private!`}</pre>
      </div>

      {/* Interview Tips */}
      <section className="mb-6">
        <h2 className="text-lg font-semibold mb-3 text-yellow-400">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside">
          <li>Define closure clearly: "A function that retains access to its defining scope's variables after that scope has finished."</li>
          <li>The classic <code className="text-yellow-300">var</code>-in-loop bug — all callbacks log the same final value of <code>i</code> — is solved with <code className="text-yellow-300">let</code> or an IIFE.</li>
          <li>Closures enable the Module Pattern (before ES modules), memoization, and currying.</li>
          <li>Memory implication: closures keep the outer scope alive — be careful not to hold large objects in closures unnecessarily.</li>
        </ul>
      </section>

      {/* Key Point */}
      <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-yellow-400 font-semibold">Key point:</span>{" "}
        <span className="text-slate-300">
          A closure is a function that <strong>remembers the variables from its outer scope</strong> even after that scope has finished executing.
          This enables private state, factory functions, memoization, and the classic module pattern.
        </span>
      </div>
    </div>
  );
}
