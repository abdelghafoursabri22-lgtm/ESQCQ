import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Globe, 
  Link as LinkIcon, 
  Mail, 
  Check, 
  Copy, 
  ExternalLink, 
  Trash2, 
  Search, 
  RefreshCw, 
  Undo2, 
  Redo2, 
  Sparkles,
  ArrowRightLeft,
  ChevronRight,
  AlertCircle
} from 'lucide-react';

interface ExtractedItem {
  id: string;
  value: string;
  type: 'url' | 'domain' | 'email';
  index: number;
}

export default function TextExtractor() {
  const [text, setText] = useState('');
  const [history, setHistory] = useState<string[]>(['']);
  const [historyIndex, setHistoryIndex] = useState(0);

  // Filter Selection
  const [activeFilter, setActiveFilter] = useState<'all' | 'domains' | 'urls' | 'emails'>('all');

  // Find & Replace form state
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);
  const [replaceInOriginal, setReplaceInOriginal] = useState(true);

  // Individual replacement popover state
  const [activeReplacementItem, setActiveReplacementItem] = useState<ExtractedItem | null>(null);
  const [itemReplaceValue, setItemReplaceValue] = useState('');

  // Local notification/feedback states
  const [copiedItemId, setCopiedItemId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  // Global sessions statistics
  const [replacementsCount, setReplacementsCount] = useState(0);

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Push to history helper
  const pushToHistory = (newVal: string) => {
    const updatedHistory = history.slice(0, historyIndex + 1);
    updatedHistory.push(newVal);
    setHistory(updatedHistory);
    setHistoryIndex(updatedHistory.length - 1);
  };

  // Undo / Redo handlers
  const handleUndo = () => {
    if (historyIndex > 0) {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      const prevIndex = historyIndex - 1;
      setHistoryIndex(prevIndex);
      setText(history[prevIndex]);
      showToast('info', 'Undo successful');
    } else {
      showToast('info', 'Nothing to undo');
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      const nextIndex = historyIndex + 1;
      setHistoryIndex(nextIndex);
      setText(history[nextIndex]);
      showToast('info', 'Redo successful');
    } else {
      showToast('info', 'Nothing to redo');
    }
  };

  // Safe toast feedback
  const showToast = (type: 'success' | 'error' | 'info', message: string) => {
    setToastMessage({ type, text: message });
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Handle manual typing with debounce history updates
  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newVal = e.target.value;
    setText(newVal);

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      if (newVal !== history[historyIndex]) {
        pushToHistory(newVal);
      }
    }, 800);
  };

  // Direct manual update to text that immediately pushes to history
  const updateTextDirectly = (newVal: string) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setText(newVal);
    pushToHistory(newVal);
  };

  // Clear Text and Results
  const handleClear = () => {
    if (text) {
      updateTextDirectly('');
      showToast('success', 'Workspace cleared successfully');
    }
  };

  // Extraction Helper Function
  const extractDomainFromUrl = (url: string): string => {
    try {
      const parsed = new URL(url);
      return parsed.hostname.replace(/^www\./i, '');
    } catch {
      const match = url.match(/https?:\/\/([^/]+)/i);
      return match ? match[1].replace(/^www\./i, '') : '';
    }
  };

  const getExtractedData = (): ExtractedItem[] => {
    if (!text) return [];

    const emails: ExtractedItem[] = [];
    const urls: ExtractedItem[] = [];
    const domains: ExtractedItem[] = [];

    // 1. Emails Extraction
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/gi;
    let emailMatch;
    while ((emailMatch = emailRegex.exec(text)) !== null) {
      emails.push({
        id: `email-${emailMatch.index}-${emailMatch[0]}`,
        value: emailMatch[0],
        type: 'email',
        index: emailMatch.index
      });
    }

    // 2. URLs Extraction
    const urlRegex = /https?:\/\/(?:www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b(?:[-a-zA-Z0-9()@:%_\+.~#?&//=]*)/gi;
    let urlMatch;
    while ((urlMatch = urlRegex.exec(text)) !== null) {
      urls.push({
        id: `url-${urlMatch.index}-${urlMatch[0]}`,
        value: urlMatch[0],
        type: 'url',
        index: urlMatch.index
      });
    }

    // 3. Domains Extraction
    // Match valid domain formats while excluding acronyms, abbreviations, and IP numbers
    const domainRegex = /\b(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+(?:[a-zA-Z]{2,})\b/gi;
    let domainMatch;
    while ((domainMatch = domainRegex.exec(text)) !== null) {
      const val = domainMatch[0];
      const idx = domainMatch.index;

      const isEmailPart = idx > 0 && text[idx - 1] === '@';
      const isUrlPart = urls.some(u => idx >= u.index && idx + val.length <= u.index + u.value.length);
      const isIpOrVersion = /^[0-9.]+$/.test(val);
      const isCommonAbbrev = /^(e\.g\.|i\.e\.|a\.m\.|p\.m\.|vs\.|vs)$/i.test(val);

      if (!isEmailPart && !isUrlPart && !isIpOrVersion && !isCommonAbbrev) {
        domains.push({
          id: `domain-${idx}-${val}`,
          value: val,
          type: 'domain',
          index: idx
        });
      }
    }

    // Extract domain part from any successfully matched full URLs too
    urls.forEach(u => {
      const host = extractDomainFromUrl(u.value);
      if (host && !domains.some(d => d.value.toLowerCase() === host.toLowerCase())) {
        domains.push({
          id: `domain-url-${u.index}-${host}`,
          value: host,
          type: 'domain',
          index: u.index
        });
      }
    });

    // Combine depending on active selection
    let results: ExtractedItem[] = [];
    if (activeFilter === 'all' || activeFilter === 'emails') results = [...results, ...emails];
    if (activeFilter === 'all' || activeFilter === 'urls') results = [...results, ...urls];
    if (activeFilter === 'all' || activeFilter === 'domains') results = [...results, ...domains];

    // Maintain appearance order based on character indexes
    results.sort((a, b) => a.index - b.index);

    // Remove duplicates of same value within same category
    const uniqueMap = new Map<string, ExtractedItem>();
    results.forEach(item => {
      const uniqueKey = `${item.type}:${item.value.toLowerCase()}`;
      if (!uniqueMap.has(uniqueKey)) {
        uniqueMap.set(uniqueKey, item);
      }
    });

    return Array.from(uniqueMap.values());
  };

  const currentResults = getExtractedData();

  // Statistics counters
  const totalEmailsCount = getExtractedData().filter(i => i.type === 'email').length;
  const totalUrlsCount = getExtractedData().filter(i => i.type === 'url').length;
  const totalDomainsCount = getExtractedData().filter(i => i.type === 'domain').length;

  // Find & Replace Execution
  const handleFindReplace = (isAll: boolean) => {
    if (!findText) {
      showToast('error', 'Please enter a term to search for');
      return;
    }

    let escapedFind = findText.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    if (wholeWord) {
      escapedFind = `\\b${escapedFind}\\b`;
    }

    const flags = (caseSensitive ? '' : 'i') + (isAll ? 'g' : '');
    try {
      const regex = new RegExp(escapedFind, flags);
      const matches = text.match(new RegExp(escapedFind, (caseSensitive ? '' : 'i') + 'g'));
      const count = matches ? matches.length : 0;

      if (count === 0) {
        showToast('info', 'No matches found in the text');
        return;
      }

      let newText = text;
      let actualReplacements = 0;

      if (isAll) {
        newText = text.replace(regex, replaceText);
        actualReplacements = count;
      } else {
        newText = text.replace(regex, replaceText);
        actualReplacements = 1;
      }

      updateTextDirectly(newText);
      setReplacementsCount(prev => prev + actualReplacements);
      showToast('success', `Replaced ${actualReplacements} occurrence(s) successfully`);
    } catch (err) {
      showToast('error', 'Invalid search query pattern');
    }
  };

  // Individual Result Replacement Action
  const handleIndividualReplace = (replaceOption: 'single' | 'all') => {
    if (!activeReplacementItem) return;

    const originalVal = activeReplacementItem.value;
    const newVal = itemReplaceValue.trim();

    if (!newVal) {
      showToast('error', 'Please enter a replacement value');
      return;
    }

    try {
      let newText = text;
      let count = 0;

      if (replaceOption === 'single') {
        // Replace only the first exact instance of this value
        const idx = text.indexOf(originalVal);
        if (idx !== -1) {
          newText = text.substring(0, idx) + newVal + text.substring(idx + originalVal.length);
          count = 1;
        }
      } else {
        // Replace all instances of this exact value (escaped to prevent regex issues)
        const escapedVal = originalVal.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
        const regex = new RegExp(escapedVal, 'g');
        const matches = text.match(regex);
        count = matches ? matches.length : 0;
        newText = text.replace(regex, newVal);
      }

      updateTextDirectly(newText);
      setReplacementsCount(prev => prev + count);
      setActiveReplacementItem(null);
      setItemReplaceValue('');
      showToast('success', `Successfully replaced ${count} occurrence(s)`);
    } catch (err) {
      showToast('error', 'Error replacing value');
    }
  };

  // Open Replacement Input Mode
  const openReplacementInline = (item: ExtractedItem) => {
    setActiveReplacementItem(item);
    setItemReplaceValue(item.value);
  };

  // Copy Single Item to Clipboard
  const handleCopyItem = (itemValue: string, itemId: string) => {
    navigator.clipboard.writeText(itemValue);
    setCopiedItemId(itemId);
    setTimeout(() => setCopiedItemId(null), 2000);
  };

  // Bulk Action: Copy All Results
  const handleCopyAll = () => {
    if (currentResults.length === 0) {
      showToast('error', 'No results available to copy');
      return;
    }

    const formattedList = currentResults.map(item => item.value).join('\n');
    navigator.clipboard.writeText(formattedList);
    setCopiedAll(true);
    showToast('success', `Copied ${currentResults.length} extracted items to clipboard`);
    setTimeout(() => setCopiedAll(false), 2500);
  };

  // Bulk Action: Open All Links
  const handleOpenAllLinks = () => {
    const webLinks = currentResults.filter(item => item.type === 'url' || item.type === 'domain');
    
    if (webLinks.length === 0) {
      showToast('info', 'No URLs or domains found to open');
      return;
    }

    let openedCount = 0;
    webLinks.forEach(item => {
      let finalUrl = item.value;
      if (item.type === 'domain' && !/^https?:\/\//i.test(finalUrl)) {
        finalUrl = `https://${finalUrl}`;
      }
      try {
        window.open(finalUrl, '_blank', 'noopener,noreferrer');
        openedCount++;
      } catch (err) {
        console.error('Failed to open link due to popup blocker:', finalUrl);
      }
    });

    if (openedCount > 0) {
      showToast('success', `Attempted to open ${openedCount} links in new tabs`);
    } else {
      showToast('error', 'Popups are blocked by your browser. Please allow popups to open all.');
    }
  };

  // Preset Text Templates for quick user experimentation
  const loadPresetTemplate = () => {
    const preset = `Welcome to tollslist.site tools workspace! 
Feel free to contact us at support@tollslist.site or feedback@tollslist.site for general queries.
Visit our partner portals at https://partner.tollslist.site/auth or search topics on google.com. 

You can also test with email lists:
admin-center@office.company.ma
contact@company.com

Useful developer domains to keep track:
- github.com/abdelghafour-sabri
- npmjs.com
- react.dev
- stackoverflow.com

Full API test URL: http://api.tollslist.site/v1/endpoints/get-data?token=9241038`;
    updateTextDirectly(preset);
    showToast('success', 'Preset test template loaded');
  };

  return (
    <div className="w-full flex flex-col space-y-6 text-left">
      
      {/* Toast Banner Alert Notifications */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`flex items-center gap-2 p-3.5 rounded-xl text-xs font-semibold leading-normal border ${
              toastMessage.type === 'success' 
                ? 'bg-green-50 border-green-100 text-green-800' 
                : toastMessage.type === 'error'
                ? 'bg-red-50 border-red-100 text-red-800'
                : 'bg-purple-50 border-purple-100 text-purple-800'
            }`}
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{toastMessage.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live Statistics Dashboard Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-gray-50 border border-gray-100 p-4 rounded-xl">
        <div className="bg-white border border-gray-100 p-3.5 rounded-lg select-none">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block font-sans">
            Domains
          </p>
          <p className="text-xl font-extrabold text-purple-600 mt-1">
            {totalDomainsCount}
          </p>
        </div>

        <div className="bg-white border border-gray-100 p-3.5 rounded-lg select-none">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block font-sans">
            URLs
          </p>
          <p className="text-xl font-extrabold text-purple-600 mt-1">
            {totalUrlsCount}
          </p>
        </div>

        <div className="bg-white border border-gray-100 p-3.5 rounded-lg select-none">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block font-sans">
            Emails
          </p>
          <p className="text-xl font-extrabold text-purple-600 mt-1">
            {totalEmailsCount}
          </p>
        </div>

        <div className="bg-white border border-gray-100 p-3.5 rounded-lg select-none">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block font-sans">
            Replacements
          </p>
          <p className="text-xl font-extrabold text-emerald-600 mt-1">
            {replacementsCount}
          </p>
        </div>
      </div>

      {/* Primary Workspace Panels */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        
        {/* Left Space: Controls and Input (col-span-7) */}
        <div className="xl:col-span-7 space-y-6">
          
          {/* Section: Raw Text Area Input */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[10.5px] font-bold uppercase tracking-wider text-gray-400">
                Original Text Input & Feed Source
              </label>
              
              <div className="flex gap-1">
                <button
                  onClick={loadPresetTemplate}
                  className="text-[9.5px] font-bold text-purple-600 hover:text-purple-800 uppercase px-2 py-1 bg-purple-50/50 rounded hover:bg-purple-50 transition-colors select-none cursor-pointer"
                >
                  Load Test Template
                </button>
              </div>
            </div>

            <div className="relative">
              <textarea
                value={text}
                onChange={handleTextChange}
                placeholder="Paste your source text, paragraphs, emails, domain names, csv files, system log listings, or HTML source code here for real-time secure extraction..."
                className="w-full bg-gray-50/50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-purple-500 text-xs font-mono text-gray-800 placeholder:text-gray-300 min-h-[170px] transition-all leading-relaxed"
              />
              {text && (
                <button
                  onClick={handleClear}
                  className="absolute bottom-3 right-3 text-[10px] bg-red-50 hover:bg-red-100 text-red-600 px-2 py-1 rounded font-bold uppercase select-none transition-colors border border-red-100/50 cursor-pointer"
                >
                  Clear Feed
                </button>
              )}
            </div>

            {/* Quick Action Navigation Buttons (Undo, Redo, Clear) */}
            <div className="flex items-center justify-between gap-2 pt-1 border-b border-gray-100 pb-3">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleUndo}
                  disabled={historyIndex === 0}
                  className="px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-gray-500 hover:text-purple-600 hover:border-purple-250 disabled:opacity-40 disabled:hover:text-gray-500 disabled:hover:border-gray-200 flex items-center gap-1.5 text-[10.5px] font-semibold transition-colors cursor-pointer select-none"
                  title="Undo last change"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  Undo
                </button>
                <button
                  onClick={handleRedo}
                  disabled={historyIndex >= history.length - 1}
                  className="px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-gray-500 hover:text-purple-600 hover:border-purple-250 disabled:opacity-40 disabled:hover:text-gray-500 disabled:hover:border-gray-200 flex items-center gap-1.5 text-[10.5px] font-semibold transition-colors cursor-pointer select-none"
                  title="Redo last undone change"
                >
                  <Redo2 className="w-3.5 h-3.5" />
                  Redo
                </button>
              </div>

              <div className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider font-sans">
                Length: <span className="font-mono text-purple-600">{text.length}</span> chars
              </div>
            </div>
          </div>

          {/* Section: Find & Replace Section */}
          <div className="bg-white border border-gray-150 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-50 pb-2">
              <span className="text-[11px] font-black uppercase tracking-wider text-purple-900 font-sans flex items-center gap-1.5">
                <ArrowRightLeft className="w-4 h-4 text-purple-650" />
                Find & Replace Tool
              </span>
              <span className="text-[9px] font-black uppercase bg-purple-50 text-purple-600 px-2 py-0.5 rounded">
                Live replacement
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                  Find Query
                </label>
                <input
                  type="text"
                  value={findText}
                  onChange={(e) => setFindText(e.target.value)}
                  placeholder="Query term... e.g. example.com"
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-purple-500 font-mono text-gray-800"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                  Replace With
                </label>
                <input
                  type="text"
                  value={replaceText}
                  onChange={(e) => setReplaceText(e.target.value)}
                  placeholder="New value... e.g. mydomain.com"
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-purple-500 font-mono text-gray-800"
                />
              </div>
            </div>

            {/* Custom Options Checklist Row */}
            <div className="flex flex-wrap gap-x-5 gap-y-2 py-1 bg-gray-50/55 border border-gray-100 p-3 rounded-lg text-xs font-medium text-gray-650">
              <label className="flex items-center gap-1.5 cursor-pointer hover:text-purple-600 transition-colors select-none">
                <input
                  type="checkbox"
                  checked={caseSensitive}
                  onChange={(e) => setCaseSensitive(e.target.checked)}
                  className="rounded border-gray-300 text-purple-600 focus:ring-purple-500 w-3.5 h-3.5"
                />
                Case Sensitive
              </label>

              <label className="flex items-center gap-1.5 cursor-pointer hover:text-purple-600 transition-colors select-none">
                <input
                  type="checkbox"
                  checked={wholeWord}
                  onChange={(e) => setWholeWord(e.target.checked)}
                  className="rounded border-gray-300 text-purple-600 focus:ring-purple-500 w-3.5 h-3.5"
                />
                Match Whole Word
              </label>

              <label className="flex items-center gap-1.5 cursor-pointer hover:text-purple-600 transition-colors select-none">
                <input
                  type="checkbox"
                  checked={replaceInOriginal}
                  onChange={(e) => setReplaceInOriginal(e.target.checked)}
                  className="rounded border-gray-300 text-purple-600 focus:ring-purple-500 w-3.5 h-3.5"
                  disabled // Always True & Locked because the user asked to directly apply it to the original text
                />
                Replace in Original Text (Default)
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3.5 pt-1">
              <button
                onClick={() => handleFindReplace(false)}
                disabled={!text || !findText}
                className="py-2.5 px-3 rounded-lg border border-gray-200 hover:border-purple-250 hover:bg-purple-50/30 text-gray-700 hover:text-purple-650 font-bold uppercase tracking-wider text-[10px] transition-all cursor-pointer flex items-center justify-center gap-1 bg-white disabled:opacity-40 disabled:hover:bg-white"
              >
                Replace One
              </button>

              <button
                onClick={() => handleFindReplace(true)}
                disabled={!text || !findText}
                className="py-2.5 px-3 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-extrabold uppercase tracking-wider text-[10px] transition-all cursor-pointer flex items-center justify-center gap-1 shadow-2xs disabled:bg-gray-200 disabled:text-gray-400 disabled:shadow-none"
              >
                Replace All Matches
              </button>
            </div>
          </div>

        </div>

        {/* Right Space: Dynamic Extracted Results & Action Zone (col-span-5) */}
        <div className="xl:col-span-5 space-y-5">
          
          {/* Results Card wrapper */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col min-h-[450px]">
            
            {/* Results Title Area & Extraction Filters */}
            <div className="space-y-3 pb-3 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black uppercase tracking-wider text-purple-900 block font-sans">
                  Extracted Data Results
                </span>
                <span className="text-[10px] text-gray-400 font-extrabold font-mono">
                  {currentResults.length} Unique Item(s)
                </span>
              </div>

              {/* Extraction Filters Switches */}
              <div className="flex bg-gray-100 p-1 rounded-lg text-xs font-semibold gap-1">
                <button
                  onClick={() => setActiveFilter('all')}
                  className={`flex-1 py-1.5 text-[10px] rounded uppercase font-black transition-all ${
                    activeFilter === 'all' 
                      ? 'bg-white text-purple-600 shadow-3xs' 
                      : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setActiveFilter('domains')}
                  className={`flex-1 py-1.5 text-[10px] rounded uppercase font-black transition-all ${
                    activeFilter === 'domains' 
                      ? 'bg-white text-purple-600 shadow-3xs' 
                      : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  Domains
                </button>
                <button
                  onClick={() => setActiveFilter('urls')}
                  className={`flex-1 py-1.5 text-[10px] rounded uppercase font-black transition-all ${
                    activeFilter === 'urls' 
                      ? 'bg-white text-purple-600 shadow-3xs' 
                      : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  URLs
                </button>
                <button
                  onClick={() => setActiveFilter('emails')}
                  className={`flex-1 py-1.5 text-[10px] rounded uppercase font-black transition-all ${
                    activeFilter === 'emails' 
                      ? 'bg-white text-purple-600 shadow-3xs' 
                      : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  Emails
                </button>
              </div>
            </div>

            {/* Inline replacement popover view */}
            <AnimatePresence>
              {activeReplacementItem && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-purple-50/75 border border-purple-100 p-4 rounded-lg mt-3 space-y-3"
                >
                  <div className="flex items-center justify-between text-[10.5px]">
                    <span className="font-bold text-purple-900 uppercase">
                      Replace Extracted Item
                    </span>
                    <span className="font-mono text-gray-500 truncate max-w-[150px]">
                      "{activeReplacementItem.value}"
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <input
                      type="text"
                      value={itemReplaceValue}
                      onChange={(e) => setItemReplaceValue(e.target.value)}
                      placeholder="Input new value..."
                      className="w-full bg-white border border-purple-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-purple-500 font-mono text-gray-800"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleIndividualReplace('single')}
                      className="flex-1 py-1.5 rounded-md bg-white border border-purple-200 text-purple-700 hover:bg-purple-100/50 font-bold text-[10px] uppercase transition-all cursor-pointer"
                    >
                      Replace This One
                    </button>
                    <button
                      onClick={() => handleIndividualReplace('all')}
                      className="flex-1 py-1.5 rounded-md bg-purple-600 hover:bg-purple-700 text-white font-black text-[10px] uppercase transition-all cursor-pointer"
                    >
                      Replace All Occurrences
                    </button>
                    <button
                      onClick={() => { setActiveReplacementItem(null); setItemReplaceValue(''); }}
                      className="px-3.5 py-1.5 rounded-md border border-gray-200 bg-white hover:bg-gray-50 text-gray-500 hover:text-red-500 text-[10px] font-bold uppercase transition-all cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Extracted results list section */}
            <div className="flex-1 overflow-y-auto max-h-[350px] space-y-2.5 py-4 scrollbar-thin">
              {currentResults.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16 text-gray-300 space-y-2 select-none">
                  <span className="text-sm font-semibold">No data extracted yet</span>
                  <p className="text-[10.5px] max-w-xs text-gray-450 leading-relaxed font-sans">
                    Paste content into the original text input above to extract emails, domains, and links automatically.
                  </p>
                </div>
              ) : (
                currentResults.map((item, index) => {
                  let finalClickUrl = item.value;
                  if (item.type === 'domain' && !/^https?:\/\//i.test(finalClickUrl)) {
                    finalClickUrl = `https://${finalClickUrl}`;
                  }

                  return (
                    <div 
                      key={item.id} 
                      className="flex items-center justify-between gap-3 bg-gray-50 hover:bg-purple-50/30 border border-gray-100 hover:border-purple-100 p-2.5 rounded-lg transition-colors group text-left"
                    >
                      {/* Icon type indicators */}
                      <div className="flex items-center gap-2.5 overflow-hidden flex-1">
                        <div className="shrink-0 select-none">
                          {item.type === 'email' ? (
                            <div className="w-6 h-6 rounded bg-emerald-50 text-emerald-600 flex items-center justify-center" title="Email address">
                              <Mail className="w-3.5 h-3.5" />
                            </div>
                          ) : item.type === 'url' ? (
                            <div className="w-6 h-6 rounded bg-indigo-50 text-indigo-600 flex items-center justify-center" title="Complete URL Link">
                              <LinkIcon className="w-3.5 h-3.5" />
                            </div>
                          ) : (
                            <div className="w-6 h-6 rounded bg-sky-50 text-sky-600 flex items-center justify-center" title="Domain Name">
                              <Globe className="w-3.5 h-3.5" />
                            </div>
                          )}
                        </div>

                        <div className="truncate flex-1 font-mono text-[11px] font-semibold text-gray-750">
                          {item.type === 'url' || item.type === 'domain' ? (
                            <a
                              href={finalClickUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:underline hover:text-purple-650 cursor-pointer flex items-center gap-1 group-hover:text-gray-900 transition-colors"
                            >
                              <span className="truncate">{item.value}</span>
                              <ExternalLink className="w-3 h-3 text-gray-300 opacity-0 group-hover:opacity-100 shrink-0 transition-opacity" />
                            </a>
                          ) : (
                            <span className="select-all block truncate">{item.value}</span>
                          )}
                        </div>
                      </div>

                      {/* Item Operation Action Buttons */}
                      <div className="flex items-center gap-1 opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                        <button
                          onClick={() => handleCopyItem(item.value, item.id)}
                          className="p-1.5 text-gray-400 hover:text-purple-600 hover:bg-white rounded border border-transparent hover:border-gray-100 transition-all cursor-pointer"
                          title="Copy to clipboard"
                        >
                          {copiedItemId === item.id ? (
                            <Check className="w-3 h-3 text-green-600" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                        
                        <button
                          onClick={() => openReplacementInline(item)}
                          className="text-[10px] bg-white hover:bg-purple-100 text-purple-600 font-extrabold uppercase px-1.5 py-1 rounded border border-gray-150 transition-all cursor-pointer"
                          title="Replace this value"
                        >
                          Replace
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Bulk actions panel inside results card footer */}
            <div className="pt-4 border-t border-gray-100 grid grid-cols-2 gap-2 mt-auto select-none">
              <button
                onClick={handleCopyAll}
                disabled={currentResults.length === 0}
                className="py-2 px-3 border border-gray-250 hover:border-purple-200 bg-white hover:bg-purple-50/20 text-gray-700 hover:text-purple-600 rounded-lg text-[10.5px] font-bold uppercase transition-all flex items-center justify-center gap-1 disabled:opacity-45 disabled:hover:border-gray-250 disabled:hover:bg-white disabled:hover:text-gray-700 cursor-pointer"
              >
                {copiedAll ? <Check className="w-3.5 h-3.5 text-green-500 animate-pulse" /> : <Copy className="w-3.5 h-3.5" />}
                Copy All Results
              </button>

              <button
                onClick={handleOpenAllLinks}
                disabled={currentResults.filter(item => item.type === 'url' || item.type === 'domain').length === 0}
                className="py-2 px-3 bg-purple-600 hover:bg-purple-750 text-white rounded-lg text-[10.5px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1 disabled:bg-gray-200 disabled:text-gray-400 cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open All Links
              </button>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
