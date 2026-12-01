/**
 * Pure client-side domain and text processing utilities for Domain & Text Toolkit.
 */

const MULTI_PART_TLDS = new Set([
  'co.uk', 'org.uk', 'ac.uk', 'gov.uk', 'me.uk', 'net.uk',
  'com.au', 'net.au', 'org.au', 'edu.au', 'gov.au',
  'co.nz', 'org.nz', 'net.nz',
  'co.jp', 'ne.jp', 'or.jp', 'ac.jp',
  'com.br', 'org.br', 'net.br',
  'com.mx', 'org.mx',
  'co.za', 'org.za',
  'co.in', 'net.in', 'org.in',
  'com.cn', 'net.cn', 'org.cn',
  'co.ma', 'net.ma', 'org.ma', 'ac.ma',
  'com.sg', 'com.hk', 'com.tr', 'com.sa', 'com.eg',
  'com.ar', 'co.kr', 'com.tw', 'com.ua', 'co.il',
  'com.pl', 'com.pk', 'com.ng', 'co.ke', 'com.co',
  'com.pe', 'com.ve', 'com.my', 'com.ph', 'com.vn',
  'co.th', 'co.id',
]);

const COMMON_ABBREVIATIONS = new Set([
  'e.g', 'i.e', 'a.m', 'p.m', 'vs', 'etc', 'u.s', 'u.k',
]);

export function isValidDomain(domain: string): boolean {
  if (!domain || domain.length > 253 || !domain.includes('.')) return false;
  if (domain.startsWith('.') || domain.endsWith('.')) return false;
  if (COMMON_ABBREVIATIONS.has(domain.toLowerCase())) return false;

  const labels = domain.split('.');
  if (labels.length < 2) return false;

  const labelRegex = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;
  for (const label of labels) {
    if (!labelRegex.test(label)) return false;
  }

  const tld = labels[labels.length - 1];
  // Must be alphabetic (2-24 chars) or punycode xn--...
  if (!/^(?:[a-z]{2,24}|xn--[a-z0-9]{2,})$/i.test(tld)) {
    return false;
  }

  return true;
}

export function toRootDomain(domain: string): string {
  const clean = domain.toLowerCase().replace(/^www\./, '');
  const parts = clean.split('.');
  if (parts.length <= 2) return clean;

  const lastTwo = parts.slice(-2).join('.');
  if (MULTI_PART_TLDS.has(lastTwo) && parts.length >= 3) {
    return parts.slice(-3).join('.');
  }
  return lastTwo;
}

export function extractHostnameFromUrl(rawUrl: string): string | null {
  try {
    const url = new URL(rawUrl);
    return url.hostname.toLowerCase();
  } catch {
    return null;
  }
}

