import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Zap,
  Layers,
  Lock,
  Search,
  Sparkles,
  MousePointerClick,
  FolderKanban,
  Smartphone,
  BadgeCheck,
  X,
  Star,
  Clock,
} from 'lucide-react';
import {
  TOOLS_CATALOG,
  TOOL_CATEGORIES,
  type ToolCatalogItem,
  type ToolCategoryId,
} from '../data/toolsCatalog';
import { getToolIcon } from './ToolIcon';
import { matchesToolQuery, useToolDiscoveryPrefs } from '../utils/toolDiscovery';

type FilterTab = 'all' | ToolCategoryId | 'favorites';

const CATEGORY_FILTER_LABELS: Record<ToolCategoryId, string> = {
  financial: 'Financial',
  'security-dev': 'Security & Development',
  'text-domain': 'Text & Domains',
};

export default function Home() {
  const [selectedFilter, setSelectedFilter] = useState<FilterTab>('all');
  const [directorySearch, setDirectorySearch] = useState('');

  const { recentTools, favoriteIds, isFavorite, toggleFavorite } = useToolDiscoveryPrefs();

  const localTools = TOOLS_CATALOG.filter((t) => t.isLocalOnly);
  const networkTools = TOOLS_CATALOG.filter((t) => !t.isLocalOnly);

  const normalizedQuery = directorySearch.trim().toLowerCase();

  const filteredTools = TOOLS_CATALOG.filter((tool) => {
    if (selectedFilter === 'favorites') {
      if (!favoriteIds.includes(tool.id)) return false;
    } else if (selectedFilter !== 'all' && tool.categoryId !== selectedFilter) {
      return false;
    }
    return matchesToolQuery(tool, directorySearch);
  });

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="w-full">
      {/* C. Hero Section */}
      <section className="relative bg-[#080F35] text-white overflow-hidden">
        <div className="absolute inset-0 bg-tech-grid pointer-events-none" />
        <div
          className="absolute -top-28 -left-24 w-[480px] h-[480px] rounded-full opacity-25 blur-3xl pointer-events-none"
          style={{ background: 'radial-gradient(circle, #1765D8 0%, transparent 70%)' }}
        />
        <div
          className="absolute -bottom-32 right-0 w-[440px] h-[440px] rounded-full opacity-20 blur-3xl pointer-events-none"
          style={{ background: 'radial-gradient(circle, #A020F0 0%, transparent 70%)' }}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Copy & CTAs */}
            <div className="lg:col-span-6 space-y-6 text-left">
              <p className="text-xs font-semibold tracking-wide text-blue-300">
                TollsList.site · Free Browser-Based Online Tools
              </p>

              <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-[1.12] [text-wrap:balance]">
                Free Online Tools for Everyday Tasks
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                Access fast online calculators, domain extractors, text processing utilities, and browser-based security tools with zero sign-ups or downloads.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() => scrollToSection('directory')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#1765D8] hover:bg-[#1456ba] text-white text-sm font-semibold shadow-lg shadow-blue-950/40 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Explore All Tools</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('privacy-security')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white/8 hover:bg-white/14 border border-white/15 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  Learn More
                </button>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300 font-medium">
                <span>{TOOLS_CATALOG.length} tools ready</span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span>No sign-up required</span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span>Works on desktop & mobile</span>
              </div>
            </div>

            {/* Right Platform Visual Preview */}
            <div className="lg:col-span-6">
              <div className="bg-[#0E1944]/95 border border-white/15 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-sm">
                {/* Preview Window Header */}
                <div className="px-5 py-3.5 border-b border-white/10 bg-[#0A1336] flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-[#1765D8] flex items-center justify-center text-white">
                      <Sparkles className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs font-bold text-white tracking-tight">
                      ToolsList.site Workspace
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-slate-400 tabular-nums">
                    {TOOL_CATEGORIES.length} Categories · {TOOLS_CATALOG.length} Tools
                  </span>
                </div>

                {/* Highlighted Interactive Tool Preview Cards */}
                <div className="p-5 space-y-3.5">
                  {/* Featured Card: Domain & Text Toolkit */}
                  <Link
                    to="/domain-text-toolkit.html"
                    className="block rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/12 hover:border-blue-400/50 p-4 transition-all group"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-lg bg-[#1765D8]/25 border border-blue-400/30 flex items-center justify-center text-blue-300 shrink-0">
                          <Layers className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-white group-hover:text-blue-300 transition-colors">
                              Domain & Text Toolkit
                            </span>
                          </div>
                          <p className="text-xs text-slate-300 mt-0.5">
                            Find &amp; Replace · Extract · Add HTTPS
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-300 group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                    </div>

                    <div className="mt-3 rounded-lg bg-[#080F35]/90 border border-white/10 px-3 py-2 font-mono text-[11px] text-slate-300 flex items-center justify-between gap-3">
                      <span className="truncate">toolslist.site · service.co.uk · company.org</span>
                      <span className="text-blue-300 shrink-0">Export TXT</span>
                    </div>
                  </Link>

                  {/* Two Secondary Live Tool Previews */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <Link
                      to="/paypal-fee-calculator.html"
                      className="block rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/10 hover:border-blue-400/40 p-3.5 transition-all group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white group-hover:text-blue-300 transition-colors">
                          PayPal Fee Calculator
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-300" />
                      </div>
                      <div className="mt-2.5 flex items-baseline justify-between font-mono tabular-nums">
                        <span className="text-[11px] text-slate-400">$100.00 gross</span>
                        <span className="text-xs font-semibold text-emerald-300">$95.30 net</span>
                      </div>
                    </Link>

                    <Link
                      to="/2fa-authenticator.html"
                      className="block rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/10 hover:border-purple-400/40 p-3.5 transition-all group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white group-hover:text-purple-300 transition-colors">
                          2FA Authenticator
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-purple-300" />
                      </div>
                      <div className="mt-2.5 flex items-baseline justify-between font-mono tabular-nums">
                        <span className="text-[11px] text-slate-400">Local TOTP</span>
                        <span className="text-xs font-semibold text-purple-300">30s window</span>
                      </div>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* D. All Tools – Quick Access (Immediately After Hero) */}
      <section id="directory" className="bg-[#F3F6FB] border-b border-slate-200/80 py-12 md:py-16">
        <div id="categories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Header + Filter Controls */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-[#1765D8]">
                Tools Directory
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#101B35] tracking-tight">
                All Tools – Quick Access
              </h2>
              <p className="text-sm text-[#64748B] leading-relaxed">
                Click any tool card to launch immediately, star favorites for one-click access, or filter by category.
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full lg:w-80">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={directorySearch}
                onChange={(e) => setDirectorySearch(e.target.value)}
                placeholder="Filter tools by name or keyword..."
                aria-label="Filter tools in directory"
                className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-9 py-2.5 text-sm text-[#101B35] placeholder:text-slate-400 focus:outline-none focus:border-[#1765D8] focus:ring-2 focus:ring-blue-100 transition-all"
              />
              {directorySearch && (
                <button
                  type="button"
                  onClick={() => setDirectorySearch('')}
                  aria-label="Clear directory search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#101B35] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Recently Used Strip */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-2xs">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#1765D8]" />
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#101B35]">
                  Recently Used
                </h3>
              </div>
              <span className="text-[11px] text-[#64748B]">
                {recentTools.length > 0
                  ? `Last ${recentTools.length} opened`
                  : 'Stored locally on this device'}
              </span>
            </div>

            {recentTools.length === 0 ? (
              <p className="text-xs text-[#64748B] py-1">
                Tools you open will appear here automatically for quick one-click return.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {recentTools.map((tool) => (
                  <Link
                    key={tool.id}
                    to={tool.path}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#F3F6FB] hover:bg-blue-50/70 border border-slate-200/70 hover:border-[#1765D8]/40 transition-all group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-lg bg-white border border-slate-200/80 flex items-center justify-center text-[#1765D8] shrink-0">
                        {getToolIcon(tool.id, 'w-4 h-4')}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#101B35] group-hover:text-[#1765D8] truncate transition-colors">
                          {tool.name}
                        </p>
                        <p className="text-[10px] font-medium text-[#64748B] truncate">
                          {CATEGORY_FILTER_LABELS[tool.categoryId]}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#1765D8] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Category & Favorites Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedFilter('all')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                selectedFilter === 'all'
                  ? 'bg-[#101B35] text-white shadow-xs'
                  : 'bg-white text-[#64748B] border border-slate-200 hover:border-slate-300 hover:text-[#101B35]'
              }`}
            >
              All Tools ({TOOLS_CATALOG.length})
            </button>

            {TOOL_CATEGORIES.map((cat) => {
              const count = TOOLS_CATALOG.filter((t) => t.categoryId === cat.id).length;
              const isActive = selectedFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedFilter(cat.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#1765D8] text-white shadow-xs'
                      : 'bg-white text-[#64748B] border border-slate-200 hover:border-slate-300 hover:text-[#101B35]'
                  }`}
                >
                  {CATEGORY_FILTER_LABELS[cat.id]} ({count})
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setSelectedFilter('favorites')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                selectedFilter === 'favorites'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-white text-[#64748B] border border-slate-200 hover:border-amber-300 hover:text-[#101B35]'
              }`}
            >
              <Star
                className={`w-3.5 h-3.5 ${
                  selectedFilter === 'favorites'
                    ? 'fill-white text-white'
                    : favoriteIds.length > 0
                    ? 'fill-amber-400 text-amber-500'
                    : ''
                }`}
              />
              <span>Favorites ({favoriteIds.length})</span>
            </button>
          </div>

          {/* Directory Results */}
          {filteredTools.length === 0 ? (
            selectedFilter === 'favorites' && favoriteIds.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/80 flex items-center justify-center text-amber-500 mx-auto">
                  <Star className="w-5 h-5" />
                </div>
                <p className="text-base font-bold text-[#101B35]">
                  No favorite tools saved yet
                </p>
                <p className="text-sm text-[#64748B] max-w-md mx-auto">
                  Click the star icon on any tool card to pin your go-to utilities here. Favorites are saved locally in your browser.
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedFilter('all')}
                  className="mt-1 inline-flex items-center px-4 py-2 rounded-xl bg-[#1765D8] hover:bg-[#1456ba] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Browse All {TOOLS_CATALOG.length} Tools
                </button>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
                <p className="text-base font-bold text-[#101B35]">
                  No tools matched &ldquo;{directorySearch}&rdquo;
                </p>
                <p className="text-sm text-[#64748B]">
                  Try another keyword or clear your filter to view all {TOOLS_CATALOG.length} tools.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setDirectorySearch('');
                    setSelectedFilter('all');
                  }}
                  className="mt-2 inline-flex items-center px-4 py-2 rounded-xl bg-[#1765D8] hover:bg-[#1456ba] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            )
          ) : selectedFilter === 'all' && !normalizedQuery ? (
            <div className="space-y-10">
              {TOOL_CATEGORIES.map((category) => {
                const catTools = TOOLS_CATALOG.filter((t) => t.categoryId === category.id);
                return (
                  <div key={category.id} className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 border-b border-slate-200 pb-2.5">
                      <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#101B35]">
                        {category.label}
                      </h3>
                      <p className="text-xs text-[#64748B]">{category.description}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                      {catTools.map((tool) => (
                        <ToolDirectoryCard
                          key={tool.id}
                          tool={tool}
                          starred={isFavorite(tool.id)}
                          onToggleFavorite={toggleFavorite}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredTools.map((tool) => (
                <ToolDirectoryCard
                  key={tool.id}
                  tool={tool}
                  starred={isFavorite(tool.id)}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* E. Trust and Benefits Section */}
      <section className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#F3F6FB] border border-slate-200/70 flex items-center justify-center text-[#1765D8] shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#101B35]">100% Free Tools</h3>
                <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                  Every calculator, generator, and text tool is free to use without paywalls.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#F3F6FB] border border-slate-200/70 flex items-center justify-center text-[#1765D8] shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#101B35]">No Registration Required</h3>
                <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                  Open any utility and start working right away—no sign-ups or accounts needed.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#F3F6FB] border border-slate-200/70 flex items-center justify-center text-[#A020F0] shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#101B35]">Privacy-Focused Processing</h3>
                <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                  Calculators, 2FA, BIN, and text/domain tools process inputs locally in your browser.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#F3F6FB] border border-slate-200/70 flex items-center justify-center text-[#1765D8] shrink-0">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#101B35]">Fast Browser-Based Tools</h3>
                <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                  Instant results in your browser on desktop, tablet, and mobile with zero installs.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* F. Platform Statistics */}
      <section className="relative bg-[#080F35] text-white py-14 md:py-16 overflow-hidden">
        <div className="absolute inset-0 bg-tech-grid pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-left">
            <div className="space-y-1.5">
              <p className="text-3xl sm:text-4xl font-extrabold text-white tabular-nums">
                {TOOLS_CATALOG.length}
              </p>
              <p className="text-sm font-semibold text-blue-300">Available Tools</p>
              <p className="text-xs text-slate-400">
                Calculators, domain cleaners, text utilities, and dev tools.
              </p>
            </div>

            <div className="space-y-1.5">
              <p className="text-3xl sm:text-4xl font-extrabold text-white tabular-nums">
                {TOOL_CATEGORIES.length}
              </p>
              <p className="text-sm font-semibold text-blue-300">Tool Categories</p>
              <p className="text-xs text-slate-400">
                Financial, Security & Dev, and Text & Domain workspaces.
              </p>
            </div>

            <div className="space-y-1.5">
              <p className="text-3xl sm:text-4xl font-extrabold text-white tabular-nums">
                100%
              </p>
              <p className="text-sm font-semibold text-blue-300">Free to Use</p>
              <p className="text-xs text-slate-400">
                Open access to every module without subscriptions.
              </p>
            </div>

            <div className="space-y-1.5">
              <p className="text-3xl sm:text-4xl font-extrabold text-white tabular-nums">
                0
              </p>
              <p className="text-sm font-semibold text-blue-300">Registration Required</p>
              <p className="text-xs text-slate-400">
                Launch any utility immediately without creating an account.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* G. Privacy & Security Section */}
      <section id="privacy-security" className="bg-white py-16 md:py-20 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#1765D8]">
                Privacy & Architecture
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#101B35] tracking-tight [text-wrap:balance]">
                Transparent Data Handling Built Around Browser Execution
              </h2>
              <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
                Most ToolsList.site utilities perform all computations directly inside your browser using client-side JavaScript. Your financial inputs, Base32 2FA secret keys, domain lists, and raw text stay on your device.
              </p>
              <p className="text-sm text-[#64748B] leading-relaxed">
                Only tools that inherently require external data—such as fetching live currency exchange rates or relaying cross-device P2P Share transfers—make network requests when you use them.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  to="/privacy-policy.html"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1765D8] hover:text-[#1456ba] transition-colors"
                >
                  <span>Read Privacy Policy</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/terms-of-service.html"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#64748B] hover:text-[#101B35] transition-colors"
                >
                  <span>Terms of Service</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="bg-[#F3F6FB] border border-slate-200 rounded-2xl p-6 space-y-5">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#101B35]">
                      100% Local Browser Processing
                    </h3>
                    <span className="text-xs font-semibold text-[#1765D8] tabular-nums">
                      {localTools.length} tools
                    </span>
                  </div>
                  <p className="text-xs text-[#64748B]">
                    Inputs are processed in local memory and never transmitted to external servers.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    {localTools.map((tool) => (
                      <Link
                        key={tool.id}
                        to={tool.path}
                        className="bg-white border border-slate-200/90 hover:border-[#1765D8]/40 rounded-xl px-3.5 py-2.5 flex items-center gap-2.5 transition-colors"
                      >
                        <span className="text-[#1765D8] shrink-0">
                          {getToolIcon(tool.id, 'w-4 h-4')}
                        </span>
                        <span className="text-xs font-semibold text-[#101B35] truncate">
                          {tool.name}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#101B35]">
                      On-Demand Network Utilities
                    </h3>
                    <span className="text-xs font-semibold text-[#64748B] tabular-nums">
                      {networkTools.length} tools
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {networkTools.map((tool) => (
                      <Link
                        key={tool.id}
                        to={tool.path}
                        className="bg-white border border-slate-200/90 hover:border-[#1765D8]/40 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 transition-colors"
                      >
                        <span className="flex items-center gap-2.5 truncate">
                          <span className="text-[#A020F0] shrink-0">
                            {getToolIcon(tool.id, 'w-4 h-4')}
                          </span>
                          <span className="text-xs font-semibold text-[#101B35] truncate">
                            {tool.name}
                          </span>
                        </span>
                        <span className="text-[11px] text-[#64748B] shrink-0">
                          {tool.processingMode}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* H. Features & Platform Guide Section */}
      <section id="features" className="bg-[#F3F6FB] py-16 md:py-20 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-4 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#1765D8]">
                Platform Advantages
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#101B35] tracking-tight [text-wrap:balance]">
                Designed for Everyday Speed and Clarity
              </h2>
              <p className="text-sm text-[#64748B] leading-relaxed">
                Every workspace on TollsList.site is built to eliminate clutter so you can calculate, clean, and convert in seconds without creating an account.
              </p>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <FeatureCard
                icon={<MousePointerClick className="w-5 h-5" />}
                title="Simple User Experience"
                description="Clean inputs, clear controls, and straightforward outputs without confusing menus."
              />
              <FeatureCard
                icon={<Zap className="w-5 h-5" />}
                title="Fast Processing"
                description="Instant real-time calculations, list deduplication, and text formatting right in your browser."
              />
              <FeatureCard
                icon={<FolderKanban className="w-5 h-5" />}
                title="Multiple Tool Categories"
                description="Financial calculators, developer & 2FA utilities, and domain & text tools in one directory."
              />
              <FeatureCard
                icon={<Smartphone className="w-5 h-5" />}
                title="Responsive Interface"
                description="Adapted cleanly across desktop monitors, tablets, and mobile phone viewports."
              />
              <FeatureCard
                icon={<BadgeCheck className="w-5 h-5" />}
                title="Free Access"
                description="Use all tools freely without registration walls, feature locks, or account setup."
              />
              <FeatureCard
                icon={<ShieldCheck className="w-5 h-5" />}
                title="Privacy-Focused Design"
                description="Local client-side execution wherever possible, with clear disclosure when an API is used."
              />
            </div>
          </div>

          {/* Editorial Overview & Crawlable Category Links */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="max-w-3xl space-y-2">
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#101B35] tracking-tight">
                Free Browser Tools Built Around Three Focused Categories
              </h2>
              <p className="text-sm text-[#64748B] leading-relaxed">
                TollsList.site brings practical financial calculators, domain and text tools, and browser-based security utilities together in one lightweight directory. Because core operations execute locally inside your browser without user accounts, you can open any page, run your task, and export results immediately.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-[#101B35]">Financial Calculators</h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Plan payouts and international transfers before billing clients. Use our{' '}
                  <Link to="/paypal-fee-calculator.html" className="font-semibold text-[#1765D8] hover:underline">
                    Calculate PayPal Fees
                  </Link>{' '}
                  tool for invoice estimates,{' '}
                  <Link to="/cash-plus-calculator.html" className="font-semibold text-[#1765D8] hover:underline">
                    Calculate Cash Plus Transfer Fees
                  </Link>{' '}
                  in MAD, or{' '}
                  <Link to="/currency-converter.html" className="font-semibold text-[#1765D8] hover:underline">
                    Convert Currencies Online
                  </Link>{' '}
                  across USD, EUR, GBP, SAR, and MAD.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-bold text-[#101B35]">Security &amp; Developer Tools</h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Work cleanly across QA sandboxes and daily authentication tasks.{' '}
                  <Link to="/bin-generator.html" className="font-semibold text-[#1765D8] hover:underline">
                    Generate Test BIN Numbers
                  </Link>{' '}
                  for staging forms,{' '}
                  <Link to="/2fa-authenticator.html" className="font-semibold text-[#1765D8] hover:underline">
                    Generate TOTP Codes
                  </Link>{' '}
                  locally in memory, or use{' '}
                  <Link to="/file-transfer.html" className="font-semibold text-[#1765D8] hover:underline">
                    P2P File Sharing
                  </Link>{' '}
                  to transfer snippets and files between devices.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-bold text-[#101B35]">Online Text &amp; Domain Tools</h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Process messy web data cleanly without spreadsheets. Open our{' '}
                  <Link to="/domain-text-toolkit.html" className="font-semibold text-[#1765D8] hover:underline">
                    Extract Domains From Text
                  </Link>{' '}
                  workspace for multi-line find &amp; replace and bulk HTTPS formatting, or use our{' '}
                  <Link to="/email-extractor.html" className="font-semibold text-[#1765D8] hover:underline">
                    Free Email Extractor
                  </Link>{' '}
                  to pull deduplicated email lists from any text or HTML snippet.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* I. Call to Action */}
      <section className="bg-white py-14 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-[#1765D8] via-[#1D5AD6] to-[#4338CA] text-white p-8 sm:p-12 md:p-14 shadow-xl shadow-blue-900/10">
            <div className="absolute inset-0 bg-tech-grid pointer-events-none opacity-80" />
            <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight [text-wrap:balance]">
                  Everything You Need, All in One Place
                </h2>
                <p className="text-sm sm:text-base text-blue-100 leading-relaxed">
                  Explore our collection of free online tools and simplify your everyday tasks.
                </p>
              </div>
              <div className="shrink-0">
                <button
                  type="button"
                  onClick={() => scrollToSection('directory')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-slate-100 text-[#101B35] text-sm font-bold shadow-md transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Explore Tools Now</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function ToolDirectoryCard({
  tool,
  starred,
  onToggleFavorite,
}: {
  tool: ToolCatalogItem;
  starred: boolean;
  onToggleFavorite: (toolId: string) => void;
}) {
  return (
    <article className="relative group bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs hover:shadow-md hover:border-[#1765D8]/50 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between cursor-pointer">
      {/* Full-card stretched link so clicking anywhere on the card navigates */}
      <Link
        to={tool.path}
        aria-label={`Open ${tool.name}`}
        className="absolute inset-0 z-0 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#1765D8]"
      />

      <div className="space-y-4 pointer-events-none">
        <div className="flex items-center justify-between gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#F3F6FB] group-hover:bg-blue-50 border border-slate-200/70 flex items-center justify-center text-[#1765D8] transition-colors">
            {getToolIcon(tool.id, 'w-5 h-5')}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-medium text-[#64748B]">
              {tool.processingMode}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onToggleFavorite(tool.id);
              }}
              aria-pressed={starred}
              aria-label={starred ? `Remove ${tool.name} from favorites` : `Add ${tool.name} to favorites`}
              title={starred ? 'Remove from Favorites' : 'Save to Favorites'}
              className={`relative z-10 pointer-events-auto p-1.5 rounded-lg border transition-colors cursor-pointer ${
                starred
                  ? 'bg-amber-50 border-amber-200 text-amber-500 hover:bg-amber-100'
                  : 'bg-[#F3F6FB] border-slate-200/70 text-slate-400 hover:text-amber-500 hover:border-amber-200 hover:bg-amber-50/70'
              }`}
            >
              <Star className={`w-4 h-4 ${starred ? 'fill-amber-400 text-amber-500' : ''}`} />
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <h4 className="text-base font-bold text-[#101B35] group-hover:text-[#1765D8] transition-colors">
            {tool.name}
          </h4>
          <p className="text-xs text-[#64748B] leading-relaxed">
            {tool.shortDesc}
          </p>
        </div>
      </div>

      <div className="pt-5 mt-5 border-t border-slate-100 pointer-events-none">
        <div className="w-full inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#F3F6FB] group-hover:bg-[#1765D8] text-[#101B35] group-hover:text-white text-xs font-semibold transition-colors">
          <span>Open Tool</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
        </div>
      </div>
    </article>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-5 space-y-2.5">
      <div className="w-9 h-9 rounded-lg bg-[#F3F6FB] border border-slate-200/60 flex items-center justify-center text-[#1765D8]">
        {icon}
      </div>
      <h3 className="text-sm font-bold text-[#101B35]">{title}</h3>
      <p className="text-xs text-[#64748B] leading-relaxed">{description}</p>
    </div>
  );
}
