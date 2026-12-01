"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

const chainSnippet = `// Prototype chain in action
const animal = {
  breathe() { return "breathing..."; }
};

const dog = Object.create(animal); // dog.__proto__ === animal
dog.bark = function() { return "Woof!"; };

const rex = Object.create(dog);    // rex.__proto__ === dog
rex.name = "Rex";

rex.bark();    // found on dog       → "Woof!"
rex.breathe(); // found on animal    → "breathing..."
rex.toString();// found on Object.prototype → "[object Object]"
// If not found anywhere → undefined (after reaching null)`;

const hasOwnSnippet = `const animal = { breathe() {} };
const dog = Object.create(animal);
dog.bark = function() {};
dog.name = "Rex";

// hasOwnProperty — only own properties
dog.hasOwnProperty("name");    // true
dog.hasOwnProperty("breathe"); // false — it's on the prototype

// Modern alternative
Object.hasOwn(dog, "name");    // true (ES2022)

// Check both own + inherited
"breathe" in dog;              // true`;

const sharingSnippet = `// Constructor + prototype — classic pattern
function Animal(name) {
  this.name = name; // own property per instance
}

// Shared across ALL instances (memory efficient)
Animal.prototype.breathe = function() {
  return \`\${this.name} is breathing\`;
};

const cat = new Animal("Cat");
const fish = new Animal("Fish");

// Both share the SAME breathe function
cat.breathe === fish.breathe; // true`;

const createSnippet = `// Object.create() — explicit prototype control
const vehicleProto = {
  describe() {
    return \`\${this.make} \${this.model}\`;
  }
};

const car = Object.create(vehicleProto);
car.make = "Toyota";
car.model = "Corolla";

car.describe(); // "Toyota Corolla"

// Create with no prototype at all (pure map)
const dict = Object.create(null);
dict.hello = "world";
// dict has NO inherited properties!`;

