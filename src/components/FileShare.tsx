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
  QrCode,
  Laptop,
  Smartphone,
  Wifi,
  Trash2,
} from 'lucide-react';
import { ToolInputPanel, ToolResultsPanel, ResultActions } from './ui/ToolShell';
import { useToast } from './ui/ToastProvider';
import {
  buildDatedFilename,
  copyTextToClipboard,
  formatShareBlock,
} from '../utils/resultActions';

export default function FileShare() {
  const supabaseUrlByEnv = import.meta.env.VITE_SUPABASE_URL || '';
  const supabaseAnonKeyByEnv = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

  const [isConfigured, setIsConfigured] = useState(false);
  const [supabase, setSupabase] = useState<SupabaseClient | null>(null);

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

  // Feedback States
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isCodeCopied, setIsCodeCopied] = useState(false);
  const [isLinkCopied, setIsLinkCopied] = useState(false);
  const [isPairingCopied, setIsPairingCopied] = useState(false);
  const [hasAutoFetched, setHasAutoFetched] = useState(false);

  const { showToast } = useToast();

  // Configure on mount if environment variables are provided
  useEffect(() => {
    const trimmedUrl = (supabaseUrlByEnv || '').trim();
    const trimmedKey = (supabaseAnonKeyByEnv || '').trim();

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

  // Read query parameters on mount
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
        setError('Your sharing reference passcode has expired for security.');
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [expiryTime]);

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
            setSuccess('Paired feed synced successfully!');
            showToast('success', 'Paired feed synced.');
          }
        } else if (showNotification) {
          setError('No active content found on your pairing feed code.');
        }
      } catch (err: unknown) {
        if (showNotification) {
          setError(err instanceof Error ? err.message : 'Error loading paired feed.');
        }
      } finally {
        setIsFetching(false);
      }
    } else {
      try {
        const response = await fetch(`https://file.io/${pairedCode}`);
        if (response.ok) {
          const textVal = await response.text();
          setFetchedData({
            id: pairedCode,
            type: 'text',
            text_content: textVal,
            created_at: new Date().toISOString(),
          });
          if (showNotification) {
            setSuccess('Content synced successfully from cloud relay!');
            showToast('success', 'Content synced.');
          }
        } else if (showNotification) {
          setError('Connection check returned no data on this code yet.');
        }
      } catch {
        if (showNotification) {
          setError('Handshake with temporary cloud queue failed.');
        }
      } finally {
        setIsFetching(false);
      }
    }
  };

  // Automatic retrieval from paired feed if enabled
  useEffect(() => {
    if (!autoSyncPaired || !pairedCode) return;

    const interval = setInterval(() => {
      retrievePairedFeed();
    }, 8000);

    return () => clearInterval(interval);
  }, [autoSyncPaired, pairedCode, isConfigured, supabase]);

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
          } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Could not query passcode.');
          } finally {
            setIsFetching(false);
          }
        } else {
          try {
            const params = new URLSearchParams(window.location.search);
            const urlType = params.get('type') || 'file';
            const urlName = params.get('name') || 'shared_file.bin';
            const urlSize = params.get('size') ? parseInt(params.get('size')!, 10) : undefined;

            const response = await fetch(`https://file.io/${codeVal}`);
            if (!response.ok) {
              throw new Error(
                'Invalid or expired transfer link. Relay files expire after their first download.'
              );
            }

            const contentType = response.headers.get('content-type') || '';
            const isText = contentType.includes('text') || urlType === 'text';

            if (isText) {
              const textVal = await response.text();
              setFetchedData({
                id: codeVal,
                type: 'text',
                text_content: textVal,
                created_at: new Date().toISOString(),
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
                created_at: new Date().toISOString(),
              });
            }

            setSuccess('Retrieved successfully!');
          } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Auto fetch lookup returned no content.');
          } finally {
            setIsFetching(false);
          }
        }
      };

      autoRetrieve();
    }
  }, [isConfigured, supabase, receiveCode, hasAutoFetched]);

  const getUniqueCode = async (client: SupabaseClient): Promise<string> => {
    let code = '';
    let exists = true;

    while (exists) {
      code = Math.floor(100000 + Math.random() * 900000).toString();
      const { data, error: queryError } = await client
        .from('transfers')
        .select('id')
        .eq('code', code)
        .gt('expires_at', new Date().toISOString());

      if (!queryError && (!data || data.length === 0)) {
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
      setError('Please enter text, links, or snippets before sharing.');
      return;
    }

    if (sendType === 'file' && !selectedFile) {
      setError('Please choose a file to share.');
      return;
    }

    setIsSending(true);
    setUploadProgress(15);

    const targetPasscode = pairedCode
      ? pairedCode
      : isConfigured && supabase
      ? await getUniqueCode(supabase)
      : '';

    if (isConfigured && supabase) {
      try {
        const code = targetPasscode || (await getUniqueCode(supabase));
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

        if (sendType === 'text') {
          const { error: dbError } = await supabase
            .from('transfers')
            .upsert(
              {
                code,
                type: 'text',
                text_content: textContent,
                expires_at: expiresAt.toISOString(),
                file_url: null,
                file_name: null,
                file_size: null,
              },
              { onConflict: 'code' }
            );

          if (dbError) throw dbError;

          setGeneratedCode(code);
          setExpiryTime(expiresAt);
          setTimeLeft(600);
          setSuccess(`Content published on channel ${code}!`);
          showToast('success', `Share code ${code} ready.`);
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
              upsert: false,
            });

          if (uploadError) throw uploadError;

          setUploadProgress(85);

          const {
            data: { publicUrl },
          } = supabase.storage.from('transfers').getPublicUrl(filePath);

          const { error: dbError } = await supabase
            .from('transfers')
            .upsert(
              {
                code,
                type: 'file',
                file_url: publicUrl,
                file_name: selectedFile.name,
                file_size: selectedFile.size,
                expires_at: expiresAt.toISOString(),
                text_content: null,
              },
              { onConflict: 'code' }
            );

          if (dbError) throw dbError;

          setGeneratedCode(code);
          setExpiryTime(expiresAt);
          setTimeLeft(600);
          setSuccess(`File uploaded and shared on channel ${code}!`);
          showToast('success', `File ready on code ${code}.`);
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'An error occurred during database write.');
      } finally {
        setIsSending(false);
        setUploadProgress(0);
      }
    } else {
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
          body: formData,
        });

        if (!response.ok) {
          throw new Error('Connection error. Handshake with cloud relay failed.');
        }

        setUploadProgress(90);
        const result = await response.json();

        if (!result.success) {
          throw new Error(result.message || 'File upload sync failed.');
        }

        setGeneratedCode(result.key);
        setExpiryTime(expiresAt);
        setTimeLeft(86400);
        setSuccess('Item uploaded for secure sharing!');
        showToast('success', `Share code ${result.key} ready.`);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Error occurred during upload.');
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
      setError('Please enter a valid transfer code.');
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
        setSuccess('Content retrieved successfully!');
        showToast('success', 'Payload retrieved.');
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Could not pull content.');
      } finally {
        setIsFetching(false);
      }
    } else {
      try {
        const params = new URLSearchParams(window.location.search);
        const urlType = params.get('type') || 'file';
        const urlName = params.get('name') || 'shared_file.bin';
        const urlSize = params.get('size') ? parseInt(params.get('size')!, 10) : undefined;

        const response = await fetch(`https://file.io/${code}`);
        if (!response.ok) {
          throw new Error(
            'Invalid/expired passcode or file has already been downloaded (single-download relay limit applies).'
          );
        }

        const contentType = response.headers.get('content-type') || '';
        const isText = contentType.includes('text') || urlType === 'text';

        if (isText) {
          const textVal = await response.text();
          setFetchedData({
            id: code,
            type: 'text',
            text_content: textVal,
            created_at: new Date().toISOString(),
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
            created_at: new Date().toISOString(),
          });
        }

        setSuccess('Retrieved successfully!');
        showToast('success', 'Payload retrieved.');
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed retrieving payload.');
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
    } catch {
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
      setError('Please enter a 6-digit pairing key.');
      return;
    }

    localStorage.setItem('p2p_paired_code', code);
    setPairedCode(code);
    setSuccess(`Linked to active pairing token: ${code}`);
    showToast('success', `Paired with channel ${code}.`);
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

  const buildShareLink = (code: string) => {
    if (isConfigured) {
      return `${window.location.origin}${window.location.pathname}?code=${code}`;
    }
    const typeVal = sendType;
    const nameVal = sendType === 'text' ? 'Shared Text' : selectedFile?.name || 'file';
    const sizeVal = sendType === 'file' && selectedFile ? selectedFile.size : 0;
    return `${window.location.origin}${window.location.pathname}?code=${code}&type=${typeVal}&name=${encodeURIComponent(nameVal)}${sizeVal ? `&size=${sizeVal}` : ''}`;
  };

  const handleCopyCode = async (code: string) => {
    const res = await copyTextToClipboard(code);
    if (res.ok) {
      setIsCodeCopied(true);
      showToast('success', 'Passcode copied to clipboard.');
      setTimeout(() => setIsCodeCopied(false), 2000);
    } else {
      showToast('error', res.error || 'Could not copy passcode.');
    }
  };

  const handleCopyLink = async (code: string) => {
    const shareLink = buildShareLink(code);
    const res = await copyTextToClipboard(shareLink);
    if (res.ok) {
      setIsLinkCopied(true);
      showToast('success', 'Direct share link copied.');
      setTimeout(() => setIsLinkCopied(false), 2000);
    } else {
      showToast('error', res.error || 'Could not copy link.');
    }
  };

  const handleCopyPairingCode = async (code: string) => {
    const res = await copyTextToClipboard(code);
    if (res.ok) {
      setIsPairingCopied(true);
      showToast('success', 'Pairing code copied.');
      setTimeout(() => setIsPairingCopied(false), 2000);
    } else {
      showToast('error', res.error || 'Could not copy pairing code.');
    }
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
    <div className="w-full space-y-6 text-left">
      {/* Sync Engine Header Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-[#F3F6FB] border border-slate-200/80 p-4 rounded-xl gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#1765D8] shrink-0">
            <Wifi className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-extrabold text-[#101B35]">P2P Share Sync Engine</p>
            <p className="text-[11px] text-[#64748B]">
              {isConfigured
                ? 'Private Supabase transfer channel active.'
                : 'Zero-config temporary cloud relay ready.'}
            </p>
          </div>
        </div>

        {pairedCode ? (
          <div className="flex items-center gap-2 bg-white border border-blue-200 px-3 py-1.5 rounded-lg shrink-0">
            <span className="text-[11px] text-[#1765D8] font-bold font-mono">
              Paired: {pairedCode}
            </span>
            <button
              type="button"
              onClick={removeDevicePairing}
              className="text-[11px] font-bold text-red-600 hover:text-red-700 pl-1 cursor-pointer"
            >
              Disconnect
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shrink-0">
            <Smartphone className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
            <span className="text-[11px] text-[#64748B] font-semibold">
              No devices linked
            </span>
          </div>
        )}
      </div>

      {/* Mode Tabs */}
      <div className="grid grid-cols-3 gap-2 bg-[#F3F6FB] border border-slate-200/70 p-1.5 rounded-xl">
        <button
          type="button"
          onClick={() => {
            setActiveTab('send');
            setError(null);
          }}
          className={`py-2.5 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
            activeTab === 'send'
              ? 'bg-white text-[#1765D8] shadow-xs'
              : 'text-[#64748B] hover:text-[#101B35]'
          }`}
        >
          <Send className="w-3.5 h-3.5 shrink-0" />
          <span>Send Content</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('receive');
            setError(null);
          }}
          className={`py-2.5 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
            activeTab === 'receive'
              ? 'bg-white text-[#1765D8] shadow-xs'
              : 'text-[#64748B] hover:text-[#101B35]'
          }`}
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>Receive Content</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('pair');
            setError(null);
          }}
          className={`py-2.5 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
            activeTab === 'pair'
              ? 'bg-white text-[#1765D8] shadow-xs'
              : 'text-[#64748B] hover:text-[#101B35]'
          }`}
        >
          <ArrowRightLeft className="w-3.5 h-3.5 shrink-0" />
          <span>Pair Devices</span>
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'send' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6">
            <ToolInputPanel
              title="Prepare Payload"
              description="Send text snippets, links, or files up to 50 MB."
            >
              <div className="flex gap-2 border-b border-slate-200 pb-2">
                <button
                  type="button"
                  onClick={() => setSendType('text')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    sendType === 'text'
                      ? 'bg-[#1765D8] text-white'
                      : 'bg-white border border-slate-200 text-[#64748B] hover:text-[#101B35]'
                  }`}
                >
                  Text &amp; Links
                </button>
                <button
                  type="button"
                  onClick={() => setSendType('file')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    sendType === 'file'
                      ? 'bg-[#1765D8] text-white'
                      : 'bg-white border border-slate-200 text-[#64748B] hover:text-[#101B35]'
                  }`}
                >
                  Files &amp; Docs
                </button>
              </div>

              {sendType === 'text' ? (
                <div className="space-y-1.5">
                  <label htmlFor="p2p-text-input" className="block text-xs font-bold text-[#101B35]">
                    Text or URL Content
                  </label>
                  <textarea
                    id="p2p-text-input"
                    value={textContent}
                    onChange={(e) => setTextContent(e.target.value)}
                    placeholder="Paste URLs, notes, or code snippets to transfer to another device..."
                    className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-3 focus:outline-none focus:border-[#1765D8] focus:ring-2 focus:ring-blue-100 text-xs font-mono text-[#101B35] placeholder:text-slate-300 min-h-[140px] transition-all"
                  />
                </div>
              ) : (
                <div className="space-y-1.5">
                  <span className="block text-xs font-bold text-[#101B35]">Attach File</span>
                  <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 bg-white hover:border-[#1765D8]/50 transition-colors flex flex-col items-center justify-center text-center">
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
                    <label
                      htmlFor="file-upload"
                      className="cursor-pointer flex flex-col items-center justify-center w-full"
                    >
                      <FileUp className="w-8 h-8 text-[#1765D8] mb-2" />
                      <span className="text-xs font-bold text-[#101B35]">
                        Choose a file to share
                      </span>
                      <span className="text-[11px] text-[#64748B] mt-1">
                        Images, PDFs, ZIP archives, or documents (Max 50 MB)
                      </span>
                    </label>

                    {selectedFile && (
                      <div className="mt-4 bg-[#F3F6FB] p-2.5 border border-slate-200 rounded-lg flex items-center justify-between w-full">
                        <div className="flex items-center gap-2 truncate text-left">
                          <FileText className="w-4 h-4 text-[#1765D8] shrink-0" />
                          <div className="truncate">
                            <p className="text-xs font-bold text-[#101B35] truncate">
                              {selectedFile.name}
                            </p>
                            <p className="text-[10px] text-[#64748B]">
                              {formatBytes(selectedFile.size)}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            setSelectedFile(null);
                          }}
                          className="text-[11px] text-red-600 hover:text-red-700 font-bold px-2 shrink-0 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {pairedCode && (
                <div className="flex items-start gap-2 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs px-3.5 py-2.5 rounded-xl">
                  <Wifi className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Active Link Mode:</strong> Sending publishes into pairing slot{' '}
                    <strong>{pairedCode}</strong>.
                  </span>
                </div>
              )}

              {isSending && uploadProgress > 0 && (
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[11px] font-bold text-[#64748B]">
                    <span>Transmitting payload...</span>
                    <span className="text-[#1765D8] tabular-nums">{uploadProgress}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#1765D8] transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {!generatedCode && (
                <button
                  type="button"
                  onClick={handleSend}
                  disabled={isSending}
                  className="w-full bg-[#1765D8] hover:bg-[#1456ba] disabled:bg-slate-200 text-white disabled:text-slate-400 font-bold py-3 px-4 rounded-xl text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>
                        {pairedCode
                          ? 'Publish to Paired Device'
                          : 'Generate Share Passcode & QR'}
                      </span>
                    </>
                  )}
                </button>
              )}
            </ToolInputPanel>
          </div>

          <div className="lg:col-span-6">
            <ToolResultsPanel
              title="Transfer Passcode & QR"
              hasResults={Boolean(generatedCode)}
              emptyState={
                <div className="py-12 px-4 flex flex-col items-center justify-center text-center space-y-2.5">
                  <div className="w-11 h-11 rounded-2xl bg-[#F3F6FB] text-[#1765D8] flex items-center justify-center">
                    <QrCode className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-bold text-[#101B35]">Ready to generate share code</p>
                  <p className="text-xs text-[#64748B] max-w-sm leading-relaxed">
                    Once uploaded, a 6-digit passcode, direct link, and scannable QR code appear here for your receiving device.
                  </p>
                </div>
              }
            >
              {generatedCode &&
                (() => {
                  const currentShareLink = buildShareLink(generatedCode);
                  const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(currentShareLink)}`;

                  return (
                    <div className="space-y-4">
                      <div className="bg-[#080F35] text-white rounded-2xl p-5 text-center space-y-2">
                        <span className="text-[11px] font-bold text-blue-300 uppercase tracking-wider block">
                          Active Share Passcode
                        </span>
                        <div className="flex items-center justify-center gap-2">
                          <span className="text-3xl sm:text-4xl font-extrabold tracking-widest font-mono select-all tabular-nums">
                            {generatedCode}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyCode(generatedCode)}
                            aria-label="Copy passcode"
                            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                          >
                            {isCodeCopied ? (
                              <Check className="w-4 h-4 text-emerald-300" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider block">
                          Direct Share Link
                        </span>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            readOnly
                            value={currentShareLink}
                            onClick={(e) => (e.target as HTMLInputElement).select()}
                            className="flex-1 bg-[#F3F6FB] border border-slate-200 rounded-xl px-3 py-2 text-xs text-[#101B35] outline-none select-all truncate font-mono"
                          />
                          <button
                            type="button"
                            onClick={() => handleCopyLink(generatedCode)}
                            className="px-3.5 py-2 rounded-xl bg-[#1765D8] hover:bg-[#1456ba] text-white text-xs font-semibold shrink-0 flex items-center gap-1.5 cursor-pointer"
                          >
                            {isLinkCopied ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy Link</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="bg-[#F3F6FB] border border-slate-200 rounded-xl p-4 flex flex-col items-center text-center space-y-2.5">
                        <span className="text-[11px] font-bold text-[#101B35] uppercase tracking-wider flex items-center gap-1.5">
                          <QrCode className="w-4 h-4 text-[#1765D8]" />
                          <span>Scan QR Code</span>
                        </span>
                        <div className="p-2 border border-slate-200 rounded-xl bg-white w-[168px] h-[168px] flex items-center justify-center">
                          <img
                            src={qrApiUrl}
                            alt="Direct Share QR"
                            referrerPolicy="no-referrer"
                            className="w-36 h-36 object-contain"
                            loading="lazy"
                          />
                        </div>
                      </div>

                      <div className="flex justify-between items-center pt-2 border-t border-slate-100 text-xs text-[#64748B]">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#1765D8]" />
                          <span>
                            Expires in:{' '}
                            <strong className="text-[#101B35] tabular-nums">
                              {isConfigured ? `${timeLeft}s` : '24 Hours'}
                            </strong>
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={resetAll}
                          className="text-[#1765D8] hover:text-[#1456ba] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>New Share</span>
                        </button>
                      </div>
                    </div>
                  );
                })()}
            </ToolResultsPanel>
          </div>
        </div>
      )}

      {activeTab === 'receive' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5">
            <ToolInputPanel
              title="Retrieve Shared Content"
              description="Enter a passcode or pull from your paired device feed."
            >
              {pairedCode && (
                <div className="bg-white border border-blue-200 rounded-xl p-3.5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#101B35] font-mono">
                      Paired Channel: {pairedCode}
                    </span>
                    <label className="text-[11px] text-[#1765D8] font-semibold cursor-pointer flex items-center gap-1.5 select-none">
                      <input
                        type="checkbox"
                        checked={autoSyncPaired}
                        onChange={(e) => setAutoSyncPaired(e.target.checked)}
                        className="rounded border-slate-300 text-[#1765D8]"
                      />
                      Auto-sync (8s)
                    </label>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <button
                      type="button"
                      onClick={() => retrievePairedFeed(true)}
                      disabled={isFetching}
                      className="flex-1 bg-[#1765D8] hover:bg-[#1456ba] disabled:bg-slate-200 text-white font-semibold py-2 px-3 rounded-lg text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {isFetching ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <RefreshCw className="w-3.5 h-3.5" />
                      )}
                      <span>Sync Paired Feed</span>
                    </button>

                    <button
                      type="button"
                      onClick={removeDevicePairing}
                      className="bg-[#F3F6FB] hover:bg-red-50 border border-slate-200 text-[#64748B] hover:text-red-600 font-semibold py-2 px-3 rounded-lg text-xs cursor-pointer"
                    >
                      Unpair
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="receive-code" className="block text-xs font-bold text-[#101B35]">
                  Transfer Code
                </label>
                <input
                  id="receive-code"
                  type="text"
                  value={receiveCode}
                  onChange={(e) => setReceiveCode(e.target.value.trim())}
                  placeholder="e.g. 569102"
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-center text-lg font-extrabold tracking-widest font-mono text-[#101B35] placeholder:text-slate-300 focus:outline-none focus:border-[#1765D8] focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <button
                type="button"
                onClick={handleReceive}
                disabled={isFetching || receiveCode.trim().length === 0}
                className="w-full bg-[#1765D8] hover:bg-[#1456ba] disabled:bg-slate-200 text-white disabled:text-slate-400 font-bold py-3 px-4 rounded-xl text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {isFetching ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Retrieving...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Retrieve Content</span>
                  </>
                )}
              </button>
            </ToolInputPanel>
          </div>

          <div className="lg:col-span-7">
            <ToolResultsPanel
              title="Received Payload"
              hasResults={Boolean(fetchedData)}
              emptyState={
                <div className="py-12 px-4 flex flex-col items-center justify-center text-center space-y-2.5">
                  <div className="w-11 h-11 rounded-2xl bg-[#F3F6FB] text-[#1765D8] flex items-center justify-center">
                    <Download className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-bold text-[#101B35]">No payload retrieved yet</p>
                  <p className="text-xs text-[#64748B] max-w-sm leading-relaxed">
                    Enter a transfer passcode on the left or open a direct QR link to inspect and download shared text or files.
                  </p>
                </div>
              }
              actions={
                fetchedData?.type === 'text' ? (
                  <ResultActions
                    hasResults={Boolean(fetchedData.text_content)}
                    getCopyText={() => fetchedData.text_content || ''}
                    shareTitle="P2P Shared Text — ToolsList.site"
                    getShareText={() =>
                      formatShareBlock('Received P2P Text Snippet', [
                        { label: 'Channel ID', value: fetchedData.id },
                        { label: 'Content', value: fetchedData.text_content || '' },
                      ])
                    }
                    exports={[
                      {
                        format: 'txt',
                        label: 'Download TXT',
                        filename: buildDatedFilename('p2p-received-text', 'txt'),
                        getContent: () => fetchedData.text_content || '',
                      },
                    ]}
                    onClear={resetAll}
                    clearLabel="Clear"
                  />
                ) : fetchedData?.type === 'file' ? (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <a
                      href={fetchedData.file_url}
                      download={fetchedData.file_name || 'downloaded_file'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#1765D8] hover:bg-[#1456ba] text-white text-xs font-semibold transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Received File</span>
                    </a>
                    <button
                      type="button"
                      onClick={resetAll}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-red-200 hover:bg-red-50 text-[#64748B] hover:text-red-600 text-xs font-semibold cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Clear</span>
                    </button>
                  </div>
                ) : undefined
              }
            >
              {fetchedData &&
                (fetchedData.type === 'text' ? (
                  <div className="bg-[#F3F6FB] border border-slate-200 rounded-xl p-4 max-h-60 overflow-y-auto select-all text-xs font-mono text-[#101B35] whitespace-pre-wrap break-words leading-relaxed">
                    {fetchedData.text_content}
                  </div>
                ) : (
                  <div className="bg-[#F3F6FB] border border-slate-200 rounded-xl p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#1765D8] shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#101B35] truncate">
                        {fetchedData.file_name || 'shared_document.bin'}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        {formatBytes(fetchedData.file_size || 0)}
                      </p>
                    </div>
                  </div>
                ))}
            </ToolResultsPanel>
          </div>
        </div>
      )}

      {activeTab === 'pair' && (
        <div className="space-y-5">
          <div className="bg-[#F3F6FB] border border-slate-200/80 rounded-xl p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-[#101B35]">
              <Wifi className="w-4 h-4 text-[#1765D8]" />
              <h3 className="text-xs font-extrabold uppercase tracking-wider">
                Device Fast-Pairing Link
              </h3>
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Link two devices (for example, phone and desktop) so they share a persistent transfer slot without generating new codes each time.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="w-9 h-9 rounded-xl bg-[#F3F6FB] flex items-center justify-center text-[#1765D8]">
                  <Laptop className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#101B35]">
                  Device A: Host Pair Key
                </h4>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Generate a pairing token on this device and scan or enter it on your companion device.
                </p>
              </div>

              {generatedPairKey ? (
                <div className="bg-[#F3F6FB] p-4 rounded-xl border border-slate-200 text-center space-y-3">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider font-bold text-[#1765D8] block mb-0.5">
                      Pairing Secret
                    </span>
                    <div className="font-mono text-2xl font-extrabold text-[#101B35] tracking-wider tabular-nums">
                      {generatedPairKey}
                    </div>
                  </div>

                  <div className="flex items-center justify-center">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(`${window.location.origin}${window.location.pathname}?pair=${generatedPairKey}`)}`}
                      alt="Pairing QR Link"
                      referrerPolicy="no-referrer"
                      className="w-28 h-28 border border-slate-200 rounded-lg bg-white p-1"
                      loading="lazy"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopyPairingCode(generatedPairKey)}
                    className="w-full py-2 rounded-xl text-xs font-bold text-white bg-[#1765D8] hover:bg-[#1456ba] transition-colors cursor-pointer"
                  >
                    {isPairingCopied ? 'Copied Token' : 'Copy Pairing Token'}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={startDevicePairing}
                  disabled={isGeneratingPairKey}
                  className="w-full bg-[#1765D8] hover:bg-[#1456ba] text-white font-bold py-2.5 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  {isGeneratingPairKey && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Generate Pairing Code</span>
                </button>
              )}
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="w-9 h-9 rounded-xl bg-[#F3F6FB] flex items-center justify-center text-[#A020F0]">
                  <Smartphone className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#101B35]">
                  Device B: Link to Host
                </h4>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Enter the pairing key shown on your host device to connect both screens.
                </p>
              </div>

              <div className="space-y-3">
                <input
                  type="text"
                  value={pairingInput}
                  onChange={(e) => setPairingInput(e.target.value.trim())}
                  placeholder="Enter Host Key (e.g. 892015)"
                  className="w-full bg-[#F3F6FB] border border-slate-200 rounded-xl px-3.5 py-2.5 text-center text-sm font-bold tracking-widest font-mono text-[#101B35] placeholder:text-slate-300 focus:outline-none focus:border-[#1765D8]"
                />

                <button
                  type="button"
                  onClick={submitDevicePairing}
                  disabled={pairingInput.trim().length === 0}
                  className="w-full bg-[#080F35] hover:bg-[#101B35] disabled:bg-slate-200 text-white disabled:text-slate-400 font-bold py-2.5 rounded-xl text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Link Devices Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Status & Error Banners */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-3.5 flex items-start gap-2.5 text-xs font-semibold overflow-hidden"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            <span className="flex-1 leading-relaxed">{error}</span>
          </motion.div>
        )}

        {success && !error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl p-3.5 flex items-start gap-2.5 text-xs font-semibold overflow-hidden"
          >
            <Check className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
            <span className="flex-1 leading-relaxed">{success}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
