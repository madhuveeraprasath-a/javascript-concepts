"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";

export default function DesignPatternsPage() {
  // Observer/PubSub state
  const [subscribers, setSubscribers] = useState<string[]>([]);
  const [eventLog, setEventLog] = useState<string[]>([]);
  const [eventName, setEventName] = useState<string>("click");
  const [eventData, setEventData] = useState<string>("button-1");
  const [subName, setSubName] = useState<string>("ComponentA");

  // Factory state
  const [factoryLog, setFactoryLog] = useState<string[]>([]);
  const [animalType, setAnimalType] = useState<string>("dog");

  // Singleton state
  const [singletonLog, setSingletonLog] = useState<string[]>([]);

  // Module pattern state
  const [moduleLog, setModuleLog] = useState<string[]>([]);

  // PubSub implementation ref
  const pubsub = useRef<Map<string, Array<{ name: string; id: number }>>>(new Map());
  const subIdCounter = useRef(0);

  function addSubscriber() {
    if (!subName.trim()) return;
    const id = ++subIdCounter.current;
    if (!pubsub.current.has(eventName)) {
      pubsub.current.set(eventName, []);
    }
    pubsub.current.get(eventName)!.push({ name: subName, id });
    setSubscribers(prev => [...prev, `${subName} → "${eventName}" (id:${id})`]);
    setEventLog(prev => [...prev, `✓ ${subName} subscribed to "${eventName}"`]);
  }

  function publishEvent() {
    const subs = pubsub.current.get(eventName) || [];
    if (subs.length === 0) {
      setEventLog(prev => [...prev, `  No subscribers for "${eventName}" — event dropped`]);
      return;
    }
    setEventLog(prev => [
      ...prev,
      `→ PUBLISH "${eventName}" with data: "${eventData}"`,
      ...subs.map(s => `  ✓ ${s.name} received: { event: "${eventName}", data: "${eventData}" }`),
    ]);
  }

  function clearPubSub() {
    pubsub.current = new Map();
    setSubscribers([]);
    setEventLog([]);
    subIdCounter.current = 0;
  }

  function runFactoryDemo() {
    const logs: string[] = [];

    function animalFactory(type: string) {
      const animals: Record<string, { sound: string; legs: number; habitat: string }> = {
        dog: { sound: "Woof", legs: 4, habitat: "domestic" },
        cat: { sound: "Meow", legs: 4, habitat: "domestic" },
        eagle: { sound: "Screech", legs: 2, habitat: "sky" },
        fish: { sound: "...", legs: 0, habitat: "water" },
      };
      const base = animals[type] || { sound: "???", legs: "?", habitat: "unknown" };
      return {
        type,
        ...base,
        speak() { return `${type} says "${base.sound}"`; },
        describe() { return `${type}: ${base.legs} legs, lives in ${base.habitat}`; },
      };
    }

    const selectedAnimal = animalFactory(animalType);
    logs.push(`animalFactory("${animalType}") created:`);
    logs.push(`  .speak()    → "${selectedAnimal.speak()}"`);
    logs.push(`  .describe() → "${selectedAnimal.describe()}"`);
    logs.push(`  .legs       → ${selectedAnimal.legs}`);
    logs.push(`  .habitat    → "${selectedAnimal.habitat}"`);
    logs.push(``);
    logs.push(`All animals from same factory:`);
    ["dog", "cat", "eagle", "fish"].forEach(t => {
      logs.push(`  ${animalFactory(t).speak()}`);
    });
    setFactoryLog(logs);
  }

  function runSingletonDemo() {
    const logs: string[] = [];

    class DatabaseConnection {
      private static instance: DatabaseConnection | null = null;
      private connectionCount: number;
      private id: string;

      private constructor() {
        this.connectionCount = 0;
        this.id = Math.random().toString(36).slice(2, 8);
      }

      static getInstance(): DatabaseConnection {
        if (!DatabaseConnection.instance) {
          DatabaseConnection.instance = new DatabaseConnection();
        }
        return DatabaseConnection.instance;
      }

      query(sql: string) {
        this.connectionCount++;
        return `[${this.id}] Query #${this.connectionCount}: ${sql}`;
      }
    }

    // Reset singleton for demo
    // @ts-expect-error demo reset
    DatabaseConnection.instance = null;

    const db1 = DatabaseConnection.getInstance();
    const db2 = DatabaseConnection.getInstance();
    const db3 = DatabaseConnection.getInstance();

    logs.push(`db1 === db2: ${db1 === db2} ← same instance!`);
    logs.push(`db1 === db3: ${db1 === db3} ← same instance!`);
    logs.push(``);
    logs.push(db1.query("SELECT * FROM users"));
    logs.push(db2.query("SELECT * FROM products"));  // shares state
    logs.push(db3.query("INSERT INTO logs ..."));
    logs.push(`\nAll queries share connection id: "${db1.query("PING").split("]")[0].slice(1)}"`);
    setSingletonLog(logs);
  }

  function runModuleDemo() {
    const logs: string[] = [];

    // Module pattern with IIFE and private state
    const counter = (() => {
      let count = 0; // private
      const history: number[] = []; // private

      return {
        increment() { count++; history.push(count); return count; },
        decrement() { count--; history.push(count); return count; },
        reset() { count = 0; history.push(0); },
        getCount() { return count; },
        getHistory() { return [...history]; }, // return copy
      };
    })();

    logs.push(`counter.getCount() = ${counter.getCount()} (initial)`);
    logs.push(`counter.increment() = ${counter.increment()}`);
    logs.push(`counter.increment() = ${counter.increment()}`);
    logs.push(`counter.increment() = ${counter.increment()}`);
    logs.push(`counter.decrement() = ${counter.decrement()}`);
    logs.push(`counter.getCount() = ${counter.getCount()}`);
    logs.push(`counter.getHistory() = [${counter.getHistory().join(", ")}]`);
    logs.push(``);
    logs.push(`counter.count = ${(counter as Record<string, unknown>).count} ← undefined! private`);
    logs.push(`counter.history = ${(counter as Record<string, unknown>).history} ← undefined! private`);
    setModuleLog(logs);
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 max-w-4xl mx-auto">
      <Link href="/" className="text-yellow-400 text-sm hover:underline">← Back</Link>

      <h1 className="text-3xl font-bold mt-4 mb-2 text-yellow-400">Design Patterns</h1>
      <p className="text-slate-400 mb-8 text-sm">
        Singleton, Observer/PubSub, Factory, Module — reusable solutions to recurring JavaScript architecture problems.
      </p>

      {/* Demo 1: Observer/PubSub */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 1: Observer / PubSub</h2>
        <p className="text-slate-400 text-sm mb-4">
          Subscribe components to events, then publish to notify all subscribers. Fully decoupled.
        </p>
        <div className="flex flex-wrap gap-3 mb-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Subscriber name</label>
            <input
              value={subName}
              onChange={e => setSubName(e.target.value)}
              className="bg-slate-900 border border-slate-600 text-slate-100 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-yellow-400"
              placeholder="ComponentA"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Event name</label>
            <input
              value={eventName}
              onChange={e => setEventName(e.target.value)}
              className="bg-slate-900 border border-slate-600 text-slate-100 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-yellow-400"
              placeholder="click"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Event data (for publish)</label>
            <input
              value={eventData}
              onChange={e => setEventData(e.target.value)}
              className="bg-slate-900 border border-slate-600 text-slate-100 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-yellow-400"
              placeholder="button-1"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2 mb-4">
          <button onClick={addSubscriber} className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm">
            Subscribe
          </button>
          <button onClick={publishEvent} className="bg-slate-600 text-slate-100 font-semibold px-4 py-2 rounded-lg hover:bg-slate-500 transition text-sm border border-slate-500">
            Publish Event
          </button>
          <button onClick={clearPubSub} className="bg-slate-700 text-slate-400 font-semibold px-4 py-2 rounded-lg hover:bg-slate-600 transition text-sm text-xs">
            Clear All
          </button>
        </div>
        {subscribers.length > 0 && (
          <div className="mb-3">
            <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Active Subscriptions</p>
            {subscribers.map((s, i) => (
              <p key={i} className="text-xs font-mono text-green-400">{s}</p>
            ))}
          </div>
        )}
        {eventLog.length > 0 && (
          <div className="bg-slate-900 rounded-lg p-3 max-h-40 overflow-y-auto">
            {eventLog.map((line, i) => (
              <p key={i} className={`text-xs font-mono ${line.startsWith("→") ? "text-yellow-400" : line.startsWith("  ✓") ? "text-green-400" : line.startsWith("  No") ? "text-red-400" : "text-slate-400"}`}>
                {line || " "}
              </p>
            ))}
          </div>
        )}
      </section>

      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — Singleton & Observer/EventEmitter</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`// Singleton Pattern
class DatabaseConnection {
  static instance = null;

  constructor() {
    if (DatabaseConnection.instance) {
      return DatabaseConnection.instance;  // return existing
    }
    this.id = Math.random().toString(36);
    DatabaseConnection.instance = this;
  }
}

const db1 = new DatabaseConnection();
const db2 = new DatabaseConnection();
db1 === db2;  // true — same instance

// Observer / EventEmitter
class EventEmitter {
  constructor() { this.events = {}; }

  on(event, listener) {
    (this.events[event] ??= []).push(listener);
    return () => this.off(event, listener);  // returns unsubscribe
  }

  off(event, listener) {
    this.events[event] = this.events[event]?.filter(l => l !== listener);
  }

  emit(event, data) {
    this.events[event]?.forEach(listener => listener(data));
  }
}

const emitter = new EventEmitter();
const unsub = emitter.on("data", payload => console.log(payload));
emitter.emit("data", { id: 1 });  // triggers listener
unsub();  // unsubscribe cleanly`}</pre>
      </div>

      {/* Demo 2: Factory */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 2: Factory Pattern</h2>
        <p className="text-slate-400 text-sm mb-4">
          Create objects without using <code className="text-yellow-300">new</code> directly. The factory decides what type to build.
        </p>
        <div className="flex gap-3 items-end mb-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Animal type</label>
            <select
              value={animalType}
              onChange={e => setAnimalType(e.target.value)}
              className="bg-slate-900 border border-slate-600 text-slate-100 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-yellow-400"
            >
              {["dog", "cat", "eagle", "fish"].map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <button onClick={runFactoryDemo} className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm">
            Create Animal
          </button>
        </div>
        {factoryLog.length > 0 && (
          <div className="space-y-1">
            {factoryLog.map((line, i) => (
              <p key={i} className="text-sm font-mono text-slate-300">{line || " "}</p>
            ))}
          </div>
        )}
      </section>

      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — Factory Function & Module Pattern (IIFE)</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`// Factory function — no 'new' needed
function createAnimal(type) {
  const config = {
    dog:   { sound: "Woof", legs: 4 },
    cat:   { sound: "Meow", legs: 4 },
    eagle: { sound: "Screech", legs: 2 },
  };
  return {
    type,
    ...config[type],
    speak() { return \`\${type} says "\${config[type].sound}"\`; }
  };
}

const dog = createAnimal("dog");
dog.speak();  // "dog says "Woof""

// Module Pattern — IIFE with private state
const counter = (() => {
  let count = 0;              // private — not accessible outside

  return {
    increment() { return ++count; },
    decrement() { return --count; },
    getCount()  { return count;   },
  };
})();  // immediately invoked!

counter.increment();  // 1
counter.increment();  // 2
counter.count;        // undefined ← private!`}</pre>
      </div>

      {/* Demo 3: Singleton */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 3: Singleton — Shared State</h2>
        <p className="text-slate-400 text-sm mb-4">
          Every call to getInstance() returns the exact same object. All shared state accumulates in one place.
        </p>
        <div className="flex flex-wrap gap-2 mb-4">
          <button onClick={runSingletonDemo} className="bg-yellow-400 text-slate-900 font-semibold px-4 py-2 rounded-lg hover:bg-yellow-300 transition text-sm">
            Run Singleton Demo
          </button>
          <button onClick={runModuleDemo} className="bg-slate-600 text-slate-100 font-semibold px-4 py-2 rounded-lg hover:bg-slate-500 transition text-sm border border-slate-500">
            Run Module Pattern Demo
          </button>
        </div>
        {singletonLog.length > 0 && (
          <div className="mb-4">
            <p className="text-xs text-slate-500 uppercase tracking-wide mb-2">Singleton</p>
            <div className="space-y-1">
              {singletonLog.map((line, i) => (
                <p key={i} className="text-sm font-mono text-slate-300">{line || " "}</p>
              ))}
            </div>
          </div>
        )}
        {moduleLog.length > 0 && (
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wide mb-2">Module Pattern</p>
            <div className="space-y-1">
              {moduleLog.map((line, i) => (
                <p key={i} className={`text-sm font-mono ${line.includes("undefined") ? "text-red-400" : "text-slate-300"}`}>{line || " "}</p>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Interview Tips */}
      <section className="mb-6">
        <h2 className="text-lg font-semibold mb-3 text-yellow-400">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside">
          <li>Module pattern is JS's answer to encapsulation before ES6 classes — closures create private scope.</li>
          <li>Observer decouples producer from consumer — neither knows about the other, only the event bus.</li>
          <li>Singleton is global state — be cautious. Makes unit testing hard (shared mutable state between tests).</li>
          <li>Factory vs Constructor: factories are more flexible — they can return different types, cached instances, or proxies.</li>
          <li>React's Context API is essentially the Observer pattern. Redux is a Singleton store.</li>
        </ul>
      </section>

      <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-yellow-400 font-semibold">Key point:</span>{" "}
        <span className="text-slate-300">
          Design patterns are reusable solutions to common problems. Module pattern = encapsulation. Observer = decoupled event handling. Singleton = one instance. Factory = object creation without <code className="text-yellow-300">new</code>.
        </span>
      </div>
    </div>
  );
}
