/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { RefreshCcw, Calculator as CalcIcon, Info, Share2, Download } from 'lucide-react';
import html2canvas from 'html2canvas';
import { Tooltip } from './ui/Tooltip';

export default function CashPlusCalculator() {
  const [amount, setAmount] = useState<string>('');
  const [results, setResults] = useState<{
    fee: number;
    total: number;
    receive: number;
  } | null>(null);

  const [isSharing, setIsSharing] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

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
      receive: val
    });
  };

  const handleReset = () => {
    setAmount('');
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
        foreignObjectRendering: false // Often more stable
      });
      
      const image = canvas.toDataURL('image/png', 1.0);
      
      const fileName = `cash-plus-${amount || 'result'}.png`;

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
          title: 'Cash Plus Fee - TollsList.site',
          text: `Calculation for ${amount} DH on TollsList.site`
        };

        if (navigator.canShare(shareData)) {
          try {
            await navigator.share(shareData);
            setIsSharing(false);
            return;
          } catch (err) {
            console.error('Share failed:', err);
            // Don't return, fallback to download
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

  useEffect(() => {
    calculate();
  }, [amount]);

  return (
    <div className="w-full flex flex-col">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Side: Inputs */}
        <div className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Amount to Send (DH)</label>
            <Tooltip content="Enter the amount you wish to transfer via Cash Plus" className="w-full">
              <div className="relative w-full">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">DH</span>
                <input 
                  type="number" 
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-4 pl-12 text-lg font-bold focus:ring-2 focus:ring-purple-200 outline-none transition-all"
                />
              </div>
            </Tooltip>
          </div>
          
          <div className="p-3.5 bg-purple-50 rounded-xl border border-purple-100 transition-colors">
             <p className="text-[9px] font-bold text-primary uppercase tracking-wider mb-0.5 flex items-center gap-1">
               <Info className="w-3.5 h-3.5" /> Note
             </p>
             <p className="text-[9px] text-gray-600 font-medium">The fee is calculated based on Cash Plus FEE national transfer rates and is charged to the sender.</p>
          </div>

          <div className="grid grid-cols-1 gap-4 pt-1">
            <Tooltip content="Reset amount and calculation" className="w-full">
              <button 
                onClick={handleReset}
                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold py-2.5 rounded-xl uppercase tracking-tight text-xs transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                <RefreshCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </Tooltip>
          </div>
        </div>

        {/* Right Side: Results */}
        <div className="flex flex-col gap-4">
          <div 
            ref={resultRef}
            className="bg-gray-50 rounded-2xl p-4.5 flex flex-col justify-between border border-gray-100 min-h-[220px] relative transition-colors duration-300"
          >
            <motion.div
              key={amount}
              initial={{ opacity: 0.8 }}
              animate={{ opacity: 1 }}
              className="h-full flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Transfer Fee</div>
                <div className="text-2xl font-black text-secondary">
                  {results ? `${results.fee.toFixed(2)} DH` : '-- DH'}
                </div>
              </div>
              
              <div className="border-t border-gray-200/50 my-1 transition-colors"></div>
              
              <div>
                <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Total Cost for Sender</div>
                <div className="text-2xl font-black text-secondary">
                  {results ? `${results.total.toFixed(2)} DH` : '-- DH'}
                </div>
                <div className="text-[8px] text-gray-400 mt-0.5 uppercase font-bold tracking-tighter transition-colors">Amount + Fee</div>
              </div>
              
              <div className="border-t border-gray-200/50 my-1 transition-colors"></div>
              
              <div>
                <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Recipient Receives</div>
                <div className="text-2xl font-black text-secondary">
                  {results ? `${results.receive.toFixed(2)} DH` : '-- DH'}
                </div>
                <div className="text-[8px] text-gray-400 mt-0.5 uppercase font-bold tracking-tighter transition-colors">Gross amount in DH</div>
              </div>
              
              <div className="mt-2 pt-2 border-t border-gray-200/30 flex justify-between items-center transition-colors">
                <span className="text-[9px] font-black uppercase tracking-widest text-primary/40">TOLLSLIST.SITE</span>
                <span className="text-[8px] font-bold uppercase text-gray-300">Cash Plus Results</span>
              </div>
            </motion.div>
          </div>

          <Tooltip content="Share or download this calculation as an image" className="w-full" position="bottom">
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
