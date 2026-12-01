"use client";
import { useState, useRef } from "react";
import Link from "next/link";

export default function EventDelegationPage() {
  // Demo 1: Without delegation
  const [noDelegItems, setNoDelegItems] = useState<string[]>(["Item Alpha", "Item Beta", "Item Gamma"]);
  const [noDelegLog, setNoDelegLog] = useState<string[]>([]);
  const [noDelegInput, setNoDelegInput] = useState("");
  // Track which indices had listeners attached at creation time
  const noDelegListenerCount = useRef(3);

  // Demo 2: With delegation
  const [delegItems, setDelegItems] = useState<string[]>(["Item Alpha", "Item Beta", "Item Gamma"]);
  const [delegLog, setDelegLog] = useState<string[]>([]);
  const [delegInput, setDelegInput] = useState("");

  // Demo 3: Bubbling
  const [bubbleLog, setBubbleLog] = useState<string[]>([]);

  // Demo 4: stopPropagation
  const [stopLog, setStopLog] = useState<string[]>([]);

  // ── Demo 1 handlers ──
  function handleNoDelegClick(item: string, hasListener: boolean) {
    if (hasListener) {
      setNoDelegLog(prev => [...prev, `✓ Listener on "${item}" fired`]);
    }
  }

  function addNoDelegItem() {
    const name = noDelegInput.trim() || `Dynamic Item ${noDelegItems.length + 1}`;
    setNoDelegItems(prev => [...prev, name]);
    setNoDelegLog(prev => [
      ...prev,
      `➕ "${name}" added — but it has NO listener attached (was added after setup)`,
    ]);
    setNoDelegInput("");
  }

  // ── Demo 2 handlers ──
  function handleDelegParentClick(e: React.MouseEvent<HTMLUListElement>) {
    const target = e.target as HTMLElement;
    if (target.tagName === "LI") {
      setDelegLog(prev => [
        ...prev,
        `🎯 Parent <ul> caught click via event.target = <li>"${target.textContent}"`,
      ]);
    }
  }

  function addDelegItem() {
    const name = delegInput.trim() || `Dynamic Item ${delegItems.length + 1}`;
    setDelegItems(prev => [...prev, name]);
    setDelegLog(prev => [
      ...prev,
      `➕ "${name}" added — parent listener covers it automatically ✓`,
    ]);
    setDelegInput("");
  }

  // ── Demo 3: Bubbling — handlers from child → parent → grandparent ──
  function handleChild(e: React.MouseEvent) {
    setBubbleLog(prev => [
      ...prev,
      "1️⃣  child <div> handler fires (this is event.target)",
      "   ↑ event bubbles up...",
    ]);
  }
  function handleParent(e: React.MouseEvent) {
    setBubbleLog(prev => [...prev, "2️⃣  parent <div> handler fires"]);
  }
  function handleGrandparent(e: React.MouseEvent) {
    setBubbleLog(prev => [...prev, "3️⃣  grandparent <div> handler fires"]);
  }

  // ── Demo 4: stopPropagation ──
  function handleCard() {
    setStopLog(prev => [...prev, "🃏 Card clicked — card handler fired"]);
  }
  function handleActionBtn(e: React.MouseEvent) {
    e.stopPropagation();
    setStopLog(prev => [
      ...prev,
      "🔘 Button clicked — stopPropagation() called → card handler NOT fired",
    ]);
  }

  const originalListenerCount = 3; // first 3 items had listeners at mount

  return (
    <main className="min-h-screen bg-slate-800 text-white px-4 py-10 max-w-4xl mx-auto">
      <Link href="/" className="text-yellow-400 text-sm hover:underline">← Back</Link>

      <div className="mt-6 mb-10">
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-3xl font-bold">🎯 Event Delegation</h1>
          <span className="text-xs bg-yellow-400 text-slate-900 font-semibold px-2 py-0.5 rounded-full">Advanced</span>
        </div>
        <p className="text-slate-400 text-base">
          Instead of attaching a listener to every child element, attach ONE listener to a parent and use{" "}
          <code className="text-yellow-400">event.target</code> to identify which child triggered the event.
          Leverages the DOM's natural event bubbling mechanism.
        </p>
      </div>

      {/* ── Demo 1: Without Delegation ── */}
      <section className="mb-10 bg-slate-700 rounded-2xl p-6">
        <h2 className="text-xl font-semibold mb-1">Demo 1 — Without Delegation (the problem)</h2>
        <p className="text-slate-400 text-sm mb-4">
          Each <code className="text-yellow-400">&lt;li&gt;</code> gets its own click listener at creation time.
          Add a new item — it arrives with <span className="text-red-400 font-semibold">no listener</span> and
          won't respond to clicks because setup already ran.
        </p>

        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto mb-5">{`// Attach individual listeners at setup time
document.querySelectorAll('li').forEach(li => {
  li.addEventListener('click', () => {
    console.log('clicked:', li.textContent);
  });
});

// Later, a new item is added dynamically:
const newLi = document.createElement('li');
newLi.textContent = 'New Item';
list.appendChild(newLi);
// ↑ Missed the forEach — clicking it does nothing!`}</pre>

        <ul className="space-y-2 mb-4">
          {noDelegItems.map((item, i) => {
            const hasListener = i < originalListenerCount;
            return (
              <li
                key={i}
                onClick={() => handleNoDelegClick(item, hasListener)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-between ${
                  hasListener
                    ? "bg-slate-600 hover:bg-slate-500 cursor-pointer"
                    : "bg-slate-900 text-slate-500 cursor-not-allowed"
                }`}
              >
                <span>{item}</span>
                {hasListener
                  ? <span className="text-xs text-green-400">has listener</span>
                  : <span className="text-xs text-red-400">no listener — won't respond</span>
                }
              </li>
            );
          })}
        </ul>

        <div className="flex gap-2 mb-4">
          <input
            value={noDelegInput}
            onChange={e => setNoDelegInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && addNoDelegItem()}
            placeholder="New item name…"
            className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-red-400"
          />
          <button
            onClick={addNoDelegItem}
            className="bg-red-500 hover:bg-red-400 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
          >
            Add (no listener)
          </button>
        </div>

        <div className="bg-slate-900 rounded-lg p-3 min-h-[72px] font-mono text-xs space-y-0.5">
          {noDelegLog.length === 0
            ? <span className="text-slate-500">Click list items to see output…</span>
            : noDelegLog.map((l, i) => (
                <div key={i} className={l.includes("NO") || l.includes("no listener") ? "text-red-400" : "text-green-400"}>{l}</div>
              ))
          }
        </div>
        <button onClick={() => setNoDelegLog([])} className="mt-2 text-xs text-slate-500 hover:text-slate-300 transition-colors">Clear log</button>
      </section>

      {/* ── Demo 2: With Delegation ── */}
      <section className="mb-10 bg-slate-700 rounded-2xl p-6">
        <h2 className="text-xl font-semibold mb-1">Demo 2 — With Delegation (the solution)</h2>
        <p className="text-slate-400 text-sm mb-4">
          ONE listener lives on the <code className="text-yellow-400">&lt;ul&gt;</code> parent.
          Add any item — it responds immediately. Bubbling carries the click event up to the parent automatically.
        </p>

        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto mb-5">{`// ONE listener on the parent — handles ALL children
document.querySelector('ul').addEventListener('click', (e) => {
  if (e.target.tagName === 'LI') {
    console.log('clicked:', e.target.textContent);
    // e.target     → the <li> that was clicked
    // e.currentTarget → the <ul> with the listener
  }
});

// Dynamically added items work automatically
const newLi = document.createElement('li');
newLi.textContent = 'New Item';
list.appendChild(newLi); // ← click bubbles to parent ✓`}</pre>

        <ul
          onClick={handleDelegParentClick}
          className="space-y-2 mb-4 cursor-pointer"
        >
          {delegItems.map((item, i) => (
            <li
              key={i}
              className="px-4 py-2 bg-slate-600 hover:bg-slate-500 rounded-lg text-sm font-medium transition-colors flex items-center justify-between"
            >
              <span>{item}</span>
              <span className="text-xs text-yellow-400">click me</span>
            </li>
          ))}
        </ul>

        <div className="flex gap-2 mb-4">
          <input
            value={delegInput}
            onChange={e => setDelegInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && addDelegItem()}
            placeholder="New item name…"
            className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-yellow-400"
          />
          <button
            onClick={addDelegItem}
            className="bg-yellow-400 hover:bg-yellow-300 text-slate-900 text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
          >
            Add item
          </button>
        </div>

        <div className="bg-slate-900 rounded-lg p-3 min-h-[72px] font-mono text-xs space-y-0.5">
          {delegLog.length === 0
            ? <span className="text-slate-500">Click list items (or add new ones)…</span>
            : delegLog.map((l, i) => (
                <div key={i} className={l.includes("automatically") ? "text-yellow-400" : "text-green-400"}>{l}</div>
              ))
          }
        </div>
        <button onClick={() => setDelegLog([])} className="mt-2 text-xs text-slate-500 hover:text-slate-300 transition-colors">Clear log</button>
      </section>

      {/* ── Demo 3: Bubbling Visualization ── */}
      <section className="mb-10 bg-slate-700 rounded-2xl p-6">
        <h2 className="text-xl font-semibold mb-1">Demo 3 — Event Bubbling Visualization</h2>
        <p className="text-slate-400 text-sm mb-4">
          Click the innermost box. The event fires on the child first, then bubbles up through parent, then
          grandparent — this is how delegation works.
        </p>

        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto mb-5">{`grandparent.addEventListener('click', () => console.log('3 grandparent'));
parent.addEventListener('click',      () => console.log('2 parent'));
child.addEventListener('click',       () => console.log('1 child'));

// Click the child → console prints:
// 1 child  (event.target, fires first)
// 2 parent (bubble up)
// 3 grandparent (bubble up again)`}</pre>

        <div
          onClick={handleGrandparent}
          className="relative bg-blue-950 border-2 border-blue-500 rounded-xl p-6 select-none cursor-pointer"
        >
          <span className="absolute top-2 left-3 text-xs text-blue-400 font-mono">grandparent &lt;div&gt;</span>
          <div
            onClick={handleParent}
            className="bg-purple-950 border-2 border-purple-500 rounded-xl p-6 cursor-pointer mt-2"
          >
            <span className="text-xs text-purple-400 font-mono block mb-3">parent &lt;div&gt;</span>
            <div
              onClick={handleChild}
              className="bg-pink-950 border-2 border-pink-500 rounded-xl py-5 text-center cursor-pointer"
            >
              <span className="text-sm text-pink-300 font-mono font-semibold">child &lt;div&gt; ← click here</span>
            </div>
          </div>
        </div>

        <div className="mt-4 bg-slate-900 rounded-lg p-3 min-h-[72px] font-mono text-xs space-y-0.5">
          {bubbleLog.length === 0
            ? <span className="text-slate-500">Click inside the nested boxes…</span>
            : bubbleLog.map((l, i) => <div key={i} className="text-cyan-400">{l}</div>)
          }
        </div>
        <button onClick={() => setBubbleLog([])} className="mt-2 text-xs text-slate-500 hover:text-slate-300 transition-colors">Clear log</button>
      </section>

      {/* ── Demo 4: stopPropagation ── */}
      <section className="mb-10 bg-slate-700 rounded-2xl p-6">
        <h2 className="text-xl font-semibold mb-1">Demo 4 — stopPropagation()</h2>
        <p className="text-slate-400 text-sm mb-4">
          Click the card background vs the button inside it. The button calls{" "}
          <code className="text-yellow-400">e.stopPropagation()</code> to prevent the click from
          bubbling up to the card's listener.
        </p>

        <pre className="text-xs text-slate-300 bg-slate-900 p-3 rounded-lg overflow-x-auto mb-5">{`card.addEventListener('click', () => {
  console.log('card clicked');  // fires when card background is clicked
});

button.addEventListener('click', (e) => {
  e.stopPropagation();  // stop bubbling — card handler won't fire
  console.log('button clicked');
});

// Clicking the button: only "button clicked" logs
// Clicking the card:   only "card clicked" logs`}</pre>

        <div
          onClick={handleCard}
          className="bg-slate-600 hover:bg-slate-500 border-2 border-slate-500 rounded-xl p-6 cursor-pointer transition-colors flex items-center justify-between"
        >
          <span className="text-sm font-medium text-slate-200">🃏 Card (click the background)</span>
          <button
            onClick={handleActionBtn}
            className="bg-yellow-400 hover:bg-yellow-300 text-slate-900 text-xs font-bold px-4 py-2 rounded-lg transition-colors"
          >
            Action button (stops bubbling)
          </button>
        </div>

        <div className="mt-4 bg-slate-900 rounded-lg p-3 min-h-[72px] font-mono text-xs space-y-0.5">
          {stopLog.length === 0
            ? <span className="text-slate-500">Click the card or the button inside it…</span>
            : stopLog.map((l, i) => (
                <div key={i} className={l.includes("NOT") ? "text-yellow-400" : "text-green-400"}>{l}</div>
              ))
          }
        </div>
        <button onClick={() => setStopLog([])} className="mt-2 text-xs text-slate-500 hover:text-slate-300 transition-colors">Clear log</button>
      </section>

      {/* ── Interview Tips ── */}
      <section className="mb-10 bg-slate-700 rounded-2xl p-6">
        <h2 className="text-xl font-semibold mb-4">Interview Tips</h2>
        <ul className="space-y-3 text-sm text-slate-300">
          <li className="flex gap-2">
            <span className="text-yellow-400 mt-0.5 shrink-0">▸</span>
            <span>
              <strong className="text-white">Why use delegation?</strong> Fewer listeners = better
              memory and performance. And dynamically added elements are automatically covered — no
              re-binding needed.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-yellow-400 mt-0.5 shrink-0">▸</span>
            <span>
              <strong className="text-white">event.target vs event.currentTarget:</strong>{" "}
              <code className="text-yellow-400">target</code> is the element the user actually clicked;{" "}
              <code className="text-yellow-400">currentTarget</code> is the element the listener is attached to (the parent).
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-yellow-400 mt-0.5 shrink-0">▸</span>
            <span>
              <strong className="text-white">stopPropagation vs preventDefault:</strong>{" "}
              <code className="text-yellow-400">stopPropagation</code> stops the event from bubbling further up the DOM.{" "}
              <code className="text-yellow-400">preventDefault</code> cancels the browser's default action (link navigation,
              form submit) but does NOT stop bubbling.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-yellow-400 mt-0.5 shrink-0">▸</span>
            <span>
              <strong className="text-white">Use closest() for nested content:</strong> When a click target
              may be a nested element inside the intended target (e.g. an icon inside a button), use{" "}
              <code className="text-yellow-400">e.target.closest('li')</code> rather than checking{" "}
              <code className="text-yellow-400">e.target.tagName</code> directly.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-yellow-400 mt-0.5 shrink-0">▸</span>
            <span>
              <strong className="text-white">Real-world use:</strong> Virtual lists, data tables,
              drag-and-drop interfaces, and any UI with N dynamically rendered rows.
            </span>
          </li>
        </ul>
      </section>

      {/* ── Key point ── */}
      <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-yellow-400 font-semibold">Key point:</span>{" "}
        <span className="text-slate-300">
          Event delegation uses bubbling to handle events on a parent for all current and future children.
          One listener beats N listeners — better performance and handles dynamic DOM.
          Use <code className="text-yellow-400">event.target</code> (or <code className="text-yellow-400">closest()</code>)
          to identify what was clicked.
        </span>
      </div>
    </main>
  );
}
