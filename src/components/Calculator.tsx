/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { FEE_RATES } from '../constants';
import { RefreshCcw, Calculator as CalcIcon, Info, Share2, Download } from 'lucide-react';
import html2canvas from 'html2canvas';
import { Tooltip } from './ui/Tooltip';

export default function Calculator() {
  const [amount, setAmount] = useState<string>('');
  const [rateId, setRateId] = useState<string>(FEE_RATES[0].id);
  const [results, setResults] = useState<{
    fees: number;
    receive: number;
    ask: number;
  } | null>(null);

  const [isSharing, setIsSharing] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const calculate = () => {
    const val = parseFloat(amount);
    if (!amount || isNaN(val) || val <= 0) {
      setResults(null);
      return;
    }

    const rate = FEE_RATES.find(r => r.id === rateId) || FEE_RATES[0];
    
    const fees = (val * rate.percentage) + rate.fixed;
    const receive = val - fees;
    const ask = (val + rate.fixed) / (1 - rate.percentage);

    setResults({
      fees: Math.max(0, fees),
      receive: Math.max(0, receive),
      ask: Math.max(0, ask)
    });
  };

  const handleReset = () => {
    setAmount('');
    setRateId(FEE_RATES[0].id);
  };

  const downloadImage = async () => {
    if (!resultRef.current || isSharing) return;
    setIsSharing(true);
    
    try {
      // Small delay to ensure no layout shifts or active transitions
      await new Promise(resolve => setTimeout(resolve, 100));

      const canvas = await html2canvas(resultRef.current, {
        backgroundColor: '#ffffff',
        scale: 2,
        logging: false,
        useCORS: true,
        allowTaint: true,
        foreignObjectRendering: false
      });
      
      const image = canvas.toDataURL('image/png', 1.0);
      const fileName = `paypal-fee-${amount || 'result'}.png`;

      // Try Web Share API first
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
          title: 'PayPal Fee - TollsList.site',
          text: `Calculation for $${amount} on TollsList.site`
        };

        if (navigator.canShare(shareData)) {
          try {
            await navigator.share(shareData);
            setIsSharing(false);
            return;
          } catch (err) {
            console.error('Share failed:', err);
          }
        }
      }

      // Fallback: Manual Download
      const link = document.createElement('a');
      link.href = image;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error generating image:', error);
    } finally {
      setIsSharing(false);
    }
  };

  // Real-time calculation
  useEffect(() => {
    calculate();
  }, [amount, rateId]);

  return (
    <div className="w-full flex flex-col">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Side: Inputs */}
        <div className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Amount to Send ($)</label>
            <Tooltip content="Enter the amount you wish to calculate fees for" className="w-full">
              <div className="relative w-full">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">$</span>
                <input 
                  type="number" 
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-4 pl-10 text-lg font-bold focus:ring-2 focus:ring-purple-200 outline-none transition-all"
                />
              </div>
            </Tooltip>
          </div>
          
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Transaction Type</label>
            <Tooltip content="Select the PayPal fee scheme that applies to you" className="w-full">
              <div className="relative w-full">
                <select 
                  value={rateId}
                  onChange={(e) => setRateId(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-4 text-xs font-bold focus:ring-2 focus:ring-purple-200 outline-none appearance-none cursor-pointer"
                >
                  {FEE_RATES.map((rate) => (
                    <option key={rate.id} value={rate.id}>
                      {rate.label}
                    </option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                  <Info className="w-4 h-4" />
                </div>
              </div>
            </Tooltip>
          </div>

          <div className="grid grid-cols-1 gap-4 pt-1">
            <Tooltip content="Clear all inputs and results" className="w-full">
              <button 
                onClick={handleReset}
                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold py-2.5 rounded-xl uppercase tracking-tight text-xs transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                <RefreshCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </Tooltip>
          </div>

          <div className="mt-2">
            <div className="bg-primary text-white p-3 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
                  <Info className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-wider">Pro Tip:</p>
                  <p className="text-[9px] opacity-90 leading-tight">Friends & family transfers may be free.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Results */}
        <div className="flex flex-col gap-4">
          <div 
            ref={resultRef}
            className="bg-gray-50 rounded-2xl p-4.5 flex flex-col justify-between border border-gray-100 min-h-[220px] relative transition-colors duration-300"
          >
            <motion.div
              key={`${amount}-${rateId}`}
              initial={{ opacity: 0.8 }}
              animate={{ opacity: 1 }}
              className="h-full flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Total Fees</div>
                <div className="text-2xl font-black text-secondary">
                  {results ? `$${results.fees.toFixed(2)}` : '$-'}
                </div>
              </div>
              
              <div className="border-t border-gray-200/50 my-1 transition-colors"></div>
              
              <div>
                <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">You will receive</div>
                <div className="text-2xl font-black text-secondary">
                  {results ? `$${results.receive.toFixed(2)}` : '$-'}
                </div>
                <div className="text-[8px] text-gray-400 mt-0.5 uppercase font-bold tracking-tighter transition-colors">
                  {results ? `If you invoice for $${parseFloat(amount || '0').toFixed(2)}` : 'Enter amount above'}
                </div>
              </div>
              
              <div className="border-t border-gray-200/50 my-1 transition-colors"></div>
              
              <div>
                <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">You should ask for</div>
                <div className="text-2xl font-black text-secondary">
                  {results ? `$${results.ask.toFixed(2)}` : '$-'}
                </div>
                <div className="text-[8px] text-gray-400 mt-0.5 uppercase font-bold tracking-tighter transition-colors">
                  {results ? `To clear $${parseFloat(amount || '0').toFixed(2)} in your bank` : 'Enter amount above'}
                </div>
              </div>
              
              {/* Branding for shareable image */}
              <div className="mt-2 pt-2 border-t border-gray-200/30 flex justify-between items-center transition-colors">
                <span className="text-[9px] font-black uppercase tracking-widest text-primary/40">TOLLSLIST.SITE</span>
                <span className="text-[8px] font-bold text-gray-300 uppercase">PayPal Calculation</span>
              </div>
            </motion.div>
          </div>

          <Tooltip content="Download and share an image of this calculation" className="w-full" position="bottom">
            <button
              onClick={downloadImage}
              disabled={isSharing}
              className="w-full bg-white border-2 border-primary text-primary hover:bg-primary hover:text-white font-black py-2.5 rounded-xl uppercase tracking-widest text-[9px] transition-all flex items-center justify-center gap-2 active:scale-95 shadow-xs disabled:opacity-50"
            >
              {isSharing ? (
                <>
                  <RefreshCcw className="w-3.5 h-3.5 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <Share2 className="w-3.5 h-3.5" />
                  Share Result as Image
                </>
              )}
            </button>
          </Tooltip>
        </div>
      </div>
    </div>
  );
}