export function normalizeDomainEntry(
  rawLine: string,
  options: { stripWww: boolean; rootOnly: boolean; includeEmailDomains: boolean }
): { domain: string | null; reason?: 'empty' | 'malformed' | 'email-skipped' } {
  const trimmed = rawLine.trim().replace(/^["'<\[\(]+|["'>\]\),;]+$/g, '').trim();
  if (!trimmed) {
    return { domain: null, reason: 'empty' };
  }

  // Handle pure email lines (e.g., user@example.com)
  if (trimmed.includes('@') && !/^https?:\/\//i.test(trimmed)) {
    if (!options.includeEmailDomains) {
      return { domain: null, reason: 'email-skipped' };
    }
    const atParts = trimmed.split('@');
    if (atParts.length !== 2 || !atParts[1]) {
      return { domain: null, reason: 'malformed' };
    }
    let host = atParts[1].toLowerCase().trim();
    if (options.stripWww) host = host.replace(/^www\./, '');
    if (options.rootOnly) host = toRootDomain(host);
    return isValidDomain(host) ? { domain: host } : { domain: null, reason: 'malformed' };
  }

  // Reject lines with internal whitespace
  if (/\s/.test(trimmed)) {
    return { domain: null, reason: 'malformed' };
  }

  let candidate = trimmed;
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  let host: string | null = null;
  try {
    const parsed = new URL(candidate);
    host = parsed.hostname.toLowerCase();
  } catch {
    host = null;
  }

  if (!host) {
    return { domain: null, reason: 'malformed' };
  }

  // Strip trailing dot if present
  host = host.replace(/\.$/, '');
  if (options.stripWww) {
    host = host.replace(/^www\./, '');
  }
  if (options.rootOnly) {
    host = toRootDomain(host);
  }

  if (!isValidDomain(host)) {
    return { domain: null, reason: 'malformed' };
  }

  return { domain: host };
}

export type ExtractionFilter = 'domains' | 'urls' | 'emails' | 'all';

export interface ExtractionResult {
  items: string[];
  counts: {
    domains: number;
    urls: number;
    emails: number;
    total: number;
  };
  duplicatesRemoved: number;
}

export function extractFromText(
  text: string,
  filter: ExtractionFilter,
  options: {
    deduplicate: boolean;
    sortAz: boolean;
    stripWww: boolean;
    rootOnly: boolean;
    includeEmailDomains: boolean;
  }
): ExtractionResult {
  if (!text.trim()) {
    return {
      items: [],
      counts: { domains: 0, urls: 0, emails: 0, total: 0 },
      duplicatesRemoved: 0,
    };
  }

  // 1. Emails
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,24}/gi;
  const emailMatches: { value: string; index: number }[] = [];
  let match: RegExpExecArray | null;
  while ((match = emailRegex.exec(text)) !== null) {
    const email = match[0].toLowerCase();
    const domainPart = email.split('@')[1];
    if (domainPart && isValidDomain(domainPart)) {
      emailMatches.push({ value: match[0], index: match.index });
    }
  }

  // 2. URLs
  const urlRegex = /https?:\/\/[^\s<>"'`]+/gi;
  const urlMatches: { value: string; index: number }[] = [];
  while ((match = urlRegex.exec(text)) !== null) {
    // Strip trailing sentence punctuation like . , ; ) ] ! ?
    const cleanedUrl = match[0].replace(/[.,;!?\])'"]+$/, '');
    const host = extractHostnameFromUrl(cleanedUrl);
    if (host && isValidDomain(host)) {
      urlMatches.push({ value: cleanedUrl, index: match.index });
    }
  }

  // 3. Domains (from URLs + standalone in text + optionally email domains)
  const domainMatches: { value: string; index: number }[] = [];

  for (const u of urlMatches) {
    let host = extractHostnameFromUrl(u.value);
    if (host) {
      if (options.stripWww) host = host.replace(/^www\./, '');
      if (options.rootOnly) host = toRootDomain(host);
      if (isValidDomain(host)) {
        domainMatches.push({ value: host, index: u.index });
      }
    }
  }

  if (options.includeEmailDomains) {
    for (const e of emailMatches) {
      let host = e.value.split('@')[1]?.toLowerCase() || '';
      if (options.stripWww) host = host.replace(/^www\./, '');
      if (options.rootOnly) host = toRootDomain(host);
      if (isValidDomain(host)) {
        domainMatches.push({ value: host, index: e.index });
      }
    }
  }

  const domainRegex = /\b(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+(?:[a-zA-Z]{2,24}|xn--[a-zA-Z0-9]{2,})\b/gi;
  while ((match = domainRegex.exec(text)) !== null) {
    const raw = match[0];
    const idx = match.index;
    const isEmailDomain = idx > 0 && text[idx - 1] === '@';
    const isInsideUrl = urlMatches.some(
      (u) => idx >= u.index && idx + raw.length <= u.index + u.value.length
    );
    const isInsideEmail = emailMatches.some(
      (e) => idx >= e.index && idx + raw.length <= e.index + e.value.length
    );

    if (!isEmailDomain && !isInsideUrl && !isInsideEmail) {
      let host = raw.toLowerCase();
      if (options.stripWww) host = host.replace(/^www\./, '');
      if (options.rootOnly) host = toRootDomain(host);
      if (isValidDomain(host)) {
        domainMatches.push({ value: host, index: idx });
      }
    }
  }

  const dedupeList = (arr: { value: string; index: number }[]) => {
    const seen = new Set<string>();
    const res: { value: string; index: number }[] = [];
    for (const item of arr) {
      const key = item.value.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        res.push(item);
      }
    }
    return res;
  };

  const uniqueDomains = dedupeList(domainMatches);
  const uniqueUrls = dedupeList(urlMatches);
  const uniqueEmails = dedupeList(emailMatches);

  let selected: { value: string; index: number }[] = [];
  if (filter === 'domains') selected = [...domainMatches];
  else if (filter === 'urls') selected = [...urlMatches];
  else if (filter === 'emails') selected = [...emailMatches];
  else selected = [...domainMatches, ...urlMatches, ...emailMatches];

  selected.sort((a, b) => a.index - b.index);

  let duplicatesRemoved = 0;
  let finalValues: string[];

  if (options.deduplicate) {
    const seen = new Set<string>();
    finalValues = [];
    for (const item of selected) {
      const key = item.value.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        finalValues.push(item.value);
      } else {
        duplicatesRemoved++;
      }
    }
  } else {
    finalValues = selected.map((item) => item.value);
  }

  if (options.sortAz) {
    finalValues.sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
  }

  return {
    items: finalValues,
    counts: {
      domains: uniqueDomains.length,
      urls: uniqueUrls.length,
      emails: uniqueEmails.length,
      total: finalValues.length,
    },
    duplicatesRemoved,
  };
}

export interface DomainCleanResult {
  output: string;
  validCount: number;
  malformedEntries: string[];
  duplicatesRemoved: number;
}

export function cleanDomainList(
  text: string,
  options: {
    stripWww: boolean;
    rootOnly: boolean;
    deduplicate: boolean;
    sortOrder: 'none' | 'az' | 'za';
    addProtocol: 'none' | 'https' | 'http';
    outputFormat: 'lines' | 'csv' | 'json' | 'markdown';
    includeEmailDomains: boolean;
  }
): DomainCleanResult {
  const lines = text.split(/\r?\n/);
  const validList: string[] = [];
  const malformedEntries: string[] = [];
  const seen = new Set<string>();
  let duplicatesRemoved = 0;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const { domain } = normalizeDomainEntry(trimmed, {
      stripWww: options.stripWww,
      rootOnly: options.rootOnly,
      includeEmailDomains: options.includeEmailDomains,
    });

    if (!domain) {
      malformedEntries.push(trimmed);
      continue;
    }

    if (options.deduplicate) {
      if (seen.has(domain)) {
        duplicatesRemoved++;
        continue;
      }
      seen.add(domain);
    }

    validList.push(domain);
  }

  if (options.sortOrder === 'az') {
    validList.sort((a, b) => a.localeCompare(b));
  } else if (options.sortOrder === 'za') {
    validList.sort((a, b) => b.localeCompare(a));
  }

  const withProtocol = validList.map((d) => {
    if (options.addProtocol === 'https') return `https://${d}`;
    if (options.addProtocol === 'http') return `http://${d}`;
    return d;
  });

  let output = '';
  if (withProtocol.length > 0) {
    if (options.outputFormat === 'lines') {
      output = withProtocol.join('\n');
    } else if (options.outputFormat === 'csv') {
      output = withProtocol.join(', ');
    } else if (options.outputFormat === 'json') {
      output = JSON.stringify(withProtocol, null, 2);
    } else if (options.outputFormat === 'markdown') {
      output = validList.map((d) => `- [${d}](https://${d})`).join('\n');
    }
  }

  return {
    output,
    validCount: withProtocol.length,
    malformedEntries,
    duplicatesRemoved,
  };
}

