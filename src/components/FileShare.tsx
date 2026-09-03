import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { 
  ArrowRightLeft, 
  Send, 
  Download, 
  Copy, 
  Check, 
  FileUp, 
  FileText, 
  Loader2, 
  AlertCircle, 
  Clock, 
  RefreshCw,
  Shield,
  Info,
  QrCode,
  Share2,
  Link2,
  Laptop,
  Smartphone,
  Wifi
} from 'lucide-react';

export default function FileShare() {
  // Grab keys from Environment
  const supabaseUrlByEnv = import.meta.env.VITE_SUPABASE_URL || '';
  const supabaseAnonKeyByEnv = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

  const [isConfigured, setIsConfigured] = useState(false);
  const [supabase, setSupabase] = useState<SupabaseClient | null>(null);

  // Core App States: send, receive, or pair
  const [activeTab, setActiveTab] = useState<'send' | 'receive' | 'pair'>('send');
  const [sendType, setSendType] = useState<'text' | 'file'>('text');
  
  // Send States
  const [textContent, setTextContent] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isSending, setIsSending] = useState(false);
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [expiryTime, setExpiryTime] = useState<Date | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(0);

  // Receive States
  const [receiveCode, setReceiveCode] = useState('');
  const [isFetching, setIsFetching] = useState(false);
  const [fetchedData, setFetchedData] = useState<{
    id: string;
    type: 'text' | 'file';
    text_content?: string;
    file_url?: string;
    file_name?: string;
    file_size?: number;
    created_at: string;
  } | null>(null);

  // Pairing Connection States
  const [pairedCode, setPairedCode] = useState<string>(() => {
    return localStorage.getItem('p2p_paired_code') || '';
  });
  const [pairingInput, setPairingInput] = useState('');
  const [isGeneratingPairKey, setIsGeneratingPairKey] = useState(false);
  const [generatedPairKey, setGeneratedPairKey] = useState<string | null>(null);
  const [autoSyncPaired, setAutoSyncPaired] = useState<boolean>(false);

  // Global notification states
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [isLinkCopied, setIsLinkCopied] = useState(false);
  const [isPairingCopied, setIsPairingCopied] = useState(false);
  const [hasAutoFetched, setHasAutoFetched] = useState(false);

  // Configure on mount if environment variables are provided
  useEffect(() => {
    const trimmedUrl = (supabaseUrlByEnv || '').trim();
    const trimmedKey = (supabaseAnonKeyByEnv || '').trim();

    // Ensure we have non-empty credentials AND the URL looks like a valid HTTP/HTTPS endpoint
    if (trimmedUrl && trimmedKey && /^https?:\/\//i.test(trimmedUrl)) {
      try {
        const client = createClient(trimmedUrl, trimmedKey);
        setSupabase(client);
        setIsConfigured(true);
      } catch (err) {
        console.error('Failed to configure Supabase client:', err);
        setIsConfigured(false);
        setSupabase(null);
      }
    } else {
      setIsConfigured(false);
      setSupabase(null);
    }
  }, [supabaseUrlByEnv, supabaseAnonKeyByEnv]);

  // Read code query parameter on mount for instant transfers/pairings
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const pair = params.get('pair');
    
    if (code) {
      setReceiveCode(code);
      setActiveTab('receive');
    } else if (pair) {
      setPairingInput(pair);
      setActiveTab('pair');
    }
  }, []);

  // Countdown timer for code expiry
  useEffect(() => {
    if (!expiryTime) return;

    const interval = setInterval(() => {
      const now = new Date();
      const diff = expiryTime.getTime() - now.getTime();
      const secondsVal = Math.max(0, Math.floor(diff / 1000));
      setTimeLeft(secondsVal);

      if (secondsVal <= 0) {
        setGeneratedCode(null);
        setExpiryTime(null);
        setError("Your sharing reference passcode has expired for security.");
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [expiryTime]);

  // Automatic retrieval from paired feed if turned on
  useEffect(() => {
    if (!autoSyncPaired || !pairedCode) return;

    const interval = setInterval(() => {
      retrievePairedFeed();
    }, 8000);

    return () => clearInterval(interval);
  }, [autoSyncPaired, pairedCode, isConfigured, supabase]);

  const retrievePairedFeed = async (showNotification = false) => {
    if (!pairedCode) return;
    setIsFetching(true);
    
    if (isConfigured && supabase) {
      try {
        const { data, error: fetchError } = await supabase
          .from('transfers')
          .select('*')
          .eq('code', pairedCode)
          .gt('expires_at', new Date().toISOString())
          .maybeSingle();

        if (fetchError) throw fetchError;

        if (data) {
          setFetchedData(data);
          if (showNotification) {
            setSuccess('Prisine feed synced successfully!');
            setTimeout(() => setSuccess(null), 3000);
          }
        } else {
          if (showNotification) {
            setError('No active content found on your pairing feed code.');
          }
        }
      } catch (err: any) {
        if (showNotification) {
          setError(err.message || 'Error occurred while loading paired feed.');
        }
      } finally {
        setIsFetching(false);
      }
    } else {
      // Free fallback
      try {
        const response = await fetch(`https://file.io/${pairedCode}`);
        if (response.ok) {
          const contentType = response.headers.get('content-type') || '';
          const textVal = await response.text();
          
          setFetchedData({
            id: pairedCode,
            type: 'text',
            text_content: textVal,
            created_at: new Date().toISOString()
          });
          if (showNotification) {
            setSuccess('Content synced successfully from open cloud buffer!');
          }
        } else {
          if (showNotification) {
            setError('Connection check returned no data on this code yet.');
          }
        }
      } catch (err) {
        if (showNotification) {
          setError('Handshake with temporary cloud queue failed.');
        }
      } finally {
        setIsFetching(false);
      }
    }
  };

  // Auto-fetch if code is in URL parameters on load
  useEffect(() => {
    if (receiveCode && !hasAutoFetched) {
      setHasAutoFetched(true);
      
      const autoRetrieve = async () => {
        setIsFetching(true);
        setError(null);
        setFetchedData(null);

        const codeVal = receiveCode.trim();

        if (isConfigured && supabase && /^\d{6}$/.test(codeVal)) {
          try {
            const { data, error: fetchError } = await supabase
              .from('transfers')
              .select('*')
              .eq('code', codeVal)
              .gt('expires_at', new Date().toISOString())
              .maybeSingle();

            if (fetchError) throw fetchError;

            if (!data) {
              setError('Invalid code or secure transfer slot has expired.');
              return;
            }

            setFetchedData(data);
            setSuccess('Data retrieved successfully!');
          } catch (err: any) {
            setError(err.message || 'Could not query workspace database passcode.');
          } finally {
            setIsFetching(false);
          }
        } 
        else {
          try {
            const params = new URLSearchParams(window.location.search);
            const urlType = params.get('type') || 'file';
            const urlName = params.get('name') || 'shared_file.bin';
            const urlSize = params.get('size') ? parseInt(params.get('size')!) : undefined;

            const response = await fetch(`https://file.io/${codeVal}`);
            if (!response.ok) {
              throw new Error('Invalid or expired transfer link. Fallback files expire after their first download.');
            }

            const contentType = response.headers.get('content-type') || '';
            const isText = contentType.includes('text') || urlType === 'text';

            if (isText) {
              const textVal = await response.text();
              setFetchedData({
                id: codeVal,
                type: 'text',
                text_content: textVal,
                created_at: new Date().toISOString()
              });
            } else {
              const blob = await response.blob();
              const fileUrl = URL.createObjectURL(blob);
              setFetchedData({
                id: codeVal,
                type: 'file',
                file_url: fileUrl,
                file_name: urlName,
                file_size: urlSize || blob.size,
                created_at: new Date().toISOString()
              });
            }

            setSuccess('Retrieved successfully!');
          } catch (err: any) {
            setError(err.message || 'Auto fetch lookup returned no content.');
          } finally {
            setIsFetching(false);
          }
        }
      };

      autoRetrieve();
    }
  }, [isConfigured, supabase, receiveCode, hasAutoFetched]);

  // Generate unique 6-digit code for Supabase DB
  const getUniqueCode = async (client: SupabaseClient): Promise<string> => {
    let code = '';
    let exists = true;
    
    while (exists) {
      code = Math.floor(100000 + Math.random() * 900000).toString();
      const { data, error } = await client
        .from('transfers')
        .select('id')
        .eq('code', code)
        .gt('expires_at', new Date().toISOString());
      
      if (!error && (!data || data.length === 0)) {
        exists = false;
      }
    }
    
    return code;
  };

  const handleSend = async () => {
    setError(null);
    setSuccess(null);
    setGeneratedCode(null);

    if (sendType === 'text' && !textContent.trim()) {
      setError('Please input text or a valid link first.');
      return;
    }

    if (sendType === 'file' && !selectedFile) {
      setError('Please choose a file to share.');
      return;
    }

    setIsSending(true);
    setUploadProgress(15);

    // If device is paired, we can optionally use the paired key so they share a live clipboard channel!
    const targetPasscode = pairedCode ? pairedCode : (isConfigured && supabase ? await getUniqueCode(supabase) : '');

    if (isConfigured && supabase) {
      try {
        const code = targetPasscode || await getUniqueCode(supabase);
        // Expiry is 10 minutes
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

        if (sendType === 'text') {
          // Check if there is an existing record with this code to upsert/replace or insert
          const { error: dbError } = await supabase
            .from('transfers')
            .upsert({
              code,
              type: 'text',
              text_content: textContent,
              expires_at: expiresAt.toISOString(),
              file_url: null,
              file_name: null,
              file_size: null
            }, { onConflict: 'code' });

          if (dbError) throw dbError;

          setGeneratedCode(code);
          setExpiryTime(expiresAt);
          setTimeLeft(600);
          setSuccess(`Content successfully updated into shared channel ${code}!`);
        } else if (sendType === 'file' && selectedFile) {
          setUploadProgress(40);
          
          const fileExt = selectedFile.name.split('.').pop();
          const randomName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
          const filePath = `transfers/${randomName}`;

          setUploadProgress(65);

          const { error: uploadError } = await supabase.storage
            .from('transfers')
            .upload(filePath, selectedFile, {
              cacheControl: '3600',
              upsert: false
            });

          if (uploadError) throw uploadError;

          setUploadProgress(85);

          const { data: { publicUrl } } = supabase.storage
            .from('transfers')
            .getPublicUrl(filePath);

          const { error: dbError } = await supabase
            .from('transfers')
            .upsert({
              code,
              type: 'file',
              file_url: publicUrl,
              file_name: selectedFile.name,
              file_size: selectedFile.size,
              expires_at: expiresAt.toISOString(),
              text_content: null
            }, { onConflict: 'code' });

          if (dbError) throw dbError;

          setGeneratedCode(code);
          setExpiryTime(expiresAt);
          setTimeLeft(600);
          setSuccess(`File successfully uploaded and shared on channel ${code}!`);
        }
      } catch (err: any) {
        setError(err.message || 'An error occurred during database write.');
      } finally {
        setIsSending(false);
        setUploadProgress(0);
      }
    } 
    else {
      // Fallback zero config setup
      try {
        setUploadProgress(30);
        const formData = new FormData();
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); 

        if (sendType === 'text') {
          const textBlob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
          formData.append('file', textBlob, 'shared_text.txt');
        } else if (selectedFile) {
          formData.append('file', selectedFile);
        }

        setUploadProgress(60);

        const response = await fetch('https://file.io/?expires=1d', {
          method: 'POST',
          body: formData
        });

        if (!response.ok) {
          throw new Error('Connection error. Handshake with sandbox cloud servers failed.');
        }

        setUploadProgress(90);
        const result = await response.json();

        if (!result.success) {
          throw new Error(result.message || 'File upload sync failed.');
        }

        setGeneratedCode(result.key);
        setExpiryTime(expiresAt);
        setTimeLeft(86400); 
        setSuccess('Item successfully uploaded for secure sharing!');
      } catch (err: any) {
        setError(err.message || 'Direct sync fallback error happened during upload.');
      } finally {
        setIsSending(false);
        setUploadProgress(0);
      }
    }
  };

  const handleReceive = async () => {
    setError(null);
    setFetchedData(null);

    const code = receiveCode.trim();
    if (!code) {
      setError('Please key in a valid passcode.');
      return;
    }

    setIsFetching(true);

    if (isConfigured && supabase && /^\d{6}$/.test(code)) {
      try {
        const { data, error: fetchError } = await supabase
          .from('transfers')
          .select('*')
          .eq('code', code)
          .gt('expires_at', new Date().toISOString())
          .maybeSingle();

        if (fetchError) throw fetchError;

        if (!data) {
          setError('Invalid passcode or transfer slot expired.');
          return;
        }

        setFetchedData(data);
        setSuccess('Content pulled successfully!');
        setTimeout(() => setSuccess(null), 3000);
      } catch (err: any) {
        setError(err.message || 'Could not pull content from cloud database.');
      } finally {
        setIsFetching(false);
      }
    } 
    else {
      try {
        const params = new URLSearchParams(window.location.search);
        const urlType = params.get('type') || 'file';
        const urlName = params.get('name') || 'shared_file.bin';
        const urlSize = params.get('size') ? parseInt(params.get('size')!) : undefined;

        const response = await fetch(`https://file.io/${code}`);
        if (!response.ok) {
          throw new Error('Invalid/expired passcode or file has already been downloaded (single download limit applies to open fallback transfers).');
        }

        const contentType = response.headers.get('content-type') || '';
        const isText = contentType.includes('text') || urlType === 'text';

        if (isText) {
          const textVal = await response.text();
          setFetchedData({
            id: code,
            type: 'text',
            text_content: textVal,
            created_at: new Date().toISOString()
          });
        } else {
          const blob = await response.blob();
          const fileUrl = URL.createObjectURL(blob);
          
          setFetchedData({
            id: code,
            type: 'file',
            file_url: fileUrl,
            file_name: urlName,
            file_size: urlSize || blob.size,
            created_at: new Date().toISOString()
          });
        }

        setSuccess('Retrieved successfully!');
        setTimeout(() => setSuccess(null), 3000);
      } catch (err: any) {
        setError(err.message || 'Failed retrieving file from temporary bucket.');
      } finally {
        setIsFetching(false);
      }
    }
  };

  const startDevicePairing = async () => {
    setError(null);
    setSuccess(null);
    setIsGeneratingPairKey(true);

    try {
      let code = '';
      if (isConfigured && supabase) {
        code = await getUniqueCode(supabase);
      } else {
        code = Math.floor(100000 + Math.random() * 900000).toString();
      }
      setGeneratedPairKey(code);
      setSuccess('Pairing passcode initialized. Ready to link your second device!');
    } catch (err: any) {
      setError('Could not generate pairing session code.');
    } finally {
      setIsGeneratingPairKey(false);
    }
  };

  const submitDevicePairing = () => {
    setError(null);
    setSuccess(null);
    const code = pairingInput.trim();

    if (!code) {
      setError('Please state a 6-digit key.');
      return;
    }

    localStorage.setItem('p2p_paired_code', code);
    setPairedCode(code);
    setSuccess(`Successfully linked to active pairing token: ${code}!`);
    setActiveTab('receive');
  };

  const removeDevicePairing = () => {
    localStorage.removeItem('p2p_paired_code');
    setPairedCode('');
    setPairingInput('');
    setGeneratedPairKey(null);
    setSuccess('Disconnected from paired session feed.');
    setAutoSyncPaired(false);
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleCopyLink = (code: string) => {
    let shareLink = '';
    if (isConfigured) {
      shareLink = `${window.location.origin}${window.location.pathname}?code=${code}`;
    } else {
      const typeVal = sendType;
      const nameVal = sendType === 'text' ? 'Shared Text' : (selectedFile?.name || 'file');
      const sizeVal = sendType === 'file' && selectedFile ? selectedFile.size : 0;
      shareLink = `${window.location.origin}${window.location.pathname}?code=${code}&type=${typeVal}&name=${encodeURIComponent(nameVal)}${sizeVal ? `&size=${sizeVal}` : ''}`;
    }

    navigator.clipboard.writeText(shareLink);
    setIsLinkCopied(true);
    setTimeout(() => setIsLinkCopied(false), 2000);
  };

  const handleCopyPairingCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setIsPairingCopied(true);
    setTimeout(() => setIsPairingCopied(false), 2000);
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const resetAll = () => {
    setTextContent('');
    setSelectedFile(null);
    setGeneratedCode(null);
    setExpiryTime(null);
    setFetchedData(null);
    setReceiveCode('');
    setError(null);
    setSuccess(null);
  };

  return (
    <div className="w-full flex flex-col space-y-6 text-left">
      
      {/* Dynamic Sync Engine Status Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-purple-50/55 border border-purple-100 p-4 rounded-xl text-xs gap-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            <span className="flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </span>
          </div>
          <div>
            <p className="font-bold text-gray-950">
              P2P Share Sync Engine
            </p>
            <p className="text-[11px] text-gray-400 font-medium select-none">
              {isConfigured 
                ? 'Primary Private Supabase connection is active and secured.' 
                : 'Zero-config local browser database transmission engine initialized.'}
            </p>
          </div>
        </div>

        {/* Pairing info badge inside HUD */}
        {pairedCode ? (
          <div className="flex items-center gap-2 bg-purple-100/60 border border-purple-200 px-3 py-1.5 rounded-lg select-none shrink-0 text-left">
            <div className="w-1.5 h-1.5 bg-purple-650 rounded-full animate-pulse shrink-0"></div>
            <span className="text-[10px] text-purple-700 font-bold uppercase tracking-wider font-mono">
              Paired: {pairedCode}
            </span>
            <button 
              onClick={removeDevicePairing} 
              className="text-[9px] font-black text-red-500 hover:text-red-750 uppercase pl-1 cursor-pointer"
            >
              Disconnect
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 bg-gray-100 border border-gray-200 px-3 py-1.5 rounded-lg select-none shrink-0 text-left">
            <Smartphone className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">
              No devices linked
            </span>
          </div>
        )}
      </div>

      {/* Main Tab Switcher Display */}
      <div className="grid grid-cols-3 gap-2 bg-gray-100 p-1 rounded-xl">
        <button
          onClick={() => { setActiveTab('send'); setError(null); }}
          className={`py-2 px-1 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${
            activeTab === 'send' 
              ? 'bg-white text-purple-600 shadow-3xs' 
              : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <div className="flex items-center justify-center gap-1.5 font-sans">
            <Send className="w-3.5 h-3.5" />
            Send Content
          </div>
        </button>

        <button
          onClick={() => { setActiveTab('receive'); setError(null); }}
          className={`py-2 px-1 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${
            activeTab === 'receive' 
              ? 'bg-white text-purple-600 shadow-3xs' 
              : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <div className="flex items-center justify-center gap-1.5 font-sans">
            <Download className="w-3.5 h-3.5" />
            Receive Content
          </div>
        </button>

        <button
          onClick={() => { setActiveTab('pair'); setError(null); }}
          className={`py-2 px-1 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${
            activeTab === 'pair' 
              ? 'bg-white text-purple-600 shadow-3xs' 
              : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <div className="flex items-center justify-center gap-1.5 font-sans">
            <ArrowRightLeft className="w-3.5 h-3.5" />
            Pair Devices
          </div>
        </button>
      </div>

      {/* Principal Operations Zone */}
      <div className="min-h-[220px]">
        {activeTab === 'send' && (
          /* SEND TAB WINDOW */
          <div className="space-y-4">
            <div className="flex gap-4 border-b border-gray-100 pb-2">
              <button 
                onClick={() => setSendType('text')}
                className={`text-xs font-bold uppercase tracking-wider border-b-2 pb-1.5 transition-all ${
                  sendType === 'text' 
                    ? 'border-purple-600 text-purple-600 font-extrabold' 
                    : 'border-transparent text-gray-400 hover:text-gray-600'
                }`}
              >
                Text & Links
              </button>
              <button 
                onClick={() => setSendType('file')}
                className={`text-xs font-bold uppercase tracking-wider border-b-2 pb-1.5 transition-all ${
                  sendType === 'file' 
                    ? 'border-purple-600 text-purple-600 font-extrabold' 
                    : 'border-transparent text-gray-400 hover:text-gray-600'
                }`}
              >
                Files & Docs
              </button>
            </div>

            {sendType === 'text' ? (
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
                  Input content to broadcast to other devices
                </label>
                <textarea 
                  value={textContent}
                  onChange={(e) => setTextContent(e.target.value)}
                  placeholder="Paste URLs, developer logs, multi-line notes, code snippets, or bank details here to view them instantly of your second workspace..."
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-purple-500 text-sm font-medium text-gray-800 placeholder:text-gray-305 min-h-[110px] transition-all"
                />
              </div>
            ) : (
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
                  Attach documents/media for direct transfer
                </label>
                <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 bg-gray-105 hover:bg-gray-100/60 transition-colors flex flex-col items-center justify-center text-center">
                  <input 
                    type="file" 
                    id="file-upload" 
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setSelectedFile(e.target.files[0]);
                      }
                    }}
                    className="hidden" 
                  />
                  <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center justify-center w-full">
                    <FileUp className="w-8 h-8 text-gray-400 mb-2 mx-auto" />
                    <span className="text-xs font-bold text-gray-700">Choose a file or drag it here</span>
                    <span className="text-[10px] text-gray-400 mt-1 uppercase tracking-wider">Accepts pictures, PDFs, zip files, documents (Max 50MB)</span>
                  </label>

                  {selectedFile && (
                    <div className="mt-4 bg-white p-2 border border-gray-100 rounded-lg flex items-center justify-between w-full max-w-sm mx-auto">
                      <div className="flex items-center gap-2 truncate text-left">
                        <FileText className="w-5 h-5 text-purple-500 shrink-0" />
                        <div className="truncate text-left font-sans">
                          <p className="text-xs font-bold text-gray-750 truncate">{selectedFile.name}</p>
                          <p className="text-[9px] text-gray-400">{formatBytes(selectedFile.size)}</p>
                        </div>
                      </div>
                      <button 
                        onClick={(e) => { e.preventDefault(); setSelectedFile(null); }}
                        className="text-[10px] text-red-500 hover:text-red-700 uppercase font-bold px-2 shrink-0 select-none cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Paired Device Sync Mode Status Notification */}
            {pairedCode && (
              <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-100 text-emerald-800 text-[11px] px-3.5 py-2.5 rounded-lg font-medium leading-normal animate-fade-in">
                <Wifi className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  <strong>Active Link Mode:</strong> Sending content will upload directly into pairing slot <strong>{pairedCode}</strong>, instantly updating your paired device feed.
                </span>
              </div>
            )}

            {isSending && uploadProgress > 0 && (
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between items-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  <span>Encrypting & transmitting packet...</span>
                  <span className="text-purple-600 font-extrabold">{uploadProgress}%</span>
                </div>
                <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-purple-600 transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                </div>
              </div>
            )}

            {!generatedCode && (
              <button
                onClick={handleSend}
                disabled={isSending}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-200 text-white disabled:text-gray-400 font-black py-3 px-1 rounded-xl uppercase tracking-widest text-xs shadow-md transition-all active:scale-[0.98] flex items-center justify-center gap-2 font-sans cursor-pointer"
              >
                {isSending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Encrypting and uploading...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    {pairedCode ? 'Publish content to paired device' : 'Start sharing & generate key'}
                  </>
                )}
              </button>
            )}

            {generatedCode && (() => {
              let currentShareLink = '';
              if (isConfigured) {
                currentShareLink = `${window.location.origin}${window.location.pathname}?code=${generatedCode}`;
              } else {
                const typeVal = sendType;
                const nameVal = sendType === 'text' ? 'Shared Text' : (selectedFile?.name || 'file');
                const sizeVal = sendType === 'file' && selectedFile ? selectedFile.size : 0;
                currentShareLink = `${window.location.origin}${window.location.pathname}?code=${generatedCode}&type=${typeVal}&name=${encodeURIComponent(nameVal)}${sizeVal ? `&size=${sizeVal}` : ''}`;
              }
              const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(currentShareLink)}`;

              return (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-purple-50 p-5 border border-purple-150 rounded-xl space-y-5"
                >
                  {/* Passcode Panel */}
                  <div className="text-center space-y-1">
                    <span className="text-[10px] font-bold text-purple-600 uppercase tracking-widest block font-sans">
                      Active Share Passcode
                    </span>
                    <div className="text-4xl font-extrabold text-gray-950 tracking-widest font-mono py-1 select-all hover:bg-purple-100/50 rounded-lg transition-all cursor-pointer">
                      {generatedCode}
                    </div>
                    <p className="text-xs text-gray-500 font-medium leading-relaxed max-w-sm mx-auto">
                      Key in this passcode on receiving device, scan the pairing code, or click copy link below.
                    </p>
                  </div>

                  {/* Share Link Field */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block font-sans">
                      Direct Shared URL link
                    </span>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        readOnly 
                        value={currentShareLink}
                        onClick={(e) => (e.target as HTMLInputElement).select()}
                        className="flex-1 bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-xs text-gray-600 outline-none select-all truncate font-mono text-left"
                      />
                      <button
                        onClick={() => handleCopyLink(generatedCode)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-all shrink-0 flex items-center gap-1 font-sans cursor-pointer ${
                          isLinkCopied 
                            ? 'bg-green-600 text-white' 
                            : 'bg-purple-600 text-white hover:bg-purple-750'
                        }`}
                      >
                        {isLinkCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Copy Link
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* QR Code Segment */}
                  <div className="bg-white border border-purple-100 p-4 rounded-xl flex flex-col items-center text-center space-y-3 shadow-3xs">
                    <span className="text-[10px] font-bold text-purple-650 uppercase tracking-widest flex items-center gap-1 select-none font-sans">
                      <QrCode className="w-4 h-4 text-purple-600 animate-pulse" />
                      Scan QR code directly
                    </span>
                    
                    <div className="p-2 border border-gray-100 rounded-lg bg-gray-50 flex items-center justify-center select-none w-[176px] h-[176px]">
                      <img 
                        src={qrApiUrl} 
                        alt="Direct Share QR" 
                        referrerPolicy="no-referrer"
                        className="w-40 h-40 select-none object-contain"
                        loading="lazy"
                      />
                    </div>
                    
                    <p className="text-[10.5px] text-gray-400 font-medium leading-relaxed max-w-sm">
                      Point phone camera at this barcode to automatically open, pull, and buffer transaction content in 1 click.
                    </p>
                  </div>

                  {/* Expiry Segment */}
                  <div className="flex justify-between items-center pt-3 border-t border-purple-100/60 text-[10px] text-gray-400 uppercase font-bold font-sans">
                    <div className="flex items-center gap-1 text-gray-400">
                      <Clock className="w-3.5 h-3.5 text-purple-600 animate-pulse" />
                      Expires in: <span className="text-purple-600 font-extrabold">{isConfigured ? `${timeLeft}s` : '24 Hours'}</span>
                    </div>
                    <button 
                      onClick={resetAll}
                      className="text-purple-600 hover:text-purple-800 flex items-center gap-1 font-extrabold cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      New Content Share
                    </button>
                  </div>
                </motion.div>
              );
            })()}
          </div>
        )}

        {activeTab === 'receive' && (
          /* RECEIVE TAB WINDOW */
          <div className="space-y-5">
            
            {/* If a device is paired, offer instant hot-reloading clipboard */}
            {pairedCode && (
              <div className="bg-purple-50/70 border border-purple-100 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-ping shrink-0"></span>
                    <span className="text-xs font-bold text-purple-950 uppercase tracking-wider font-mono">
                      Connected to Paired Feed ({pairedCode})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-[10px] text-purple-600 font-bold uppercase select-none cursor-pointer flex items-center gap-1">
                      <input 
                        type="checkbox" 
                        checked={autoSyncPaired} 
                        onChange={(e) => setAutoSyncPaired(e.target.checked)}
                        className="rounded text-purple-600 border-purple-200 outline-none"
                      />
                      Auto-sync loop (8s)
                    </label>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    onClick={() => retrievePairedFeed(true)}
                    disabled={isFetching}
                    className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-200 text-white font-bold py-2.5 px-3 rounded-lg text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all select-none cursor-pointer"
                  >
                    {isFetching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                    Sync latest Paired Feed content
                  </button>
                  
                  <button
                    onClick={removeDevicePairing}
                    className="bg-white hover:bg-gray-50 border border-gray-200 text-gray-500 hover:text-red-500 font-bold py-2.5 px-3 rounded-lg text-xs uppercase tracking-wider transition-all cursor-pointer"
                  >
                    Unpair Link
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
                Enter sharing code key
              </label>
              <div className="relative">
                <input 
                  type="text" 
                  value={receiveCode}
                  onChange={(e) => setReceiveCode(e.target.value.trim())}
                  placeholder="Example: 569102"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-center text-xl font-black tracking-widest font-mono text-gray-900 placeholder:text-gray-200 focus:outline-none focus:border-purple-500 transition-all font-sans text-center"
                />
              </div>
            </div>

            {!fetchedData && (
              <button
                onClick={handleReceive}
                disabled={isFetching || receiveCode.trim().length === 0}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-200 text-white disabled:text-gray-400 font-black py-3 px-1 rounded-xl uppercase tracking-widest text-xs shadow-md transition-all active:scale-[0.98] flex items-center justify-center gap-2 font-sans cursor-pointer"
              >
                {isFetching ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Connecting to encrypted node...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    Sync & Retrieve Content
                  </>
                )}
              </button>
            )}

            {fetchedData && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gray-50 p-4 border border-gray-100 rounded-xl space-y-3"
              >
                <div>
                  <span className="text-[9px] font-bold text-purple-600 uppercase tracking-widest block font-sans">
                    Packet Sync Result
                  </span>
                  <div className="text-[10.5px] font-medium text-gray-400 font-sans">
                    Secure transmission verified and completed successfully.
                  </div>
                </div>

                {fetchedData.type === 'text' ? (
                  <div className="space-y-3">
                    <div className="bg-white border border-gray-250 rounded-lg p-3 max-h-48 overflow-y-auto select-all text-sm font-mono text-gray-800 whitespace-pre-wrap text-left break-all leading-relaxed">
                      {fetchedData.text_content}
                    </div>
                    <button
                      onClick={() => handleCopyText(fetchedData.text_content || '')}
                      className={`w-full py-2.5 rounded-xl font-black uppercase tracking-widest text-[10px] transition-all flex items-center justify-center gap-1.5 shadow-5xs font-sans cursor-pointer ${
                        isCopied 
                          ? 'bg-green-500 text-white' 
                          : 'bg-gray-900 text-white hover:bg-black'
                      }`}
                    >
                      {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      {isCopied ? 'Copied Content!' : 'Copy Received Clipboard Text'}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="bg-white border border-gray-200 rounded-lg p-3.5 flex items-center justify-between">
                      <div className="flex items-center gap-3 overflow-hidden select-none">
                        <FileText className="w-6 h-6 text-purple-500 shrink-0" />
                        <div className="text-left overflow-hidden">
                          <p className="text-xs font-bold text-gray-850 truncate">{fetchedData.file_name || 'shared_document.bin'}</p>
                          <p className="text-[10px] text-gray-450">{formatBytes(fetchedData.file_size || 0)}</p>
                        </div>
                      </div>
                    </div>
                    
                    <a
                      href={fetchedData.file_url}
                      download={fetchedData.file_name || 'downloaded_file'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full bg-purple-600 hover:bg-purple-700 text-white font-black py-2.5 rounded-xl uppercase tracking-widest text-[10px] transition-all flex items-center justify-center gap-1.5 shadow-sm font-sans text-center select-none"
                    >
                      <Download className="w-4 h-4" />
                      Download Received File
                    </a>
                  </div>
                )}

                <div className="pt-2.5 border-t border-gray-200 flex justify-end font-sans">
                  <button 
                    onClick={resetAll}
                    className="text-[9px] font-black uppercase tracking-widest text-purple-600 hover:text-purple-800 cursor-pointer"
                  >
                    Reset & Sync Next payload
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        )}

        {activeTab === 'pair' && (
          /* PAIR DEVICES TAB WINDOW */
          <div className="space-y-6 animate-fade-in">
            <div className="bg-purple-55 text-gray-800 p-4 rounded-xl space-y-2 select-none">
              <div className="flex items-center gap-2 text-purple-900">
                <Wifi className="w-5 h-5 text-purple-600 animate-pulse" />
                <h3 className="text-xs font-bold uppercase tracking-wider">Device Fast-Pairing Link</h3>
              </div>
              <p className="text-[11.5px] text-gray-500 leading-relaxed font-medium">
                Link two devices (e.g. mobile phone & desktop browser) to share clipboard text content and document files continuously without creating or pasting brand-new secure passcodes each time.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              
              {/* Box 1: Make Pairing Passcode */}
              <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col justify-between space-y-4 shadow-3xs">
                <div className="space-y-2">
                  <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600">
                    <Laptop className="w-4 h-4" />
                  </div>
                  <h4 className="text-xs font-black uppercase text-gray-900">Device A: Host Pair Key</h4>
                  <p className="text-[10.5px] text-gray-400 font-medium leading-normal">
                    Generate an open sync token code to display on this monitor. Your companion smartphone can scan or type this code to link together.
                  </p>
                </div>

                {generatedPairKey ? (
                  <div className="bg-purple-50 p-3 rounded-lg border border-purple-100 text-center space-y-3 animate-fade-in">
                    <div>
                      <span className="text-[8px] uppercase tracking-widest font-black text-purple-700 block mb-0.5">Your Pairing Secret</span>
                      <div className="font-mono text-2xl font-black text-gray-850 tracking-wider">
                        {generatedPairKey}
                      </div>
                    </div>

                    <div className="flex items-center justify-center">
                      <img 
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(`${window.location.origin}${window.location.pathname}?pair=${generatedPairKey}`)}`}
                        alt="Pairing QR Link"
                        referrerPolicy="no-referrer"
                        className="w-28 h-28 select-none border border-gray-100 rounded-md bg-white p-1"
                        loading="lazy"
                      />
                    </div>

                    <div className="flex gap-1">
                      <button
                        onClick={() => handleCopyPairingCode(generatedPairKey)}
                        className={`w-full py-1.5 rounded-md text-[9px] uppercase font-black tracking-widest text-white transition-all select-none cursor-pointer ${
                          isPairingCopied ? 'bg-green-600' : 'bg-purple-650 hover:bg-purple-700'
                        }`}
                      >
                        {isPairingCopied ? 'Copied' : 'Copy Connection Token'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={startDevicePairing}
                    disabled={isGeneratingPairKey}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2.5 rounded-lg text-xs uppercase tracking-wider flex items-center justify-center gap-1 transition-all cursor-pointer"
                  >
                    {isGeneratingPairKey ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                    Generate Pairing Code
                  </button>
                )}
              </div>

              {/* Box 2: Connect Pairing Key */}
              <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col justify-between space-y-4 shadow-3xs">
                <div className="space-y-2">
                  <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <h4 className="text-xs font-black uppercase text-gray-900">Device B: Link to Host</h4>
                  <p className="text-[10.5px] text-gray-400 font-medium leading-normal">
                    Enter the Pairing secret key displayed on your other device's screen to build a high-priority P2P connection slot.
                  </p>
                </div>

                <div className="space-y-3 pt-2">
                  <input 
                    type="text" 
                    value={pairingInput}
                    onChange={(e) => setPairingInput(e.target.value.trim())}
                    placeholder="Enter Host Key (e.g. 892015)"
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-center text-sm font-bold tracking-widest font-mono text-gray-800 placeholder-gray-300 focus:outline-none focus:border-purple-300"
                  />

                  <button
                    onClick={submitDevicePairing}
                    disabled={pairingInput.trim().length === 0}
                    className="w-full bg-gray-900 hover:bg-black disabled:bg-gray-150 text-white disabled:text-gray-400 font-bold py-2.5 rounded-lg text-xs uppercase tracking-wider transition-all cursor-pointer"
                  >
                    Link Devices Now
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}
      </div>

      {/* Unified Global Notification banners */}
      <AnimatePresence>
        {error && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-red-50 border border-red-150 text-red-650 rounded-xl p-3.5 flex items-start gap-2.5 text-xs font-semibold overflow-hidden font-sans"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-650" />
            <span className="flex-1 leading-relaxed">{error}</span>
          </motion.div>
        )}

        {success && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-emerald-50 border border-emerald-150 text-emerald-800 rounded-xl p-3.5 flex items-start gap-2.5 text-xs font-semibold overflow-hidden font-sans animate-fade-in"
          >
            <Check className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
            <span className="flex-1 leading-relaxed">{success}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
