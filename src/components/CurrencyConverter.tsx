/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import {
  RefreshCcw,
  ArrowRightLeft,
  Image as ImageIcon,
  TrendingUp,
  Globe,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { ToolInputPanel, ToolResultsPanel, ResultActions } from './ui/ToolShell';
import { useToast } from './ui/ToastProvider';
import {
  buildDatedFilename,
  formatShareBlock,
  toCsvContent,
  toJsonContent,
} from '../utils/resultActions';

type Rates = Record<string, number>;

const CURRENCIES = [
  { code: 'MAD', name: 'Moroccan Dirham' },
  { code: 'USD', name: 'US Dollar' },
  { code: 'EUR', name: 'Euro' },
  { code: 'GBP', name: 'British Pound' },
  { code: 'SAR', name: 'Saudi Riyal' },
];

export default function CurrencyConverter() {
  const [amount, setAmount] = useState<string>('1');
  const [fromCurr, setFromCurr] = useState('USD');
  const [toCurr, setToCurr] = useState('MAD');
  const [rates, setRates] = useState<Rates | null>(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<string>('');
  const [isSavingImage, setIsSavingImage] = useState(false);

  const resultRef = useRef<HTMLDivElement>(null);
  const { showToast } = useToast();

  useEffect(() => {
    fetchRates();
  }, []);

  const fetchRates = async (notify = false) => {
    setLoading(true);
    setFetchError(null);
    try {
      const response = await fetch('https://open.er-api.com/v6/latest/USD');
      if (!response.ok) {
        throw new Error('Could not reach exchange rate service.');
      }
      const data = await response.json();
      if (!data || !data.rates) {
        throw new Error('Exchange rate response was empty.');
      }
      setRates(data.rates);
      setLastUpdate(data.time_last_update_utc || '');
      if (notify) {
        showToast('success', 'Live exchange rates refreshed.');
      }
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : 'Unable to load live exchange rates. Please retry.';
      setFetchError(msg);
      if (notify) {
        showToast('error', msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const convert = (val: number, from: string, to: string) => {
    if (!rates) return 0;
    const fromRate = rates[from];
    const toRate = rates[to];
    if (!fromRate || !toRate) return 0;
    return (val / fromRate) * toRate;
  };

  const parsedAmount = parseFloat(amount);
  const hasValidationError = amount.trim() !== '' && (isNaN(parsedAmount) || parsedAmount <= 0);
  const hasValidResult = Boolean(rates && !loading && !hasValidationError && !isNaN(parsedAmount) && parsedAmount > 0);

  const convertedValue = hasValidResult ? convert(parsedAmount, fromCurr, toCurr) : 0;
  const unitRate = rates ? convert(1, fromCurr, toCurr) : 0;
  const inverseRate = rates ? convert(1, toCurr, fromCurr) : 0;

  const swapCurrencies = () => {
    setFromCurr(toCurr);
    setToCurr(fromCurr);
  };

  const handleClear = () => {
    setAmount('');
  };

  const getFormattedSummary = () => {
    if (!hasValidResult) return '';
    return formatShareBlock('Currency Exchange Conversion', [
      { label: 'Amount', value: `${parsedAmount.toFixed(2)} ${fromCurr}` },
      { label: 'Converted Result', value: `${convertedValue.toFixed(2)} ${toCurr}` },
      { label: 'Exchange Rate', value: `1 ${fromCurr} = ${unitRate.toFixed(4)} ${toCurr}` },
      { label: 'Inverse Rate', value: `1 ${toCurr} = ${inverseRate.toFixed(4)} ${fromCurr}` },
      {
        label: 'Rate Updated',
        value: lastUpdate ? new Date(lastUpdate).toUTCString() : 'Live mid-market',
      },
    ]);
  };

  const getCsvExport = () => {
    if (!hasValidResult) return '';
    return toCsvContent(
      [
        'Source Amount',
        'From Currency',
        'Converted Amount',
        'To Currency',
        'Unit Exchange Rate',
        'Inverse Rate',
        'Rate Timestamp',
      ],
      [
        [
          parsedAmount.toFixed(2),
          fromCurr,
          convertedValue.toFixed(2),
          toCurr,
          unitRate.toFixed(4),
          inverseRate.toFixed(4),
          lastUpdate || new Date().toISOString(),
        ],
      ]
    );
  };

  const getJsonExport = () => {
    if (!hasValidResult) return '';
    return toJsonContent({
      tool: 'Currency Exchange',
      generatedAt: new Date().toISOString(),
      sourceUpdatedAt: lastUpdate || null,
      conversion: {
        amount: Number(parsedAmount.toFixed(2)),
        fromCurrency: fromCurr,
        toCurrency: toCurr,
        convertedAmount: Number(convertedValue.toFixed(2)),
        exchangeRate: Number(unitRate.toFixed(6)),
        inverseRate: Number(inverseRate.toFixed(6)),
      },
    });
  };

  const downloadImage = async () => {
    if (!resultRef.current || !hasValidResult || isSavingImage) return;
    setIsSavingImage(true);
    try {
      const { default: html2canvas } = await import('html2canvas');
      const canvas = await html2canvas(resultRef.current, {
        backgroundColor: '#ffffff',
        scale: 2,
        logging: false,
        useCORS: true,
      });

      const image = canvas.toDataURL('image/png');
      const fileName = `exchange-${fromCurr}-${toCurr}.png`;

      if (navigator.share && navigator.canShare) {
        const parts = image.split(',');
        const mime = parts[0].match(/:(.*?);/)?.[1] || 'image/png';
        const bstr = atob(parts[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        while (n--) {
          u8arr[n] = bstr.charCodeAt(n);
        }
        const blob = new Blob([u8arr], { type: mime });
        const file = new File([blob], fileName, { type: mime });
        const shareData = {
          files: [file],
          title: 'Currency Conversion - ToolsList.site',
          text: `${parsedAmount.toFixed(2)} ${fromCurr} = ${convertedValue.toFixed(2)} ${toCurr}`,
        };

        if (navigator.canShare(shareData)) {
          try {
            await navigator.share(shareData);
            showToast('success', 'Exchange rate card shared.');
            setIsSavingImage(false);
            return;
          } catch (err) {
            if (err instanceof Error && err.name === 'AbortError') {
              setIsSavingImage(false);
              return;
            }
          }
        }
      }

      const link = document.createElement('a');
      link.href = image;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('success', `Saved ${fileName}`);
    } catch {
      showToast('error', 'Could not export conversion image.');
    } finally {
      setIsSavingImage(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Conversion Controls */}
        <div className="lg:col-span-5">
          <ToolInputPanel
            title="Conversion Setup"
            description="Select source and target currencies using live mid-market rates."
          >
            <div className="space-y-1.5">
              <label
                htmlFor="currency-amount"
                className="block text-xs font-bold text-[#101B35]"
              >
                Amount to Convert
              </label>
              <input
                id="currency-amount"
                type="number"
                min="0"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="1.00"
                className={`w-full bg-white border rounded-xl py-2.5 px-3.5 text-base font-bold text-[#101B35] placeholder:text-slate-300 focus:outline-none focus:ring-2 transition-all tabular-nums ${
                  hasValidationError
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
                    : 'border-slate-200 focus:border-[#1765D8] focus:ring-blue-100'
                }`}
              />
              {hasValidationError && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-red-600 pt-0.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Please enter an amount greater than 0.</span>
                </p>
              )}
            </div>

            <div className="space-y-2">
              <div>
                <label
                  htmlFor="from-currency"
                  className="block text-xs font-bold text-[#101B35] mb-1.5"
                >
                  From Currency
                </label>
                <select
                  id="from-currency"
                  value={fromCurr}
                  onChange={(e) => setFromCurr(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs font-semibold text-[#101B35] focus:outline-none focus:border-[#1765D8] focus:ring-2 focus:ring-blue-100 cursor-pointer"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} — {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-center py-0.5">
                <button
                  type="button"
                  onClick={swapCurrencies}
                  title="Swap currencies"
                  aria-label="Swap source and target currencies"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-[#1765D8] text-[#1765D8] text-[11px] font-bold shadow-xs transition-all cursor-pointer group"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform duration-300" />
                  <span>Swap</span>
                </button>
              </div>

              <div>
                <label
                  htmlFor="to-currency"
                  className="block text-xs font-bold text-[#101B35] mb-1.5"
                >
                  To Currency
                </label>
                <select
                  id="to-currency"
                  value={toCurr}
                  onChange={(e) => setToCurr(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs font-semibold text-[#101B35] focus:outline-none focus:border-[#1765D8] focus:ring-2 focus:ring-blue-100 cursor-pointer"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} — {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={() => fetchRates(true)}
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-[#1765D8] hover:bg-[#1456ba] disabled:bg-slate-200 text-white disabled:text-slate-400 text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RefreshCcw className="w-3.5 h-3.5" />
              )}
              <span>{loading ? 'Updating Rates...' : 'Refresh Live Rates'}</span>
            </button>
          </ToolInputPanel>
        </div>

        {/* Right: Results */}
        <div className="lg:col-span-7">
          <ToolResultsPanel
            title="Live Exchange Result"
            subtitle={
              lastUpdate
                ? `Rates updated ${new Date(lastUpdate).toLocaleTimeString()}`
                : 'Open Exchange Rates feed'
            }
            hasResults={hasValidResult}
            emptyState={
              fetchError ? (
                <div className="py-10 px-4 flex flex-col items-center text-center space-y-3">
                  <AlertCircle className="w-8 h-8 text-red-500" />
                  <p className="text-sm font-bold text-[#101B35]">Could not load live rates</p>
                  <p className="text-xs text-[#64748B] max-w-sm">{fetchError}</p>
                  <button
                    type="button"
                    onClick={() => fetchRates(true)}
                    className="px-4 py-2 rounded-xl bg-[#1765D8] text-white text-xs font-bold cursor-pointer"
                  >
                    Retry Fetch
                  </button>
                </div>
              ) : (
                <div className="py-12 px-4 flex flex-col items-center justify-center text-center space-y-2.5">
                  <div className="w-11 h-11 rounded-2xl bg-[#F3F6FB] text-[#1765D8] flex items-center justify-center">
                    {loading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Globe className="w-5 h-5" />
                    )}
                  </div>
                  <p className="text-sm font-bold text-[#101B35]">
                    {loading ? 'Loading live exchange rates...' : 'Enter an amount above 0 to convert'}
                  </p>
                  <p className="text-xs text-[#64748B] max-w-sm leading-relaxed">
                    Convert across MAD, USD, EUR, GBP, and SAR with real-time unit and inverse rates.
                  </p>
                </div>
              )
            }
            actions={
              <ResultActions
                hasResults={hasValidResult}
                getCopyText={getFormattedSummary}
                shareTitle="Currency Conversion — ToolsList.site"
                getShareText={getFormattedSummary}
                exports={[
                  {
                    format: 'csv',
                    label: 'Download CSV',
                    filename: buildDatedFilename('currency-conversion', 'csv'),
                    getContent: getCsvExport,
                  },
                  {
                    format: 'json',
                    label: 'Download JSON',
                    filename: buildDatedFilename('currency-conversion', 'json'),
                    getContent: getJsonExport,
                  },
                  {
                    format: 'txt',
                    label: 'Download TXT',
                    filename: buildDatedFilename('currency-conversion', 'txt'),
                    getContent: getFormattedSummary,
                  },
                ]}
                extraActions={
                  <button
                    type="button"
                    onClick={downloadImage}
                    disabled={isSavingImage}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#A020F0]/50 text-[#101B35] hover:text-[#A020F0] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[38px] disabled:opacity-50"
                  >
                    {isSavingImage ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <ImageIcon className="w-3.5 h-3.5" />
                    )}
                    <span>{isSavingImage ? 'Generating...' : 'Save PNG'}</span>
                  </button>
                }
                onClear={handleClear}
                clearLabel="Clear Amount"
              />
            }
          >
            {hasValidResult && (
              <div ref={resultRef} className="space-y-4 bg-white rounded-xl">
                <div className="bg-[#080F35] text-white rounded-2xl p-5 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-300">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>
                      {parsedAmount.toFixed(2)} {fromCurr} =
                    </span>
                  </div>
                  <div className="text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums">
                    {convertedValue.toFixed(2)}{' '}
                    <span className="text-lg font-semibold text-blue-200">{toCurr}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="bg-[#F3F6FB] border border-slate-200/80 rounded-xl p-4">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] block">
                      Exchange Rate
                    </span>
                    <div className="text-sm font-extrabold text-[#101B35] tabular-nums mt-1">
                      1 {fromCurr} = {unitRate.toFixed(4)} {toCurr}
                    </div>
                  </div>
                  <div className="bg-[#F3F6FB] border border-slate-200/80 rounded-xl p-4">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] block">
                      Inverse Rate
                    </span>
                    <div className="text-sm font-extrabold text-[#101B35] tabular-nums mt-1">
                      1 {toCurr} = {inverseRate.toFixed(4)} {fromCurr}
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <span>TOOLSLIST.SITE</span>
                  <span>Mid-Market Reference</span>
                </div>
              </div>
            )}
          </ToolResultsPanel>
        </div>
      </div>

      {/* Popular MAD Benchmarks */}
      <div className="pt-4 border-t border-slate-200/80">
        <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#64748B] mb-3">
          <TrendingUp className="w-3.5 h-3.5 text-[#1765D8]" />
          <span>Popular MAD Benchmarks</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="bg-[#F3F6FB] border border-slate-200/80 rounded-xl p-4 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold text-[#64748B] block">1 US Dollar (USD)</span>
              <span className="text-lg font-extrabold text-[#101B35] tabular-nums">
                {rates ? convert(1, 'USD', 'MAD').toFixed(3) : '...'} <span className="text-xs font-semibold text-[#64748B]">MAD</span>
              </span>
            </div>
            <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center font-extrabold text-sm text-[#1765D8]">
              $
            </div>
          </div>

          <div className="bg-[#F3F6FB] border border-slate-200/80 rounded-xl p-4 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold text-[#64748B] block">1 Euro (EUR)</span>
              <span className="text-lg font-extrabold text-[#101B35] tabular-nums">
                {rates ? convert(1, 'EUR', 'MAD').toFixed(3) : '...'} <span className="text-xs font-semibold text-[#64748B]">MAD</span>
              </span>
            </div>
            <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center font-extrabold text-sm text-[#A020F0]">
              €
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
