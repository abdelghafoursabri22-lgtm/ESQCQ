import React, { useState } from 'react';
import { Copy, Check, Download, Trash2, AlertCircle, Info } from 'lucide-react';
import {
  extractFromText,
  findAndReplaceText,
  addHttpsToDomains,
  type ExtractionFilter,
} from '../utils/domainTextUtils';
import {
  buildDatedFilename,
  copyTextToClipboard,
  downloadResultFile,
} from '../utils/resultActions';
import { useToast } from './ui/ToastProvider';

type ActiveTab = 'replace' | 'extract' | 'https';

export default function DomainTextToolkit() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('replace');

  // Independent internal workflow states
  const [originalInput, setOriginalInput] = useState('');
  const [findReplaceResults, setFindReplaceResults] = useState('');
  const [extractedResults, setExtractedResults] = useState('');
  const [httpsResults, setHttpsResults] = useState('');

  // Track whether Extract tab is showing extracted results vs raw input draft, and if HTTPS was cleared
  const [extractShowingResult, setExtractShowingResult] = useState(false);
  const [httpsCleared, setHttpsCleared] = useState(false);

  // Single visible textarea content
  const [textareaContent, setTextareaContent] = useState('');

  // Per-tab status summaries
  const [findReplaceSummary, setFindReplaceSummary] = useState<string | null>(null);
  const [extractSummary, setExtractSummary] = useState<string | null>(null);
  const [httpsSummary, setHttpsSummary] = useState<string | null>(null);

  // Tab 1: Find & Replace options
  const [findQuery, setFindQuery] = useState('');
  const [replaceValue, setReplaceValue] = useState('');
  const [replaceCaseSensitive, setReplaceCaseSensitive] = useState(false);
  const [replaceWholeWord, setReplaceWholeWord] = useState(false);
  const [replaceAllMatches, setReplaceAllMatches] = useState(true);

  // Tab 2: Extract options
  const [extractTarget, setExtractTarget] = useState<ExtractionFilter>('domains');
  const [extractDeduplicate, setExtractDeduplicate] = useState(true);
  const [extractSortAz, setExtractSortAz] = useState(false);
  const [extractStripWww, setExtractStripWww] = useState(false);

  // Tab 3: Add HTTPS options
  const [httpsPreserveExisting, setHttpsPreserveExisting] = useState(true);
  const [httpsRemoveDuplicates, setHttpsRemoveDuplicates] = useState(false);

  // Inline validation & copy state
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const { showToast } = useToast();

  const hasContent = textareaContent.trim().length > 0;
  const hasExtractedSource = extractedResults.trim().length > 0;

  const activeSummary =
    activeTab === 'replace'
      ? findReplaceSummary
      : activeTab === 'extract'
      ? extractSummary
      : httpsSummary || (!httpsCleared && hasExtractedSource ? 'Loaded from Extract results' : null);

  // Switch tabs and load the corresponding workflow state into the SAME textarea
  const handleTabChange = (nextTab: ActiveTab) => {
    setActiveTab(nextTab);
    setErrorMsg(null);

    if (nextTab === 'replace') {
      setTextareaContent(findReplaceResults);
    } else if (nextTab === 'extract') {
      setTextareaContent(extractShowingResult ? extractedResults : originalInput);
    } else {
      if (httpsResults !== '') {
        setTextareaContent(httpsResults);
      } else if (!httpsCleared) {
        setTextareaContent(extractedResults);
      } else {
        setTextareaContent('');
      }
    }
  };

  // Update the active workflow state when editing the single textarea
  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    if (errorMsg) setErrorMsg(null);
    setTextareaContent(val);

    if (activeTab === 'replace') {
      setFindReplaceResults(val);
      setFindReplaceSummary(null);
    } else if (activeTab === 'extract') {
      setOriginalInput(val);
      setExtractShowingResult(false);
      setExtractSummary(null);
    }
  };

  // Tab 1: Independent Find & Replace directly on current textarea content
  const handleRunReplace = () => {
    setErrorMsg(null);

    if (!textareaContent.trim()) {
      setErrorMsg('Please enter text in the textarea first.');
      return;
    }

    if (!findQuery) {
      setErrorMsg('Please enter text to search for in the Find field.');
      return;
    }

    const res = findAndReplaceText(textareaContent, {
      find: findQuery,
      replace: replaceValue,
      caseSensitive: replaceCaseSensitive,
      wholeWord: replaceWholeWord,
      useRegex: false,
      replaceAll: replaceAllMatches,
    });

    if (res.error) {
      setErrorMsg(res.error);
      return;
    }

    setFindReplaceResults(res.output);
    setTextareaContent(res.output);
    setFindReplaceSummary(
      res.count === 0
        ? `0 replacements made — "${findQuery}" was not found.`
        : `${res.count} replacement${res.count === 1 ? '' : 's'} applied`
    );
  };

  // Tab 2: Extract from current textarea content, save internally, and replace textarea content
  const handleRunExtract = () => {
    setErrorMsg(null);

    if (!textareaContent.trim()) {
      setErrorMsg('Please paste text, URLs, or HTML content into the textarea first.');
      return;
    }

    const sourceSnapshot = textareaContent;
    setOriginalInput(sourceSnapshot);

    const res = extractFromText(sourceSnapshot, extractTarget, {
      deduplicate: extractDeduplicate,
      sortAz: extractSortAz,
      stripWww: extractStripWww,
      rootOnly: false,
      includeEmailDomains: false,
    });

    const nextExtracted = res.items.join('\n');
    setExtractedResults(nextExtracted);
    setExtractShowingResult(true);
    setTextareaContent(nextExtracted);

    // Invalidate previous Add HTTPS results because the Extract source changed
    setHttpsResults('');
    setHttpsSummary(null);
    setHttpsCleared(false);

    if (res.items.length === 0) {
      setExtractSummary('No matching items found.');
      return;
    }

    const dedupeNote =
      extractDeduplicate && res.duplicatesRemoved > 0
        ? ` (${res.duplicatesRemoved} duplicate${res.duplicatesRemoved === 1 ? '' : 's'} removed)`
        : '';
    setExtractSummary(
      `${res.items.length} result${res.items.length === 1 ? '' : 's'} extracted${dedupeNote}`
    );
  };

  // Tab 3: Add HTTPS strictly from latest successful Extract results and replace textarea content
  const handleRunAddHttps = () => {
    setErrorMsg(null);

    if (!extractedResults.trim()) {
      setErrorMsg('Please extract domains first.');
      return;
    }

    const res = addHttpsToDomains(extractedResults, {
      removeDuplicates: httpsRemoveDuplicates,
      preserveExistingProtocols: httpsPreserveExisting,
    });

    if (res.processedCount === 0) {
      setHttpsResults('');
      setHttpsSummary(null);
      setErrorMsg(
        'No eligible domains found in extracted results. Extract domains or URLs first.'
      );
      return;
    }

    setHttpsResults(res.output);
    setHttpsCleared(false);
    setTextareaContent(res.output);

    const notes: string[] = [
      `${res.processedCount} domain${res.processedCount === 1 ? '' : 's'} processed`,
    ];
    if (res.duplicatesRemoved > 0) {
      notes.push(
        `${res.duplicatesRemoved} duplicate${res.duplicatesRemoved === 1 ? '' : 's'} removed`
      );
    }
    if (res.invalidLines.length > 0) {
      notes.push(
        `${res.invalidLines.length} non-domain line${res.invalidLines.length === 1 ? '' : 's'} skipped`
      );
    }
    setHttpsSummary(notes.join(' · '));
  };

  const handlePrimaryAction = () => {
    if (activeTab === 'replace') {
      handleRunReplace();
    } else if (activeTab === 'extract') {
      handleRunExtract();
    } else {
      handleRunAddHttps();
    }
  };

  const handleCopy = async () => {
    if (!hasContent) return;
    const res = await copyTextToClipboard(textareaContent);
    if (res.ok) {
      setCopied(true);
      showToast('success', 'Copied to clipboard.');
      setTimeout(() => setCopied(false), 2000);
    } else {
      showToast('error', res.error || 'Could not copy content.');
    }
  };

  const handleDownloadTxt = () => {
    if (!hasContent) return;
    const filenamePrefix =
      activeTab === 'replace'
        ? 'replaced-text'
        : activeTab === 'extract'
        ? 'extracted-results'
        : 'https-domains';

    const res = downloadResultFile({
      content: textareaContent,
      filename: buildDatedFilename(filenamePrefix, 'txt'),
      format: 'txt',
    });

    if (res.ok) {
      showToast('success', `Downloaded ${res.filename}`);
    } else {
      showToast('error', res.error || 'Failed to download file.');
    }
  };

  const handleClear = () => {
    setErrorMsg(null);
    setTextareaContent('');

    if (activeTab === 'replace') {
      setFindReplaceResults('');
      setFindReplaceSummary(null);
    } else if (activeTab === 'extract') {
      setOriginalInput('');
      setExtractedResults('');
      setExtractShowingResult(false);
      setExtractSummary(null);
      setHttpsResults('');
      setHttpsSummary(null);
      setHttpsCleared(false);
    } else {
      setHttpsResults('');
      setHttpsSummary(null);
      setHttpsCleared(true);
    }
  };

  const textareaLabel =
    activeTab === 'https'
      ? 'Domains Workspace (from Extract)'
      : 'Text & Results Workspace';

  const textareaPlaceholder =
    activeTab === 'replace'
      ? 'Paste multi-line text here, set Find & Replace below, and apply directly...'
      : activeTab === 'extract'
      ? 'Paste mixed text, paragraphs, HTML snippets, URLs, or emails here...'
      : 'Extract domains first to populate this workspace...';

  const primaryButtonLabel =
    activeTab === 'replace'
      ? 'Replace Text'
      : activeTab === 'extract'
      ? 'Extract Results'
      : 'Add HTTPS';

  const isPrimaryDisabled = activeTab === 'https' && !hasExtractedSource;

  return (
    <div className="w-full space-y-5 text-left">
      {/* 1. Compact 3-Tab Navigation (Find & Replace | Extract | Add HTTPS) */}
      <div
        role="tablist"
        aria-label="Toolkit modes"
        className="grid grid-cols-3 gap-1.5 bg-[#F3F6FB] border border-slate-200 p-1.5 rounded-xl"
      >
        {(
          [
            { id: 'replace', label: 'Find & Replace' },
            { id: 'extract', label: 'Extract' },
            { id: 'https', label: 'Add HTTPS' },
          ] as const
        ).map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleTabChange(tab.id)}
              className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-[#1765D8] text-white shadow-xs'
                  : 'text-[#64748B] hover:text-[#101B35] hover:bg-white/70'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 2. Single Shared Textarea for Input and Processed Results */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="toolkit-textarea" className="block text-xs font-bold text-[#101B35]">
            {textareaLabel}
          </label>
          {activeSummary && (
            <span className="text-xs font-semibold text-[#1765D8] tabular-nums">
              {activeSummary}
            </span>
          )}
        </div>
        <textarea
          id="toolkit-textarea"
          value={textareaContent}
          onChange={handleTextareaChange}
          readOnly={activeTab === 'https'}
          placeholder={textareaPlaceholder}
          spellCheck={false}
          className={`w-full min-h-[240px] bg-[#F3F6FB]/75 border border-slate-200 rounded-xl p-4 text-xs sm:text-sm font-mono text-[#101B35] placeholder:text-slate-400 transition-colors resize-y leading-relaxed ${
            activeTab === 'https'
              ? 'focus:outline-none cursor-default'
              : 'focus:outline-none focus:bg-white focus:border-[#1765D8] focus:ring-2 focus:ring-blue-100'
          }`}
        />
      </div>

      {/* Helpful notice when Add HTTPS has no Extract source */}
      {activeTab === 'https' && !hasExtractedSource && (
        <div className="flex items-start gap-2 p-3 rounded-xl bg-blue-50 border border-blue-200 text-[#101B35] text-xs font-semibold">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#1765D8]" />
          <span>Please extract domains first.</span>
        </div>
      )}

      {/* 3. Small, Relevant Options Area */}
      <div className="bg-[#F3F6FB]/60 border border-slate-200/80 rounded-xl p-4 space-y-3">
        {activeTab === 'replace' && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="replace-find" className="block text-xs font-bold text-[#101B35]">
                  Find
                </label>
                <input
                  id="replace-find"
                  type="text"
                  value={findQuery}
                  onChange={(e) => {
                    setFindQuery(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="Text to search for..."
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono text-[#101B35] placeholder:text-slate-400 focus:outline-none focus:border-[#1765D8] focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="replace-with" className="block text-xs font-bold text-[#101B35]">
                  Replace with
                </label>
                <input
                  id="replace-with"
                  type="text"
                  value={replaceValue}
                  onChange={(e) => setReplaceValue(e.target.value)}
                  placeholder="Replacement text..."
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono text-[#101B35] placeholder:text-slate-400 focus:outline-none focus:border-[#1765D8] focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-[#101B35]">
              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={replaceCaseSensitive}
                  onChange={(e) => setReplaceCaseSensitive(e.target.checked)}
                  className="rounded border-slate-300 text-[#1765D8] focus:ring-[#1765D8]"
                />
                <span>Case-sensitive</span>
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={replaceWholeWord}
                  onChange={(e) => setReplaceWholeWord(e.target.checked)}
                  className="rounded border-slate-300 text-[#1765D8] focus:ring-[#1765D8]"
                />
                <span>Whole word</span>
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={replaceAllMatches}
                  onChange={(e) => setReplaceAllMatches(e.target.checked)}
                  className="rounded border-slate-300 text-[#1765D8] focus:ring-[#1765D8]"
                />
                <span>Replace all occurrences</span>
              </label>
            </div>
          </>
        )}

        {activeTab === 'extract' && (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#101B35] mr-1">Target:</span>
              {(
                [
                  { id: 'domains', label: 'Domains' },
                  { id: 'urls', label: 'Full URLs' },
                  { id: 'emails', label: 'Emails' },
                  { id: 'all', label: 'All' },
                ] as const
              ).map((target) => {
                const selected = extractTarget === target.id;
                return (
                  <button
                    key={target.id}
                    type="button"
                    onClick={() => setExtractTarget(target.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#1765D8] text-white border-[#1765D8]'
                        : 'bg-white text-[#101B35] border-slate-200 hover:border-[#1765D8]/50'
                    }`}
                  >
                    {target.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-[#101B35]">
              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={extractDeduplicate}
                  onChange={(e) => setExtractDeduplicate(e.target.checked)}
                  className="rounded border-slate-300 text-[#1765D8] focus:ring-[#1765D8]"
                />
                <span>Remove duplicates</span>
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={extractSortAz}
                  onChange={(e) => setExtractSortAz(e.target.checked)}
                  className="rounded border-slate-300 text-[#1765D8] focus:ring-[#1765D8]"
                />
                <span>Sort A–Z</span>
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={extractStripWww}
                  onChange={(e) => setExtractStripWww(e.target.checked)}
                  className="rounded border-slate-300 text-[#1765D8] focus:ring-[#1765D8]"
                />
                <span>Remove www.</span>
              </label>
            </div>
          </>
        )}

        {activeTab === 'https' && (
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-[#101B35]">
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={httpsPreserveExisting}
                onChange={(e) => setHttpsPreserveExisting(e.target.checked)}
                className="rounded border-slate-300 text-[#1765D8] focus:ring-[#1765D8]"
              />
              <span>Preserve existing http:// and https://</span>
            </label>

            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={httpsRemoveDuplicates}
                onChange={(e) => setHttpsRemoveDuplicates(e.target.checked)}
                className="rounded border-slate-300 text-[#1765D8] focus:ring-[#1765D8]"
              />
              <span>Remove duplicates</span>
            </label>
          </div>
        )}
      </div>

      {/* Inline Validation Error */}
      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* 4. Action Buttons: Execute + Copy + Download TXT + Clear */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
        <button
          type="button"
          onClick={handlePrimaryAction}
          disabled={isPrimaryDisabled}
          className="sm:flex-1 py-2.5 px-5 rounded-xl bg-[#1765D8] hover:bg-[#1456ba] disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer disabled:cursor-not-allowed shadow-xs"
        >
          {primaryButtonLabel}
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!hasContent}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#1765D8] hover:text-[#1765D8] text-[#101B35] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:border-slate-200 disabled:hover:text-[#101B35]"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadTxt}
            disabled={!hasContent}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#1765D8] hover:text-[#1765D8] text-[#101B35] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:border-slate-200 disabled:hover:text-[#101B35]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download TXT</span>
          </button>

          <button
            type="button"
            onClick={handleClear}
            disabled={!textareaContent}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-red-200 hover:bg-red-50 hover:text-red-600 text-[#64748B] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-[#64748B]"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>
    </div>
  );
}
