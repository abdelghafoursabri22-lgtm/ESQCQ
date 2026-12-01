import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ChevronRight,
  ShieldCheck,
  Globe,
  Wifi,
  Copy,
  Check,
  Download,
  Share2,
  Trash2,
  X,
  ArrowRight,
  BookOpen,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import {
  copyTextToClipboard,
  downloadResultFile,
  shareFormattedResult,
  type ExportFormat,
} from '../../utils/resultActions';
import { useToast } from './ToastProvider';
import { getToolIcon } from '../ToolIcon';
import { TOOLS_CATALOG, type ToolCategoryId } from '../../data/toolsCatalog';
import type { ToolSeoGuide } from '../../data/seoConfig';

export interface ToolHeaderProps {
  toolId: string;
  title: string;
  description: string;
  categoryId: ToolCategoryId;
  categoryName: string;
  processingMode: string;
  isLocalOnly: boolean;
  currentPath: string;
}

export function ToolHeader({
  toolId,
  title,
  description,
  categoryId,
  categoryName,
  processingMode,
  isLocalOnly,
  currentPath,
}: ToolHeaderProps) {
  const relatedTools = TOOLS_CATALOG.filter((t) => t.categoryId === categoryId);

  return (
    <section className="relative bg-[#080F35] text-white overflow-hidden">
      <div className="absolute inset-0 bg-tech-grid pointer-events-none" />
      <div
        className="absolute -top-20 right-0 w-96 h-96 rounded-full opacity-20 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, #1765D8 0%, transparent 70%)' }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 md:py-11 space-y-5">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-slate-300 font-medium">
          <Link to="/" className="hover:text-white transition-colors">
            Tools Directory
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          <Link to="/#categories" className="hover:text-white transition-colors">
            {categoryName}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          <span className="text-white font-semibold">{title}</span>
        </nav>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="flex items-start gap-4 max-w-3xl">
            <div className="w-12 h-12 rounded-xl bg-[#1765D8]/25 border border-blue-400/30 flex items-center justify-center text-blue-300 shrink-0 mt-0.5">
              {getToolIcon(toolId, 'w-6 h-6')}
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight [text-wrap:balance]">
                {title}
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {description}
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-200 bg-white/8 border border-white/15 rounded-xl px-4 py-2.5 shrink-0 self-start lg:self-auto">
            {isLocalOnly ? (
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : processingMode === 'Live Market API' ? (
              <Globe className="w-4 h-4 text-blue-300 shrink-0" />
            ) : (
              <Wifi className="w-4 h-4 text-purple-300 shrink-0" />
            )}
            <span>{processingMode}</span>
          </div>
        </div>

        {/* Related Tools Navigation */}
        <div className="pt-1 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
            Category Tools:
          </span>
          {relatedTools.map((rel) => {
            const active = currentPath === rel.path;
            return (
              <Link
                key={rel.path}
                to={rel.path}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#1765D8] text-white'
                    : 'bg-white/8 hover:bg-white/15 text-slate-200 border border-white/10'
                }`}
              >
                {getToolIcon(rel.id, 'w-3.5 h-3.5')}
                <span>{rel.name}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function ToolPageLayout({
  header,
  children,
  guideSection,
  faqSection,
  wide = false,
}: {
  header: React.ReactNode;
  children: React.ReactNode;
  guideSection?: React.ReactNode;
  faqSection?: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div className="bg-[#F3F6FB] min-h-screen">
      {header}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 space-y-12">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className={
            wide
              ? 'bg-white border border-slate-200 rounded-2xl shadow-xs p-5 sm:p-7'
              : 'max-w-5xl mx-auto bg-white border border-slate-200 rounded-2xl shadow-xs p-5 sm:p-8'
          }
        >
          {children}
        </motion.div>

        {guideSection && <div className="max-w-5xl mx-auto">{guideSection}</div>}

        {faqSection && <div>{faqSection}</div>}
      </section>
    </div>
  );
}

export function ToolSeoGuideSection({ guide }: { guide: ToolSeoGuide }) {
  return (
    <article className="bg-white border border-slate-200 rounded-2xl shadow-xs p-6 sm:p-8 space-y-8 text-left">
      {/* Intro */}
      <div className="space-y-2.5 border-b border-slate-100 pb-6">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1765D8]">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Guide &amp; Reference</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#101B35] tracking-tight">
          {guide.introHeading}
        </h2>
        <p className="text-sm text-[#64748B] leading-relaxed">
          {guide.introText}
        </p>
      </div>

      {/* How It Works & Step-by-Step Instructions */}
      <div className="space-y-4">
        <h3 className="text-base sm:text-lg font-bold text-[#101B35]">
          {guide.howItWorksHeading}
        </h3>
        <p className="text-sm text-[#64748B] leading-relaxed">
          {guide.howItWorksText}
        </p>
        <ol className="space-y-2.5 pl-1">
          {guide.steps.map((step, index) => (
            <li key={step} className="flex items-start gap-3 text-sm text-[#101B35]">
              <span className="w-6 h-6 rounded-lg bg-[#F3F6FB] border border-slate-200 text-[#1765D8] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                {index + 1}
              </span>
              <span className="text-[#64748B] leading-relaxed">{step}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* Dedicated Sub-Tool Sections (e.g. Domain & Text Toolkit 3 modes) */}
      {guide.dedicatedSections && guide.dedicatedSections.length > 0 && (
        <div className="space-y-6 pt-2 border-t border-slate-100">
          {guide.dedicatedSections.map((section) => (
            <div
              key={section.heading}
              className="bg-[#F3F6FB]/75 border border-slate-200/80 rounded-2xl p-5 space-y-4"
            >
              <div className="space-y-2">
                <h3 className="text-base font-bold text-[#101B35]">
                  {section.heading}
                </h3>
                <p className="text-sm text-[#64748B] leading-relaxed">
                  {section.body}
                </p>
              </div>
              <ul className="space-y-1.5">
                {section.steps.map((s) => (
                  <li key={s} className="flex items-start gap-2 text-xs sm:text-sm text-[#64748B]">
                    <CheckCircle2 className="w-4 h-4 text-[#1765D8] shrink-0 mt-0.5" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
              <div className="bg-white border border-slate-200/90 rounded-xl p-3.5 space-y-1.5">
                <p className="text-xs font-bold text-[#101B35]">
                  Example — {section.example.label}
                </p>
                <p className="text-xs font-mono text-[#64748B] whitespace-pre-line">
                  <strong className="text-[#101B35]">Input:</strong> {section.example.input}
                </p>
                <p className="text-xs font-mono text-[#1765D8] whitespace-pre-line">
                  <strong className="text-[#101B35]">Output:</strong> {section.example.output}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Practical Examples */}
      {guide.examples.length > 0 && (
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <h3 className="text-base font-bold text-[#101B35]">
            Practical Examples
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {guide.examples.map((ex) => (
              <div
                key={ex.label}
                className="bg-[#F3F6FB] border border-slate-200/80 rounded-xl p-4 space-y-1.5"
              >
                <p className="text-xs font-bold text-[#101B35]">{ex.label}</p>
                <p className="text-xs font-mono text-[#64748B]">{ex.input}</p>
                <p className="text-xs font-mono font-semibold text-[#1765D8]">{ex.output}</p>
                {ex.note && (
                  <p className="text-[11px] text-[#64748B] pt-0.5">{ex.note}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Limitations & Disclaimers */}
      <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-4 sm:p-5 space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-900">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <h3>{guide.limitationsHeading}</h3>
        </div>
        <ul className="space-y-1.5 text-xs sm:text-sm text-amber-950/85 leading-relaxed list-disc pl-5">
          {guide.limitations.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      {/* Descriptive Internal Links to Related Tools */}
      <div className="space-y-3 pt-2 border-t border-slate-100">
        <h3 className="text-base font-bold text-[#101B35]">
          Related Tools &amp; Next Steps
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {guide.relatedLinks.map((rel) => (
            <Link
              key={rel.path}
              to={rel.path}
              className="group bg-[#F3F6FB] hover:bg-blue-50/70 border border-slate-200/80 hover:border-[#1765D8]/40 rounded-xl p-4 flex flex-col justify-between gap-2 transition-colors"
            >
              <div className="space-y-1">
                <span className="text-xs font-bold text-[#1765D8] group-hover:underline inline-flex items-center gap-1">
                  <span>{rel.anchorText}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
                <p className="text-xs text-[#64748B] leading-relaxed">{rel.context}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </article>
  );
}

export function ToolInputPanel({
  title,
  description,
  headerRight,
  children,
}: {
  title: string;
  description?: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-[#F3F6FB]/75 border border-slate-200/90 rounded-2xl p-5 space-y-4 text-left">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200/70 pb-3">
        <div>
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#101B35]">
            {title}
          </h2>
          {description && (
            <p className="text-xs text-[#64748B] mt-0.5">{description}</p>
          )}
        </div>
        {headerRight}
      </div>
      {children}
    </div>
  );
}

export function ToolResultsPanel({
  title,
  subtitle,
  hasResults,
  emptyState,
  actions,
  children,
  footerNote,
}: {
  title: string;
  subtitle?: string;
  hasResults: boolean;
  emptyState: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  footerNote?: React.ReactNode;
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4 text-left shadow-xs">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#101B35]">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-[#64748B] mt-0.5">{subtitle}</p>
            )}
          </div>
          {footerNote}
        </div>

        {hasResults ? children : emptyState}
      </div>

      {hasResults && actions && (
        <div className="pt-4 border-t border-slate-100">{actions}</div>
      )}
    </div>
  );
}

export interface ExportOption {
  format: ExportFormat;
  label?: string;
  getContent: () => string;
  filename: string;
}

export interface ResultActionsProps {
  hasResults: boolean;
  getCopyText: () => string;
  shareTitle?: string;
  getShareText?: () => string;
  exports?: ExportOption[];
  onClear?: () => void;
  clearLabel?: string;
  extraActions?: React.ReactNode;
}

export function ResultActions({
  hasResults,
  getCopyText,
  shareTitle,
  getShareText,
  exports = [],
  onClear,
  clearLabel = 'Clear Results',
  extraActions,
}: ResultActionsProps) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);
  const [manualText, setManualText] = useState<string | null>(null);

  if (!hasResults) return null;

  const handleCopy = async () => {
    const text = getCopyText();
    const res = await copyTextToClipboard(text);
    if (res.ok) {
      setCopied(true);
      showToast('success', 'Results copied to clipboard.');
      setTimeout(() => setCopied(false), 2000);
    } else {
      showToast('error', res.error || 'Could not copy automatically.');
      if (text && text.trim()) {
        setManualText(text);
      }
    }
  };

  const handleDownload = (opt: ExportOption) => {
    const content = opt.getContent();
    const res = downloadResultFile({
      content,
      filename: opt.filename,
      format: opt.format,
    });
    if (res.ok) {
      showToast('success', `Downloaded ${res.filename}`);
    } else {
      showToast('error', res.error || 'Download failed.');
    }
  };

  const handleShare = async () => {
    const text = (getShareText ? getShareText() : getCopyText()).trim();
    const res = await shareFormattedResult({
      title: shareTitle || 'ToolsList.site Result',
      text,
    });

    if (res.outcome === 'shared') {
      showToast('success', 'Results shared successfully.');
    } else if (res.outcome === 'copied') {
      showToast('success', 'Share text copied to clipboard—paste anywhere to share.');
    } else if (res.outcome === 'cancelled') {
      // User intentionally closed native share dialog
    } else {
      showToast('error', res.error || 'Please copy the formatted result manually.');
      if (text) {
        setManualText(text);
      }
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1765D8] hover:bg-[#1456ba] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[38px]"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Copy Results'}</span>
        </button>

        {shareTitle && (
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#1765D8]/50 hover:text-[#1765D8] text-[#101B35] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[38px]"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share Results</span>
          </button>
        )}

        {exports.map((opt) => (
          <button
            key={opt.format}
            type="button"
            onClick={() => handleDownload(opt)}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F3F6FB] hover:bg-blue-50 border border-slate-200 hover:border-[#1765D8]/40 text-[#101B35] hover:text-[#1765D8] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[38px]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{opt.label || `Download ${opt.format.toUpperCase()}`}</span>
          </button>
        ))}

        {extraActions}

        {onClear && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-red-200 hover:bg-red-50 text-[#64748B] hover:text-red-600 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[38px] ml-auto"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{clearLabel}</span>
          </button>
        )}
      </div>

      {/* Manual Copy Fallback Box if clipboard & native share are blocked */}
      {manualText !== null && (
        <div className="bg-[#F3F6FB] border border-slate-200 rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-[#101B35]">
              Manual Copy Fallback (select and copy below)
            </span>
            <button
              type="button"
              onClick={() => setManualText(null)}
              aria-label="Close manual copy box"
              className="text-slate-400 hover:text-[#101B35] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <textarea
            readOnly
            value={manualText}
            onFocus={(e) => e.target.select()}
            className="w-full h-28 bg-white border border-slate-200 rounded-lg p-2.5 text-xs font-mono text-[#101B35] focus:outline-none"
          />
        </div>
      )}
    </div>
  );
}
