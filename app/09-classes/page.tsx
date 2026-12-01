"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

const classSnippet = `class Animal {
  #name; // private field (ES2022)

  constructor(name, sound) {
    this.#name = name;
    this.sound = sound;
  }

  // getter
  get name() { return this.#name; }

  // setter
  set name(val) {
    if (typeof val !== "string") throw new Error("Name must be string");
    this.#name = val;
  }

  speak() {
    return \`\${this.#name} says \${this.sound}!\`;
  }

  static create(name, sound) {
    return new Animal(name, sound);
  }
}`;

const extendsSnippet = `class Dog extends Animal {
  #tricks = []; // private — each instance gets its own

  constructor(name) {
    super(name, "Woof"); // must call super() before using this
    this.type = "dog";
  }

  learn(trick) {
    this.#tricks.push(trick);
  }

  showTricks() {
    return this.#tricks.length
      ? \`Knows: \${this.#tricks.join(", ")}\`
      : "No tricks yet";
  }

  // override parent method
  speak() {
    return super.speak() + " 🐾";
  }
}`;

const staticSnippet = `class MathUtils {
  static PI = 3.14159;

  static circleArea(r) {
    return MathUtils.PI * r * r;
  }

  static add(a, b) { return a + b; }
}

// Call without instantiating
MathUtils.circleArea(5); // 78.53...
MathUtils.add(2, 3);     // 5

// Static fields belong to the CLASS, not instances
const m = new MathUtils();
m.PI;         // undefined
m.circleArea; // undefined`;

const privateSnippet = `class BankAccount {
  #balance = 0; // private — cannot access from outside

  deposit(amount) { this.#balance += amount; }
  withdraw(amount) {
    if (amount > this.#balance) throw new Error("Insufficient funds");
    this.#balance -= amount;
  }

  get balance() { return this.#balance; }
}

const acc = new BankAccount();
acc.deposit(100);
acc.balance;    // 100 ✅
acc.#balance;   // SyntaxError ❌ — truly private!`;

