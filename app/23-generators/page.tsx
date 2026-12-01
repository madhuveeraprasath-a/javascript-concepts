"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";

// ── Types ──
type GenResult = { value: unknown; done: boolean };

export default function GeneratorsPage() {
  // Demo 1: Range generator stepped manually
  const [rangeStart, setRangeStart] = useState(1);
  const [rangeEnd, setRangeEnd] = useState(10);
  const [rangeStep, setRangeStep] = useState(2);
  const [rangeLog, setRangeLog] = useState<GenResult[]>([]);
  const [rangeDone, setRangeDone] = useState(false);
  const rangeGenRef = useRef<Generator<number> | null>(null);

  // Demo 2: Infinite natural numbers
  const [infiniteVals, setInfiniteVals] = useState<number[]>([]);
  const [infiniteCount, setInfiniteCount] = useState(0);
  const infiniteRef = useRef<Generator<number> | null>(null);

  // Demo 3: Custom iterator with Symbol.iterator
  const [iterLog, setIterLog] = useState<string[]>([]);

  // Demo 4: Traffic light state machine
  const [trafficLight, setTrafficLight] = useState<"red" | "yellow" | "green">("red");
  const [trafficLog, setTrafficLog] = useState<string[]>([]);
  const trafficRef = useRef<Generator<"red" | "yellow" | "green"> | null>(null);

  // ── Generator factories ──
  function* rangeGen(start: number, end: number, step: number): Generator<number> {
    for (let i = start; i <= end; i += step) {
      yield i;
    }
  }

  function* naturals(): Generator<number> {
    let n = 1;
    while (true) {
      yield n++;
    }
  }

  function* trafficLightGen(): Generator<"red" | "yellow" | "green"> {
    while (true) {
      yield "green";
      yield "yellow";
      yield "red";
    }
  }

  // ── Demo 1: Range stepper ──
  function initRange() {
    rangeGenRef.current = rangeGen(rangeStart, rangeEnd, rangeStep);
    setRangeLog([]);
    setRangeDone(false);
  }

  function stepRange() {
    if (!rangeGenRef.current || rangeDone) return;
    const result = rangeGenRef.current.next();
    setRangeLog(prev => [...prev, { value: result.value, done: result.done ?? false }]);
    if (result.done) setRangeDone(true);
  }

  useEffect(() => {
    initRange();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Demo 2: Infinite sequence ──
  function initInfinite() {
    infiniteRef.current = naturals();
    setInfiniteVals([]);
    setInfiniteCount(0);
  }

  function nextInfinite() {
    if (!infiniteRef.current) return;
    const result = infiniteRef.current.next();
    setInfiniteVals(prev => [...prev.slice(-19), result.value as number]);
    setInfiniteCount(c => c + 1);
  }

  useEffect(() => {
    initInfinite();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Demo 3: Custom iterator ──
  function runIteratorDemo() {
    // Object made iterable via [Symbol.iterator]
    const range = {
      from: 1,
      to: 6,
      [Symbol.iterator]() {
        let current = this.from;
        const last = this.to;
        return {
          next(): IteratorResult<number> {
            if (current <= last) {
              return { value: current++, done: false };
            }
            return { value: undefined as unknown as number, done: true };
          },
        };
      },
    };

    const logs: string[] = [];
    logs.push("// Custom iterable object: { from: 1, to: 6 }");
    logs.push("for (const n of range) console.log(n)");
    logs.push("");
    for (const n of range) {
      logs.push(`  → ${n}`);
    }
    logs.push("");
    logs.push(`Spread: [${[...range].join(", ")}]`);
    logs.push(`Destructure: const [a, b] = range  →  a=${[...range][0]}, b=${[...range][1]}`);
    setIterLog(logs);
  }

  // ── Demo 4: Traffic light state machine ──
  function initTraffic() {
    trafficRef.current = trafficLightGen();
    // Advance once to prime at "green"
    const first = trafficRef.current.next();
    setTrafficLight(first.value as "red" | "yellow" | "green");
    setTrafficLog([`Initial state: ${first.value}`]);
  }

  function nextTraffic() {
    if (!trafficRef.current) return;
    const result = trafficRef.current.next();
    const color = result.value as "red" | "yellow" | "green";
    setTrafficLight(color);
    setTrafficLog(prev => [...prev, `yield → "${color}"`]);
  }

  useEffect(() => {
    initTraffic();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const trafficColors: Record<"red" | "yellow" | "green", string> = {
    red: "bg-red-500",
    yellow: "bg-yellow-400",
    green: "bg-green-500",
  };

  const trafficLabels: Record<"red" | "yellow" | "green", string> = {
    red: "🔴 STOP",
    yellow: "🟡 CAUTION",
    green: "🟢 GO",
  };

  return (
    <main className="min-h-screen bg-slate-800 text-white px-4 py-10 max-w-4xl mx-auto">
      <Link href="/" className="text-yellow-400 text-sm hover:underline">← Back</Link>

      <div className="mt-6 mb-10">
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-3xl font-bold">⚙️ Generators & Iterators</h1>
          <span className="text-xs bg-yellow-400 text-slate-900 font-semibold px-2 py-0.5 rounded-full">Advanced</span>
        </div>
        <p className="text-slate-400 text-base">
          Generator functions can <strong className="text-white">pause</strong> at each{" "}
          <code className="text-yellow-400">yield</code> and <strong className="text-white">resume</strong> on
          the next <code className="text-yellow-400">.next()</code> call. They return an iterator — enabling
          lazy sequences, infinite lists, and cooperative async patterns.
        </p>
      </div>

      {/* ── Demo 1: Range Generator ── */}
      <section className="mb-10 bg-slate-700 rounded-2xl p-6">
        <h2 className="text-xl font-semibold mb-1">Demo 1 — Range Generator (step through manually)</h2>
        <p className="text-slate-400 text-sm mb-4">
          Configure start / end / step, initialise the generator, then click <strong>Next →</strong> to call{" "}
          <code className="text-yellow-400">.next()</code> one value at a time and watch it pause between yields.
        </p>

        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto mb-5">{`function* range(start, end, step) {
  for (let i = start; i <= end; i += step) {
    yield i;   // ← pauses here each time
  }
  // implicit return: { value: undefined, done: true }
}

const gen = range(1, 10, 2);
gen.next();  // { value: 1,  done: false }
gen.next();  // { value: 3,  done: false }
gen.next();  // { value: 5,  done: false }
// ...
gen.next();  // { value: undefined, done: true }`}</pre>

        <div className="flex flex-wrap gap-4 mb-4">
          {[
            { label: "start", value: rangeStart, set: setRangeStart },
            { label: "end", value: rangeEnd, set: setRangeEnd },
            { label: "step", value: rangeStep, set: setRangeStep },
          ].map(({ label, value, set }) => (
            <div key={label} className="flex flex-col gap-1">
              <label className="text-xs text-slate-400 font-medium uppercase tracking-wide">{label}</label>
              <input
                type="number"
                value={value}
                onChange={e => set(Number(e.target.value))}
                className="w-20 bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-yellow-400 font-mono outline-none focus:border-yellow-400"
              />
            </div>
          ))}
        </div>

        <div className="flex gap-2 mb-5">
          <button
            onClick={initRange}
            className="bg-slate-600 hover:bg-slate-500 border border-slate-500 text-slate-200 text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
          >
            ↺ Init generator
          </button>
          <button
            onClick={stepRange}
            disabled={rangeDone}
            className="bg-yellow-400 hover:bg-yellow-300 disabled:opacity-40 disabled:cursor-not-allowed text-slate-900 text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
          >
            Next →
          </button>
        </div>

        <div className="bg-slate-900 rounded-lg p-3 min-h-[72px] font-mono text-xs">
          {rangeLog.length === 0
            ? <span className="text-slate-500">Click "Next →" to step through the generator…</span>
            : (
              <div className="space-y-1">
                {rangeLog.map((r, i) => (
                  <div key={i} className={r.done ? "text-slate-500" : "text-green-400"}>
                    {"call #" + (i + 1) + "  →  { value: " + JSON.stringify(r.value) + ", done: " + r.done + " }"}
                  </div>
                ))}
                {rangeDone && <div className="text-yellow-400 mt-1">Generator exhausted (done: true)</div>}
                {!rangeDone && <div className="text-slate-500 italic">paused at yield…</div>}
              </div>
            )
          }
        </div>
      </section>

      {/* ── Demo 2: Infinite Sequence ── */}
      <section className="mb-10 bg-slate-700 rounded-2xl p-6">
        <h2 className="text-xl font-semibold mb-1">Demo 2 — Infinite Sequence Generator</h2>
        <p className="text-slate-400 text-sm mb-4">
          A <code className="text-yellow-400">while (true)</code> loop inside a generator is safe — it only
          computes the next value when <em>you</em> call <code className="text-yellow-400">.next()</code>.
          No infinite loop, no memory blow-up.
        </p>

        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto mb-5">{`function* naturals() {
  let n = 1;
  while (true) {   // ← looks scary but it's fine!
    yield n++;     // pauses after each yield
  }
}

const gen = naturals();
gen.next().value;  // 1
gen.next().value;  // 2
gen.next().value;  // 3  ... forever, lazily`}</pre>

        <div className="flex gap-2 mb-4">
          <button
            onClick={nextInfinite}
            className="bg-yellow-400 hover:bg-yellow-300 text-slate-900 text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
          >
            Get next natural number
          </button>
          <button
            onClick={initInfinite}
            className="bg-slate-600 hover:bg-slate-500 border border-slate-500 text-slate-200 text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
          >
            ↺ Reset
          </button>
        </div>

        <p className="text-xs text-slate-500 mb-3">
          Called <strong className="text-slate-300">{infiniteCount}</strong> times. Showing last 20 values:
        </p>

        <div className="flex flex-wrap gap-2 min-h-[36px]">
          {infiniteVals.length === 0
            ? <span className="text-xs text-slate-500">Press the button to start pulling values…</span>
            : infiniteVals.map((v, i) => (
                <span
                  key={i}
                  className={`px-2.5 py-1 rounded font-mono text-sm font-semibold transition-colors ${
                    i === infiniteVals.length - 1
                      ? "bg-yellow-400 text-slate-900"
                      : "bg-slate-900 text-slate-300"
                  }`}
                >
                  {v}
                </span>
              ))
          }
        </div>
      </section>

      {/* ── Demo 3: Custom Iterator ── */}
      <section className="mb-10 bg-slate-700 rounded-2xl p-6">
        <h2 className="text-xl font-semibold mb-1">Demo 3 — Custom Iterator with Symbol.iterator</h2>
        <p className="text-slate-400 text-sm mb-4">
          Any object with a <code className="text-yellow-400">[Symbol.iterator]</code> method becomes iterable —
          usable in <code className="text-yellow-400">for...of</code>, spread, destructuring, and{" "}
          <code className="text-yellow-400">Array.from()</code>.
        </p>

        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto mb-5">{`const range = {
  from: 1,
  to: 6,
  [Symbol.iterator]() {        // called once at start of for...of
    let current = this.from;
    const last = this.to;
    return {
      next() {                 // called once per loop iteration
        if (current <= last) {
          return { value: current++, done: false };
        }
        return { value: undefined, done: true };
      }
    };
  }
};

for (const n of range) console.log(n);  // 1 2 3 4 5 6
const arr = [...range];                  // [1, 2, 3, 4, 5, 6]
const [a, b] = range;                    // a=1, b=2`}</pre>

        <button
          onClick={runIteratorDemo}
          className="bg-yellow-400 hover:bg-yellow-300 text-slate-900 text-sm font-semibold px-4 py-2 rounded-lg transition-colors mb-4"
        >
          Run iterator demo
        </button>

        <div className="bg-slate-900 rounded-lg p-3 min-h-[72px] font-mono text-xs space-y-0.5">
          {iterLog.length === 0
            ? <span className="text-slate-500">Click the button to run the iterator…</span>
            : iterLog.map((l, i) => (
                <div
                  key={i}
                  className={
                    l.startsWith("//") || l.startsWith("for") || l.startsWith("Spread") || l.startsWith("Destructure")
                      ? "text-slate-400"
                      : l.startsWith("  →")
                      ? "text-green-400"
                      : "text-slate-300"
                  }
                >
                  {l || " "}
                </div>
              ))
          }
        </div>
      </section>

      {/* ── Demo 4: Traffic Light State Machine ── */}
      <section className="mb-10 bg-slate-700 rounded-2xl p-6">
        <h2 className="text-xl font-semibold mb-1">Demo 4 — Generator as State Machine</h2>
        <p className="text-slate-400 text-sm mb-4">
          A generator cycling through traffic light states. Each <code className="text-yellow-400">yield</code>{" "}
          produces the next state; the generator remembers exactly where it left off.
        </p>

        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto mb-5">{`function* trafficLight() {
  while (true) {
    yield 'green';   // Go
    yield 'yellow';  // Caution
    yield 'red';     // Stop
  }
}

const light = trafficLight();
light.next().value;  // 'green'
light.next().value;  // 'yellow'
light.next().value;  // 'red'
light.next().value;  // 'green'  ← cycles forever`}</pre>

        <div className="flex items-center gap-6 mb-5">
          {/* Traffic light fixture */}
          <div className="bg-slate-900 border border-slate-600 rounded-2xl p-4 flex flex-col items-center gap-3 w-20 shrink-0">
            {(["red", "yellow", "green"] as const).map(color => (
              <div
                key={color}
                className={`w-10 h-10 rounded-full border-2 transition-all duration-300 ${
                  trafficLight === color
                    ? `${trafficColors[color]} border-transparent shadow-lg`
                    : "bg-slate-800 border-slate-600 opacity-25"
                }`}
              />
            ))}
          </div>

          <div className="flex-1">
            <div className={`text-2xl font-bold mb-2 transition-colors duration-300 ${
              trafficLight === "green" ? "text-green-400" :
              trafficLight === "yellow" ? "text-yellow-400" :
              "text-red-400"
            }`}>
              {trafficLabels[trafficLight]}
            </div>
            <button
              onClick={nextTraffic}
              className="bg-yellow-400 hover:bg-yellow-300 text-slate-900 text-sm font-semibold px-5 py-2 rounded-lg transition-colors"
            >
              Next light →
            </button>
          </div>
        </div>

        <div className="bg-slate-900 rounded-lg p-3 max-h-36 overflow-y-auto font-mono text-xs space-y-0.5">
          {trafficLog.map((l, i) => (
            <div
              key={i}
              className={
                l.includes("green") ? "text-green-400" :
                l.includes("yellow") ? "text-yellow-400" :
                l.includes("red") ? "text-red-400" :
                "text-slate-400"
              }
            >
              {l}
            </div>
          ))}
        </div>
        <button
          onClick={initTraffic}
          className="mt-2 text-xs text-slate-500 hover:text-slate-300 transition-colors"
        >
          ↺ Reset state machine
        </button>
      </section>

      {/* ── Interview Tips ── */}
      <section className="mb-10 bg-slate-700 rounded-2xl p-6">
        <h2 className="text-xl font-semibold mb-4">Interview Tips</h2>
        <ul className="space-y-3 text-sm text-slate-300">
          <li className="flex gap-2">
            <span className="text-yellow-400 mt-0.5 shrink-0">▸</span>
            <span>
              <strong className="text-white">Generator vs regular function:</strong> Calling a generator
              function does NOT execute the body — it returns a Generator object (iterator). The body runs
              lazily, one chunk per <code className="text-yellow-400">.next()</code>.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-yellow-400 mt-0.5 shrink-0">▸</span>
            <span>
              <strong className="text-white">Passing values back in:</strong>{" "}
              <code className="text-yellow-400">gen.next(value)</code> — the value becomes the return value
              of the <code className="text-yellow-400">yield</code> expression inside the generator.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-yellow-400 mt-0.5 shrink-0">▸</span>
            <span>
              <strong className="text-white">yield* delegates</strong> to another iterable (array, string,
              another generator), transparently re-yielding each of its values.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-yellow-400 mt-0.5 shrink-0">▸</span>
            <span>
              <strong className="text-white">Async/await under the hood</strong> is implemented via
              generators + Promises. Libraries like Redux-Saga use generators directly for readable async
              side-effect management.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-yellow-400 mt-0.5 shrink-0">▸</span>
            <span>
              <strong className="text-white">Consumable by:</strong> <code className="text-yellow-400">for...of</code>,
              spread (<code className="text-yellow-400">...</code>), <code className="text-yellow-400">Array.from()</code>,
              destructuring, and <code className="text-yellow-400">Promise.all()</code> — anything that accepts an iterable.
            </span>
          </li>
        </ul>
      </section>

      {/* ── Key point ── */}
      <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-yellow-400 font-semibold">Key point:</span>{" "}
        <span className="text-slate-300">
          Generators are functions that can pause (<code className="text-yellow-400">yield</code>) and resume.
          They return an iterator. They enable lazy sequences, infinite lists, and cooperative async patterns.{" "}
          <code className="text-yellow-400">function*</code> and <code className="text-yellow-400">yield</code> are the syntax.
        </span>
      </div>
    </main>
  );
}
