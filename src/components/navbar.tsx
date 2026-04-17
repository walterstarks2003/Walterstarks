"use client";

import Link from "next/link";
import { useState } from "react";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-xl font-bold tracking-tight">D9 STUDIOS</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <Link href="/customize" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">
              Shop
            </Link>
            <Link href="/#faq" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">
              FAQ
            </Link>
            <Link href="/#about" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">
              Culture
            </Link>
            <Link
              href="/customize"
              className="text-sm font-medium bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors"
            >
              Create Painting
            </Link>
          </div>

          <button
            className="md:hidden p-2"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden pb-4 space-y-2">
            <Link href="/customize" className="block px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900" onClick={() => setMobileOpen(false)}>
              Shop
            </Link>
            <Link href="/#faq" className="block px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900" onClick={() => setMobileOpen(false)}>
              FAQ
            </Link>
            <Link href="/#about" className="block px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900" onClick={() => setMobileOpen(false)}>
              Culture
            </Link>
            <Link
              href="/customize"
              className="block mx-3 text-center text-sm font-medium bg-gray-900 text-white px-4 py-2 rounded-lg"
              onClick={() => setMobileOpen(false)}
            >
              Create Painting
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
