/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldCheck,
  Copy,
  Check,
  Clock,
  AlertCircle,
  RefreshCcw,
  Key,
  Lock,
} from 'lucide-react';
import * as OTPAuth from 'otpauth';
import { ToolInputPanel, ToolResultsPanel } from './ui/ToolShell';
import { useToast } from './ui/ToastProvider';
import { copyTextToClipboard } from '../utils/resultActions';

export default function Authenticator() {
  const [secret, setSecret] = useState('');
  const [code, setCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(30);
  const [progress, setProgress] = useState(100);
  const [isCopied, setIsCopied] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const { showToast } = useToast();

  const calculateTime = useCallback(() => {
    const epoch = Math.floor(Date.now() / 1000);
    return 30 - (epoch % 30);
  }, []);

  const generateCode = useCallback(() => {
    const cleanSecret = secret.replace(/\s+/g, '').toUpperCase();
    if (!cleanSecret) {
      setError('Please enter a Base32 2FA secret key.');
      setCode(null);
      setIsGenerating(false);
      return;
    }

    try {
      const totp = new OTPAuth.TOTP({
        secret: OTPAuth.Secret.fromBase32(cleanSecret),
      });
      const token = totp.generate();
      setCode(token);
      setError(null);
      setIsGenerating(true);
    } catch {
      setError('Invalid Base32 secret key. Check for typos or unsupported characters.');
      setCode(null);
      setIsGenerating(false);
    }
  }, [secret]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;

    if (isGenerating) {
      interval = setInterval(() => {
        const seconds = calculateTime();
        setTimeLeft(seconds);
        setProgress((seconds / 30) * 100);

        if (seconds === 30) {
          generateCode();
        }
      }, 1000);

      const initialSeconds = calculateTime();
      setTimeLeft(initialSeconds);
      setProgress((initialSeconds / 30) * 100);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isGenerating, calculateTime, generateCode]);

  const handleCopyCode = async () => {
    if (!code) return;
    // Security rule: copy ONLY the temporary 6-digit token, never the secret key.
    const res = await copyTextToClipboard(code);
    if (res.ok) {
      setIsCopied(true);
      showToast('success', '6-digit verification code copied to clipboard.');
      setTimeout(() => setIsCopied(false), 2000);
    } else {
      showToast('error', res.error || 'Could not copy verification code.');
    }
  };

  const handleReset = () => {
    setSecret('');
    setCode(null);
    setError(null);
    setIsGenerating(false);
    setIsCopied(false);
  };

  return (
    <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Secret Input */}
      <div className="lg:col-span-5">
        <ToolInputPanel
          title="Secret Key Input"
          description="Paste your Base32 setup key to compute time-based 6-digit codes locally."
        >
          <div className="space-y-1.5">
            <label htmlFor="totp-secret" className="block text-xs font-bold text-[#101B35]">
              2FA Base32 Secret Key
            </label>
            <div className="relative">
              <Key className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="totp-secret"
                type="text"
                value={secret}
                onChange={(e) => {
                  setSecret(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="e.g. JBSWY3DPEHPK3PXP"
                autoComplete="off"
                spellCheck={false}
                className={`w-full bg-white border rounded-xl pl-10 pr-4 py-2.5 font-mono text-sm text-[#101B35] placeholder:text-slate-300 focus:outline-none focus:ring-2 transition-all ${
                  error
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
                    : 'border-slate-200 focus:border-[#1765D8] focus:ring-blue-100'
                }`}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={generateCode}
            className="w-full bg-[#1765D8] hover:bg-[#1456ba] text-white font-bold py-2.5 rounded-xl text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Generate 2FA Code</span>
          </button>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-2 text-red-700 overflow-hidden text-xs font-medium"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex items-start gap-2.5">
            <Lock className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <p className="text-[11px] text-[#64748B] leading-relaxed">
              <strong className="text-[#101B35]">Security Protection:</strong> Keys stay strictly inside browser memory. Secret keys are never transmitted, stored, or exported to files.
            </p>
          </div>
        </ToolInputPanel>
      </div>

      {/* Right: Token Output */}
      <div className="lg:col-span-7">
        <ToolResultsPanel
          title="Temporary Verification Code"
          subtitle={code ? 'Refreshes automatically every 30 seconds' : undefined}
          hasResults={Boolean(code)}
          emptyState={
            <div className="py-12 px-4 flex flex-col items-center justify-center text-center space-y-2.5">
              <div className="w-11 h-11 rounded-2xl bg-[#F3F6FB] text-[#1765D8] flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <p className="text-sm font-bold text-[#101B35]">Awaiting Base32 secret key</p>
              <p className="text-xs text-[#64748B] max-w-sm leading-relaxed">
                Enter a valid Base32 secret key and click "Generate 2FA Code" to produce your rotating 6-digit security token.
              </p>
            </div>
          }
          actions={
            code ? (
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#1765D8] hover:bg-[#1456ba] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[38px]"
                >
                  {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{isCopied ? 'Code Copied' : 'Copy 6-Digit Code'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-red-200 hover:bg-red-50 text-[#64748B] hover:text-red-600 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[38px]"
                >
                  <RefreshCcw className="w-3.5 h-3.5" />
                  <span>Clear Key &amp; Code</span>
                </button>
              </div>
            ) : undefined
          }
        >
          {code && (
            <motion.div
              key={code}
              initial={{ opacity: 0.7 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.15 }}
              className="space-y-4"
            >
              <div className="bg-[#080F35] text-white rounded-2xl p-6 text-center space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-300 block">
                  Current Security Token
                </span>
                <div className="text-4xl sm:text-5xl font-extrabold tracking-[0.22em] font-mono select-all tabular-nums">
                  {code.slice(0, 3)} {code.slice(3)}
                </div>
              </div>

              <div className="bg-[#F3F6FB] border border-slate-200/80 rounded-xl p-4 space-y-2">
                <div className="flex justify-between items-center text-xs font-semibold">
                  <div className="flex items-center gap-1.5 text-[#64748B]">
                    <Clock className="w-3.5 h-3.5 text-[#1765D8]" />
                    <span>
                      Expires in:{' '}
                      <strong
                        className={`tabular-nums ${
                          timeLeft <= 5 ? 'text-red-600' : 'text-[#1765D8]'
                        }`}
                      >
                        {timeLeft}s
                      </strong>
                    </span>
                  </div>
                  <span className="text-[11px] text-[#64748B]">30s TOTP Window</span>
                </div>
                <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-1000 ease-linear ${
                      timeLeft <= 5 ? 'bg-red-500' : 'bg-[#1765D8]'
                    }`}
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              <p className="text-[11px] text-[#64748B]">
                File downloads and external sharing are disabled on this tool by design so secret keys are never written to disk.
              </p>
            </motion.div>
          )}
        </ToolResultsPanel>
      </div>
    </div>
  );
}
