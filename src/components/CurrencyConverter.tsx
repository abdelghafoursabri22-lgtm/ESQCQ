/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  RefreshCcw, 
  ArrowRightLeft, 
  Download, 
  Share2, 
  TrendingUp,
  Globe,
  Loader2
} from 'lucide-react';
import html2canvas from 'html2canvas';
import { Tooltip } from './ui/Tooltip';

type Rates = Record<string, number>;

const CURRENCIES = [
  { code: 'MAD', name: 'Moroccan Dirham' },
  { code: 'USD', name: 'US Dollar' },
  { code: 'EUR', name: 'Euro' },
  { code: 'GBP', name: 'British Pound' },
  { code: 'SAR', name: 'Saudi Riyal' }
];

export default function CurrencyConverter() {
  const [amount, setAmount] = useState<string>('1');
  const [fromCurr, setFromCurr] = useState('USD');
  const [toCurr, setToCurr] = useState('MAD');
  const [rates, setRates] = useState<Rates | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<string>('');

  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchRates();
  }, []);

  const fetchRates = async () => {
    setLoading(true);
    try {
      // Fetching with USD base is usually most reliable for cross rates
      const response = await fetch('https://open.er-api.com/v6/latest/USD');
      const data = await response.json();
      setRates(data.rates);
      setLastUpdate(data.time_last_update_utc);
    } catch (error) {
      console.error('Error fetching rates:', error);
    } finally {
      setLoading(false);
    }
  };

  const convert = (val: number, from: string, to: string) => {
    if (!rates) return 0;
    // Conversion formula: (amount / fromRate) * toRate
    const fromRate = rates[from];
    const toRate = rates[to];
    return (val / fromRate) * toRate;
  };

  const displayResult = () => {
    const val = parseFloat(amount) || 0;
    if (val === 0) return '0.00';
    return convert(val, fromCurr, toCurr).toFixed(2);
  };

  const swapCurrencies = () => {
    setFromCurr(toCurr);
    setToCurr(fromCurr);
  };

  const downloadImage = async () => {
    if (!resultRef.current) return;
    
    try {
      const canvas = await html2canvas(resultRef.current, {
        backgroundColor: '#f8f9fc',
        scale: 2,
        logging: false,
        useCORS: true
      });
      
      const image = canvas.toDataURL('image/png');
      
      if (navigator.share) {
        const parts = image.split(',');
        const mime = parts[0].match(/:(.*?);/)?.[1] || 'image/png';
        const bstr = atob(parts[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        while (n--) {
          u8arr[n] = bstr.charCodeAt(n);
        }
        const blob = new Blob([u8arr], { type: mime });
        const file = new File([blob], 'exchange-rate-tollslist.png', { type: 'image/png' });
        
        try {
          await navigator.share({
            files: [file],
            title: 'Currency Conversion - TollsList.site',
            text: `${amount} ${fromCurr} = ${displayResult()} ${toCurr}`
          });
          return;
        } catch (err) {
          console.log('Share failed, falling back to download', err);
        }
      }

      const link = document.createElement('a');
      link.href = image;
      link.download = 'exchange-rate-tollslist.png';
      link.click();
    } catch (error) {
      console.error('Error generating image:', error);
    }
  };

  return (
    <div className="w-full flex flex-col">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* Left Column: Inputs */}
        <div className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Amount to Convert</label>
            <Tooltip content="Enter the numerical amount you want to convert" className="w-full">
              <div className="relative w-full">
                <input 
                  type="number" 
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="1.00"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-4 text-lg font-bold focus:ring-2 focus:ring-purple-200 outline-none transition-all placeholder:text-gray-300"
                />
              </div>
            </Tooltip>
          </div>

          <div className="space-y-2">
            <div className="w-full">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">From Currency</label>
              <Tooltip content="Select the source currency" className="w-full">
                <select 
                  value={fromCurr}
                  onChange={(e) => setFromCurr(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-4 text-xs font-bold focus:ring-2 focus:ring-purple-200 outline-none transition-all appearance-none cursor-pointer"
                >
                  {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.code} — {c.name}</option>)}
                </select>
              </Tooltip>
            </div>

            <div className="flex justify-center -my-1 relative z-10">
              <Tooltip content="Swap currencies">
                <button 
                  onClick={swapCurrencies}
                  className="p-2 bg-white hover:bg-purple-600 text-purple-600 rounded-full shadow-md border border-gray-100 transition-all active:scale-90 group"
                  title="Swap Currencies"
                >
                  <ArrowRightLeft className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />
                </button>
              </Tooltip>
            </div>

            <div className="w-full">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">To Currency</label>
              <Tooltip content="Select the target currency" className="w-full">
                <select 
                  value={toCurr}
                  onChange={(e) => setToCurr(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-4 text-xs font-bold focus:ring-2 focus:ring-purple-200 outline-none transition-all appearance-none cursor-pointer"
                >
                  {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.code} — {c.name}</option>)}
                </select>
              </Tooltip>
            </div>
          </div>

          <Tooltip content="Fetch the latest market exchange rates" className="w-full">
            <button 
              onClick={fetchRates}
              disabled={loading}
              className="w-full bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold py-2.5 rounded-xl uppercase tracking-tight text-xs transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCcw className="w-3.5 h-3.5" />}
              Refresh Live Rates
            </button>
          </Tooltip>
        </div>

        {/* Right Column: Result Display */}
        <div className="flex flex-col gap-4">
          <div 
            ref={resultRef}
            className="bg-gray-50 rounded-2xl p-4.5 border border-gray-100 flex flex-col justify-between min-h-[220px] relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-green-500/5 rounded-full -mr-12 -mt-12 blur-xl"></div>
            
            <div className="flex flex-col h-full relative z-10 space-y-3">
              <div>
                <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-green-500" /> Real-time Conversion
                </div>
                
                <div className="space-y-1">
                  <div className="text-sm font-bold text-gray-400">
                    {amount || '1'} {fromCurr} =
                  </div>
                  <div className="text-3xl font-black text-green-500 tracking-tight leading-tight">
                    {loading ? '...' : `${displayResult()}`} 
                    <span className="text-lg ml-1 opacity-60 font-medium">{toCurr}</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-200/50 my-1"></div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-0.5">
                  <span className="text-[8px] font-bold text-gray-400 uppercase tracking-wider block">Exchange Rate</span>
                  <span className="text-xs font-black text-gray-800">
                    1 {fromCurr} = {rates ? convert(1, fromCurr, toCurr).toFixed(4) : '...'} <span className="text-[9px]">{toCurr}</span>
                  </span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[8px] font-bold text-gray-400 uppercase tracking-wider block">Inverse Rate</span>
                  <span className="text-xs font-black text-gray-800">
                    1 {toCurr} = {rates ? convert(1, toCurr, fromCurr).toFixed(4) : '...'} <span className="text-[9px]">{fromCurr}</span>
                  </span>
                </div>
              </div>

              <div className="mt-2 pt-2 border-t border-gray-200/30 flex justify-between items-center">
                <div className="flex flex-col">
                  <span className="text-[9px] font-black uppercase tracking-widest text-primary/40 leading-none mb-1">TOLLSLIST.SITE</span>
                  <span className="text-[8px] text-gray-300 font-bold uppercase leading-none">
                    {lastUpdate ? `Updated: ${new Date(lastUpdate).toLocaleTimeString()}` : 'Live Rates'}
                  </span>
                </div>
                <Globe className="w-4 h-4 text-gray-200" />
              </div>
            </div>
          </div>

          <Tooltip content="Share or download this calculation as an image" className="w-full" position="bottom">
            <button
              onClick={downloadImage}
              className="w-full bg-white border-2 border-primary text-primary hover:bg-primary hover:text-white font-black py-2.5 rounded-xl uppercase tracking-widest text-[9px] transition-all flex items-center justify-center gap-2 active:scale-95 shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <Share2 className="w-3.5 h-3.5" />
              Share Rate Image
            </button>
          </Tooltip>
        </div>
      </div>

      {/* Quick Rates Subsection */}
      <div className="w-full mt-6 pt-4 border-t border-gray-100">
        <h3 className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
          <TrendingUp className="w-3.5 h-3.5 text-primary" /> Popular MAD Exchanges
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-50/60 p-3 rounded-xl border border-gray-100 flex items-center justify-between">
            <div>
              <div className="text-[8px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">1 US Dollar (USD)</div>
              <div className="text-base font-black text-secondary">
                {rates ? convert(1, 'USD', 'MAD').toFixed(3) : '...'} <span className="text-xs">MAD</span>
              </div>
            </div>
            <div className="w-7 h-7 bg-white rounded-lg flex items-center justify-center text-secondary border border-gray-100 font-bold text-xs shadow-xs">
              $
            </div>
          </div>
          <div className="bg-gray-50/60 p-3 rounded-xl border border-gray-100 flex items-center justify-between">
            <div>
              <div className="text-[8px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">1 Euro (EUR)</div>
              <div className="text-base font-black text-secondary">
                {rates ? convert(1, 'EUR', 'MAD').toFixed(3) : '...'} <span className="text-xs">MAD</span>
              </div>
            </div>
            <div className="w-7 h-7 bg-white rounded-lg flex items-center justify-center text-secondary border border-gray-100 font-bold text-xs shadow-xs">
              €
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