export default function PrototypesPage() {
  const [lookupStep, setLookupStep] = useState(0);
  const [inheritResult, setInheritResult] = useState("");
  const [showChain, setShowChain] = useState(false);

  const lookupSteps = [
    { obj: "rex", label: "Look on rex", found: false, note: "bark not found here" },
    { obj: "dog", label: "Look on dog (rex.__proto__)", found: true, note: "✓ bark() found!" },
    { obj: "animal", label: "Look on animal (dog.__proto__)", found: false, note: "would continue to animal for breathe()" },
    { obj: "Object.prototype", label: "Object.prototype", found: false, note: "toString, hasOwnProperty live here" },
    { obj: "null", label: "null — end of chain", found: false, note: "not found → undefined" },
  ];

  function runInheritDemo() {
    const animal = { breathe: () => "breathing..." };
    const dog = Object.create(animal);
    dog.bark = () => "Woof!";
    const rex = Object.create(dog);
    rex.name = "Rex";
    const results = [
      `rex.name → "${rex.name}" (own property)`,
      `rex.bark() → "${rex.bark()}" (from dog prototype)`,
      `rex.breathe() → "${rex.breathe()}" (from animal prototype)`,
      `rex.hasOwnProperty("bark") → ${rex.hasOwnProperty("bark")}`,
      `rex.hasOwnProperty("name") → ${rex.hasOwnProperty("name")}`,
    ];
    setInheritResult(results.join("\n"));
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-mono">
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-10">
        <Link href="/" className="text-yellow-400 text-sm hover:underline">← Back</Link>

        <div>
          <h1 className="text-3xl font-bold text-white mb-2">08 — Prototypes</h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            JavaScript&apos;s inheritance model is prototype-based. Every object has an internal <code className="text-yellow-400">[[Prototype]]</code> link.
            Property lookups walk this chain until they find the value or hit <code className="text-yellow-400">null</code>.
          </p>
        </div>

        {/* Demo 1: Prototype Chain Visual Walker */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-1">Demo 1 — Prototype Chain Lookup</h2>
          <p className="text-slate-400 text-xs mb-4">Step through how JS finds <code>rex.bark()</code> up the chain.</p>

          <div className="flex flex-wrap gap-2 mb-6">
            {lookupSteps.map((step, i) => (
              <div
                key={i}
                onClick={() => setLookupStep(i)}
                className={`cursor-pointer rounded-lg border px-3 py-2 text-xs transition-all ${
                  i === lookupStep
                    ? "border-yellow-400 bg-yellow-400/10 text-yellow-400"
                    : i < lookupStep
                    ? "border-slate-600 bg-slate-700 text-slate-400"
                    : "border-slate-700 bg-slate-900 text-slate-500"
                }`}
              >
                {step.obj}
              </div>
            ))}
          </div>

          <div className="bg-slate-900 rounded-lg p-4 text-sm">
            <p className="text-white font-semibold mb-1">{lookupSteps[lookupStep].label}</p>
            <p className={`text-xs ${lookupSteps[lookupStep].found ? "text-green-400" : "text-slate-400"}`}>
              {lookupSteps[lookupStep].note}
            </p>
          </div>

          <div className="flex gap-2 mt-4">
            <button
              onClick={() => setLookupStep((s) => Math.max(0, s - 1))}
              disabled={lookupStep === 0}
              className="bg-slate-700 text-white text-xs px-3 py-1 rounded disabled:opacity-30 hover:bg-slate-600"
            >
              ← Prev
            </button>
            <button
              onClick={() => setLookupStep((s) => Math.min(lookupSteps.length - 1, s + 1))}
              disabled={lookupStep === lookupSteps.length - 1}
              className="bg-yellow-400 text-slate-900 text-xs px-3 py-1 rounded font-semibold hover:bg-yellow-300"
            >
              Next →
            </button>
          </div>
        </div>

        {/* Demo 2: Object.create Inheritance */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-1">Demo 2 — Object.create Inheritance</h2>
          <p className="text-slate-400 text-xs mb-4">
            Run the demo to see rex inherit from dog and animal via the prototype chain.
          </p>
          <button onClick={runInheritDemo} className="bg-yellow-400 text-slate-900 text-xs px-4 py-2 rounded font-semibold hover:bg-yellow-300 mb-4">
            Run Inheritance Demo
          </button>
          {inheritResult && (
            <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{inheritResult}</pre>
          )}
        </div>

        {/* Demo 3: Prototype Chain Diagram */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-1">Demo 3 — Chain Diagram</h2>
          <button onClick={() => setShowChain(!showChain)} className="bg-slate-600 text-white text-xs px-4 py-2 rounded hover:bg-slate-500 mb-4">
            {showChain ? "Hide" : "Show"} Chain Diagram
          </button>
          {showChain && (
            <div className="space-y-1 text-xs">
              {[
                { label: "rex", props: "{ name: 'Rex' }", color: "text-yellow-400" },
                { label: "dog (rex.__proto__)", props: "{ bark: fn }", color: "text-blue-400" },
                { label: "animal (dog.__proto__)", props: "{ breathe: fn }", color: "text-green-400" },
                { label: "Object.prototype", props: "{ toString, hasOwnProperty, ... }", color: "text-purple-400" },
                { label: "null", props: "— end of chain", color: "text-slate-500" },
              ].map((item, i, arr) => (
                <div key={i}>
                  <div className={`bg-slate-900 rounded p-2 ${item.color}`}>
                    <span className="font-semibold">{item.label}</span>
                    <span className="text-slate-400 ml-2">{item.props}</span>
                  </div>
                  {i < arr.length - 1 && <div className="text-slate-600 pl-4">↑ __proto__</div>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Code Snippets */}
        <div className="space-y-4">
          <h2 className="text-white font-semibold">Code Snippets</h2>
          <div>
            <p className="text-slate-400 text-xs mb-2">Prototype Chain Lookup</p>
            <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{chainSnippet}</pre>
          </div>
          <div>
            <p className="text-slate-400 text-xs mb-2">hasOwnProperty</p>
            <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{hasOwnSnippet}</pre>
          </div>
          <div>
            <p className="text-slate-400 text-xs mb-2">Prototype Method Sharing</p>
            <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{sharingSnippet}</pre>
          </div>
          <div>
            <p className="text-slate-400 text-xs mb-2">Object.create</p>
            <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{createSnippet}</pre>
          </div>
        </div>

        {/* Interview Tips */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-3">Interview Tips</h2>
          <ul className="space-y-2 text-sm text-slate-300">
            <li className="flex gap-2"><span className="text-yellow-400">▸</span>Explain the difference between <code className="text-green-400">__proto__</code> (deprecated accessor) and <code className="text-green-400">[[Prototype]]</code> (internal slot).</li>
            <li className="flex gap-2"><span className="text-yellow-400">▸</span>Know that <code className="text-green-400">class</code> syntax still uses prototypes under the hood — verify with <code>Animal.prototype</code>.</li>
            <li className="flex gap-2"><span className="text-yellow-400">▸</span>Use <code className="text-green-400">Object.getPrototypeOf(obj)</code> instead of <code>obj.__proto__</code> in production code.</li>
            <li className="flex gap-2"><span className="text-yellow-400">▸</span>Be able to explain why putting methods on the prototype is memory-efficient vs. defining them in the constructor.</li>
          </ul>
        </div>

        <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
          <span className="text-yellow-400 font-semibold">Key point:</span> Every object has a <code className="text-green-400">[[Prototype]]</code>. Property lookup travels up the chain until <code className="text-green-400">null</code>. This is how JS inheritance works under the hood — even classes use prototypes.
        </div>
      </div>
    </div>
  );
}