export type LineOperation =
  | 'dedupe-ci'
  | 'dedupe-cs'
  | 'sort-az'
  | 'sort-za'
  | 'sort-len-asc'
  | 'sort-len-desc'
  | 'reverse'
  | 'trim'
  | 'remove-empty'
  | 'filter-include'
  | 'filter-exclude'
  | 'add-prefix-suffix';

export function processLines(
  text: string,
  operation: LineOperation,
  params?: { keyword?: string; prefix?: string; suffix?: string; caseSensitive?: boolean }
): { output: string; stats: string; error?: string } {
  const lines = text.split(/\r?\n/);

  switch (operation) {
    case 'dedupe-ci': {
      const seen = new Set<string>();
      const out: string[] = [];
      let removed = 0;
      for (const l of lines) {
        const key = l.trim().toLowerCase();
        if (!key) {
          out.push(l);
          continue;
        }
        if (!seen.has(key)) {
          seen.add(key);
          out.push(l);
        } else {
          removed++;
        }
      }
      return { output: out.join('\n'), stats: `Removed ${removed} duplicate line(s) (case-insensitive).` };
    }
    case 'dedupe-cs': {
      const seen = new Set<string>();
      const out: string[] = [];
      let removed = 0;
      for (const l of lines) {
        if (l === '') {
          out.push(l);
          continue;
        }
        if (!seen.has(l)) {
          seen.add(l);
          out.push(l);
        } else {
          removed++;
        }
      }
      return { output: out.join('\n'), stats: `Removed ${removed} exact duplicate line(s).` };
    }
    case 'sort-az': {
      const sorted = [...lines].sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));
      return { output: sorted.join('\n'), stats: `Sorted ${sorted.length} line(s) A → Z.` };
    }
    case 'sort-za': {
      const sorted = [...lines].sort((a, b) => b.localeCompare(a, undefined, { numeric: true, sensitivity: 'base' }));
      return { output: sorted.join('\n'), stats: `Sorted ${sorted.length} line(s) Z → A.` };
    }
    case 'sort-len-asc': {
      const sorted = [...lines].sort((a, b) => a.length - b.length);
      return { output: sorted.join('\n'), stats: `Sorted ${sorted.length} line(s) by length (shortest first).` };
    }
    case 'sort-len-desc': {
      const sorted = [...lines].sort((a, b) => b.length - a.length);
      return { output: sorted.join('\n'), stats: `Sorted ${sorted.length} line(s) by length (longest first).` };
    }
    case 'reverse': {
      const rev = [...lines].reverse();
      return { output: rev.join('\n'), stats: `Reversed order of ${rev.length} line(s).` };
    }
    case 'trim': {
      const trimmed = lines.map((l) => l.trim());
      return { output: trimmed.join('\n'), stats: `Trimmed leading/trailing whitespace on ${trimmed.length} line(s).` };
    }
    case 'remove-empty': {
      const nonEmpty = lines.filter((l) => l.trim().length > 0);
      const removed = lines.length - nonEmpty.length;
      return { output: nonEmpty.join('\n'), stats: `Removed ${removed} empty line(s).` };
    }
    case 'filter-include': {
      const kw = params?.keyword ?? '';
      if (!kw) return { output: text, stats: '', error: 'Enter a filter keyword first.' };
      const cs = params?.caseSensitive ?? false;
      const needle = cs ? kw : kw.toLowerCase();
      const matched = lines.filter((l) => (cs ? l : l.toLowerCase()).includes(needle));
      return { output: matched.join('\n'), stats: `Kept ${matched.length} line(s) containing "${kw}".` };
    }
    case 'filter-exclude': {
      const kw = params?.keyword ?? '';
      if (!kw) return { output: text, stats: '', error: 'Enter a filter keyword first.' };
      const cs = params?.caseSensitive ?? false;
      const needle = cs ? kw : kw.toLowerCase();
      const matched = lines.filter((l) => !(cs ? l : l.toLowerCase()).includes(needle));
      return { output: matched.join('\n'), stats: `Kept ${matched.length} line(s) excluding "${kw}".` };
    }
    case 'add-prefix-suffix': {
      const prefix = params?.prefix ?? '';
      const suffix = params?.suffix ?? '';
      if (!prefix && !suffix) {
        return { output: text, stats: '', error: 'Enter a prefix or suffix to apply.' };
      }
      const updated = lines.map((l) => (l.trim() ? `${prefix}${l}${suffix}` : l));
      return { output: updated.join('\n'), stats: `Applied prefix/suffix to non-empty lines.` };
    }
  }
}

