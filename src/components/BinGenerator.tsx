import { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  Settings, 
  Copy, 
  RefreshCw, 
  FileText,
  Check
} from 'lucide-react';
import { Tooltip } from './ui/Tooltip';

export default function BinGenerator() {
  const [bin, setBin] = useState('');
  const [format, setFormat] = useState('PIPE');
  const [includeDate, setIncludeDate] = useState(true);
  const [expMonth, setExpMonth] = useState('Random');
  const [expYear, setExpYear] = useState('Random');
  const [quantity, setQuantity] = useState(10);
  const [results, setResults] = useState('');
  const [isCopied, setIsCopied] = useState(false);

  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  const generateLuhn = (partial: string) => {
    let sum = 0;
    let shouldDouble = true;
    for (let i = partial.length - 1; i >= 0; i--) {
      let digit = parseInt(partial.charAt(i));
      if (shouldDouble) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      sum += digit;
      shouldDouble = !shouldDouble;
    }
    const checkDigit = (10 - (sum % 10)) % 10;
    return checkDigit;
  };

  const handleGenerate = () => {
    let output = [];
    const cleanBin = bin.replace(/[^0-9xX]/g, '');
    
    for (let i = 0; i < quantity; i++) {
      let num = cleanBin;
      
      // Fill to 15 digits (the 16th will be the Luhn check digit)
      while (num.length < 15 || num.includes('x') || num.includes('X')) {
        if (num.includes('x') || num.includes('X')) {
          num = num.replace(/[xX]/, Math.floor(Math.random() * 10).toString());
        } else {
          num += Math.floor(Math.random() * 10).toString();
        }
      }

      // Truncate if somehow longer than 15 before check digit
      num = num.substring(0, 15);
      
      const checkDigit = generateLuhn(num);
      const cardNum = num + checkDigit;

      const month = expMonth === 'Random' 
        ? Math.floor(Math.random() * 12 + 1).toString().padStart(2, '0') 
        : expMonth;
      
      const year = expYear === 'Random'
        ? Math.floor(Math.random() * 10 + 2026).toString()
        : expYear;

      if (format === 'PIPE') {
        let line = cardNum;
        if (includeDate) line += `|${month}|${year}`;
        output.push(line);
      } else if (format === 'CSV') {
        let line = cardNum;
        if (includeDate) line += `,${month},${year}`;
        output.push(line);
      } else if (format === 'JSON') {
        output.push({
          card: cardNum,
          month: includeDate ? month : undefined,
          year: includeDate ? year : undefined
        });
      }
    }

    if (format === 'JSON') {
      setResults(JSON.stringify(output, null, 2));
    } else {
      setResults(output.join('\n'));
    }
  };

  const handleCopy = () => {
    if (results) {
      navigator.clipboard.writeText(results);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const handleReset = () => {
    setBin('');
    setResults('');
    setIncludeDate(true);
  };

  const months = ['Random', ...Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0'))];
  const years = ['Random', ...Array.from({ length: 10 }, (_, i) => (2026 + i).toString())];

  return (
    <div className="w-full flex flex-col">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Column: Controls */}
        <div>
          {/* Row 1 (BIN & Format) */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-1">Bin</label>
              <Tooltip content="Enter up to 6 or 8 digits of a BIN code" className="w-full">
                <input 
                  type="text" 
                  value={bin}
                  onChange={(e) => setBin(e.target.value)}
                  placeholder="e.g: 453590"
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-primary text-gray-900 placeholder:text-gray-400 transition-all font-mono text-sm"
                />
              </Tooltip>
            </div>

            <div className="space-y-1.5 text-left">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-1">Format</label>
              <Tooltip content="Choose the output data format" className="w-full">
                <select 
                  value={format}
                  onChange={(e) => setFormat(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-primary text-gray-900 transition-all cursor-pointer font-bold text-sm"
                >
                  <option value="PIPE">PIPE</option>
                  <option value="CSV">CSV</option>
                  <option value="JSON">JSON</option>
                </select>
              </Tooltip>
            </div>
          </div>

          {/* Row 2 (The Fix - Flexbox Layout for Date, Month, Year, Qty) */}
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 mb-6 text-left">
            <div className="flex flex-wrap items-end gap-3 sm:gap-4">
              
              {/* Col 1 (Toggle) */}
              <div className="flex flex-col items-center justify-center h-full pb-1 shrink-0 mr-2">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2.5">Date</span>
                <button 
                  onClick={() => setIncludeDate(!includeDate)}
                  className={`w-10 h-5 rounded-full relative transition-colors ${includeDate ? 'bg-primary' : 'bg-gray-300'}`}
                >
                  <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${includeDate ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </button>
              </div>

              {/* Col 2 (Month) */}
              <div className="flex-1 min-w-[80px] space-y-1.5">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide block">Month</span>
                <select 
                  disabled={!includeDate}
                  value={expMonth}
                  onChange={(e) => setExpMonth(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-900 disabled:opacity-30 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  {months.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>

              {/* Col 3 (Year) */}
              <div className="flex-1 min-w-[80px] space-y-1.5">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide block">Year</span>
                <select 
                  disabled={!includeDate}
                  value={expYear}
                  onChange={(e) => setExpYear(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-900 disabled:opacity-30 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  {years.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>

              {/* Col 4 (Qty) */}
              <div className="flex-1 min-w-[70px] space-y-1.5">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide block">Qty</span>
                <select 
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-900 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  {/* Added the missing 100 option here */}
                  {[10, 20, 50, 100].map(q => <option key={q} value={q}>{q}</option>)}
                </select>
              </div>
              
            </div>
          </div>

          {/* Row 3 (Generate Button) */}
          <Tooltip content="Generate test numbers using the configured parameters" className="w-full">
            <button 
              onClick={handleGenerate}
              className="mt-6 w-full bg-primary hover:opacity-90 text-white font-black py-3 rounded-xl uppercase tracking-widest text-xs transition-colors active:scale-95 flex items-center justify-center gap-2 shadow-sm"
            >
              <Settings className="w-4 h-4 animate-spin-slow" />
              Generate
            </button>
          </Tooltip>

          <p className="text-[8px] text-gray-400 font-medium px-1 mt-3 leading-relaxed">
            Disclaimer: Fake sandbox testing numbers only. Algorithmic simulation under strict bounds.
          </p>
        </div>

        {/* Right Column: Results */}
        <div className="bg-gray-50 rounded-2xl border border-gray-100 flex flex-col min-h-[220px] transition-colors overflow-hidden">
          <div className="px-4 py-2 flex items-center justify-between border-b border-gray-200/60 bg-white transition-colors">
            <div className="flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-primary" />
              <span className="text-[9px] font-bold uppercase tracking-widest text-gray-400">Live Output</span>
            </div>
          </div>
          
          <textarea 
            ref={textAreaRef}
            readOnly
            value={results}
            placeholder="Generated numbers will appear here..."
            className="flex-1 w-full bg-transparent p-4 focus:outline-none text-primary font-mono text-xs leading-relaxed resize-none placeholder:text-gray-300 transition-colors"
          />

          <div className="px-4 py-2.5 flex justify-end gap-2 bg-gray-100/60 border-t border-gray-200/50 transition-colors">
            <Tooltip content="Clear generated results">
              <button 
                onClick={handleReset}
                className="px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest text-gray-400 hover:text-gray-600 transition-colors flex items-center gap-1.5"
              >
                <RefreshCw className="w-3 h-3" /> Reset
              </button>
            </Tooltip>
            
            <Tooltip content="Copy output to clipboard">
              <button 
                onClick={handleCopy}
                className={`px-6 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all flex items-center gap-1.5 ${
                  isCopied ? 'bg-green-500 text-white shadow-sm' : 'bg-primary text-white hover:opacity-90 shadow-sm'
                }`}
              >
                {isCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {isCopied ? 'Copied' : 'Copy'}
              </button>
            </Tooltip>
          </div>
        </div>
      </div>
    </div>
  );
}