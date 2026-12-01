"use client";
import { useState } from "react";
import Link from "next/link";

export default function TypeCoercionPage() {
  const [leftVal, setLeftVal] = useState("1");
  const [rightVal, setRightVal] = useState("1");
  const [compResult, setCompResult] = useState<{ loose: string; strict: string } | null>(null);
  const [coercionResult, setCoercionResult] = useState<string[]>([]);

  function runComparison() {
    try {
      // eslint-disable-next-line no-new-func
      const looseResult = new Function(`return (${leftVal}) == (${rightVal})`)();
      // eslint-disable-next-line no-new-func
      const strictResult = new Function(`return (${leftVal}) === (${rightVal})`)();
      setCompResult({
        loose: String(looseResult),
        strict: String(strictResult),
      });
    } catch {
      setCompResult({ loose: "Error", strict: "Error" });
    }
  }

  function runCoercionExamples() {
    const logs: string[] = [];

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const e = (v: any) => v;
    logs.push(`[] + []         → "${e([]) + e([])}"   (empty string)`);
    logs.push(`[] + {}         → "${e([]) + e({})}"   (object toString)`);
    logs.push(`{} + []         → 0            (block + unary + on array → 0)`);
    logs.push(`"5" + 3         → "${e("5") + e(3)}"   (string concat)`);
    logs.push(`"5" - 3         → ${e("5") - e(3)}    (numeric subtraction)`);
    logs.push(`"5" * "3"       → ${e("5") * e("3")}   (numeric multiply)`);
    logs.push(`true + true     → ${e(true) + e(true)}    (true coerces to 1)`);
    logs.push(`null + 1        → ${e(null) + e(1)}    (null coerces to 0)`);
    logs.push(`undefined + 1   → ${e(undefined) + e(1)}  (undefined → NaN)`);
    logs.push(`+"42"           → ${+"42"}   (unary + converts string to number)`);
    logs.push(`+""             → ${+""}    (empty string → 0)`);
    logs.push(`+null           → ${+e(null)}    (null → 0)`);
    logs.push(`+undefined      → ${+e(undefined)}  (undefined → NaN)`);
    logs.push(`+[]             → ${+e([])}    (array → 0)`);
    logs.push(`+[1]            → ${+e([1])}    (single-element array → its number)`);

    setCoercionResult(logs);
  }

  const falsyValues = [
    { value: "false", note: "boolean false" },
    { value: "0", note: "zero (also -0 and 0n)" },
    { value: '""', note: "empty string" },
    { value: "null", note: "null" },
    { value: "undefined", note: "undefined" },
    { value: "NaN", note: "Not a Number" },
  ];

  const eqExamples = [
    { left: "0", right: "false", loose: "true", strict: "false" },
    { left: '""', right: "false", loose: "true", strict: "false" },
    { left: "null", right: "undefined", loose: "true", strict: "false" },
    { left: "null", right: "0", loose: "false", strict: "false" },
    { left: '"1"', right: "1", loose: "true", strict: "false" },
    { left: "[]", right: "false", loose: "true", strict: "false" },
    { left: "NaN", right: "NaN", loose: "false", strict: "false" },
  ];

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 max-w-4xl mx-auto">
      <Link href="/" className="text-yellow-400 text-sm hover:underline">← Back</Link>

      <h1 className="text-3xl font-bold mt-4 mb-2 text-yellow-400">Type Coercion</h1>
      <p className="text-slate-400 mb-8 text-sm">
        JavaScript automatically converts values between types in many situations. Knowing when and how this happens prevents bugs and helps ace tricky interview questions.
      </p>

      {/* Demo 1: == vs === */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 1: == vs === Comparison</h2>
        <p className="text-slate-400 text-sm mb-4">
          Enter two values to compare with both <code className="text-yellow-300">==</code> (loose) and <code className="text-yellow-300">===</code> (strict).
          Try: <code className="text-slate-300">null</code> and <code className="text-slate-300">undefined</code>, or <code className="text-slate-300">0</code> and <code className="text-slate-300">false</code>.
        </p>
        <div className="flex gap-3 mb-4 items-center">
          <input
            type="text"
            value={leftVal}
            onChange={(e) => setLeftVal(e.target.value)}
            placeholder="left value"
            className="w-32 bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-yellow-400"
          />
          <span className="text-slate-400 text-sm">vs</span>
          <input
            type="text"
            value={rightVal}
            onChange={(e) => setRightVal(e.target.value)}
            placeholder="right value"
            className="w-32 bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-yellow-400"
          />
          <button
            onClick={runComparison}
            className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm"
          >
            Compare
          </button>
        </div>
        {compResult && (
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-900 rounded-lg p-3 text-sm font-mono">
              <div className="text-slate-400 text-xs mb-1">Loose (==)</div>
              <div className={compResult.loose === "true" ? "text-green-400 font-bold" : "text-red-400 font-bold"}>
                {compResult.loose}
              </div>
            </div>
            <div className="bg-slate-900 rounded-lg p-3 text-sm font-mono">
              <div className="text-slate-400 text-xs mb-1">Strict (===)</div>
              <div className={compResult.strict === "true" ? "text-green-400 font-bold" : "text-red-400 font-bold"}>
                {compResult.strict}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Code Snippet: == vs === table */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — Classic == vs === Gotchas</h3>
        <div className="overflow-x-auto">
          <table className="text-xs font-mono w-full border-collapse">
            <thead>
              <tr className="bg-slate-700">
                <th className="text-left p-2 text-slate-300">Left</th>
                <th className="text-left p-2 text-slate-300">Right</th>
                <th className="text-left p-2 text-slate-300">== (loose)</th>
                <th className="text-left p-2 text-slate-300">=== (strict)</th>
              </tr>
            </thead>
            <tbody>
              {eqExamples.map((row, i) => (
                <tr key={i} className="border-t border-slate-700">
                  <td className="p-2 text-yellow-300">{row.left}</td>
                  <td className="p-2 text-yellow-300">{row.right}</td>
                  <td className={`p-2 font-bold ${row.loose === "true" ? "text-green-400" : "text-red-400"}`}>{row.loose}</td>
                  <td className={`p-2 font-bold ${row.strict === "true" ? "text-green-400" : "text-red-400"}`}>{row.strict}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Demo 2: Falsy values */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-3 text-yellow-400">Demo 2: The 6 Falsy Values</h2>
        <p className="text-slate-400 text-sm mb-4">
          Every other value in JavaScript is <strong>truthy</strong>, including <code className="text-slate-300">[]</code>, <code className="text-slate-300">{"{}"}</code>, <code className="text-slate-300">"0"</code>, and <code className="text-slate-300">"false"</code>.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {falsyValues.map((item, i) => (
            <div key={i} className="bg-slate-900 rounded-lg p-3 border border-slate-600">
              <div className="text-yellow-400 font-mono font-bold text-sm">{item.value}</div>
              <div className="text-slate-400 text-xs mt-1">{item.note}</div>
              <div className="text-red-400 text-xs mt-1">if ({item.value}) → false</div>
            </div>
          ))}
        </div>
      </section>

      {/* Demo 3: Coercion surprises */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 3: Coercion Surprises</h2>
        <p className="text-slate-400 text-sm mb-4">
          See the results of surprising implicit coercions — the kind that catch you off guard.
        </p>
        <button
          onClick={runCoercionExamples}
          className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm mb-4"
        >
          Show Coercion Results
        </button>
        {coercionResult.length > 0 && (
          <div className="font-mono text-xs space-y-1">
            {coercionResult.map((line, i) => (
              <p key={i} className="text-slate-300">{line}</p>
            ))}
          </div>
        )}
      </section>

      {/* Code Snippet: Implicit conversion */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — Implicit Coercion Rules</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`// + operator: if either side is a string → string concat
"5" + 3        // "53"  ← string wins
"5" + true     // "5true"
"5" + null     // "5null"
"5" + undefined // "5undefined"

// -, *, /, % always convert to numbers
"5" - 3        // 2
"5" * "2"      // 10
"abc" - 1      // NaN

// Comparison with ==: abstract equality algorithm
// 1. null == undefined is true (special rule)
// 2. If one is number, other is string → string to number
// 3. If one is boolean → boolean to number, compare again
// 4. If one is object, other is primitive → ToPrimitive()

// Always use === to avoid these conversion steps`}</pre>
      </div>

      {/* Interview Tips */}
      <section className="mb-6">
        <h2 className="text-lg font-semibold mb-3 text-yellow-400">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside">
          <li>Always use <code className="text-yellow-300">===</code> — it skips type coercion entirely and is predictable.</li>
          <li>The only valid use of <code className="text-yellow-300">==</code> is <code>value == null</code> to catch both <code>null</code> and <code>undefined</code> at once.</li>
          <li>Memorize the 6 falsy values: <code className="text-yellow-300">false</code>, <code className="text-yellow-300">0</code>, <code className="text-yellow-300">""</code>, <code className="text-yellow-300">null</code>, <code className="text-yellow-300">undefined</code>, <code className="text-yellow-300">NaN</code>.</li>
          <li><code className="text-yellow-300">[] == false</code> is <code>true</code> but <code>[] === false</code> is <code>false</code> — arrays are truthy but coerce to 0 in numeric context.</li>
          <li><code className="text-yellow-300">NaN !== NaN</code> — use <code>Number.isNaN(val)</code> to check for NaN reliably.</li>
        </ul>
      </section>

      {/* Key Point */}
      <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-yellow-400 font-semibold">Key point:</span>{" "}
        <span className="text-slate-300">
          Always use <code className="text-yellow-300">===</code>. Know the 6 falsy values:{" "}
          <code className="text-yellow-300">false</code>, <code className="text-yellow-300">0</code>,{" "}
          <code className="text-yellow-300">&apos;&apos;</code>, <code className="text-yellow-300">null</code>,{" "}
          <code className="text-yellow-300">undefined</code>, <code className="text-yellow-300">NaN</code>.
          Everything else is truthy — including empty arrays and empty objects.
        </span>
      </div>
    </div>
  );
}