export function findAndReplaceText(
  text: string,
  params: {
    find: string;
    replace: string;
    caseSensitive: boolean;
    wholeWord: boolean;
    useRegex?: boolean;
    replaceAll?: boolean;
  }
): { output: string; count: number; error?: string } {
  if (!params.find) {
    return { output: text, count: 0, error: 'Please enter text to find.' };
  }

  let pattern = params.find;
  if (!params.useRegex) {
    pattern = pattern.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
  }
  if (params.wholeWord) {
    pattern = `\\b(?:${pattern})\\b`;
  }

  const shouldReplaceAll = params.replaceAll !== false;
  const flags = `${shouldReplaceAll ? 'g' : ''}${params.caseSensitive ? '' : 'i'}`;
  try {
    const regex = new RegExp(pattern, flags);
    let count = 0;
    const output = text.replace(regex, (...args) => {
      const fullMatch = args[0];
      if (fullMatch === '' && params.useRegex) {
        return fullMatch;
      }
      count++;
      return params.replace;
    });
    return { output, count };
  } catch (err) {
    return {
      output: text,
      count: 0,
      error: err instanceof Error ? `Invalid search pattern: ${err.message}` : 'Invalid search pattern.',
    };
  }
}

export interface AddHttpsResult {
  output: string;
  processedCount: number;
  addedCount: number;
  preservedCount: number;
  duplicatesRemoved: number;
  invalidLines: string[];
}

