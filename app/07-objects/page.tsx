"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

const creationSnippet = `// 3 ways to create objects
// 1. Object literal
const person = { name: "Alice", age: 30 };

// 2. Constructor function
function Person(name, age) {
  this.name = name;
  this.age = age;
}
const alice = new Person("Alice", 30);

// 3. Object.create()
const proto = { greet() { return \`Hi, I'm \${this.name}\`; } };
const bob = Object.create(proto);
bob.name = "Bob";`;

const copySnippet = `// Shallow copy — nested objects still shared
const original = { name: "Alice", address: { city: "NYC" } };
const shallow = { ...original };

shallow.name = "Bob";          // ✅ original.name unchanged
shallow.address.city = "LA";   // ❌ original.address.city also changes!

// Deep copy — fully independent
const deep = structuredClone(original);
deep.address.city = "Tokyo";   // ✅ original.address.city unchanged

// Object.assign — also shallow
const copy = Object.assign({}, original);`;

const methodsSnippet = `const obj = { a: 1, b: 2, c: 3 };

Object.keys(obj);    // ["a", "b", "c"]
Object.values(obj);  // [1, 2, 3]
Object.entries(obj); // [["a",1], ["b",2], ["c",3]]

// Freeze — prevents any modifications
const frozen = Object.freeze({ x: 10 });
frozen.x = 99; // silently fails (or throws in strict mode)
console.log(frozen.x); // still 10`;

