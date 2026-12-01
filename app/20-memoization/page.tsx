"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";

export default function MemoizationPage() {
  const [fibN, setFibN] = useState<number>(10);
  const [normalResult, setNormalResult] = useState<string>("");
  const [memoResult, setMemoResult] = useState<string>("");
  const [cacheLog, setCacheLog] = useState<string[]>([]);
  const [perfLog, setPerfLog] = useState<string[]>([]);
  const [cacheMapLog, setCacheMapLog] = useState<string[]>([]);
  const normalCallCount = useRef(0);
  const memoCallCount = useRef(0);
  const cacheMap = useRef<Map<number, number>>(new Map());

  useEffect(() => {
    setNormalResult("");
    setMemoResult("");
    setPerfLog([]);
    setCacheLog([]);
    cacheMap.current = new Map();
    normalCallCount.current = 0;
    memoCallCount.current = 0;
  }, [fibN]);

  function runNormalFib() {
    normalCallCount.current = 0;
    function fib(n: number): number {
      normalCallCount.current++;
      if (n <= 1) return n;
      return fib(n - 1) + fib(n - 2);
    }
    const start = performance.now();
    const result = fib(fibN);
    const end = performance.now();
    setNormalResult(`fib(${fibN}) = ${result} | calls: ${normalCallCount.current.toLocaleString()} | time: ${(end - start).toFixed(3)}ms`);
  }

  function runMemoFib() {
    memoCallCount.current = 0;
    const memo: Record<number, number> = {};
    function fib(n: number): number {
      memoCallCount.current++;
      if (n in memo) return memo[n];
      if (n <= 1) return n;
      memo[n] = fib(n - 1) + fib(n - 2);
      return memo[n];
    }
    const start = performance.now();
    const result = fib(fibN);
    const end = performance.now();
    const hits = Object.keys(memo).length;
    setMemoResult(`fib(${fibN}) = ${result} | calls: ${memoCallCount.current.toLocaleString()} | cache entries: ${hits} | time: ${(end - start).toFixed(3)}ms`);
  }

  function runCacheVisualization() {
    const logs: string[] = [];
    const cache = new Map<string, number>();

    function memoize<T extends unknown[], R>(fn: (...args: T) => R) {
      return (...args: T): R => {
        const key = JSON.stringify(args);
        if (cache.has(key)) {
          logs.push(`CACHE HIT  key="${key}" → ${cache.get(key)}`);
          return cache.get(key) as R;
        }
        const result = fn(...args);
        cache.set(key, result as number);
        logs.push(`CACHE MISS key="${key}" → computed ${result}`);
        return result;
      };
    }

    const square = memoize((n: number) => {
      return n * n;
    });

    square(4);
    square(5);
    square(4); // hit
    square(6);
    square(5); // hit
    square(4); // hit
    logs.push(`\nCache size: ${cache.size} entries`);
    logs.push(`Keys: ${[...cache.keys()].join(", ")}`);
    setCacheLog(logs);
  }

  function runMapCacheDemo() {
    const logs: string[] = [];
    const expensiveOp = (x: number) => {
      let sum = 0;
      for (let i = 0; i < x * 1000; i++) sum += i;
      return sum;
    };

    function memoizeWithMap<T extends unknown[], R>(fn: (...args: T) => R) {
      const cache = new Map<string, R>();
      return (...args: T): R => {
        const key = JSON.stringify(args);
        if (cache.has(key)) return cache.get(key)!;
        const result = fn(...args);
        cache.set(key, result);
        return result;
      };
    }

    const memoExpensive = memoizeWithMap(expensiveOp);

    const t1 = performance.now();
    memoExpensive(1000);
    const t2 = performance.now();
    memoExpensive(1000); // from cache
    const t3 = performance.now();

    logs.push(`First call (1000): ${(t2 - t1).toFixed(3)}ms — computed`);
    logs.push(`Second call (1000): ${(t3 - t2).toFixed(3)}ms — from cache`);
    logs.push(`Speedup: ~${Math.round((t2 - t1) / Math.max(t3 - t2, 0.001))}x faster`);
    setCacheMapLog(logs);
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 max-w-4xl mx-auto">
      <Link href="/" className="text-yellow-400 text-sm hover:underline">← Back</Link>

      <h1 className="text-3xl font-bold mt-4 mb-2 text-yellow-400">Memoization</h1>
      <p className="text-slate-400 mb-8 text-sm">
        Cache expensive function results keyed by arguments. Trade memory for speed — but only for pure functions.
      </p>

      {/* Demo 1: Fibonacci performance comparison */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 1: Fibonacci — With vs Without Memoization</h2>
        <p className="text-slate-400 text-sm mb-4">
          Without memoization, fib(n) recomputes the same values exponentially. Watch call counts explode.
        </p>
        <div className="flex items-center gap-4 mb-4">
          <label className="text-sm text-slate-400">n =</label>
          <input
            type="range"
            min={5}
            max={35}
            value={fibN}
            onChange={(e) => setFibN(Number(e.target.value))}
            className="accent-yellow-400 w-40"
          />
          <span className="text-yellow-400 font-mono font-bold text-lg">{fibN}</span>
        </div>
        <div className="flex flex-wrap gap-3 mb-4">
          <button
            onClick={runNormalFib}
            className="bg-slate-700 text-slate-100 font-semibold px-4 py-2 rounded-lg hover:bg-slate-600 transition text-sm border border-slate-600"
          >
            Run Without Memo
          </button>
          <button
            onClick={runMemoFib}
            className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm"
          >
            Run With Memo
          </button>
        </div>
        <div className="space-y-2">
          {normalResult && (
            <div className="bg-slate-900 rounded-lg p-3 font-mono text-xs text-red-400 border border-red-900">
              No memo: {normalResult}
            </div>
          )}
          {memoResult && (
            <div className="bg-slate-900 rounded-lg p-3 font-mono text-xs text-green-400 border border-green-900">
              Memoized: {memoResult}
            </div>
          )}
        </div>
      </section>

      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — Simple Memoize & Memoized Fibonacci</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`// Simple memoize function
function memoize(fn) {
  const cache = {};
  return function(...args) {
    const key = JSON.stringify(args);
    if (key in cache) return cache[key];   // cache hit!
    cache[key] = fn(...args);              // compute & store
    return cache[key];
  };
}

// Without memoization: O(2^n) calls
function fib(n) {
  if (n <= 1) return n;
  return fib(n - 1) + fib(n - 2);  // recomputes everything!
}

// With memoization: O(n) calls
const fib = memoize(function(n) {
  if (n <= 1) return n;
  return fib(n - 1) + fib(n - 2);  // hits cache on revisits
});

fib(40);  // normal: 331,160,281 calls | memo: 41 calls`}</pre>
      </div>

      {/* Demo 2: Cache hit visualization */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 2: Cache Hit Visualization</h2>
        <p className="text-slate-400 text-sm mb-4">
          Watch the cache log — green hits mean no recomputation needed.
        </p>
        <button
          onClick={runCacheVisualization}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Run Cache Demo
        </button>
        {cacheLog.length > 0 && (
          <div className="space-y-1">
            {cacheLog.map((line, i) => (
              <p key={i} className={`text-sm font-mono ${line.startsWith("CACHE HIT") ? "text-green-400" : line.startsWith("CACHE MISS") ? "text-red-400" : "text-slate-400"}`}>
                {line || " "}
              </p>
            ))}
          </div>
        )}
      </section>

      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — Memoize with Map & Cache Key Strategy</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`// Memoize with Map (better for non-string keys)
function memoize(fn) {
  const cache = new Map();
  return function(...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) return cache.get(key);
    const result = fn(...args);
    cache.set(key, result);
    return result;
  };
}

// Cache with TTL (time-to-live) for stale data
function memoizeWithTTL(fn, ttlMs) {
  const cache = new Map();
  return function(...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      const { result, expires } = cache.get(key);
      if (Date.now() < expires) return result;  // still fresh
    }
    const result = fn(...args);
    cache.set(key, { result, expires: Date.now() + ttlMs });
    return result;
  };
}

// React useMemo comparison
const expensiveValue = useMemo(() => {
  return computeExpensiveValue(a, b);  // only recomputes when a or b changes
}, [a, b]);`}</pre>
      </div>

      {/* Demo 3: Map cache performance */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 3: Real Performance — Map Cache</h2>
        <p className="text-slate-400 text-sm mb-4">
          Compare first call (computed) vs second call (from cache) timing on the same expensive operation.
        </p>
        <button
          onClick={runMapCacheDemo}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Run Performance Demo
        </button>
        {cacheMapLog.length > 0 && (
          <div className="space-y-1">
            {cacheMapLog.map((line, i) => (
              <p key={i} className="text-sm font-mono text-slate-300">{line}</p>
            ))}
          </div>
        )}
      </section>

      {/* Interview Tips */}
      <section className="mb-6">
        <h2 className="text-lg font-semibold mb-3 text-yellow-400">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside">
          <li>Memoization only works correctly on <strong>pure functions</strong> — same input must always give same output.</li>
          <li>Cache invalidation is the hardest part. Know when to clear: TTL, max-size (LRU cache), or manual clear.</li>
          <li><code className="text-yellow-300">useMemo</code> in React memoizes computed values; <code className="text-yellow-300">useCallback</code> memoizes functions.</li>
          <li>JSON.stringify as a key fails for functions, Dates, circular references — know the limitations.</li>
          <li>Memoization is a space-time tradeoff: infinite cache can exhaust memory on large input spaces.</li>
        </ul>
      </section>

      <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-yellow-400 font-semibold">Key point:</span>{" "}
        <span className="text-slate-300">
          Memoization caches function results keyed by arguments. Trades memory for speed. Only useful for pure functions (same input always gives same output). Cache invalidation is the hard part.
        </span>
      </div>
    </div>
  );
}
