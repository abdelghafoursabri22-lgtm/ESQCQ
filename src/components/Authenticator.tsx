/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  Lock, 
  Copy, 
  Check, 
  Clock,
  AlertCircle,
  RefreshCcw,
  Key
} from 'lucide-react';
import * as OTPAuth from 'otpauth';
import { Tooltip } from './ui/Tooltip';

export default function Authenticator() {
  const [secret, setSecret] = useState('');
  const [code, setCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(30);
  const [progress, setProgress] = useState(100);
  const [isCopied, setIsCopied] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const calculateTime = useCallback(() => {
    const epoch = Math.floor(Date.now() / 1000);
    const secondsLeft = 30 - (epoch % 30);
    return secondsLeft;
  }, []);

  const generateCode = useCallback(() => {
    const cleanSecret = secret.replace(/\s+/g, '').toUpperCase();
    if (!cleanSecret) {
      setError('Please enter a secret key');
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
    } catch (err) {
      console.error(err);
      setError('Invalid Base32 secret key');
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
        
        // When it rolls over to 30 (or close to it), regenerate
        // Actually, if secondsLeft is 30, it means it just rolled over
        if (seconds === 30) {
          generateCode();
        }
      }, 1000);
      
      // Sync immediately
      const initialSeconds = calculateTime();
      setTimeLeft(initialSeconds);
      setProgress((initialSeconds / 30) * 100);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isGenerating, calculateTime, generateCode]);

  const handleManualGenerate = () => {
    generateCode();
  };

  const handleCopy = () => {
    if (code) {
      navigator.clipboard.writeText(code);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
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
    <div className="w-full flex flex-col">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* Left Column: Controls */}
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block px-1">2FA Secret Key</label>
            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-purple-600 transition-colors">
                <Key className="w-4 h-4" />
              </div>
              <input 
                type="text" 
                value={secret}
                onChange={(e) => {
                  setSecret(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Paste your 2FA secret here..."
                className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-600/10 focus:border-purple-600 font-mono text-sm text-gray-900 placeholder:text-gray-300 transition-all"
              />
            </div>
          </div>

          <button 
            onClick={handleManualGenerate}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white font-black py-2.5 rounded-xl uppercase tracking-widest text-xs shadow-md transition-all active:scale-[0.98] flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" />
            Get 2FA Code
          </button>

          <AnimatePresence>
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-red-50 border border-red-100 rounded-xl p-3 flex items-center gap-2 text-red-600 overflow-hidden"
              >
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <p className="text-[10px] font-bold uppercase tracking-tight">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <p className="text-[8px] text-gray-400 font-medium px-1 leading-relaxed">
            Security Note: Runs strictly locally inside your web browser. Keys are never transmitted, stored, or uploaded.
          </p>
        </div>

        {/* Right Column: Code Display */}
        <div className="flex flex-col gap-4">
          <div className="bg-gray-50 rounded-2xl p-4.5 border border-gray-100 flex flex-col justify-between min-h-[180px] transition-colors relative overflow-hidden">
            <AnimatePresence mode="wait">
              {code ? (
                <motion.div 
                  key={code}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full flex flex-col justify-between space-y-3"
                >
                  <div className="text-center w-full flex flex-col justify-center items-center overflow-hidden">
                    <span className="text-[8px] font-bold uppercase tracking-widest text-gray-400">Current Security Token</span>
                    <div className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-widest font-mono select-all mt-2 w-full flex justify-center items-center overflow-hidden">
                      {code.slice(0, 3)} {code.slice(3)}
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <div className="flex justify-between items-center px-1">
                      <div className="flex items-center gap-1.5 text-[9px] font-bold text-gray-400 uppercase tracking-wider">
                        <Clock className="w-3.5 h-3.5" />
                        Expires in: <span className={timeLeft <= 5 ? 'text-red-500 font-black' : 'text-purple-600 font-black'}>{timeLeft}s</span>
                      </div>
                      <span className="text-[8px] font-bold text-gray-300 uppercase tracking-widest">Auto-Refresh</span>
                    </div>
                    <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-1000 ease-linear ${timeLeft <= 5 ? 'bg-red-500' : 'bg-purple-600'}`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-4">
                  <ShieldCheck className="w-8 h-8 text-gray-300 mb-2" />
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Awaiting Secret key</p>
                  <p className="text-[10px] text-gray-300 mt-1">Enter a valid BASE32 secret key to begin generating 2FA security tokens.</p>
                </div>
              )}
            </AnimatePresence>
          </div>

          {code && (
            <div className="grid grid-cols-2 gap-3">
              <Tooltip content="Reset secret and generator" className="w-full">
                <button 
                  onClick={handleReset}
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-500 font-bold py-2 rounded-xl uppercase tracking-widest text-[9px] transition-all flex items-center justify-center gap-1.5"
                >
                  <RefreshCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </Tooltip>

              <Tooltip content="Copy 6-digit code to clipboard" className="w-full">
                <button 
                  onClick={handleCopy}
                  className={`w-full py-2 rounded-xl font-black uppercase tracking-widest text-[9px] transition-all flex items-center justify-center gap-1.5 shadow-xs active:scale-95 ${
                    isCopied 
                      ? 'bg-green-500 text-white shadow-green-100' 
                      : 'bg-gray-900 text-white hover:bg-black shadow-gray-200'
                  }`}
                >
                  {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {isCopied ? 'Copied' : 'Copy'}
                </button>
              </Tooltip>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
