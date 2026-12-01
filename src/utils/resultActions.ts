/**
 * Universal Export, Share, and Copy utilities for ToolsList.site.
 * All operations execute strictly locally in the browser.
 */

export type ExportFormat = 'txt' | 'csv' | 'json';

export function buildDatedFilename(prefix: string, ext: ExportFormat): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const safePrefix = prefix
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${safePrefix}-${yyyy}-${mm}-${dd}.${ext}`;
}

export function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function toCsvContent(
  headers: string[],
  rows: (string | number | boolean | null | undefined)[][]
): string {
  const headerLine = headers.map((h) => escapeCsvCell(h)).join(',');
  const dataLines = rows.map((row) => row.map((cell) => escapeCsvCell(cell)).join(','));
  return [headerLine, ...dataLines].join('\r\n');
}

export function toJsonContent(data: unknown): string {
  return JSON.stringify(data, null, 2);
}

export function formatShareBlock(title: string, rows: { label: string; value: string }[]): string {
  const divider = '-'.repeat(Math.max(22, Math.min(40, title.length)));
  const body = rows.map((r) => `${r.label}: ${r.value}`).join('\n');
  return `${title}\n${divider}\n${body}\n${divider}\nCalculated using ToolsList.site`;
}

export interface DownloadResult {
  ok: boolean;
  filename?: string;
  error?: string;
}

export function downloadResultFile(options: {
  content: string;
  filename: string;
  format: ExportFormat;
}): DownloadResult {
  const { content, filename, format } = options;

  if (!content || !content.trim()) {
    return { ok: false, error: 'Cannot download empty results.' };
  }

  let mimeType = 'text/plain;charset=utf-8';
  let payload = content;

  if (format === 'csv') {
    mimeType = 'text/csv;charset=utf-8';
    // Prepend UTF-8 BOM for Excel & Google Sheets compatibility
    if (!payload.startsWith('\uFEFF')) {
      payload = `\uFEFF${payload}`;
    }
  } else if (format === 'json') {
    mimeType = 'application/json;charset=utf-8';
    // Validate JSON before downloading
    try {
      JSON.parse(content);
    } catch {
      return { ok: false, error: 'Generated JSON content is invalid.' };
    }
  }

  try {
    const blob = new Blob([payload], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    // Delay revoke slightly for Safari/iOS compatibility
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return { ok: true, filename };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'File download failed in this browser.',
    };
  }
}

export interface CopyResult {
  ok: boolean;
  method?: 'clipboard' | 'execCommand';
  error?: string;
}

export async function copyTextToClipboard(text: string): Promise<CopyResult> {
  if (!text || !text.trim()) {
    return { ok: false, error: 'Nothing to copy — results are empty.' };
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return { ok: true, method: 'clipboard' };
    } catch {
      // Fall through to execCommand fallback
    }
  }

  if (typeof document !== 'undefined') {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);

    try {
      textarea.focus();
      textarea.select();
      textarea.setSelectionRange(0, text.length);
      const copied = document.execCommand('copy');
      if (copied) {
        return { ok: true, method: 'execCommand' };
      }
    } catch {
      // Handled below
    } finally {
      document.body.removeChild(textarea);
    }
  }

  return {
    ok: false,
    error: 'Clipboard access was blocked. Please copy the result manually.',
  };
}

export interface ShareResult {
  ok: boolean;
  outcome: 'shared' | 'copied' | 'cancelled' | 'manual-required';
  error?: string;
}

export async function shareFormattedResult(options: {
  title: string;
  text: string;
}): Promise<ShareResult> {
  const { title, text } = options;

  if (!text || !text.trim()) {
    return {
      ok: false,
      outcome: 'manual-required',
      error: 'Cannot share empty results.',
    };
  }

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text });
      return { ok: true, outcome: 'shared' };
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return { ok: false, outcome: 'cancelled' };
      }
      // Fall through to clipboard fallback if native share fails (e.g., desktop permission restriction)
    }
  }

  const copyRes = await copyTextToClipboard(text);
  if (copyRes.ok) {
    return { ok: true, outcome: 'copied' };
  }

  return {
    ok: false,
    outcome: 'manual-required',
    error: 'Native sharing and clipboard access are unavailable. Copy the text below manually.',
  };
}
