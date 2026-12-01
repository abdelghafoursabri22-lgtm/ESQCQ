import { useState } from 'react';
import { Settings, FileText, AlertCircle, CreditCard } from 'lucide-react';
import { ToolInputPanel, ToolResultsPanel, ResultActions } from './ui/ToolShell';
import { useToast } from './ui/ToastProvider';
import {
  buildDatedFilename,
  formatShareBlock,
  toCsvContent,
} from '../utils/resultActions';

interface GeneratedCardRow {
  card: string;
  month?: string;
  year?: string;
}

export default function BinGenerator() {
  const [bin, setBin] = useState('');
  const [format, setFormat] = useState<'PIPE' | 'CSV' | 'JSON'>('PIPE');
  const [includeDate, setIncludeDate] = useState(true);
  const [expMonth, setExpMonth] = useState('Random');
  const [expYear, setExpYear] = useState('Random');
  const [quantity, setQuantity] = useState(10);
  const [results, setResults] = useState('');
  const [generatedRows, setGeneratedRows] = useState<GeneratedCardRow[]>([]);

  const { showToast } = useToast();

  const hasInvalidChars = /[^0-9xX\s]/.test(bin);

  const generateLuhn = (partial: string) => {
    let sum = 0;
    let shouldDouble = true;
    for (let i = partial.length - 1; i >= 0; i--) {
      let digit = parseInt(partial.charAt(i), 10);
      if (shouldDouble) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      sum += digit;
      shouldDouble = !shouldDouble;
    }
    return (10 - (sum % 10)) % 10;
  };

  const handleGenerate = () => {
    const cleanBin = bin.replace(/[^0-9xX]/g, '');
    const rows: GeneratedCardRow[] = [];
    const lines: string[] = [];

    for (let i = 0; i < quantity; i++) {
      let num = cleanBin;

      while (num.length < 15 || num.includes('x') || num.includes('X')) {
        if (num.includes('x') || num.includes('X')) {
          num = num.replace(/[xX]/, Math.floor(Math.random() * 10).toString());
        } else {
          num += Math.floor(Math.random() * 10).toString();
        }
      }

      num = num.substring(0, 15);
      const checkDigit = generateLuhn(num);
      const cardNum = num + checkDigit;

      const month =
        expMonth === 'Random'
          ? Math.floor(Math.random() * 12 + 1)
              .toString()
              .padStart(2, '0')
          : expMonth;

      const year =
        expYear === 'Random'
          ? Math.floor(Math.random() * 10 + 2026).toString()
          : expYear;

      rows.push({
        card: cardNum,
        month: includeDate ? month : undefined,
        year: includeDate ? year : undefined,
      });

      if (format === 'PIPE') {
        lines.push(includeDate ? `${cardNum}|${month}|${year}` : cardNum);
      } else if (format === 'CSV') {
        lines.push(includeDate ? `${cardNum},${month},${year}` : cardNum);
      }
    }

    setGeneratedRows(rows);
    if (format === 'JSON') {
      setResults(JSON.stringify(rows, null, 2));
    } else {
      setResults(lines.join('\n'));
    }

    showToast('success', `Generated ${rows.length} Luhn-valid sandbox test numbers.`);
  };

  const handleReset = () => {
    setBin('');
    setResults('');
    setGeneratedRows([]);
    setIncludeDate(true);
  };

  const getCsvExport = () => {
    if (generatedRows.length === 0) return '';
    if (includeDate) {
      return toCsvContent(
        ['CardNumber', 'ExpMonth', 'ExpYear'],
        generatedRows.map((r) => [r.card, r.month || '', r.year || ''])
      );
    }
    return toCsvContent(
      ['CardNumber'],
      generatedRows.map((r) => [r.card])
    );
  };

  const getShareSummary = () => {
    if (!results) return '';
    return formatShareBlock('BIN Generator Test Output', [
      { label: 'BIN Pattern', value: bin.trim() || 'Auto-random' },
      { label: 'Format', value: format },
      { label: 'Generated Count', value: `${generatedRows.length} entries` },
      { label: 'Sample Preview', value: generatedRows.slice(0, 3).map((r) => r.card).join(', ') },
    ]);
  };

  const months = [
    'Random',
    ...Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0')),
  ];
  const years = [
    'Random',
    ...Array.from({ length: 10 }, (_, i) => (2026 + i).toString()),
  ];

  return (
    <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Controls */}
      <div className="lg:col-span-5">
        <ToolInputPanel
          title="Generator Parameters"
          description="Configure a BIN prefix and wildcard pattern (X) for QA sandbox testing."
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label htmlFor="bin-input" className="block text-xs font-bold text-[#101B35]">
                BIN Prefix / Pattern
              </label>
              <input
                id="bin-input"
                type="text"
                value={bin}
                onChange={(e) => setBin(e.target.value)}
                placeholder="e.g. 453590xxxxxx"
                className={`w-full bg-white border rounded-xl px-3.5 py-2.5 text-sm font-mono text-[#101B35] placeholder:text-slate-300 focus:outline-none focus:ring-2 transition-all ${
                  hasInvalidChars
                    ? 'border-amber-300 focus:border-amber-500 focus:ring-amber-100'
                    : 'border-slate-200 focus:border-[#1765D8] focus:ring-blue-100'
                }`}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="bin-format" className="block text-xs font-bold text-[#101B35]">
                Display Format
              </label>
              <select
                id="bin-format"
                value={format}
                onChange={(e) => setFormat(e.target.value as 'PIPE' | 'CSV' | 'JSON')}
                className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#101B35] focus:outline-none focus:border-[#1765D8] focus:ring-2 focus:ring-blue-100 cursor-pointer"
              >
                <option value="PIPE">PIPE (|)</option>
                <option value="CSV">CSV (,)</option>
                <option value="JSON">JSON</option>
              </select>
            </div>
          </div>

          {hasInvalidChars && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-amber-700">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Only digits 0–9 and wildcard X characters are used during generation.</span>
            </p>
          )}

          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#101B35]">Include Expiration Date</span>
              <button
                type="button"
                role="switch"
                aria-checked={includeDate}
                onClick={() => setIncludeDate(!includeDate)}
                className={`w-10 h-5 rounded-full relative transition-colors cursor-pointer ${
                  includeDate ? 'bg-[#1765D8]' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`block absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${
                    includeDate ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label htmlFor="exp-month" className="block text-[11px] font-bold text-[#64748B] mb-1">
                  Month
                </label>
                <select
                  id="exp-month"
                  disabled={!includeDate}
                  value={expMonth}
                  onChange={(e) => setExpMonth(e.target.value)}
                  className="w-full px-2.5 py-2 bg-[#F3F6FB] border border-slate-200 rounded-lg text-xs font-semibold text-[#101B35] disabled:opacity-40 cursor-pointer focus:outline-none focus:border-[#1765D8]"
                >
                  {months.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="exp-year" className="block text-[11px] font-bold text-[#64748B] mb-1">
                  Year
                </label>
                <select
                  id="exp-year"
                  disabled={!includeDate}
                  value={expYear}
                  onChange={(e) => setExpYear(e.target.value)}
                  className="w-full px-2.5 py-2 bg-[#F3F6FB] border border-slate-200 rounded-lg text-xs font-semibold text-[#101B35] disabled:opacity-40 cursor-pointer focus:outline-none focus:border-[#1765D8]"
                >
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="bin-qty" className="block text-[11px] font-bold text-[#64748B] mb-1">
                  Quantity
                </label>
                <select
                  id="bin-qty"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full px-2.5 py-2 bg-[#F3F6FB] border border-slate-200 rounded-lg text-xs font-semibold text-[#101B35] cursor-pointer focus:outline-none focus:border-[#1765D8]"
                >
                  {[10, 20, 50, 100].map((q) => (
                    <option key={q} value={q}>
                      {q}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            className="w-full bg-[#1765D8] hover:bg-[#1456ba] text-white font-bold py-3 rounded-xl text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 shadow-xs cursor-pointer"
          >
            <Settings className="w-4 h-4" />
            <span>Generate Test Numbers</span>
          </button>

          <p className="text-[11px] text-[#64748B] leading-relaxed">
            Disclaimer: Algorithmic Luhn-valid dummy numbers for QA form validation and sandbox testing only.
          </p>
        </ToolInputPanel>
      </div>

      {/* Right Column: Results */}
      <div className="lg:col-span-7">
        <ToolResultsPanel
          title="Generated Test Numbers"
          subtitle={
            results
              ? `${generatedRows.length} entries · ${format} display format`
              : undefined
          }
          hasResults={Boolean(results)}
          emptyState={
            <div className="py-12 px-4 flex flex-col items-center justify-center text-center space-y-2.5">
              <div className="w-11 h-11 rounded-2xl bg-[#F3F6FB] text-[#1765D8] flex items-center justify-center">
                <CreditCard className="w-5 h-5" />
              </div>
              <p className="text-sm font-bold text-[#101B35]">No test numbers generated yet</p>
              <p className="text-xs text-[#64748B] max-w-sm leading-relaxed">
                Enter an optional BIN prefix, pick your quantity, and click "Generate Test Numbers" to produce Luhn-valid sandbox records.
              </p>
            </div>
          }
          actions={
            <ResultActions
              hasResults={Boolean(results)}
              getCopyText={() => results}
              shareTitle="BIN Generator Test Output — ToolsList.site"
              getShareText={getShareSummary}
              exports={[
                {
                  format: 'txt',
                  label: 'Download TXT',
                  filename: buildDatedFilename('bin-generator-results', 'txt'),
                  getContent: () => results,
                },
                {
                  format: 'csv',
                  label: 'Download CSV',
                  filename: buildDatedFilename('bin-generator-results', 'csv'),
                  getContent: getCsvExport,
                },
              ]}
              onClear={handleReset}
              clearLabel="Clear Results"
            />
          }
        >
          <div className="bg-[#F3F6FB]/70 border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-3.5 py-2 border-b border-slate-200/80 bg-white flex items-center justify-between text-[11px] font-bold text-[#64748B]">
              <span className="inline-flex items-center gap-1.5 text-[#101B35]">
                <FileText className="w-3.5 h-3.5 text-[#1765D8]" />
                <span>Output Preview</span>
              </span>
              <span className="tabular-nums">{generatedRows.length} rows</span>
            </div>
            <textarea
              readOnly
              value={results}
              aria-label="Generated BIN test numbers"
              className="w-full h-64 bg-transparent p-4 focus:outline-none text-[#101B35] font-mono text-xs leading-relaxed resize-y"
            />
          </div>
        </ToolResultsPanel>
      </div>
    </div>
  );
}