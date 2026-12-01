/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import {
  RefreshCcw,
  Info,
  Image as ImageIcon,
  AlertCircle,
  Wallet,
} from 'lucide-react';
import { ToolInputPanel, ToolResultsPanel, ResultActions } from './ui/ToolShell';
import { useToast } from './ui/ToastProvider';
import {
  buildDatedFilename,
  formatShareBlock,
  toCsvContent,
  toJsonContent,
} from '../utils/resultActions';

export default function CashPlusCalculator() {
  const [amount, setAmount] = useState<string>('');
  const [results, setResults] = useState<{
    fee: number;
    total: number;
    receive: number;
  } | null>(null);

  const [isSharingImage, setIsSharingImage] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const { showToast } = useToast();

  const parsedAmount = parseFloat(amount);
  const hasValidationError = amount.trim() !== '' && (isNaN(parsedAmount) || parsedAmount <= 0);

  const calculateFee = (val: number): number => {
    if (val <= 0) return 0;
    if (val <= 50) return 5;
    if (val <= 100) return 10;
    if (val <= 200) return 25;
    if (val <= 500) return 35;
    if (val <= 1000) return 37;
    if (val <= 3000) return 47;
    if (val <= 5000) return 57;
    if (val <= 10000) return 67;
    return val * 0.0067;
  };

  const calculate = () => {
    const val = parseFloat(amount);
    if (!amount || isNaN(val) || val <= 0) {
      setResults(null);
      return;
    }
    const fee = calculateFee(val);

    setResults({
      fee,
      total: val + fee,
      receive: val,
    });
  };

  useEffect(() => {
    calculate();
  }, [amount]);

  const handleReset = () => {
    setAmount('');
    setResults(null);
  };

  const getFormattedSummary = () => {
    if (!results) return '';
    return formatShareBlock('Cash Plus National Transfer Fee', [
      { label: 'Amount to Send', value: `${results.receive.toFixed(2)} DH` },
      { label: 'Transfer Fee', value: `${results.fee.toFixed(2)} DH` },
      { label: 'Total Cost for Sender', value: `${results.total.toFixed(2)} DH` },
      { label: 'Recipient Receives', value: `${results.receive.toFixed(2)} DH` },
    ]);
  };

  const getCsvExport = () => {
    if (!results) return '';
    return toCsvContent(
      ['Amount to Send (DH)', 'Transfer Fee (DH)', 'Total Cost for Sender (DH)', 'Recipient Receives (DH)'],
      [
        [
          results.receive.toFixed(2),
          results.fee.toFixed(2),
          results.total.toFixed(2),
          results.receive.toFixed(2),
        ],
      ]
    );
  };

  const getJsonExport = () => {
    if (!results) return '';
    return toJsonContent({
      tool: 'Cash Plus FEE Calculator',
      currency: 'MAD (DH)',
      generatedAt: new Date().toISOString(),
      input: {
        amountDh: Number(results.receive.toFixed(2)),
      },
      results: {
        transferFeeDh: Number(results.fee.toFixed(2)),
        totalCostForSenderDh: Number(results.total.toFixed(2)),
        recipientReceivesDh: Number(results.receive.toFixed(2)),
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
      const fileName = `cash-plus-${parsedAmount.toFixed(2)}-dh.png`;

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
          title: 'Cash Plus Fee - ToolsList.site',
          text: `Calculation for ${parsedAmount.toFixed(2)} DH on ToolsList.site`,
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
      {/* Left: Inputs */}
      <div className="lg:col-span-5">
        <ToolInputPanel
          title="Transfer Amount"
          description="Enter the national transfer amount in Moroccan Dirhams (DH)."
        >
          <div className="space-y-1.5">
            <label
              htmlFor="cashplus-amount"
              className="block text-xs font-bold text-[#101B35]"
            >
              Amount to Send (DH)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-extrabold text-[#64748B] pointer-events-none">
                DH
              </span>
              <input
                id="cashplus-amount"
                type="number"
                min="0"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g. 500"
                className={`w-full bg-white border rounded-xl py-2.5 pl-11 pr-4 text-base font-bold text-[#101B35] placeholder:text-slate-300 focus:outline-none focus:ring-2 transition-all tabular-nums ${
                  hasValidationError
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
                    : 'border-slate-200 focus:border-[#1765D8] focus:ring-blue-100'
                }`}
              />
            </div>
            {hasValidationError ? (
              <p className="flex items-center gap-1.5 text-xs font-medium text-red-600 pt-0.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>Please enter an amount greater than 0 DH.</span>
              </p>
            ) : (
              <p className="text-[11px] text-[#64748B]">
                Above 10,000 DH applies the 0.67% tier rate.
              </p>
            )}
          </div>

          <div className="grid grid-cols-4 gap-2 pt-1">
            {[200, 500, 2000, 5000].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAmount(String(preset))}
                className="py-1.5 px-2 rounded-lg bg-white border border-slate-200 hover:border-[#1765D8]/60 hover:text-[#1765D8] text-xs font-semibold text-[#64748B] transition-colors cursor-pointer tabular-nums"
              >
                {preset}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleReset}
            disabled={!amount}
            className="w-full py-2.5 px-4 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-[#64748B] hover:text-[#101B35] text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 disabled:opacity-45 cursor-pointer"
          >
            <RefreshCcw className="w-3.5 h-3.5" />
            <span>Reset Amount</span>
          </button>

          <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[#1765D8] shrink-0 mt-0.5" />
            <p className="text-[11px] text-[#64748B] leading-relaxed">
              The transfer fee is calculated using Cash Plus national Morocco brackets and is paid by the sender at transfer time.
            </p>
          </div>
        </ToolInputPanel>
      </div>

      {/* Right: Results */}
      <div className="lg:col-span-7">
        <ToolResultsPanel
          title="Transfer Cost Summary"
          hasResults={Boolean(results)}
          emptyState={
            <div className="py-12 px-4 flex flex-col items-center justify-center text-center space-y-2.5">
              <div className="w-11 h-11 rounded-2xl bg-[#F3F6FB] text-[#1765D8] flex items-center justify-center">
                <Wallet className="w-5 h-5" />
              </div>
              <p className="text-sm font-bold text-[#101B35]">Enter an amount in DH to calculate fees</p>
              <p className="text-xs text-[#64748B] max-w-sm leading-relaxed">
                Instantly inspect the Cash Plus fee bracket, total sender payment, and exact recipient payout.
              </p>
            </div>
          }
          actions={
            <ResultActions
              hasResults={Boolean(results)}
              getCopyText={getFormattedSummary}
              shareTitle="Cash Plus Fee Calculation — ToolsList.site"
              getShareText={getFormattedSummary}
              exports={[
                {
                  format: 'txt',
                  label: 'Download TXT',
                  filename: buildDatedFilename('cash-plus-fee', 'txt'),
                  getContent: getFormattedSummary,
                },
                {
                  format: 'csv',
                  label: 'Download CSV',
                  filename: buildDatedFilename('cash-plus-fee', 'csv'),
                  getContent: getCsvExport,
                },
                {
                  format: 'json',
                  label: 'Download JSON',
                  filename: buildDatedFilename('cash-plus-fee', 'json'),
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
              key={amount}
              initial={{ opacity: 0.7 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.15 }}
              className="space-y-4 bg-white rounded-xl"
            >
              {/* Primary Highlight */}
              <div className="bg-[#080F35] text-white rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-blue-300 block">
                    Total Cost for Sender
                  </span>
                  <div className="text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums mt-1">
                    {results.total.toFixed(2)} <span className="text-lg font-semibold text-blue-200">DH</span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1">
                    Principal amount + national transfer fee
                  </p>
                </div>
                <div className="sm:text-right border-t sm:border-t-0 sm:border-l border-white/15 pt-3 sm:pt-0 sm:pl-5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300 block">
                    Fee Share
                  </span>
                  <span className="text-lg font-extrabold text-white tabular-nums">
                    {((results.fee / results.receive) * 100).toFixed(2)}%
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="bg-[#F3F6FB] border border-slate-200/80 rounded-xl p-4">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] block">
                    Transfer Fee
                  </span>
                  <div className="text-2xl font-extrabold text-[#A020F0] tabular-nums mt-1">
                    {results.fee.toFixed(2)} DH
                  </div>
                  <p className="text-[11px] text-[#64748B] mt-1">
                    Applied national Cash Plus bracket
                  </p>
                </div>

                <div className="bg-[#F3F6FB] border border-slate-200/80 rounded-xl p-4">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] block">
                    Recipient Receives
                  </span>
                  <div className="text-2xl font-extrabold text-[#1765D8] tabular-nums mt-1">
                    {results.receive.toFixed(2)} DH
                  </div>
                  <p className="text-[11px] text-[#64748B] mt-1">
                    Full amount collected at agency
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <span>TOOLSLIST.SITE</span>
                <span>Cash Plus Fee Summary</span>
              </div>
            </motion.div>
          )}
        </ToolResultsPanel>
      </div>
    </div>
  );
}
