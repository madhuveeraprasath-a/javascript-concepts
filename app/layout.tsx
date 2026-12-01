import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "JavaScript Concepts — Interview Ready",
  description: "24 essential JavaScript concepts with live demos for interviews",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-900 text-slate-100">
        <nav className="border-b border-slate-700 px-6 py-4 flex items-center gap-4">
          <Link href="/" className="text-yellow-400 font-bold text-lg hover:text-yellow-300">
            𝙅𝙎 JavaScript Concepts
          </Link>
          <span className="text-slate-500 text-sm">24 demos · Interview ready</span>
        </nav>
        <div className="max-w-4xl mx-auto px-4 py-8">{children}</div>
      </body>
    </html>
  );
}
