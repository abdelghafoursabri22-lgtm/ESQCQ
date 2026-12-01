import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Globe,
  Link2,
  Mail,
  Layers,
  Copy,
  Check,
  Download,
  Trash2,
  ArrowLeftRight,
  ArrowUpDown,
  Search,
  Sparkles,
  AlertCircle,
  AlertTriangle,
  Undo2,
  Redo2,
  Filter,
  Type,
  Wand2,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import {
  extractFromText,
  cleanDomainList,
  processLines,
  findAndReplaceText,
  transformText,
  getTextMetrics,
  type ExtractionFilter,
  type LineOperation,
  type TextTransformAction,
} from '../utils/domainTextUtils';

type ToolkitMode = 'extract' | 'cleaner' | 'lines' | 'replace' | 'transform';

const SAMPLE_INPUT = `https://www.ToolsList.site/domain-text-toolkit.html?ref=home
http://blog.example.com/posts/2026
https://api.service.co.uk:8443/v2/status
sub.portal.company.org/login
WWW.GOOGLE.COM
support@toolslist.site
admin@mail.example.org
invalid-entry-without-tld
192.168.1.1
not a valid domain
duplicate.example.com
https://duplicate.example.com/about`;

export default function DomainTextToolkit() {
  const [mode, setMode] = useState<ToolkitMode>('extract');

  // Input & Undo/Redo history
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>(['']);
  const [historyIndex, setHistoryIndex] = useState(0);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Output & Feedback state
  const [output, setOutput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [malformedList, setMalformedList] = useState<string[]>([]);
  const [showMalformedDetails, setShowMalformedDetails] = useState(false);
  const [copied, setCopied] = useState(false);

  // Extract Mode State
  const [extractFilter, setExtractFilter] = useState<ExtractionFilter>('domains');
  const [extractDeduplicate, setExtractDeduplicate] = useState(true);
  const [extractSortAz, setExtractSortAz] = useState(false);
  const [extractStripWww, setExtractStripWww] = useState(true);
  const [extractRootOnly, setExtractRootOnly] = useState(false);
  const [extractIncludeEmailDomains, setExtractIncludeEmailDomains] = useState(false);

  // Domain Cleaner Mode State
  const [cleanStripWww, setCleanStripWww] = useState(true);
  const [cleanRootOnly, setCleanRootOnly] = useState(false);
  const [cleanDeduplicate, setCleanDeduplicate] = useState(true);
  const [cleanSortOrder, setCleanSortOrder] = useState<'none' | 'az' | 'za'>('az');
  const [cleanAddProtocol, setCleanAddProtocol] = useState<'none' | 'https' | 'http'>('none');
  const [cleanOutputFormat, setCleanOutputFormat] = useState<'lines' | 'csv' | 'json' | 'markdown'>('lines');
  const [cleanIncludeEmailDomains, setCleanIncludeEmailDomains] = useState(true);

  // List & Lines Mode State
  const [lineKeyword, setLineKeyword] = useState('');
  const [lineFilterCaseSensitive, setLineFilterCaseSensitive] = useState(false);
  const [linePrefix, setLinePrefix] = useState('');
  const [lineSuffix, setLineSuffix] = useState('');

  // Find & Replace Mode State
  const [findQuery, setFindQuery] = useState('');
  const [replaceValue, setReplaceValue] = useState('');
  const [replaceCaseSensitive, setReplaceCaseSensitive] = useState(false);
  const [replaceWholeWord, setReplaceWholeWord] = useState(false);
  const [replaceUseRegex, setReplaceUseRegex] = useState(false);

  // Push input snapshot to undo stack
  const pushHistory = (nextVal: string) => {
    setHistory((prev) => {
      const sliced = prev.slice(0, historyIndex + 1);
      if (sliced[sliced.length - 1] === nextVal) return sliced;
      const next = [...sliced, nextVal];
      setHistoryIndex(next.length - 1);
      return next;
    });
  };

  const updateInputImmediate = (nextVal: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setInput(nextVal);
    pushHistory(nextVal);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setInput(val);
    setErrorMsg(null);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      pushHistory(val);
    }, 600);

    if (mode === 'extract') {
      runExtractWithText(val, extractFilter, {
        deduplicate: extractDeduplicate,
        sortAz: extractSortAz,
        stripWww: extractStripWww,
        rootOnly: extractRootOnly,
        includeEmailDomains: extractIncludeEmailDomains,
      }, true);
    }
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      const nextIdx = historyIndex - 1;
      const val = history[nextIdx];
      setHistoryIndex(nextIdx);
      setInput(val);
      setErrorMsg(null);
      if (mode === 'extract') {
        runExtractWithText(val, extractFilter, {
          deduplicate: extractDeduplicate,
          sortAz: extractSortAz,
          stripWww: extractStripWww,
          rootOnly: extractRootOnly,
          includeEmailDomains: extractIncludeEmailDomains,
        }, true);
      }
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      const nextIdx = historyIndex + 1;
      const val = history[nextIdx];
      setHistoryIndex(nextIdx);
      setInput(val);
      setErrorMsg(null);
      if (mode === 'extract') {
        runExtractWithText(val, extractFilter, {
          deduplicate: extractDeduplicate,
          sortAz: extractSortAz,
          stripWww: extractStripWww,
          rootOnly: extractRootOnly,
          includeEmailDomains: extractIncludeEmailDomains,
        }, true);
      }
    }
  };

  const resetFeedback = () => {
    setErrorMsg(null);
    setStatusMsg(null);
    setMalformedList([]);
    setShowMalformedDetails(false);
  };

  // --- Operations ---

  const runExtractWithText = (
    sourceText: string,
    filter: ExtractionFilter,
    opts: {
      deduplicate: boolean;
      sortAz: boolean;
      stripWww: boolean;
      rootOnly: boolean;
      includeEmailDomains: boolean;
    },
    silentEmpty = false
  ) => {
    resetFeedback();
    if (!sourceText.trim()) {
      setOutput('');
      if (!silentEmpty) {
        setErrorMsg('Please enter or paste text in the input area before extracting.');
      }
      return;
    }

    const result = extractFromText(sourceText, filter, opts);
    setOutput(result.items.join('\n'));
    if (result.items.length === 0) {
      setStatusMsg(`No matching ${filter === 'all' ? 'domains, URLs, or emails' : filter} found in input.`);
    } else {
      const dedupeInfo = opts.deduplicate && result.duplicatesRemoved > 0
        ? ` · ${result.duplicatesRemoved} duplicate(s) removed`
        : '';
      setStatusMsg(`Extracted ${result.items.length} item(s)${dedupeInfo}.`);
    }
  };

  const runCleanDomains = (
    sourceText = input,
    opts = {
      stripWww: cleanStripWww,
      rootOnly: cleanRootOnly,
      deduplicate: cleanDeduplicate,
      sortOrder: cleanSortOrder,
      addProtocol: cleanAddProtocol,
      outputFormat: cleanOutputFormat,
      includeEmailDomains: cleanIncludeEmailDomains,
    }
  ) => {
    resetFeedback();
    if (!sourceText.trim()) {
      setErrorMsg('Please enter one or more domains or URLs in the input area first.');
      return;
    }

    const res = cleanDomainList(sourceText, opts);
    setOutput(res.output);
    setMalformedList(res.malformedEntries);

    if (res.validCount === 0 && res.malformedEntries.length > 0) {
      setErrorMsg(`No valid domains found. ${res.malformedEntries.length} malformed entry/entries could not be parsed.`);
    } else {
      const parts = [`Cleaned ${res.validCount} valid domain(s)`];
      if (res.duplicatesRemoved > 0) parts.push(`${res.duplicatesRemoved} duplicate(s) removed`);
      if (res.malformedEntries.length > 0) parts.push(`${res.malformedEntries.length} malformed entry/entries skipped`);
      setStatusMsg(parts.join(' · ') + '.');
    }
  };

  const runLineOp = (op: LineOperation) => {
    resetFeedback();
    if (!input.trim()) {
      setErrorMsg('Please enter text lines in the input area first.');
      return;
    }

    const res = processLines(input, op, {
      keyword: lineKeyword,
      prefix: linePrefix,
      suffix: lineSuffix,
      caseSensitive: lineFilterCaseSensitive,
    });

    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    setOutput(res.output);
    setStatusMsg(res.stats);
  };

  const runFindReplace = () => {
    resetFeedback();
    if (!input.trim()) {
      setErrorMsg('Please enter text in the input area first.');
      return;
    }

    const res = findAndReplaceText(input, {
      find: findQuery,
      replace: replaceValue,
      caseSensitive: replaceCaseSensitive,
      wholeWord: replaceWholeWord,
      useRegex: replaceUseRegex,
    });

    if (res.error) {
      setErrorMsg(res.error);
      return;
    }

    setOutput(res.output);
    if (res.count === 0) {
      setStatusMsg(`No matches found for "${findQuery}". Output reflects unchanged input.`);
    } else {
      setStatusMsg(`Replaced ${res.count} occurrence(s) successfully.`);
    }
  };

  const runTransform = (action: TextTransformAction) => {
    resetFeedback();
    if (!input.trim()) {
      setErrorMsg('Please enter text in the input area first.');
      return;
    }

    const res = transformText(input, action);
    setOutput(res.output);
    setStatusMsg(res.stats);
  };

  // --- Utility Actions ---

  const handleLoadSample = () => {
    updateInputImmediate(SAMPLE_INPUT);
    resetFeedback();
    if (mode === 'extract') {
      runExtractWithText(SAMPLE_INPUT, extractFilter, {
        deduplicate: extractDeduplicate,
        sortAz: extractSortAz,
        stripWww: extractStripWww,
        rootOnly: extractRootOnly,
        includeEmailDomains: extractIncludeEmailDomains,
      });
    } else if (mode === 'cleaner') {
      runCleanDomains(SAMPLE_INPUT);
    } else {
      setStatusMsg('Sample domains & mixed text loaded into input.');
    }
  };

  const handleClearInput = () => {
    updateInputImmediate('');
    setErrorMsg(null);
    setStatusMsg(null);
    setMalformedList([]);
    if (mode === 'extract') {
      setOutput('');
    }
  };

  const handleClearOutput = () => {
    setOutput('');
    setErrorMsg(null);
    setStatusMsg(null);
    setMalformedList([]);
    setShowMalformedDetails(false);
  };

  const handleMoveOutputToInput = () => {
    if (!output) return;
    updateInputImmediate(output);
    setStatusMsg('Moved output into input for further processing.');
    setErrorMsg(null);
  };

  const handleCopyOutput = async () => {
    if (!output) {
      setErrorMsg('There are no results to copy yet.');
      return;
    }
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for restricted iframe contexts
      const textarea = document.createElement('textarea');
      textarea.value = output;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        setErrorMsg('Could not copy automatically. Please select and copy from the results box.');
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const handleDownloadTxt = () => {
    if (!output) {
      setErrorMsg('There are no results to download yet.');
      return;
    }
    const blob = new Blob([output], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `domain-text-toolkit-${mode}-results.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setStatusMsg('Downloaded results as TXT file.');
  };

  const handleModeSwitch = (nextMode: ToolkitMode) => {
    setMode(nextMode);
    setErrorMsg(null);
    setMalformedList([]);
    setShowMalformedDetails(false);
    if (nextMode === 'extract' && input.trim()) {
      runExtractWithText(input, extractFilter, {
        deduplicate: extractDeduplicate,
        sortAz: extractSortAz,
        stripWww: extractStripWww,
        rootOnly: extractRootOnly,
        includeEmailDomains: extractIncludeEmailDomains,
      }, true);
    } else if (nextMode === 'cleaner' && input.trim()) {
      runCleanDomains(input);
    } else {
      setStatusMsg(null);
    }
  };

  // Live metrics
  const inputMetrics = getTextMetrics(input);
  const outputMetrics = getTextMetrics(output);
  const liveExtractionPreview = extractFromText(input, 'all', {
    deduplicate: true,
    sortAz: false,
    stripWww: extractStripWww,
    rootOnly: extractRootOnly,
    includeEmailDomains: extractIncludeEmailDomains,
  });

  const tabs: { id: ToolkitMode; label: string; icon: React.ReactNode }[] = [
    { id: 'extract', label: 'Extract', icon: <Globe className="w-3.5 h-3.5" /> },
    { id: 'cleaner', label: 'Domain Cleaner', icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'lines', label: 'List & Lines', icon: <ArrowUpDown className="w-3.5 h-3.5" /> },
    { id: 'replace', label: 'Find & Replace', icon: <Search className="w-3.5 h-3.5" /> },
    { id: 'transform', label: 'Text Transform', icon: <Type className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="w-full space-y-6 text-left">
      {/* Top Mode Switcher + Quick Detection Summary */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-gray-100">
        <div className="flex flex-wrap gap-1.5 bg-gray-100 p-1.5 rounded-xl">
          {tabs.map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleModeSwitch(tab.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-white text-purple-600 shadow-xs'
                    : 'text-gray-500 hover:text-gray-800 hover:bg-white/50'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Quick Live Detection Pills */}
        <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
          <span className="px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-100">
            Domains: {liveExtractionPreview.counts.domains}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100">
            URLs: {liveExtractionPreview.counts.urls}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100">
            Emails: {liveExtractionPreview.counts.emails}
          </span>
        </div>
      </div>

      {/* Operation Controls Panel */}
      <div className="bg-gray-50/80 border border-gray-200/80 rounded-xl p-4 space-y-4">
        {mode === 'extract' && (
          <div className="space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mr-1">
                  Extract Target:
                </span>
                {(
                  [
                    { id: 'domains', label: 'Domains', icon: <Globe className="w-3 h-3" /> },
                    { id: 'urls', label: 'Full URLs', icon: <Link2 className="w-3 h-3" /> },
                    { id: 'emails', label: 'Emails', icon: <Mail className="w-3 h-3" /> },
                    { id: 'all', label: 'All Matches', icon: <Sparkles className="w-3 h-3" /> },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setExtractFilter(item.id);
                      runExtractWithText(
                        input,
                        item.id,
                        {
                          deduplicate: extractDeduplicate,
                          sortAz: extractSortAz,
                          stripWww: extractStripWww,
                          rootOnly: extractRootOnly,
                          includeEmailDomains: extractIncludeEmailDomains,
                        },
                        !input.trim()
                      );
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
                      extractFilter === item.id
                        ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                        : 'bg-white text-gray-600 border-gray-200 hover:border-purple-300 hover:text-purple-600'
                    }`}
                  >
                    {item.icon}
                    {item.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  runExtractWithText(input, extractFilter, {
                    deduplicate: extractDeduplicate,
                    sortAz: extractSortAz,
                    stripWww: extractStripWww,
                    rootOnly: extractRootOnly,
                    includeEmailDomains: extractIncludeEmailDomains,
                  })
                }
                className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
              >
                Extract Now
              </button>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-xs font-medium text-gray-600">
              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={extractDeduplicate}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setExtractDeduplicate(checked);
                    if (input.trim()) {
                      runExtractWithText(input, extractFilter, {
                        deduplicate: checked,
                        sortAz: extractSortAz,
                        stripWww: extractStripWww,
                        rootOnly: extractRootOnly,
                        includeEmailDomains: extractIncludeEmailDomains,
                      }, true);
                    }
                  }}
                  className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                />
                Remove Duplicates
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={extractSortAz}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setExtractSortAz(checked);
                    if (input.trim()) {
                      runExtractWithText(input, extractFilter, {
                        deduplicate: extractDeduplicate,
                        sortAz: checked,
                        stripWww: extractStripWww,
                        rootOnly: extractRootOnly,
                        includeEmailDomains: extractIncludeEmailDomains,
                      }, true);
                    }
                  }}
                  className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                />
                Sort A–Z
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={extractStripWww}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setExtractStripWww(checked);
                    if (input.trim()) {
                      runExtractWithText(input, extractFilter, {
                        deduplicate: extractDeduplicate,
                        sortAz: extractSortAz,
                        stripWww: checked,
                        rootOnly: extractRootOnly,
                        includeEmailDomains: extractIncludeEmailDomains,
                      }, true);
                    }
                  }}
                  className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                />
                Strip www.
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={extractRootOnly}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setExtractRootOnly(checked);
                    if (input.trim()) {
                      runExtractWithText(input, extractFilter, {
                        deduplicate: extractDeduplicate,
                        sortAz: extractSortAz,
                        stripWww: extractStripWww,
                        rootOnly: checked,
                        includeEmailDomains: extractIncludeEmailDomains,
                      }, true);
                    }
                  }}
                  className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                />
                Root Domains Only
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={extractIncludeEmailDomains}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setExtractIncludeEmailDomains(checked);
                    if (input.trim()) {
                      runExtractWithText(input, extractFilter, {
                        deduplicate: extractDeduplicate,
                        sortAz: extractSortAz,
                        stripWww: extractStripWww,
                        rootOnly: extractRootOnly,
                        includeEmailDomains: checked,
                      }, true);
                    }
                  }}
                  className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                />
                Include Email Domains
              </label>
            </div>
          </div>
        )}

        {mode === 'cleaner' && (
          <div className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                  Sort Order
                </label>
                <select
                  value={cleanSortOrder}
                  onChange={(e) => {
                    const val = e.target.value as 'none' | 'az' | 'za';
                    setCleanSortOrder(val);
                    if (input.trim()) {
                      runCleanDomains(input, {
                        stripWww: cleanStripWww,
                        rootOnly: cleanRootOnly,
                        deduplicate: cleanDeduplicate,
                        sortOrder: val,
                        addProtocol: cleanAddProtocol,
                        outputFormat: cleanOutputFormat,
                        includeEmailDomains: cleanIncludeEmailDomains,
                      });
                    }
                  }}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-semibold text-gray-700 focus:outline-none focus:border-purple-500"
                >
                  <option value="none">Keep Original Order</option>
                  <option value="az">Sort A → Z</option>
                  <option value="za">Sort Z → A</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                  Protocol Prefix
                </label>
                <select
                  value={cleanAddProtocol}
                  onChange={(e) => {
                    const val = e.target.value as 'none' | 'https' | 'http';
                    setCleanAddProtocol(val);
                    if (input.trim()) {
                      runCleanDomains(input, {
                        stripWww: cleanStripWww,
                        rootOnly: cleanRootOnly,
                        deduplicate: cleanDeduplicate,
                        sortOrder: cleanSortOrder,
                        addProtocol: val,
                        outputFormat: cleanOutputFormat,
                        includeEmailDomains: cleanIncludeEmailDomains,
                      });
                    }
                  }}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-semibold text-gray-700 focus:outline-none focus:border-purple-500"
                >
                  <option value="none">Domain Only (example.com)</option>
                  <option value="https">Add https://</option>
                  <option value="http">Add http://</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                  Output Format
                </label>
                <select
                  value={cleanOutputFormat}
                  onChange={(e) => {
                    const val = e.target.value as 'lines' | 'csv' | 'json' | 'markdown';
                    setCleanOutputFormat(val);
                    if (input.trim()) {
                      runCleanDomains(input, {
                        stripWww: cleanStripWww,
                        rootOnly: cleanRootOnly,
                        deduplicate: cleanDeduplicate,
                        sortOrder: cleanSortOrder,
                        addProtocol: cleanAddProtocol,
                        outputFormat: val,
                        includeEmailDomains: cleanIncludeEmailDomains,
                      });
                    }
                  }}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-semibold text-gray-700 focus:outline-none focus:border-purple-500"
                >
                  <option value="lines">One Per Line</option>
                  <option value="csv">Comma-Separated (CSV)</option>
                  <option value="json">JSON Array</option>
                  <option value="markdown">Markdown Links</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => runCleanDomains()}
                  className="w-full py-2 px-4 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Clean & Validate Domains
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-gray-600">
              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={cleanStripWww}
                  onChange={(e) => setCleanStripWww(e.target.checked)}
                  className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                />
                Strip www.
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={cleanRootOnly}
                  onChange={(e) => setCleanRootOnly(e.target.checked)}
                  className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                />
                Convert to Root Domain
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={cleanDeduplicate}
                  onChange={(e) => setCleanDeduplicate(e.target.checked)}
                  className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                />
                Deduplicate
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={cleanIncludeEmailDomains}
                  onChange={(e) => setCleanIncludeEmailDomains(e.target.checked)}
                  className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                />
                Extract Host from Emails
              </label>
            </div>
          </div>
        )}

        {mode === 'lines' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { op: 'dedupe-ci', label: 'Deduplicate (Ignore Case)' },
                  { op: 'dedupe-cs', label: 'Deduplicate (Exact)' },
                  { op: 'sort-az', label: 'Sort A → Z' },
                  { op: 'sort-za', label: 'Sort Z → A' },
                  { op: 'sort-len-asc', label: 'Shortest First' },
                  { op: 'sort-len-desc', label: 'Longest First' },
                  { op: 'reverse', label: 'Reverse Lines' },
                  { op: 'trim', label: 'Trim Whitespace' },
                  { op: 'remove-empty', label: 'Remove Empty Lines' },
                ] as const
              ).map((item) => (
                <button
                  key={item.op}
                  type="button"
                  onClick={() => runLineOp(item.op)}
                  className="px-3 py-1.5 rounded-lg bg-white border border-gray-200 hover:border-purple-400 hover:text-purple-600 text-gray-700 text-xs font-semibold transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-2 border-t border-gray-200/70">
              {/* Filter Lines */}
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                <div className="relative flex-1 min-w-[140px]">
                  <Filter className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={lineKeyword}
                    onChange={(e) => setLineKeyword(e.target.value)}
                    placeholder="Filter keyword..."
                    className="w-full bg-white border border-gray-200 rounded-lg pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-purple-500"
                  />
                </div>
                <label className="inline-flex items-center gap-1 text-[11px] font-medium text-gray-600 cursor-pointer select-none shrink-0">
                  <input
                    type="checkbox"
                    checked={lineFilterCaseSensitive}
                    onChange={(e) => setLineFilterCaseSensitive(e.target.checked)}
                    className="rounded border-gray-300 text-purple-600"
                  />
                  Aa
                </label>
                <button
                  type="button"
                  onClick={() => runLineOp('filter-include')}
                  className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
                >
                  Keep Matching
                </button>
                <button
                  type="button"
                  onClick={() => runLineOp('filter-exclude')}
                  className="px-3 py-1.5 rounded-lg bg-white border border-gray-200 hover:border-purple-400 text-gray-700 hover:text-purple-600 text-xs font-bold transition-colors cursor-pointer shrink-0"
                >
                  Remove Matching
                </button>
              </div>

              {/* Prefix / Suffix */}
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                <input
                  type="text"
                  value={linePrefix}
                  onChange={(e) => setLinePrefix(e.target.value)}
                  placeholder="Prefix (e.g. https://)"
                  className="flex-1 min-w-[110px] bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-xs font-mono focus:outline-none focus:border-purple-500"
                />
                <input
                  type="text"
                  value={lineSuffix}
                  onChange={(e) => setLineSuffix(e.target.value)}
                  placeholder="Suffix (e.g. /)"
                  className="flex-1 min-w-[110px] bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-xs font-mono focus:outline-none focus:border-purple-500"
                />
                <button
                  type="button"
                  onClick={() => runLineOp('add-prefix-suffix')}
                  className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
                >
                  Apply Wrap
                </button>
              </div>
            </div>
          </div>
        )}

        {mode === 'replace' && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <div className="md:col-span-5">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                  Find
                </label>
                <input
                  type="text"
                  value={findQuery}
                  onChange={(e) => setFindQuery(e.target.value)}
                  placeholder={replaceUseRegex ? 'Regex pattern e.g. ^https?://' : 'Text to find...'}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-mono focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="md:col-span-5">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                  Replace With
                </label>
                <input
                  type="text"
                  value={replaceValue}
                  onChange={(e) => setReplaceValue(e.target.value)}
                  placeholder="Replacement text (leave empty to remove)..."
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs font-mono focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="md:col-span-2">
                <button
                  type="button"
                  onClick={runFindReplace}
                  className="w-full py-2 px-4 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Replace All
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-gray-600">
              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={replaceCaseSensitive}
                  onChange={(e) => setReplaceCaseSensitive(e.target.checked)}
                  className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                />
                Case Sensitive
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={replaceWholeWord}
                  onChange={(e) => setReplaceWholeWord(e.target.checked)}
                  className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                />
                Whole Word
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={replaceUseRegex}
                  onChange={(e) => setReplaceUseRegex(e.target.checked)}
                  className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                />
                Regular Expression (RegExp)
              </label>
            </div>
          </div>
        )}

        {mode === 'transform' && (
          <div className="flex flex-wrap gap-2">
            {(
              [
                { action: 'upper', label: 'UPPERCASE' },
                { action: 'lower', label: 'lowercase' },
                { action: 'title', label: 'Title Case' },
                { action: 'sentence', label: 'Sentence case' },
                { action: 'snake', label: 'snake_case' },
                { action: 'kebab', label: 'kebab-case' },
                { action: 'clean-spaces', label: 'Normalize Spaces' },
                { action: 'strip-html', label: 'Strip HTML Tags' },
                { action: 'number-lines', label: 'Number Lines' },
              ] as const
            ).map((item) => (
              <button
                key={item.action}
                type="button"
                onClick={() => runTransform(item.action)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-gray-200 hover:border-purple-400 hover:text-purple-600 text-gray-700 text-xs font-semibold transition-colors cursor-pointer"
              >
                <Wand2 className="w-3 h-3 text-purple-500" />
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Feedback / Error / Malformed Entries Banner */}
      <AnimatePresence mode="wait">
        {errorMsg && (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            <span>{errorMsg}</span>
          </motion.div>
        )}

        {!errorMsg && statusMsg && (
          <motion.div
            key="status"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className={`p-3.5 rounded-xl border text-xs font-semibold space-y-2 ${
              malformedList.length > 0
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-purple-50 border-purple-100 text-purple-900'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {malformedList.length > 0 ? (
                  <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-purple-600" />
                )}
                <span>{statusMsg}</span>
              </div>

              {malformedList.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowMalformedDetails((prev) => !prev)}
                  className="text-[11px] underline font-bold text-amber-800 hover:text-amber-950 cursor-pointer"
                >
                  {showMalformedDetails ? 'Hide skipped entries' : `Inspect ${malformedList.length} skipped`}
                </button>
              )}
            </div>

            {showMalformedDetails && malformedList.length > 0 && (
              <div className="bg-white/80 border border-amber-200 rounded-lg p-2.5 font-mono text-[11px] text-amber-900 max-h-28 overflow-y-auto">
                {malformedList.map((entry, idx) => (
                  <div key={`${entry}-${idx}`} className="truncate">
                    • {entry}
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dual-Pane Workspace: Input & Output */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        {/* Left Pane: Input Area */}
        <div className="flex flex-col bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 bg-gray-50/70 border-b border-gray-100 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-gray-700">
              Input Text / Domain List
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleLoadSample}
                className="px-2.5 py-1 rounded-md bg-purple-50 hover:bg-purple-100 text-purple-700 text-[10.5px] font-bold transition-colors cursor-pointer"
              >
                Load Sample
              </button>

              <button
                type="button"
                onClick={handleUndo}
                disabled={historyIndex <= 0}
                title="Undo input change"
                className="p-1.5 rounded-md bg-white border border-gray-200 text-gray-500 hover:text-purple-600 disabled:opacity-40 cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={handleRedo}
                disabled={historyIndex >= history.length - 1}
                title="Redo input change"
                className="p-1.5 rounded-md bg-white border border-gray-200 text-gray-500 hover:text-purple-600 disabled:opacity-40 cursor-pointer"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={handleClearInput}
                disabled={!input}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-gray-200 hover:border-red-200 hover:bg-red-50 text-gray-600 hover:text-red-600 text-[10.5px] font-bold transition-colors disabled:opacity-40 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                Clear Input
              </button>
            </div>
          </div>

          <textarea
            value={input}
            onChange={handleInputChange}
            placeholder="Paste multi-line domains, URLs, emails, server logs, or raw text here..."
            spellCheck={false}
            className="w-full flex-1 min-h-[260px] md:min-h-[300px] p-4 bg-white text-xs font-mono text-gray-800 placeholder:text-gray-300 focus:outline-none resize-y leading-relaxed"
          />

          <div className="px-4 py-2.5 bg-gray-50/70 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-gray-500">
            <div className="flex flex-wrap items-center gap-3">
              <span>
                Lines: <strong className="font-mono text-purple-600">{inputMetrics.lines}</strong>
              </span>
              <span>
                Non-empty: <strong className="font-mono text-gray-700">{inputMetrics.nonEmptyLines}</strong>
              </span>
              <span>
                Words: <strong className="font-mono text-gray-700">{inputMetrics.words}</strong>
              </span>
              <span>
                Chars: <strong className="font-mono text-gray-700">{inputMetrics.chars}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Right Pane: Results / Processing Output */}
        <div className="flex flex-col bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 bg-gray-50/70 border-b border-gray-100 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-purple-900">
              Processed Results
            </span>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleMoveOutputToInput}
                disabled={!output}
                title="Send output back to input to chain another operation"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-gray-200 hover:border-purple-300 text-gray-600 hover:text-purple-600 text-[10.5px] font-bold transition-colors disabled:opacity-40 cursor-pointer"
              >
                <ArrowLeft className="w-3 h-3" />
                Use as Input
              </button>

              <button
                type="button"
                onClick={handleCopyOutput}
                disabled={!output}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-purple-600 hover:bg-purple-700 text-white text-[10.5px] font-bold transition-colors disabled:bg-gray-200 disabled:text-gray-400 cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {copied ? 'Copied!' : 'Copy Results'}
              </button>

              <button
                type="button"
                onClick={handleDownloadTxt}
                disabled={!output}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-gray-200 hover:border-purple-300 text-gray-700 hover:text-purple-600 text-[10.5px] font-bold transition-colors disabled:opacity-40 cursor-pointer"
              >
                <Download className="w-3 h-3" />
                Download TXT
              </button>

              <button
                type="button"
                onClick={handleClearOutput}
                disabled={!output && !statusMsg && !errorMsg}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-gray-200 hover:border-red-200 hover:bg-red-50 text-gray-600 hover:text-red-600 text-[10.5px] font-bold transition-colors disabled:opacity-40 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                Clear Output
              </button>
            </div>
          </div>

          <div className="relative flex-1 flex flex-col min-h-[260px] md:min-h-[300px]">
            {output ? (
              <textarea
                value={output}
                readOnly
                spellCheck={false}
                className="w-full flex-1 min-h-[260px] md:min-h-[300px] p-4 bg-gray-50/30 text-xs font-mono text-gray-800 focus:outline-none resize-y leading-relaxed"
              />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-gray-400 space-y-2 select-none">
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-400 flex items-center justify-center mb-1">
                  <ArrowLeftRight className="w-5 h-5" />
                </div>
                <p className="text-xs font-bold text-gray-500">
                  {input.trim()
                    ? 'Select an operation above to generate results'
                    : 'No results yet'}
                </p>
                <p className="text-[11px] max-w-xs text-gray-400 leading-relaxed">
                  {input.trim()
                    ? 'Choose an action button in the control bar above, or switch to Extract mode for instant live extraction.'
                    : 'Paste domains, URLs, or multi-line text on the left — or click "Load Sample" to try all toolkit operations.'}
                </p>
              </div>
            )}
          </div>

          <div className="px-4 py-2.5 bg-gray-50/70 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-gray-500">
            <div className="flex flex-wrap items-center gap-3">
              <span>
                Lines: <strong className="font-mono text-purple-600">{outputMetrics.lines}</strong>
              </span>
              <span>
                Non-empty: <strong className="font-mono text-gray-700">{outputMetrics.nonEmptyLines}</strong>
              </span>
              <span>
                Words: <strong className="font-mono text-gray-700">{outputMetrics.words}</strong>
              </span>
              <span>
                Chars: <strong className="font-mono text-gray-700">{outputMetrics.chars}</strong>
              </span>
            </div>
            <span className="text-[10px] text-gray-400 uppercase tracking-wider">
              100% Local Processing
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
