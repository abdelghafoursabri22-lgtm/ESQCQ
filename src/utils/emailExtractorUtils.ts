/**
 * Pure client-side email extraction utilities for TollsList.site Email Extractor.
 * All processing runs locally in browser memory.
 */

const NON_EMAIL_ASSET_EXTENSIONS = new Set([
  'png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'avif', 'ico', 'bmp', 'tiff', 'tif',
  'css', 'scss', 'sass', 'less', 'js', 'jsx', 'ts', 'tsx', 'mjs', 'cjs',
  'json', 'xml', 'yaml', 'yml', 'map', 'wasm',
  'woff', 'woff2', 'ttf', 'eot', 'otf',
  'mp3', 'mp4', 'wav', 'webm', 'ogg', 'avi', 'mkv', 'flv',
  'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx',
  'exe', 'dmg', 'pkg', 'deb', 'rpm', 'apk', 'ipa',
  'bak', 'tmp', 'log', 'lock', 'env',
]);

// Common URL percent-encoded delimiters that may appear immediately before an email in a URL
const URL_ENCODED_DELIMITERS = new Set([
  '20', '09', '0a', '0d', '22', '27', '28', '29', '2c', '3a', '3b', '3c', '3e', '3d', '3f', '5b', '5d',
]);

// Matches Unicode letters/digits plus standard unquoted email local-part punctuation
// followed by '@' and a multi-label domain (supporting ASCII, punycode, and IDNs).
const CANDIDATE_EMAIL_REGEX =
  /[\p{L}\p{N}_+~-]+(?:\.[\p{L}\p{N}_+~-]+)*@(?:[\p{L}\p{N}](?:[\p{L}\p{N}-]{0,61}[\p{L}\p{N}])?\.)+(?:xn--[a-zA-Z0-9]{2,60}|[\p{L}]{2,24})/giu;

const DOMAIN_LABEL_REGEX = /^[\p{L}\p{N}](?:[\p{L}\p{N}-]{0,61}[\p{L}\p{N}])?$/u;
const TLD_REGEX = /^(?:xn--[a-zA-Z0-9]{2,60}|[\p{L}]{2,24})$/u;
const LOCAL_CHAR_OR_DOT_AT = /^[\p{L}\p{N}._+~@-]$/u;
const TRAILING_TOKEN_CHAR = /^[\p{L}\p{N}_@-]$/u;
const DOMAIN_CONT_CHAR = /^[\p{L}\p{N}.-]$/u;

export function isValidEmailAddress(candidate: string): boolean {
  if (!candidate || candidate.length > 320) return false;

  const atIndex = candidate.indexOf('@');
  if (atIndex <= 0 || atIndex !== candidate.lastIndexOf('@')) return false;

  const localPart = candidate.slice(0, atIndex);
  const domainPart = candidate.slice(atIndex + 1);

  if (localPart.length === 0 || localPart.length > 64) return false;
  if (localPart.startsWith('.') || localPart.endsWith('.') || localPart.includes('..')) {
    return false;
  }

  if (domainPart.length === 0 || domainPart.length > 253 || !domainPart.includes('.')) {
    return false;
  }
  if (domainPart.startsWith('.') || domainPart.endsWith('.') || domainPart.includes('..')) {
    return false;
  }

  const labels = domainPart.split('.');
  if (labels.length < 2) return false;

  for (const label of labels) {
    if (!DOMAIN_LABEL_REGEX.test(label)) {
      return false;
    }
  }

  const tld = labels[labels.length - 1];
  if (!TLD_REGEX.test(tld)) {
    return false;
  }

  if (NON_EMAIL_ASSET_EXTENSIONS.has(tld.toLowerCase())) {
    return false;
  }

  return true;
}

export interface EmailExtractionResult {
  emails: string[];
  totalFound: number;
  uniqueCount: number;
  duplicatesRemoved: number;
}

/**
 * Extracts valid email addresses from arbitrary text, URLs, HTML snippets,
 * and copied web content while removing duplicates and preserving first-appearance order.
 */
export function extractEmailsFromText(text: string): EmailExtractionResult {
  if (!text || !text.trim()) {
    return {
      emails: [],
      totalFound: 0,
      uniqueCount: 0,
      duplicatesRemoved: 0,
    };
  }

  const uniqueEmails: string[] = [];
  const seen = new Set<string>();
  let totalFound = 0;

  CANDIDATE_EMAIL_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = CANDIDATE_EMAIL_REGEX.exec(text)) !== null) {
    let raw = match[0];
    const matchIndex = match.index;
    const matchEnd = matchIndex + raw.length;
    const prevChar = matchIndex > 0 ? text[matchIndex - 1] : '';
    const nextChar = matchEnd < text.length ? text[matchEnd] : '';

    // Handle URL-encoded delimiters right before the match (e.g. "...?text=%20alice@example.com")
    if (prevChar === '%' && raw.length > 2) {
      const prefixHex = raw.slice(0, 2).toLowerCase();
      if (URL_ENCODED_DELIMITERS.has(prefixHex)) {
        raw = raw.slice(2);
      }
    } else if (prevChar && LOCAL_CHAR_OR_DOT_AT.test(prevChar)) {
      // Reject malformed/partial matches like ".user@example.com", "a..b@example.com", or "a@b@example.com"
      continue;
    }

    // Reject partial matches truncated before invalid domain endings (e.g. "user@site.com.123" or "user@site.com@other")
    if (nextChar && TRAILING_TOKEN_CHAR.test(nextChar)) {
      continue;
    }
    if (nextChar === '.' && matchEnd + 1 < text.length && DOMAIN_CONT_CHAR.test(text[matchEnd + 1])) {
      continue;
    }

    if (!isValidEmailAddress(raw)) {
      continue;
    }

    totalFound++;
    const normalizedKey = raw.toLowerCase();
    if (!seen.has(normalizedKey)) {
      seen.add(normalizedKey);
      uniqueEmails.push(raw);
    }
  }

  return {
    emails: uniqueEmails,
    totalFound,
    uniqueCount: uniqueEmails.length,
    duplicatesRemoved: Math.max(0, totalFound - uniqueEmails.length),
  };
}
