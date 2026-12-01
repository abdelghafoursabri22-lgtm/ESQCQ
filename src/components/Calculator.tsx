/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { FEE_RATES } from '../constants';
import {
  RefreshCcw,
  Info,
  Image as ImageIcon,
  DollarSign,
  AlertCircle,
  Calculator as CalcIcon,
} from 'lucide-react';
import { ToolInputPanel, ToolResultsPanel, ResultActions } from './ui/ToolShell';
import { useToast } from './ui/ToastProvider';
import {
  buildDatedFilename,
  formatShareBlock,
  toCsvContent,
  toJsonContent,
} from '../utils/resultActions';

export default function Calculator() {
  const [amount, setAmount] = useState<string>('');
  const [rateId, setRateId] = useState<string>(FEE_RATES[0].id);
  const [results, setResults] = useState<{
    fees: number;
    receive: number;
    ask: number;
  } | null>(null);

  const [isSharingImage, setIsSharingImage] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const { showToast } = useToast();

  const selectedRate = FEE_RATES.find((r) => r.id === rateId) || FEE_RATES[0];
  const parsedAmount = parseFloat(amount);
  const hasValidationError = amount.trim() !== '' && (isNaN(parsedAmount) || parsedAmount <= 0);

  const calculate = () => {
    const val = parseFloat(amount);
    if (!amount || isNaN(val) || val <= 0) {
      setResults(null);
      return;
    }

    const rate = FEE_RATES.find((r) => r.id === rateId) || FEE_RATES[0];

    const fees = val * rate.percentage + rate.fixed;
    const receive = val - fees;
    const ask = (val + rate.fixed) / (1 - rate.percentage);

    setResults({
      fees: Math.max(0, fees),
      receive: Math.max(0, receive),
      ask: Math.max(0, ask),
    });
  };

  useEffect(() => {
    calculate();
  }, [amount, rateId]);

  const handleReset = () => {
    setAmount('');
    setRateId(FEE_RATES[0].id);
    setResults(null);
  };

  const getFormattedSummary = () => {
    if (!results) return '';
    return formatShareBlock('PayPal Fee Calculation', [
      { label: 'Amount Entered', value: `$${parsedAmount.toFixed(2)}` },
      { label: 'Fee Structure', value: selectedRate.label },
      { label: 'Total PayPal Fees', value: `$${results.fees.toFixed(2)}` },
      { label: 'You Will Receive', value: `$${results.receive.toFixed(2)}` },
      { label: 'You Should Ask For', value: `$${results.ask.toFixed(2)}` },
    ]);
  };

  const getCsvExport = () => {
    if (!results) return '';
    return toCsvContent(
      [
        'Amount Entered (USD)',
        'Fee Scheme',
        'Total Fees (USD)',
        'Net You Receive (USD)',
        'Invoice Amount To Ask For (USD)',
      ],
      [
        [
          parsedAmount.toFixed(2),
          selectedRate.label,
          results.fees.toFixed(2),
          results.receive.toFixed(2),
          results.ask.toFixed(2),
        ],
      ]
    );
  };

  const getJsonExport = () => {
    if (!results) return '';
    return toJsonContent({
      tool: 'PayPal Fee Calculator',
      generatedAt: new Date().toISOString(),
      input: {
        amountUsd: Number(parsedAmount.toFixed(2)),
        feeSchemeId: selectedRate.id,
        feeSchemeLabel: selectedRate.label,
        percentageRate: selectedRate.percentage,
        fixedFeeUsd: selectedRate.fixed,
      },
      results: {
        totalFeesUsd: Number(results.fees.toFixed(2)),
        youWillReceiveUsd: Number(results.receive.toFixed(2)),
        youShouldAskForUsd: Number(results.ask.toFixed(2)),
      },
    });
  };

  const downloadImage = async () => {
    if (!resultRef.current || isSharingImage || !results) return;
    setIsSharingImage(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 100));
      const { default: html2canvas } = await import('html2canvas');

      const canvas = await html2canvas(resultRef.current, {
        backgroundColor: '#ffffff',
        scale: 2,
        logging: false,
        useCORS: true,
        allowTaint: true,
        foreignObjectRendering: false,
      });

      const image = canvas.toDataURL('image/png', 1.0);
      const fileName = `paypal-fee-${parsedAmount.toFixed(2)}.png`;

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
          title: 'PayPal Fee Calculation - ToolsList.site',
          text: `Calculation for $${parsedAmount.toFixed(2)} on ToolsList.site`,
        };

        if (navigator.canShare(shareData)) {
          try {
            await navigator.share(shareData);
            showToast('success', 'Calculation image shared.');
            setIsSharingImage(false);
            return;
          } catch (err) {
            if (err instanceof Error && err.name === 'AbortError') {
              setIsSharingImage(false);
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
      showToast('error', 'Failed to generate result image.');
    } finally {
      setIsSharingImage(false);
    }
  };

  return (
    <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Input Controls */}
      <div className="lg:col-span-5">
        <ToolInputPanel
          title="Transaction Details"
          description="Enter an amount in USD and choose your PayPal fee structure."
        >
          <div className="space-y-1.5">
            <label
              htmlFor="paypal-amount"
              className="block text-xs font-bold text-[#101B35]"
            >
              Amount to Send or Receive (USD)
            </label>
            <div className="relative">
              <DollarSign className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="paypal-amount"
                type="number"
                min="0"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g. 100.00"
                className={`w-full bg-white border rounded-xl py-2.5 pl-9 pr-4 text-base font-bold text-[#101B35] placeholder:text-slate-300 focus:outline-none focus:ring-2 transition-all tabular-nums ${
                  hasValidationError
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
                    : 'border-slate-200 focus:border-[#1765D8] focus:ring-blue-100'
                }`}
              />
            </div>
            {hasValidationError ? (
              <p className="flex items-center gap-1.5 text-xs font-medium text-red-600 pt-0.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>Please enter a positive number greater than 0.</span>
              </p>
            ) : (
              <p className="text-[11px] text-[#64748B]">
                Results update immediately as you type.
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="paypal-rate"
              className="block text-xs font-bold text-[#101B35]"
            >
              PayPal Fee Scheme
            </label>
            <select
              id="paypal-rate"
              value={rateId}
              onChange={(e) => setRateId(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs font-semibold text-[#101B35] focus:outline-none focus:border-[#1765D8] focus:ring-2 focus:ring-blue-100 cursor-pointer"
            >
              {FEE_RATES.map((rate) => (
                <option key={rate.id} value={rate.id}>
                  {rate.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 pt-1">
            {[25, 100, 500, 1000].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAmount(String(preset))}
                className="flex-1 py-1.5 px-2 rounded-lg bg-white border border-slate-200 hover:border-[#1765D8]/60 hover:text-[#1765D8] text-xs font-semibold text-[#64748B] transition-colors cursor-pointer tabular-nums"
              >
                ${preset}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleReset}
            disabled={!amount && rateId === FEE_RATES[0].id}
            className="w-full py-2.5 px-4 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-[#64748B] hover:text-[#101B35] text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 disabled:opacity-45 cursor-pointer"
          >
            <RefreshCcw className="w-3.5 h-3.5" />
            <span>Reset Fields</span>
          </button>

          <div className="bg-[#080F35] text-white p-3.5 rounded-xl flex items-start gap-2.5">
            <Info className="w-4 h-4 text-blue-300 shrink-0 mt-0.5" />
            <div className="text-[11px] leading-relaxed text-slate-300">
              <strong className="text-white block">Fee Tip</strong>
              Use the "You should ask for" amount when invoicing a client so your net payout equals your target price.
            </div>
          </div>
        </ToolInputPanel>
      </div>

      {/* Right: Results Panel */}
      <div className="lg:col-span-7">
        <ToolResultsPanel
          title="Calculation Breakdown"
          subtitle={results ? selectedRate.label : undefined}
          hasResults={Boolean(results)}
          emptyState={
            <div className="py-12 px-4 flex flex-col items-center justify-center text-center space-y-2.5">
              <div className="w-11 h-11 rounded-2xl bg-[#F3F6FB] text-[#1765D8] flex items-center justify-center">
                <CalcIcon className="w-5 h-5" />
              </div>
              <p className="text-sm font-bold text-[#101B35]">Enter an amount to calculate PayPal fees</p>
              <p className="text-xs text-[#64748B] max-w-sm leading-relaxed">
                See exact processing fees, your net payout, and how much to invoice so PayPal deductions are covered.
              </p>
            </div>
          }
          actions={
            <ResultActions
              hasResults={Boolean(results)}
              getCopyText={getFormattedSummary}
              shareTitle="PayPal Fee Calculation — ToolsList.site"
              getShareText={getFormattedSummary}
              exports={[
                {
                  format: 'txt',
                  label: 'Download TXT',
                  filename: buildDatedFilename('paypal-fee-calculation', 'txt'),
                  getContent: getFormattedSummary,
                },
                {
                  format: 'csv',
                  label: 'Download CSV',
                  filename: buildDatedFilename('paypal-fee-calculation', 'csv'),
                  getContent: getCsvExport,
                },
                {
                  format: 'json',
                  label: 'Download JSON',
                  filename: buildDatedFilename('paypal-fee-calculation', 'json'),
                  getContent: getJsonExport,
                },
              ]}
              extraActions={
                <button
                  type="button"
                  onClick={downloadImage}
                  disabled={isSharingImage}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#A020F0]/50 text-[#101B35] hover:text-[#A020F0] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[38px] disabled:opacity-50"
                >
                  {isSharingImage ? (
                    <RefreshCcw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <ImageIcon className="w-3.5 h-3.5" />
                  )}
                  <span>{isSharingImage ? 'Generating...' : 'Save PNG'}</span>
                </button>
              }
              onClear={handleReset}
              clearLabel="Clear Results"
            />
          }
        >
          {results && (
            <motion.div
              ref={resultRef}
              key={`${amount}-${rateId}`}
              initial={{ opacity: 0.7 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.15 }}
              className="space-y-4 bg-white rounded-xl"
            >
              {/* Primary Net Payout Highlight */}
              <div className="bg-[#080F35] text-white rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-blue-300 block">
                    You Will Receive (Net)
                  </span>
                  <div className="text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums mt-1">
                    ${results.receive.toFixed(2)}
                  </div>
                  <p className="text-xs text-slate-300 mt-1">
                    If you invoice for ${parsedAmount.toFixed(2)}
                  </p>
                </div>
                <div className="sm:text-right border-t sm:border-t-0 sm:border-l border-white/15 pt-3 sm:pt-0 sm:pl-5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300 block">
                    Effective Fee Rate
                  </span>
                  <span className="text-lg font-extrabold text-white tabular-nums">
                    {((results.fees / parsedAmount) * 100).toFixed(2)}%
                  </span>
                </div>
              </div>

              {/* Secondary Result Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="bg-[#F3F6FB] border border-slate-200/80 rounded-xl p-4">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] block">
                    Total PayPal Fees
                  </span>
                  <div className="text-2xl font-extrabold text-[#A020F0] tabular-nums mt-1">
                    ${results.fees.toFixed(2)}
                  </div>
                  <p className="text-[11px] text-[#64748B] mt-1">
                    {(selectedRate.percentage * 100).toFixed(2)}% + ${selectedRate.fixed.toFixed(2)} fixed
                  </p>
                </div>

                <div className="bg-[#F3F6FB] border border-slate-200/80 rounded-xl p-4">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] block">
                    You Should Ask For
                  </span>
                  <div className="text-2xl font-extrabold text-[#1765D8] tabular-nums mt-1">
                    ${results.ask.toFixed(2)}
                  </div>
                  <p className="text-[11px] text-[#64748B] mt-1">
                    To clear exactly ${parsedAmount.toFixed(2)} net
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <span>TOOLSLIST.SITE</span>
                <span>PayPal Fee Summary</span>
              </div>
            </motion.div>
          )}
        </ToolResultsPanel>
      </div>
    </div>
  );
}