export default function ObjectsPage() {
  const [inspectObj, setInspectObj] = useState({ name: "Alice", age: 30, city: "NYC" });
  const [newKey, setNewKey] = useState("");
  const [newVal, setNewVal] = useState("");
  const [copyResult, setCopyResult] = useState<null | { original: string; shallow: string; deep: string }>(null);
  const [frozenMsg, setFrozenMsg] = useState("");
  const [frozenObj] = useState(Object.freeze({ x: 10, label: "immutable" }));

  function addProp() {
    if (!newKey.trim()) return;
    setInspectObj((prev) => ({ ...prev, [newKey.trim()]: newVal }));
    setNewKey("");
    setNewVal("");
  }

  function removeProp(key: string) {
    setInspectObj((prev) => {
      const next = { ...prev };
      delete (next as Record<string, unknown>)[key];
      return next;
    });
  }

  function runCopyDemo() {
    const original = { name: "Alice", address: { city: "NYC" } };
    const shallow = { ...original };
    shallow.address.city = "LA";
    const deep = structuredClone({ name: "Alice", address: { city: "NYC" } });
    deep.address.city = "Tokyo";
    setCopyResult({
      original: JSON.stringify({ name: "Alice", address: { city: "LA" } }),
      shallow: JSON.stringify(shallow),
      deep: JSON.stringify(deep),
    });
  }

  function tryFreeze() {
    try {
      (frozenObj as Record<string, unknown>).x = 999;
      setFrozenMsg(`frozenObj.x = ${frozenObj.x} — modification silently ignored`);
    } catch (e) {
      setFrozenMsg(`Error: ${(e as Error).message}`);
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-mono">
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-10">
        <Link href="/" className="text-yellow-400 text-sm hover:underline">← Back</Link>

        <div>
          <h1 className="text-3xl font-bold text-white mb-2">07 — Objects</h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            Objects are the foundation of JavaScript — reference types that group related data and behavior.
            Understanding creation patterns, mutation, and copying is essential for writing correct code.
          </p>
        </div>

        {/* Demo 1: Live Object Inspector */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-1">Demo 1 — Live Object Inspector</h2>
          <p className="text-slate-400 text-xs mb-4">Add/remove properties and see Object.keys, .values, .entries live.</p>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-slate-500 mb-2">Current object:</p>
              <div className="bg-slate-900 rounded-lg p-3 space-y-1 min-h-[80px]">
                {Object.entries(inspectObj).map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between text-xs">
                    <span><span className="text-yellow-400">{k}</span>: <span className="text-green-400">"{String(v)}"</span></span>
                    <button onClick={() => removeProp(k)} className="text-red-400 hover:text-red-300 ml-3 text-xs">×</button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 mt-3">
                <input value={newKey} onChange={(e) => setNewKey(e.target.value)} placeholder="key" className="bg-slate-700 text-slate-200 text-xs px-2 py-1 rounded w-24 border border-slate-600 focus:outline-none focus:border-yellow-400" />
                <input value={newVal} onChange={(e) => setNewVal(e.target.value)} placeholder="value" className="bg-slate-700 text-slate-200 text-xs px-2 py-1 rounded flex-1 border border-slate-600 focus:outline-none focus:border-yellow-400" />
                <button onClick={addProp} className="bg-yellow-400 text-slate-900 text-xs px-3 py-1 rounded font-semibold hover:bg-yellow-300">Add</button>
              </div>
            </div>
            <div className="space-y-2">
              <div>
                <p className="text-xs text-slate-500 mb-1">Object.keys()</p>
                <div className="bg-slate-900 rounded p-2 text-xs text-green-400">[{Object.keys(inspectObj).map(k => `"${k}"`).join(", ")}]</div>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">Object.values()</p>
                <div className="bg-slate-900 rounded p-2 text-xs text-blue-400">[{Object.values(inspectObj).map(v => `"${v}"`).join(", ")}]</div>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">Object.entries()</p>
                <div className="bg-slate-900 rounded p-2 text-xs text-purple-400">[{Object.entries(inspectObj).map(([k,v]) => `["${k}","${v}"]`).join(", ")}]</div>
              </div>
            </div>
          </div>
        </div>

        {/* Demo 2: Shallow vs Deep Copy */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-1">Demo 2 — Shallow vs Deep Copy</h2>
          <p className="text-slate-400 text-xs mb-4">Watch how spread copy shares nested object references but structuredClone() does not.</p>
          <button onClick={runCopyDemo} className="bg-yellow-400 text-slate-900 text-xs px-4 py-2 rounded font-semibold hover:bg-yellow-300 mb-4">Run Copy Demo</button>
          {copyResult && (
            <div className="space-y-2 text-xs">
              <div className="flex gap-2 items-start">
                <span className="text-slate-400 w-20 shrink-0">original:</span>
                <span className="text-red-400">{copyResult.original} ← city changed by shallow copy!</span>
              </div>
              <div className="flex gap-2 items-start">
                <span className="text-slate-400 w-20 shrink-0">shallow:</span>
                <span className="text-orange-400">{copyResult.shallow}</span>
              </div>
              <div className="flex gap-2 items-start">
                <span className="text-slate-400 w-20 shrink-0">deep:</span>
                <span className="text-green-400">{copyResult.deep} ← fully independent</span>
              </div>
            </div>
          )}
        </div>

        {/* Demo 3: Object.freeze */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-1">Demo 3 — Object.freeze</h2>
          <p className="text-slate-400 text-xs mb-4">Try to mutate a frozen object.</p>
          <div className="bg-slate-900 rounded p-3 text-xs text-slate-300 mb-3">
            const frozen = Object.freeze({"{ x: 10, label: \"immutable\" }"})
          </div>
          <button onClick={tryFreeze} className="bg-slate-600 text-white text-xs px-4 py-2 rounded hover:bg-slate-500 mb-3">Try frozen.x = 999</button>
          {frozenMsg && <p className="text-xs text-orange-400">{frozenMsg}</p>}
        </div>

        {/* Code Snippets */}
        <div className="space-y-4">
          <h2 className="text-white font-semibold">Code Snippets</h2>
          <div>
            <p className="text-slate-400 text-xs mb-2">3 Ways to Create Objects</p>
            <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{creationSnippet}</pre>
          </div>
          <div>
            <p className="text-slate-400 text-xs mb-2">Shallow Copy vs Deep Copy</p>
            <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{copySnippet}</pre>
          </div>
          <div>
            <p className="text-slate-400 text-xs mb-2">Object Methods</p>
            <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{methodsSnippet}</pre>
          </div>
        </div>

        {/* Interview Tips */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-3">Interview Tips</h2>
          <ul className="space-y-2 text-sm text-slate-300">
            <li className="flex gap-2"><span className="text-yellow-400">▸</span>Explain why <code className="text-green-400">const obj = {"{}"}</code> is still mutable — <code>const</code> prevents reassignment, not mutation.</li>
            <li className="flex gap-2"><span className="text-yellow-400">▸</span>Know when to use <code className="text-green-400">structuredClone()</code> vs JSON.parse(JSON.stringify()) — structuredClone handles dates, circular refs, etc.</li>
            <li className="flex gap-2"><span className="text-yellow-400">▸</span>Understand that <code className="text-green-400">Object.freeze()</code> is shallow too — nested objects are not frozen.</li>
            <li className="flex gap-2"><span className="text-yellow-400">▸</span>Be able to convert an object to an array and back using entries/fromEntries.</li>
          </ul>
        </div>

        <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
          <span className="text-yellow-400 font-semibold">Key point:</span> Objects are reference types. Spread <code className="text-green-400">{"{ ...obj }"}</code> creates a shallow copy — nested objects are still shared. Use <code className="text-green-400">structuredClone()</code> for deep copy.
        </div>
      </div>
    </div>
  );
}
