import Link from "next/link";

const concepts = [
  // Core Fundamentals
  { id: "01-var-let-const", title: "var, let & const", tag: "Fundamentals", emoji: "📦", desc: "Hoisting, scope, temporal dead zone" },
  { id: "02-data-types", title: "Data Types", tag: "Fundamentals", emoji: "🔢", desc: "Primitives vs reference, typeof, coercion" },
  { id: "03-type-coercion", title: "Type Coercion", tag: "Fundamentals", emoji: "🔄", desc: "== vs ===, truthy/falsy, implicit conversion" },
  { id: "04-functions", title: "Functions", tag: "Fundamentals", emoji: "🔧", desc: "Declaration vs expression, arrow, arguments" },
  { id: "05-scope-closures", title: "Scope & Closures", tag: "Fundamentals", emoji: "🔒", desc: "Lexical scope, closure, IIFE" },
  { id: "06-hoisting", title: "Hoisting", tag: "Fundamentals", emoji: "⬆️", desc: "var hoisting, function hoisting, TDZ" },
  // Object & Prototype
  { id: "07-objects", title: "Objects", tag: "OOP", emoji: "🗃️", desc: "Creation, mutation, Object methods" },
  { id: "08-prototypes", title: "Prototypes", tag: "OOP", emoji: "🔗", desc: "Prototype chain, __proto__, Object.create" },
  { id: "09-classes", title: "Classes", tag: "OOP", emoji: "🏛️", desc: "class syntax, extends, super, static" },
  { id: "10-this-keyword", title: "this Keyword", tag: "OOP", emoji: "👆", desc: "this in different contexts, call/apply/bind" },
  // Async
  { id: "11-callbacks", title: "Callbacks", tag: "Async", emoji: "📞", desc: "Callback pattern, callback hell" },
  { id: "12-promises", title: "Promises", tag: "Async", emoji: "🤝", desc: "Promise.all, race, allSettled, chaining" },
  { id: "13-async-await", title: "Async / Await", tag: "Async", emoji: "⏳", desc: "async/await, error handling, parallel vs serial" },
  { id: "14-event-loop", title: "Event Loop", tag: "Async", emoji: "🔁", desc: "Call stack, task queue, microtask queue" },
  // Arrays & ES6
  { id: "15-array-methods", title: "Array Methods", tag: "Arrays", emoji: "📋", desc: "map, filter, reduce, flat, find, every, some" },
  { id: "16-destructuring", title: "Destructuring", tag: "Arrays", emoji: "📂", desc: "Array/object destructuring, defaults, rename" },
  { id: "17-spread-rest", title: "Spread & Rest", tag: "Arrays", emoji: "💨", desc: "Spread operator, rest params, cloning" },
  { id: "18-es6-features", title: "ES6+ Features", tag: "Arrays", emoji: "✨", desc: "Template literals, optional chaining, nullish" },
  // Advanced
  { id: "19-currying", title: "Currying", tag: "Advanced", emoji: "🍛", desc: "Currying, partial application" },
  { id: "20-memoization", title: "Memoization", tag: "Advanced", emoji: "🧠", desc: "Memoize, cache, performance optimization" },
  { id: "21-design-patterns", title: "Design Patterns", tag: "Advanced", emoji: "🏗️", desc: "Singleton, observer, factory, module" },
  { id: "22-event-delegation", title: "Event Delegation", tag: "Advanced", emoji: "🎯", desc: "Bubbling, capturing, delegation" },
  { id: "23-generators", title: "Generators & Iterators", tag: "Advanced", emoji: "⚙️", desc: "function*, yield, Symbol.iterator" },
  { id: "24-web-storage", title: "Web Storage", tag: "Advanced", emoji: "💾", desc: "localStorage, sessionStorage, cookies" },
];

const tagColor: Record<string, string> = {
  Fundamentals: "bg-yellow-900 text-yellow-300",
  OOP: "bg-blue-900 text-blue-300",
  Async: "bg-purple-900 text-purple-300",
  Arrays: "bg-green-900 text-green-300",
  Advanced: "bg-orange-900 text-orange-300",
};

export default function Home() {
  return (
    <div>
      <div className="mb-10">
        <h1 className="text-4xl font-bold text-white mb-2">𝙅𝙎 JavaScript Concepts</h1>
        <p className="text-slate-400 text-lg">24 essential JavaScript concepts with live demos — built for interview prep.</p>
        <div className="flex flex-wrap gap-2 mt-4">
          {Object.entries(tagColor).map(([tag, cls]) => (
            <span key={tag} className={`text-xs px-2 py-1 rounded-full font-semibold ${cls}`}>{tag}</span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {concepts.map((c, i) => (
          <Link key={c.id} href={`/${c.id}`}
            className="group block p-5 rounded-xl border border-slate-700 bg-slate-800 hover:border-yellow-500 transition-all">
            <div className="flex items-start gap-3">
              <span className="text-2xl">{c.emoji}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-slate-400 text-xs font-mono">#{String(i + 1).padStart(2, "0")}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${tagColor[c.tag]}`}>{c.tag}</span>
                </div>
                <div className="font-bold text-white group-hover:text-yellow-400 transition-colors">{c.title}</div>
                <div className="text-slate-400 text-sm mt-0.5">{c.desc}</div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-10 text-center text-slate-600 text-sm">
        Built with Next.js · App Router · TypeScript · Tailwind CSS
      </div>
    </div>
  );
}
