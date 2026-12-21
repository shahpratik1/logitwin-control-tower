"use client";

import { useState, useEffect } from "react";
import { Search, X, ArrowRight } from "lucide-react";

interface SearchResult {
  id: string;
  type: "order" | "vehicle" | "warehouse" | "dock";
  title: string;
  subtitle: string;
  href: string;
  icon: React.ReactNode;
}

interface SearchBarProps {
  results: SearchResult[];
}

export function SearchBar({ results }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const filteredResults = results.filter(
    (r) =>
      r.title.toLowerCase().includes(query.toLowerCase()) ||
      r.subtitle.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    setIsOpen(query.length > 0);
  }, [query]);

  return (
    <div className="relative w-full max-w-2xl">
      <div className="relative">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
          <Search className="w-4 h-4" />
        </div>
        <input
          type="text"
          placeholder="Search orders, fleet, warehouses…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsOpen(true)}
          onBlur={() => setTimeout(() => setIsOpen(false), 200)}
          className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 bg-white/80 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-transparent transition-all text-sm text-slate-900 placeholder:text-slate-400"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {isOpen && query && (
        <div className="absolute top-full left-0 right-0 mt-2 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-100 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="px-4 py-2 border-b border-slate-100">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
              {filteredResults.length} results
            </span>
          </div>
          <div className="max-h-64 overflow-y-auto">
            {filteredResults.map((result) => (
              <a
                key={result.id}
                href={result.href}
                className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-slate-50/50 transition-colors border-b border-slate-50 last:border-0"
              >
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-indigo-100 text-indigo-600">
                  {result.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-slate-900 truncate">{result.title}</div>
                  <div className="text-xs text-slate-500 truncate">{result.subtitle}</div>
                </div>
                <ArrowRight className="w-3 h-3 text-slate-300" />
              </a>
            ))}
            {filteredResults.length === 0 && (
              <div className="px-4 py-4 text-center">
                <p className="text-sm text-slate-500">No results found</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
