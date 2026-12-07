import React, { useMemo, useState } from 'react';
import {
  Copy,
  Check,
  Download,
  RotateCcw,
  Trash2,
  AlertCircle,
  Info,
  Mail,
} from 'lucide-react';
import { extractEmailsFromText } from '../utils/emailExtractorUtils';
import { copyTextToClipboard, downloadResultFile } from '../utils/resultActions';
import { useToast } from './ui/ToastProvider';

export default function EmailExtractor() {
  const [textareaContent, setTextareaContent] = useState('');
  const [originalInput, setOriginalInput] = useState('');
  const [hasExtracted, setHasExtracted] = useState(false);
  const [extractedStats, setExtractedStats] = useState<{
    totalFound: number;
    uniqueCount: number;
    duplicatesRemoved: number;
  } | null>(null);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noResultsMsg, setNoResultsMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const { showToast } = useToast();

  // Live preview metrics when user pastes or edits raw text
  const liveAnalysis = useMemo(() => {
    if (hasExtracted || !textareaContent.trim()) {
      return { totalFound: 0, uniqueCount: 0, duplicatesRemoved: 0 };
    }
    const res = extractEmailsFromText(textareaContent);
    return {
      totalFound: res.totalFound,
      uniqueCount: res.uniqueCount,
      duplicatesRemoved: res.duplicatesRemoved,
    };
  }, [hasExtracted, textareaContent]);

  const totalChars = textareaContent.length;
  const displayedTotalFound =
    hasExtracted && extractedStats ? extractedStats.totalFound : liveAnalysis.totalFound;
  const displayedUniqueCount =
    hasExtracted && extractedStats ? extractedStats.uniqueCount : liveAnalysis.uniqueCount;

  const canRestoreOriginal =
    hasExtracted && originalInput.length > 0 && originalInput !== textareaContent;

  const hasAnyState =
    textareaContent.length > 0 ||
    originalInput.length > 0 ||
    hasExtracted ||
    errorMsg !== null ||
    noResultsMsg !== null;

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setTextareaContent(value);

    if (errorMsg) setErrorMsg(null);
    if (noResultsMsg) setNoResultsMsg(null);

    if (hasExtracted) {
      setHasExtracted(false);
      setExtractedStats(null);
    }
  };

  const handleExtractEmails = () => {
    setErrorMsg(null);
    setNoResultsMsg(null);

    if (!textareaContent.trim()) {
      setErrorMsg('Please paste text, URLs, HTML snippets, or copied content into the textarea first.');
      return;
    }

    const sourceSnapshot = textareaContent;
    const result = extractEmailsFromText(sourceSnapshot);

    if (result.emails.length === 0) {
      setHasExtracted(false);
      setExtractedStats(null);
      setNoResultsMsg('No valid email addresses were found in the pasted text.');
      return;
    }

    setOriginalInput(sourceSnapshot);
    setExtractedStats({
      totalFound: result.totalFound,
      uniqueCount: result.uniqueCount,
      duplicatesRemoved: result.duplicatesRemoved,
    });
    setTextareaContent(result.emails.join('\n'));
    setHasExtracted(true);
  };

  const handleRestoreOriginal = () => {
    if (!originalInput) return;
    setErrorMsg(null);
    setNoResultsMsg(null);
    setTextareaContent(originalInput);
    setHasExtracted(false);
    setExtractedStats(null);
  };

  const handleCopyResults = async () => {
    if (!hasExtracted || !textareaContent.trim()) return;
    const res = await copyTextToClipboard(textareaContent);
    if (res.ok) {
      setCopied(true);
      showToast('success', 'Extracted emails copied to clipboard.');
      setTimeout(() => setCopied(false), 2000);
    } else {
      showToast('error', res.error || 'Could not copy extracted emails.');
    }
  };

  const handleDownloadTxt = () => {
    if (!hasExtracted || !textareaContent.trim()) return;
    const res = downloadResultFile({
      content: textareaContent,
      filename: 'extracted-emails.txt',
      format: 'txt',
    });

    if (res.ok) {
      showToast('success', 'Downloaded extracted-emails.txt');
    } else {
      showToast('error', res.error || 'Failed to download extracted-emails.txt.');
    }
  };

  const handleClearReset = () => {
    setTextareaContent('');
    setOriginalInput('');
    setHasExtracted(false);
    setExtractedStats(null);
    setErrorMsg(null);
    setNoResultsMsg(null);
    setCopied(false);
  };

  return (
    <div className="w-full space-y-5 text-left">
      {/* Single Shared Input / Output Textarea */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="email-extractor-textarea"
            className="text-xs font-bold text-[#101B35] inline-flex items-center gap-1.5"
          >
            <Mail className="w-3.5 h-3.5 text-[#1765D8]" />
            <span>
              {hasExtracted
                ? 'Extracted Email Addresses (One Per Line)'
                : 'Paste Text, URLs, or HTML Content'}
            </span>
          </label>

          <div className="flex flex-wrap items-center gap-3">
            {hasExtracted && extractedStats && (
              <span className="text-xs font-semibold text-[#1765D8] tabular-nums">
                {extractedStats.uniqueCount} unique email
                {extractedStats.uniqueCount === 1 ? '' : 's'}
                {extractedStats.duplicatesRemoved > 0
                  ? ` (${extractedStats.duplicatesRemoved} duplicate${
                      extractedStats.duplicatesRemoved === 1 ? '' : 's'
                    } removed)`
                  : ''}
              </span>
            )}

            {canRestoreOriginal && (
              <button
                type="button"
                onClick={handleRestoreOriginal}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1765D8] hover:text-[#1456ba] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore original input</span>
              </button>
            )}
          </div>
        </div>

        <textarea
          id="email-extractor-textarea"
          value={textareaContent}
          onChange={handleTextareaChange}
          placeholder="Paste plain text, paragraphs, copied web pages, domain lists, or HTML snippets here, then click Extract Emails..."
          spellCheck={false}
          className="w-full min-h-[260px] bg-[#F3F6FB]/75 border border-slate-200 rounded-xl p-4 text-xs sm:text-sm font-mono text-[#101B35] placeholder:text-slate-400 transition-colors resize-y leading-relaxed focus:outline-none focus:bg-white focus:border-[#1765D8] focus:ring-2 focus:ring-blue-100"
        />
      </div>

      {/* Compact Statistics Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="bg-[#F3F6FB]/75 border border-slate-200/80 rounded-xl px-4 py-2.5 flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#64748B]">Total emails found</span>
          <span
            data-testid="stat-total-emails"
            className="text-sm font-extrabold text-[#101B35] tabular-nums"
          >
            {displayedTotalFound.toLocaleString()}
          </span>
        </div>

        <div className="bg-[#F3F6FB]/75 border border-slate-200/80 rounded-xl px-4 py-2.5 flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#64748B]">Unique emails</span>
          <span
            data-testid="stat-unique-emails"
            className="text-sm font-extrabold text-[#1765D8] tabular-nums"
          >
            {displayedUniqueCount.toLocaleString()}
          </span>
        </div>

        <div className="bg-[#F3F6FB]/75 border border-slate-200/80 rounded-xl px-4 py-2.5 flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#64748B]">Total characters</span>
          <span
            data-testid="stat-total-chars"
            className="text-sm font-extrabold text-[#101B35] tabular-nums"
          >
            {totalChars.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Inline Empty-Input Alert */}
      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Inline No-Results Notice */}
      {noResultsMsg && (
        <div
          role="status"
          className="flex items-start gap-2 p-3 rounded-xl bg-blue-50 border border-blue-200 text-[#101B35] text-xs font-semibold"
        >
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#1765D8]" />
          <span>{noResultsMsg}</span>
        </div>
      )}

      {/* Essential Actions Only: Extract Emails | Copy Results | Download TXT | Clear / Reset */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
        <button
          type="button"
          onClick={handleExtractEmails}
          className="sm:flex-1 py-2.5 px-5 rounded-xl bg-[#1765D8] hover:bg-[#1456ba] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer shadow-xs"
        >
          Extract Emails
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyResults}
            disabled={!hasExtracted || !textareaContent.trim()}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#1765D8] hover:text-[#1765D8] text-[#101B35] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:border-slate-200 disabled:hover:text-[#101B35]"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copied ? 'Copied' : 'Copy Results'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadTxt}
            disabled={!hasExtracted || !textareaContent.trim()}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#1765D8] hover:text-[#1765D8] text-[#101B35] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:border-slate-200 disabled:hover:text-[#101B35]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download TXT</span>
          </button>

          <button
            type="button"
            onClick={handleClearReset}
            disabled={!hasAnyState}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-red-200 hover:bg-red-50 hover:text-red-600 text-[#64748B] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-[#64748B]"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear / Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
}