export default function ClassesPage() {
  const [animalName, setAnimalName] = useState("Lion");
  const [animalSound, setAnimalSound] = useState("Roar");
  const [speakResult, setSpeakResult] = useState("");
  const [dogName, setDogName] = useState("Rex");
  const [trickInput, setTrickInput] = useState("");
  const [tricks, setTricks] = useState<string[]>([]);
  const [dogSpeakResult, setDogSpeakResult] = useState("");
  const [privateMsg, setPrivateMsg] = useState("");
  const [balance, setBalance] = useState(0);
  const [bankInput, setBankInput] = useState("50");
  const [circleR, setCircleR] = useState("5");

  function runAnimalSpeak() {
    if (!animalName.trim() || !animalSound.trim()) return;
    setSpeakResult(`${animalName} says ${animalSound}!`);
  }

  function addTrick() {
    if (!trickInput.trim()) return;
    setTricks((t) => [...t, trickInput.trim()]);
    setTrickInput("");
  }

  function runDogSpeak() {
    setDogSpeakResult(`${dogName} says Woof! 🐾`);
  }

  function tryPrivate() {
    setPrivateMsg("SyntaxError: Private field '#balance' must be declared in an enclosing class — truly inaccessible from outside!");
  }

  function deposit() {
    const amt = parseFloat(bankInput);
    if (!isNaN(amt) && amt > 0) setBalance((b) => b + amt);
  }

  function withdraw() {
    const amt = parseFloat(bankInput);
    if (!isNaN(amt) && amt > 0 && amt <= balance) setBalance((b) => b - amt);
    else setPrivateMsg(`Cannot withdraw $${bankInput} — insufficient funds or invalid amount`);
  }

  const area = (() => {
    const r = parseFloat(circleR);
    return isNaN(r) ? "—" : (3.14159 * r * r).toFixed(2);
  })();

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-mono">
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-10">
        <Link href="/" className="text-yellow-400 text-sm hover:underline">← Back</Link>

        <div>
          <h1 className="text-3xl font-bold text-white mb-2">09 — Classes</h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            ES6 classes are syntactic sugar over prototypes. They provide a cleaner syntax for constructor functions,
            inheritance, static methods, and private fields — but the prototype chain is still what makes it work.
          </p>
        </div>

        {/* Demo 1: Animal class */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-1">Demo 1 — Animal Class (constructor + getter)</h2>
          <p className="text-slate-400 text-xs mb-4">Create an Animal instance and call speak().</p>
          <div className="flex flex-wrap gap-3 mb-4">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Name</label>
              <input value={animalName} onChange={(e) => setAnimalName(e.target.value)} className="bg-slate-700 text-slate-200 text-xs px-2 py-1 rounded border border-slate-600 focus:outline-none focus:border-yellow-400 w-28" />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Sound</label>
              <input value={animalSound} onChange={(e) => setAnimalSound(e.target.value)} className="bg-slate-700 text-slate-200 text-xs px-2 py-1 rounded border border-slate-600 focus:outline-none focus:border-yellow-400 w-28" />
            </div>
            <div className="flex items-end">
              <button onClick={runAnimalSpeak} className="bg-yellow-400 text-slate-900 text-xs px-4 py-1 rounded font-semibold hover:bg-yellow-300">speak()</button>
            </div>
          </div>
          {speakResult && <div className="bg-slate-900 rounded p-3 text-green-400 text-sm">{speakResult}</div>}
        </div>

        {/* Demo 2: Dog extends Animal */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-1">Demo 2 — Dog extends Animal (inheritance + super)</h2>
          <p className="text-slate-400 text-xs mb-4">Dog calls super("Woof") and adds its own learn() method.</p>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Dog name</label>
              <input value={dogName} onChange={(e) => setDogName(e.target.value)} className="bg-slate-700 text-slate-200 text-xs px-2 py-1 rounded border border-slate-600 focus:outline-none focus:border-yellow-400 w-full mb-2" />
              <div className="flex gap-2">
                <input value={trickInput} onChange={(e) => setTrickInput(e.target.value)} placeholder="trick name" className="bg-slate-700 text-slate-200 text-xs px-2 py-1 rounded border border-slate-600 focus:outline-none focus:border-yellow-400 flex-1" />
                <button onClick={addTrick} className="bg-blue-500 text-white text-xs px-3 py-1 rounded hover:bg-blue-400">Learn</button>
              </div>
            </div>
            <div>
              <p className="text-xs text-slate-400 mb-1">Tricks learned:</p>
              <div className="bg-slate-900 rounded p-2 min-h-[40px] text-xs text-purple-400 mb-2">
                {tricks.length ? tricks.join(", ") : "none yet"}
              </div>
              <button onClick={runDogSpeak} className="bg-yellow-400 text-slate-900 text-xs px-3 py-1 rounded font-semibold hover:bg-yellow-300">speak()</button>
              {dogSpeakResult && <p className="text-green-400 text-xs mt-2">{dogSpeakResult}</p>}
            </div>
          </div>
        </div>

        {/* Demo 3: Static + Private */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-1">Demo 3 — Static methods &amp; Private fields</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <p className="text-slate-400 text-xs mb-2">Static: MathUtils.circleArea(r)</p>
              <div className="flex gap-2 mb-2">
                <input value={circleR} onChange={(e) => setCircleR(e.target.value)} type="number" className="bg-slate-700 text-slate-200 text-xs px-2 py-1 rounded border border-slate-600 focus:outline-none focus:border-yellow-400 w-20" />
                <span className="text-slate-400 text-xs self-center">radius</span>
              </div>
              <div className="bg-slate-900 rounded p-2 text-xs text-green-400">Area = {area}</div>
            </div>
            <div>
              <p className="text-slate-400 text-xs mb-2">BankAccount — private #balance</p>
              <div className="flex gap-2 mb-2">
                <input value={bankInput} onChange={(e) => setBankInput(e.target.value)} type="number" className="bg-slate-700 text-slate-200 text-xs px-2 py-1 rounded border border-slate-600 focus:outline-none focus:border-yellow-400 w-20" />
                <button onClick={deposit} className="bg-green-600 text-white text-xs px-2 py-1 rounded hover:bg-green-500">Deposit</button>
                <button onClick={withdraw} className="bg-red-600 text-white text-xs px-2 py-1 rounded hover:bg-red-500">Withdraw</button>
              </div>
              <div className="bg-slate-900 rounded p-2 text-xs text-yellow-400 mb-2">Balance: ${balance}</div>
              <button onClick={tryPrivate} className="bg-slate-600 text-white text-xs px-3 py-1 rounded hover:bg-slate-500">Try acc.#balance</button>
              {privateMsg && <p className="text-red-400 text-xs mt-2">{privateMsg}</p>}
            </div>
          </div>
        </div>

        {/* Code Snippets */}
        <div className="space-y-4">
          <h2 className="text-white font-semibold">Code Snippets</h2>
          <div>
            <p className="text-slate-400 text-xs mb-2">Class with Constructor, Private Fields, Getter/Setter</p>
            <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{classSnippet}</pre>
          </div>
          <div>
            <p className="text-slate-400 text-xs mb-2">extends + super</p>
            <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{extendsSnippet}</pre>
          </div>
          <div>
            <p className="text-slate-400 text-xs mb-2">Static Methods &amp; Properties</p>
            <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{staticSnippet}</pre>
          </div>
          <div>
            <p className="text-slate-400 text-xs mb-2">Private Fields (#)</p>
            <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{privateSnippet}</pre>
          </div>
        </div>

        {/* Interview Tips */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-yellow-400 font-semibold mb-3">Interview Tips</h2>
          <ul className="space-y-2 text-sm text-slate-300">
            <li className="flex gap-2"><span className="text-yellow-400">▸</span><code className="text-green-400">super()</code> must be called before <code className="text-green-400">this</code> in a subclass constructor — otherwise ReferenceError.</li>
            <li className="flex gap-2"><span className="text-yellow-400">▸</span>Static methods are on the class itself, not on instances. Good for utility/factory functions.</li>
            <li className="flex gap-2"><span className="text-yellow-400">▸</span>Private fields with <code className="text-green-400">#</code> are enforced at the language level — not just convention like <code>_private</code>.</li>
            <li className="flex gap-2"><span className="text-yellow-400">▸</span>Classes are NOT hoisted in the same way as function declarations — accessing before declaration throws ReferenceError.</li>
          </ul>
        </div>

        <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
          <span className="text-yellow-400 font-semibold">Key point:</span> Classes are syntactic sugar over prototypes. <code className="text-green-400">extends</code> sets up the prototype chain. <code className="text-green-400">super()</code> must be called in a subclass constructor before accessing <code className="text-green-400">this</code>.
        </div>
      </div>
    </div>
  );
}
