"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

interface StorageEntry {
  key: string;
  value: string;
  timestamp: string;
}

export default function WebStoragePage() {
  const [lsKey, setLsKey] = useState("username");
  const [lsValue, setLsValue] = useState("alice");
  const [lsItems, setLsItems] = useState<StorageEntry[]>([]);
  const [lsLog, setLsLog] = useState<string[]>([]);

  const [ssKey, setSsKey] = useState("tempToken");
  const [ssValue, setSsValue] = useState("abc123");
  const [ssItems, setSsItems] = useState<StorageEntry[]>([]);

  const [cookieName, setCookieName] = useState("theme");
  const [cookieValue, setCookieValue] = useState("dark");
  const [cookieLog, setCookieLog] = useState<string[]>([]);

  // Load localStorage items on mount
  useEffect(() => {
    refreshLsItems();
    refreshSsItems();
  }, []);

  function refreshLsItems() {
    const items: StorageEntry[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)!;
      items.push({
        key,
        value: localStorage.getItem(key) || "",
        timestamp: new Date().toLocaleTimeString(),
      });
    }
    setLsItems(items);
  }

  function refreshSsItems() {
    const items: StorageEntry[] = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i)!;
      items.push({
        key,
        value: sessionStorage.getItem(key) || "",
        timestamp: new Date().toLocaleTimeString(),
      });
    }
    setSsItems(items);
  }

  function lsSet() {
    if (!lsKey.trim()) return;
    localStorage.setItem(lsKey, lsValue);
    setLsLog(prev => [`SET: localStorage.setItem("${lsKey}", "${lsValue}")`, ...prev]);
    refreshLsItems();
  }

  function lsGet() {
    if (!lsKey.trim()) return;
    const val = localStorage.getItem(lsKey);
    setLsLog(prev => [
      val !== null
        ? `GET: localStorage.getItem("${lsKey}") = "${val}"`
        : `GET: localStorage.getItem("${lsKey}") = null (not found)`,
      ...prev,
    ]);
  }

  function lsRemove() {
    if (!lsKey.trim()) return;
    localStorage.removeItem(lsKey);
    setLsLog(prev => [`REMOVE: localStorage.removeItem("${lsKey}")`, ...prev]);
    refreshLsItems();
  }

  function lsClear() {
    localStorage.clear();
    setLsLog(prev => [`CLEAR: localStorage.clear() — all items removed`, ...prev]);
    refreshLsItems();
  }

  function ssSet() {
    if (!ssKey.trim()) return;
    sessionStorage.setItem(ssKey, ssValue);
    refreshSsItems();
  }

  function ssClear() {
    sessionStorage.clear();
    refreshSsItems();
  }

  function setCookie() {
    const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toUTCString();
    document.cookie = `${cookieName}=${cookieValue}; expires=${expires}; path=/; SameSite=Lax`;
    setCookieLog(prev => [
      `SET: document.cookie = "${cookieName}=${cookieValue}; expires=${expires}; path=/"`,
      `Cookies: ${document.cookie || "(empty)"}`,
      ...prev,
    ]);
  }

  function readCookies() {
    setCookieLog(prev => [
      `READ: document.cookie = "${document.cookie || "(empty)"}"`,
      `Parsed:`,
      ...(document.cookie
        ? document.cookie.split(";").map(c => `  ${c.trim()}`)
        : ["  (no cookies)"]),
      ...prev,
    ]);
  }

  function deleteCookie() {
    document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/`;
    setCookieLog(prev => [
      `DELETE: Set "${cookieName}" with past expiry to remove it`,
      `Cookies: ${document.cookie || "(empty)"}`,
      ...prev,
    ]);
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 max-w-4xl mx-auto">
      <Link href="/" className="text-yellow-400 text-sm hover:underline">← Back</Link>

      <h1 className="text-3xl font-bold mt-4 mb-2 text-yellow-400">Web Storage</h1>
      <p className="text-slate-400 mb-8 text-sm">
        localStorage, sessionStorage, Cookies, and IndexedDB — know their differences, limits, and security implications.
      </p>

      {/* Comparison table */}
      <div className="mb-6 overflow-x-auto">
        <table className="w-full text-xs border border-slate-700 rounded-xl overflow-hidden">
          <thead>
            <tr className="bg-slate-800">
              <th className="px-3 py-2 text-left text-slate-400 font-semibold">Storage</th>
              <th className="px-3 py-2 text-left text-slate-400 font-semibold">Capacity</th>
              <th className="px-3 py-2 text-left text-slate-400 font-semibold">Lifetime</th>
              <th className="px-3 py-2 text-left text-slate-400 font-semibold">Sent to Server</th>
              <th className="px-3 py-2 text-left text-slate-400 font-semibold">Accessible via JS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700">
            {[
              { name: "localStorage", cap: "~5MB", life: "Until manually cleared", server: "No", js: "Yes" },
              { name: "sessionStorage", cap: "~5MB", life: "Tab session only", server: "No", js: "Yes" },
              { name: "Cookies", cap: "~4KB", life: "Until expiry date", server: "Yes (every request)", js: "Yes (unless HttpOnly)" },
              { name: "IndexedDB", cap: "Hundreds of MB", life: "Until manually cleared", server: "No", js: "Yes" },
            ].map(row => (
              <tr key={row.name} className="bg-slate-900 hover:bg-slate-800 transition">
                <td className="px-3 py-2 font-mono text-yellow-400">{row.name}</td>
                <td className="px-3 py-2 text-slate-300">{row.cap}</td>
                <td className="px-3 py-2 text-slate-300">{row.life}</td>
                <td className="px-3 py-2 text-slate-300">{row.server}</td>
                <td className="px-3 py-2 text-slate-300">{row.js}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Demo 1: localStorage CRUD */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 1: localStorage CRUD</h2>
        <p className="text-slate-400 text-sm mb-4">
          Data persists across tab closes and browser restarts (until explicitly cleared).
        </p>
        <div className="flex flex-wrap gap-3 mb-4">
          <input
            value={lsKey}
            onChange={e => setLsKey(e.target.value)}
            placeholder="key"
            className="bg-slate-900 border border-slate-600 text-slate-100 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-yellow-400 w-32"
          />
          <input
            value={lsValue}
            onChange={e => setLsValue(e.target.value)}
            placeholder="value"
            className="bg-slate-900 border border-slate-600 text-slate-100 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-yellow-400 flex-1 min-w-32"
          />
        </div>
        <div className="flex flex-wrap gap-2 mb-4">
          <button onClick={lsSet} className="bg-yellow-400 text-slate-900 font-semibold px-3 py-1.5 rounded-lg hover:bg-yellow-300 transition text-sm">setItem</button>
          <button onClick={lsGet} className="bg-slate-600 text-slate-100 font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-500 transition text-sm border border-slate-500">getItem</button>
          <button onClick={lsRemove} className="bg-slate-700 text-slate-300 font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-600 transition text-sm border border-slate-600">removeItem</button>
          <button onClick={lsClear} className="bg-red-900 text-red-300 font-semibold px-3 py-1.5 rounded-lg hover:bg-red-800 transition text-sm border border-red-800">clear()</button>
          <button onClick={refreshLsItems} className="bg-slate-700 text-slate-400 font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-600 transition text-sm border border-slate-600 text-xs">Refresh</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wide mb-2">Stored items ({lsItems.length})</p>
            {lsItems.length === 0 ? (
              <p className="text-xs text-slate-600 italic">No items in localStorage</p>
            ) : (
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {lsItems.map(item => (
                  <div key={item.key} className="flex gap-2 text-xs font-mono bg-slate-900 rounded px-2 py-1">
                    <span className="text-yellow-400">{item.key}</span>
                    <span className="text-slate-500">=</span>
                    <span className="text-slate-300 truncate">{item.value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wide mb-2">Operation log</p>
            <div className="max-h-32 overflow-y-auto space-y-0.5">
              {lsLog.map((line, i) => (
                <p key={i} className={`text-xs font-mono ${line.startsWith("SET") ? "text-green-400" : line.startsWith("GET") ? "text-blue-400" : line.startsWith("REMOVE") ? "text-orange-400" : line.startsWith("CLEAR") ? "text-red-400" : "text-slate-400"}`}>{line}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — localStorage CRUD & JSON Serialization</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`// localStorage — persists until cleared
localStorage.setItem("username", "alice");
localStorage.getItem("username");   // "alice"
localStorage.removeItem("username");
localStorage.clear();               // removes ALL items
localStorage.length;                // number of items

// Always serialize objects with JSON!
const user = { name: "Alice", age: 30, prefs: { theme: "dark" } };
localStorage.setItem("user", JSON.stringify(user));  // must stringify
const saved = JSON.parse(localStorage.getItem("user"));  // must parse

// sessionStorage — same API, different lifetime
sessionStorage.setItem("token", "abc123");  // gone when tab closes
sessionStorage.getItem("token");            // "abc123"

// Storage event — fires in OTHER tabs on same origin
window.addEventListener("storage", (e) => {
  console.log(e.key);        // which key changed
  console.log(e.oldValue);   // previous value
  console.log(e.newValue);   // new value
  console.log(e.storageArea); // which storage (local/session)
});
// Note: does NOT fire in the tab that made the change!`}</pre>
      </div>

      {/* Demo 2: sessionStorage */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 2: sessionStorage</h2>
        <p className="text-slate-400 text-sm mb-4">
          Same API as localStorage, but data is cleared when the tab closes. Each tab has its own isolated sessionStorage.
        </p>
        <div className="flex flex-wrap gap-3 mb-4">
          <input
            value={ssKey}
            onChange={e => setSsKey(e.target.value)}
            placeholder="key"
            className="bg-slate-900 border border-slate-600 text-slate-100 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-yellow-400 w-32"
          />
          <input
            value={ssValue}
            onChange={e => setSsValue(e.target.value)}
            placeholder="value"
            className="bg-slate-900 border border-slate-600 text-slate-100 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-yellow-400 flex-1 min-w-32"
          />
          <button onClick={ssSet} className="bg-yellow-400 text-slate-900 font-semibold px-3 py-1.5 rounded-lg hover:bg-yellow-300 transition text-sm">Set</button>
          <button onClick={ssClear} className="bg-red-900 text-red-300 font-semibold px-3 py-1.5 rounded-lg hover:bg-red-800 transition text-sm border border-red-800">Clear</button>
          <button onClick={refreshSsItems} className="bg-slate-700 text-slate-400 font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-600 transition text-sm text-xs border border-slate-600">Refresh</button>
        </div>
        <div className="bg-slate-900 rounded-lg p-3 mb-3">
          <p className="text-xs text-slate-500 uppercase tracking-wide mb-2">Session items ({ssItems.length})</p>
          {ssItems.length === 0 ? (
            <p className="text-xs text-slate-600 italic">No items in sessionStorage</p>
          ) : (
            ssItems.map(item => (
              <div key={item.key} className="flex gap-2 text-xs font-mono py-0.5">
                <span className="text-yellow-400">{item.key}</span>
                <span className="text-slate-500">=</span>
                <span className="text-slate-300">{item.value}</span>
              </div>
            ))
          )}
        </div>
        <div className="bg-amber-900/30 border border-amber-700/50 rounded-lg p-3 text-xs text-amber-300">
          Tab behavior: Open this page in a new tab — sessionStorage is completely isolated. Close this tab and reopen — all sessionStorage data is gone.
        </div>
      </section>

      {/* Demo 3: Cookies */}
      <section className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1 text-yellow-400">Demo 3: Cookies</h2>
        <p className="text-slate-400 text-sm mb-4">
          Cookies are sent to the server with every HTTP request. Used for session tokens and preferences.
        </p>
        <div className="flex flex-wrap gap-3 mb-4">
          <input
            value={cookieName}
            onChange={e => setCookieName(e.target.value)}
            placeholder="name"
            className="bg-slate-900 border border-slate-600 text-slate-100 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-yellow-400 w-28"
          />
          <input
            value={cookieValue}
            onChange={e => setCookieValue(e.target.value)}
            placeholder="value"
            className="bg-slate-900 border border-slate-600 text-slate-100 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-yellow-400 flex-1 min-w-24"
          />
          <button onClick={setCookie} className="bg-yellow-400 text-slate-900 font-semibold px-3 py-1.5 rounded-lg hover:bg-yellow-300 transition text-sm">Set Cookie</button>
          <button onClick={readCookies} className="bg-slate-600 text-slate-100 font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-500 transition text-sm border border-slate-500">Read</button>
          <button onClick={deleteCookie} className="bg-red-900 text-red-300 font-semibold px-3 py-1.5 rounded-lg hover:bg-red-800 transition text-sm border border-red-800">Delete</button>
        </div>
        {cookieLog.length > 0 && (
          <div className="bg-slate-900 rounded-lg p-3 max-h-36 overflow-y-auto">
            {cookieLog.map((line, i) => (
              <p key={i} className={`text-xs font-mono ${line.startsWith("SET") ? "text-green-400" : line.startsWith("READ") ? "text-blue-400" : line.startsWith("DELETE") ? "text-red-400" : "text-slate-400"}`}>{line}</p>
            ))}
          </div>
        )}
      </section>

      <div className="mb-6">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-2">Code — Cookies & document.cookie</h3>
        <pre className="text-xs text-slate-300 bg-slate-900 p-4 rounded-lg overflow-x-auto">{`// Set a cookie (expires in 7 days)
const expires = new Date(Date.now() + 7 * 86400 * 1000).toUTCString();
document.cookie = \`theme=dark; expires=\${expires}; path=/; SameSite=Lax\`;

// Read all cookies (returns a single string!)
document.cookie;  // "theme=dark; username=alice"

// Parse cookies into an object
function parseCookies() {
  return Object.fromEntries(
    document.cookie.split(";").map(c => {
      const [k, v] = c.trim().split("=");
      return [k, decodeURIComponent(v)];
    })
  );
}

// Delete a cookie — set expiry to the past
document.cookie = "theme=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/";

// Secure cookie attributes (set by server):
// HttpOnly  → JS cannot read it at all (XSS protection)
// Secure    → only sent over HTTPS
// SameSite  → controls cross-site sending (Lax/Strict/None)
// Set-Cookie: session=abc; HttpOnly; Secure; SameSite=Strict`}</pre>
      </div>

      {/* Interview Tips */}
      <section className="mb-6">
        <h2 className="text-lg font-semibold mb-3 text-yellow-400">Interview Tips</h2>
        <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside">
          <li><strong>Never store sensitive data</strong> (passwords, auth tokens) in localStorage — XSS attacks can read it with one line of JavaScript.</li>
          <li>Use <code className="text-yellow-300">HttpOnly</code> cookies for session tokens — they're invisible to JavaScript, protecting against XSS.</li>
          <li><code className="text-yellow-300">SameSite=Strict/Lax</code> on cookies prevents CSRF (cross-site request forgery) attacks.</li>
          <li>localStorage is synchronous and blocks the main thread for large reads/writes. IndexedDB is async.</li>
          <li>The <code className="text-yellow-300">storage</code> event fires in OTHER tabs (not the current one) — useful for cross-tab communication.</li>
          <li>Always wrap localStorage in try/catch — it throws in private/incognito mode in some browsers when storage is full.</li>
        </ul>
      </section>

      <div className="p-4 bg-slate-900 rounded-xl border border-slate-700 text-sm">
        <span className="text-yellow-400 font-semibold">Key point:</span>{" "}
        <span className="text-slate-300">
          localStorage persists until cleared (5MB). sessionStorage lasts only the tab session. Cookies sent to server on every request (4KB). Never store sensitive data (passwords, tokens) in localStorage — XSS can read it.
        </span>
      </div>
    </div>
  );
}