export function addHttpsToDomains(
  text: string,
  options: {
    removeDuplicates: boolean;
    preserveExistingProtocols?: boolean;
  }
): AddHttpsResult {
  const preserveProtocols = options.preserveExistingProtocols !== false;
  const lines = text.split(/\r?\n/);
  const results: string[] = [];
  const seen = new Set<string>();
  const invalidLines: string[] = [];
  let addedCount = 0;
  let preservedCount = 0;
  let duplicatesRemoved = 0;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    // Reject entries containing internal whitespace
    if (/\s/.test(trimmed)) {
      invalidLines.push(trimmed);
      continue;
    }

    const hasHttpProtocol = /^https?:\/\//i.test(trimmed);
    const hasOtherScheme = !hasHttpProtocol && /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed);

    if (hasOtherScheme || (!hasHttpProtocol && trimmed.includes('@'))) {
      invalidLines.push(trimmed);
      continue;
    }

    let finalEntry = '';
    let candidateForValidation = '';

    if (hasHttpProtocol) {
      if (preserveProtocols) {
        finalEntry = trimmed;
      } else {
        finalEntry = trimmed.replace(/^http:\/\//i, 'https://');
      }
      candidateForValidation = finalEntry;
    } else {
      const withoutLeadingSlashes = trimmed.replace(/^\/+/, '');
      finalEntry = `https://${withoutLeadingSlashes}`;
      candidateForValidation = finalEntry;
    }

    let isValid = false;
    try {
      const parsed = new URL(candidateForValidation);
      const host = parsed.hostname.replace(/\.$/, '');
      isValid = isValidDomain(host);
    } catch {
      isValid = false;
    }

    if (!isValid) {
      invalidLines.push(trimmed);
      continue;
    }

    if (options.removeDuplicates) {
      const dedupeKey = finalEntry.toLowerCase();
      if (seen.has(dedupeKey)) {
        duplicatesRemoved++;
        continue;
      }
      seen.add(dedupeKey);
    }

    if (hasHttpProtocol) {
      preservedCount++;
    } else {
      addedCount++;
    }
    results.push(finalEntry);
  }

  return {
    output: results.join('\n'),
    processedCount: results.length,
    addedCount,
    preservedCount,
    duplicatesRemoved,
    invalidLines,
  };
}

export type TextTransformAction =
  | 'upper'
  | 'lower'
  | 'title'
  | 'sentence'
  | 'snake'
  | 'kebab'
  | 'clean-spaces'
  | 'strip-html'
  | 'number-lines';

export function transformText(
  text: string,
  action: TextTransformAction
): { output: string; stats: string } {
  switch (action) {
    case 'upper':
      return { output: text.toUpperCase(), stats: 'Converted text to UPPERCASE.' };
    case 'lower':
      return { output: text.toLowerCase(), stats: 'Converted text to lowercase.' };
    case 'title':
      return {
        output: text.replace(/\b([a-zA-Z])([a-zA-Z']*)/g, (_, first, rest) => first.toUpperCase() + rest.toLowerCase()),
        stats: 'Converted text to Title Case.',
      };
    case 'sentence':
      return {
        output: text
          .toLowerCase()
          .replace(/(^\s*[a-z]|[.!?]\s+[a-z]|\n\s*[a-z])/g, (m) => m.toUpperCase()),
        stats: 'Converted text to Sentence case.',
      };
    case 'snake':
      return {
        output: text
          .split(/\r?\n/)
          .map((line) =>
            line
              .trim()
              .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
              .replace(/[^a-zA-Z0-9]+/g, '_')
              .replace(/^_+|_+$/g, '')
              .toLowerCase()
          )
          .join('\n'),
        stats: 'Converted lines to snake_case.',
      };
    case 'kebab':
      return {
        output: text
          .split(/\r?\n/)
          .map((line) =>
            line
              .trim()
              .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
              .replace(/[^a-zA-Z0-9]+/g, '-')
              .replace(/^-+|-+$/g, '')
              .toLowerCase()
          )
          .join('\n'),
        stats: 'Converted lines to kebab-case.',
      };
    case 'clean-spaces':
      return {
        output: text
          .split(/\r?\n/)
          .map((line) => line.replace(/[ \t]+/g, ' ').trim())
          .join('\n')
          .replace(/\n{3,}/g, '\n\n'),
        stats: 'Collapsed redundant spaces and blank lines.',
      };
    case 'strip-html':
      return {
        output: text.replace(/<[^>]*>/g, ''),
        stats: 'Stripped HTML/XML tags from text.',
      };
    case 'number-lines': {
      const lines = text.split(/\r?\n/);
      const padWidth = String(lines.length).length;
      return {
        output: lines.map((l, i) => `${String(i + 1).padStart(padWidth, ' ')}. ${l}`).join('\n'),
        stats: `Added line numbers to ${lines.length} line(s).`,
      };
    }
  }
}

export function getTextMetrics(value: string) {
  if (!value) {
    return { lines: 0, nonEmptyLines: 0, words: 0, chars: 0 };
  }
  const splitLines = value.split(/\r?\n/);
  const nonEmptyLines = splitLines.filter((l) => l.trim().length > 0).length;
  const words = value.trim() ? value.trim().split(/\s+/).length : 0;
  return {
    lines: splitLines.length,
    nonEmptyLines,
    words,
    chars: value.length,
  };
}
