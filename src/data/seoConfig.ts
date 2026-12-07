export const SITE_URL = 'https://tollslist.site';
export const SITE_NAME = 'TollsList.site';

export interface SeoExampleItem {
  label: string;
  input: string;
  output: string;
  note?: string;
}

export interface SeoDedicatedSection {
  heading: string;
  body: string;
  steps: string[];
  example: SeoExampleItem;
}

export interface SeoRelatedLink {
  path: string;
  anchorText: string;
  context: string;
}

export interface ToolSeoGuide {
  introHeading: string;
  introText: string;
  howItWorksHeading: string;
  howItWorksText: string;
  steps: string[];
  examples: SeoExampleItem[];
  dedicatedSections?: SeoDedicatedSection[];
  limitationsHeading: string;
  limitations: string[];
  relatedLinks: SeoRelatedLink[];
}

export interface RouteSeoEntry {
  path: string;
  title: string;
  description: string;
  h1: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  ogType: 'website' | 'article';
  robots: string;
  pageKind: 'home' | 'tool' | 'legal';
  schemaType?: 'WebApplication' | 'SoftwareApplication';
  applicationCategory?: string;
  categoryName?: string;
  guide?: ToolSeoGuide;
}

export const SEO_ROUTES: Record<string, RouteSeoEntry> = {
  '/': {
    path: '/',
    title: 'Free Online Tools & Calculators | TollsList.site',
    description:
      'Discover free online tools for PayPal fees, currency conversion, text processing, domain management, and security. Fast, simple, and easy to use.',
    h1: 'Free Online Tools for Everyday Tasks',
    primaryKeyword: 'Free Online Tools',
    secondaryKeywords: [
      'Free Online Tools Without Registration',
      'Online Calculators',
      'Free Browser Tools',
      'Online Text Tools',
      'Domain Tools',
      'Financial Calculators',
      'Free Security Tools',
    ],
    ogType: 'website',
    robots: 'index, follow, max-image-preview:large',
    pageKind: 'home',
  },
  '/paypal-fee-calculator.html': {
    path: '/paypal-fee-calculator.html',
    title: 'PayPal Fee Calculator – Calculate Transaction Fees | TollsList.site',
    description:
      'Calculate PayPal transaction fees, total charges, and net payment amounts with our free PayPal fee calculator. Estimate how much you receive or need to charge.',
    h1: 'PayPal Fee Calculator',
    primaryKeyword: 'PayPal Fee Calculator',
    secondaryKeywords: [
      'Calculate PayPal Fees',
      'PayPal Transaction Fee Calculator',
      'PayPal Net Amount Calculator',
      'PayPal Payment Calculator',
    ],
    ogType: 'website',
    robots: 'index, follow, max-image-preview:large',
    pageKind: 'tool',
    applicationCategory: 'FinanceApplication',
    categoryName: 'Financial Tools',
    guide: {
      introHeading: 'What This PayPal Fee Calculator Does',
      introText:
        'This PayPal Fee Calculator helps freelancers, online sellers, agencies, and invoice senders estimate standard percentage and fixed processing deductions in seconds. Enter any payment amount in USD to preview both the net payout you receive and the gross invoice total needed to cover processing fees.',
      howItWorksHeading: 'How Transaction Fees Are Calculated',
      howItWorksText:
        'PayPal transaction costs generally combine a percentage fee with a fixed fee per transaction. Using the active fee scheme you select in the calculator, fees are estimated with two transparent formulas directly inside your browser:',
      steps: [
        'Enter the transaction amount in USD or click a quick preset ($25, $100, $500, $1000).',
        'Select a PayPal fee tier such as 4.4% + $0.30, Invoicing (3.49% + $0.49), Cards (2.99% + $0.49), or QR checkout.',
        'Inspect Total Fees = (Amount × Percentage) + Fixed Fee and Net Received = Amount − Total Fees.',
        'Check "You Should Ask For" = (Target Net + Fixed Fee) ÷ (1 − Percentage) when billing a client.',
      ],
      examples: [
        {
          label: 'Receiving $100.00 at 4.4% + $0.30',
          input: 'Invoice amount: $100.00 USD',
          output: 'Estimated Fee: $4.70 · Net Payout: $95.30',
          note: 'Calculated as ($100 × 0.044) + $0.30 = $4.70.',
        },
        {
          label: 'Invoicing to clear $100.00 net (4.4% + $0.30)',
          input: 'Target net payout: $100.00 USD',
          output: 'Invoice to ask for: $104.92 USD',
          note: 'Calculated as ($100 + $0.30) ÷ (1 − 0.044) = $104.92.',
        },
      ],
      limitationsHeading: 'Important Rate Notice & Limitations',
      limitations: [
        'Preset fee tiers are illustrative calculation schemes and do not represent official guaranteed PayPal rates for every region.',
        'Actual PayPal charges depend on transaction type, buyer and seller countries, currency conversion spreads, micropayment enrollment, and merchant account agreements.',
        'Always review the final fee breakdown inside your PayPal account dashboard before sending invoices or cross-border payments.',
      ],
      relatedLinks: [
        {
          path: '/cash-plus-calculator.html',
          anchorText: 'Calculate Cash Plus Transfer Fees',
          context: 'Compare Morocco national cash transfer fee brackets.',
        },
        {
          path: '/currency-converter.html',
          anchorText: 'Convert Currencies Online',
          context: 'Check USD, EUR, GBP, SAR, and MAD exchange rates before invoicing.',
        },
        {
          path: '/domain-text-toolkit.html',
          anchorText: 'Extract Domains From Text',
          context: 'Clean client URLs or email lists in your browser.',
        },
      ],
    },
  },
  '/cash-plus-calculator.html': {
    path: '/cash-plus-calculator.html',
    title: 'Cash Plus Fee Calculator – Calculate Transfer Fees | TollsList.site',
    description:
      'Estimate Cash Plus Morocco national transfer fees, total sender cost, and exact recipient payouts across fee brackets with our free transfer calculator.',
    h1: 'Cash Plus Fee Calculator',
    primaryKeyword: 'Cash Plus Fee Calculator',
    secondaryKeywords: [
      'Cash Plus Transfer Fees',
      'Cash Plus Transaction Calculator',
      'Morocco Cash Transfer Fees',
    ],
    ogType: 'website',
    robots: 'index, follow, max-image-preview:large',
    pageKind: 'tool',
    applicationCategory: 'FinanceApplication',
    categoryName: 'Financial Tools',
    guide: {
      introHeading: 'Estimate National Transfer Fees in Moroccan Dirhams (DH)',
      introText:
        'The Cash Plus Fee Calculator estimates the transfer fee, total cost paid by the sender, and net amount received by the beneficiary for national agency transfers in Morocco.',
      howItWorksHeading: 'How Supported National Fee Brackets Work',
      howItWorksText:
        'The calculator evaluates your Moroccan Dirham (DH) principal against tiered national domestic agency brackets up to 10,000 DH and switches to a percentage calculation for larger amounts:',
      steps: [
        'Enter the principal amount you plan to send in Moroccan Dirhams (DH) or tap a quick preset (200, 500, 2000, 5000 DH).',
        'For amounts up to 10,000 DH, the tool matches the corresponding flat fee tier (from 5 DH up to 67 DH).',
        'For transfers above 10,000 DH, it applies the 0.67% tier formula (Principal × 0.0067).',
        'Review Sender Total = Principal + Fee and Recipient Receives = Principal, then export or share if needed.',
      ],
      examples: [
        {
          label: 'National transfer within flat bracket (500 DH)',
          input: 'Principal to send: 500.00 DH',
          output: 'Estimated Fee: 35.00 DH · Sender Total: 535.00 DH · Recipient: 500.00 DH',
          note: 'Applies the 201–500 DH bracket (35 DH).',
        },
        {
          label: 'High-value transfer above 10,000 DH (20,000 DH)',
          input: 'Principal to send: 20,000.00 DH',
          output: 'Estimated Fee: 134.00 DH · Sender Total: 20,134.00 DH',
          note: 'Calculated at 0.67%: 20,000 × 0.0067 = 134.00 DH.',
        },
      ],
      limitationsHeading: 'Important Estimate & Tariff Disclaimer',
      limitations: [
        'Displayed fee tiers are unofficial planning estimates for national MAD transfers and may differ from current in-branch tariffs.',
        'International remittances, wallet-to-wallet promotions, bill payments, and special commercial agreements can follow different fee schedules.',
        'Confirm the exact fee with a Cash Plus agent or official tariff notice before completing a transaction.',
      ],
      relatedLinks: [
        {
          path: '/paypal-fee-calculator.html',
          anchorText: 'Calculate PayPal Fees',
          context: 'Estimate digital invoice fees and net payouts in USD.',
        },
        {
          path: '/currency-converter.html',
          anchorText: 'Convert USD and EUR to MAD',
          context: 'Convert foreign transfers into Moroccan Dirhams.',
        },
        {
          path: '/file-transfer.html',
          anchorText: 'Share Receipts Between Devices',
          context: 'Send transfer codes or summaries quickly between phone and laptop.',
        },
      ],
    },
  },
  '/currency-converter.html': {
    path: '/currency-converter.html',
    title: 'Free Currency Converter – Live Exchange Rate Calculator | TollsList.site',
    description:
      'Convert currencies quickly with our free online currency converter. Check exchange rates and calculate conversions between supported currencies.',
    h1: 'Free Currency Converter',
    primaryKeyword: 'Currency Converter',
    secondaryKeywords: [
      'Free Currency Converter',
      'Online Exchange Rate Calculator',
      'Convert USD to MAD',
      'EUR to MAD',
      'Currency Exchange Calculator',
    ],
    ogType: 'website',
    robots: 'index, follow, max-image-preview:large',
    pageKind: 'tool',
    applicationCategory: 'FinanceApplication',
    categoryName: 'Financial Tools',
    guide: {
      introHeading: 'Supported Currencies & Exchange Rate Conversion',
      introText:
        'Use this Free Currency Converter to calculate quick conversions across five widely traded currencies—Moroccan Dirham (MAD), US Dollar (USD), Euro (EUR), British Pound (GBP), and Saudi Riyal (SAR)—complete with unit and inverse rates.',
      howItWorksHeading: 'How Rates Are Fetched & Converted',
      howItWorksText:
        'When the page loads or when you click "Refresh Live Rates", your browser fetches reference exchange rates directly from the ExchangeRate-API Open Access feed (open.er-api.com). The "Live Exchange Result" header displays the feed\'s latest update timestamp once loaded.',
      steps: [
        'Enter the monetary amount you want to convert.',
        'Select your source currency (From) and target currency (To) from MAD, USD, EUR, GBP, or SAR, or click Swap to reverse pairs.',
        'Read the converted amount alongside both the unit exchange rate (1 From = X To) and inverse rate (1 To = Y From).',
        'Check the Popular MAD Benchmarks cards below to view current 1 USD and 1 EUR values in Moroccan Dirhams.',
      ],
      examples: [
        {
          label: 'Converting USD to MAD',
          input: '100.00 USD → MAD',
          output: 'Converted using (100 ÷ USD_rate) × MAD_rate from the latest loaded feed',
          note: 'See the timestamp in the Live Exchange Result header for feed freshness.',
        },
        {
          label: 'Checking Inverse EUR to MAD Rate',
          input: '1 EUR ↔ MAD',
          output: 'Displays both 1 EUR in MAD and 1 MAD in EUR simultaneously',
          note: 'Useful for cross-checking travel budgets and freelance quotes.',
        },
      ],
      limitationsHeading: 'Rate Attribution & Market Spread Notice',
      limitations: [
        'Reference rates are supplied by the open.er-api.com Open Access mid-market feed and update on the feed\'s schedule rather than tick-by-tick trading desks.',
        'Retail banks, payment processors, and local currency exchange bureaus typically charge a margin or commission above mid-market benchmark rates.',
        'If your network or an ad blocker restricts requests to open.er-api.com, the tool shows an error message with a Retry button instead of stale cached numbers.',
      ],
      relatedLinks: [
        {
          path: '/paypal-fee-calculator.html',
          anchorText: 'Calculate PayPal Fees',
          context: 'Estimate PayPal processing fees on USD client payments.',
        },
        {
          path: '/cash-plus-calculator.html',
          anchorText: 'Calculate Cash Plus Transfer Fees',
          context: 'Calculate domestic transfer fees after converting to MAD.',
        },
        {
          path: '/domain-text-toolkit.html',
          anchorText: 'Find and Replace Text Online',
          context: 'Format multi-line price sheets or exported conversion notes.',
        },
      ],
    },
  },
  '/bin-generator.html': {
    path: '/bin-generator.html',
    title: 'Free BIN Generator – Generate Test BIN Numbers | TollsList.site',
    description:
      'Generate Luhn-valid synthetic BIN test card numbers in PIPE, CSV, or JSON format for QA sandbox testing and payment form validation.',
    h1: 'Free BIN Generator',
    primaryKeyword: 'BIN Generator',
    secondaryKeywords: [
      'Test BIN Generator',
      'BIN Number Generator',
      'Payment Testing BIN Generator',
    ],
    ogType: 'website',
    robots: 'index, follow, max-image-preview:large',
    pageKind: 'tool',
    applicationCategory: 'DeveloperApplication',
    categoryName: 'Security & Dev Tools',
    guide: {
      introHeading: 'Synthetic BIN Test Data for QA & Form Validation',
      introText:
        'This Free BIN Generator creates Luhn-valid dummy 16-digit card numbers locally in your browser so software engineers and QA testers can test checkout inputs, mask formatting, and parser logic without touching real payment credentials.',
      howItWorksHeading: 'How Sandbox BIN Generation Works',
      howItWorksText:
        'A Bank Identification Number (BIN) identifies the first digits of a card prefix. The generator fills any wildcard X characters or missing positions up to 15 digits with random numbers, then appends the final Luhn modulus-10 check digit.',
      steps: [
        'Enter an optional numeric BIN prefix or wildcard pattern (such as 453590xxxxxx) using digits 0–9 and X.',
        'Select your output format: PIPE (|), CSV (,), or JSON.',
        'Optionally toggle synthetic expiration dates (2026–2035) and choose a quantity from 10 to 100 entries.',
        'Click "Generate Test Numbers" to create the batch locally and copy or download TXT/CSV output.',
      ],
      examples: [
        {
          label: 'Wildcard prefix pattern in PIPE format',
          input: 'BIN: 453590xxxxxx · Format: PIPE · Expiration: Included',
          output: '16-digit Luhn-valid test number | MM | YYYY (e.g., 453590XXXXXXXXXX|08|2029)',
          note: 'Useful for seeding staging databases or testing regex/Luhn client validators.',
        },
        {
          label: 'Structured JSON test payload',
          input: 'Format: JSON · Quantity: 10',
          output: 'Array of { "card": "...", "month": "...", "year": "..." } objects',
          note: 'Ready to paste into automated UI or API fixture scripts.',
        },
      ],
      limitationsHeading: 'Strict Sandbox Purpose & Limitations',
      limitations: [
        'Generated strings are 100% mock/synthetic test data—they are NOT issued payment cards, hold zero funds, and cannot authorize real purchases.',
        'This tool does not verify live bank BIN databases, cardholder identity, CVV2 security codes, or account status.',
        'Using synthetic card patterns for fraud, unauthorized testing on live production merchants, or deception is strictly prohibited.',
      ],
      relatedLinks: [
        {
          path: '/2fa-authenticator.html',
          anchorText: 'Generate TOTP Codes',
          context: 'Test two-factor verification tokens during QA login flows.',
        },
        {
          path: '/domain-text-toolkit.html',
          anchorText: 'Find and Replace Text Online',
          context: 'Reformat PIPE/CSV test fixtures or extract patterns.',
        },
        {
          path: '/file-transfer.html',
          anchorText: 'Share Test Fixtures Across Devices',
          context: 'Move staging snippets between workstation and mobile test devices.',
        },
      ],
    },
  },
  '/2fa-authenticator.html': {
    path: '/2fa-authenticator.html',
    title: 'Free Online 2FA Authenticator – TOTP Generator | TollsList.site',
    description:
      'Generate time-based 6-digit 2FA verification codes locally in your browser from Base32 secret keys with a live 30-second countdown.',
    h1: 'Free Online 2FA Authenticator',
    primaryKeyword: 'Online 2FA Authenticator',
    secondaryKeywords: [
      'Free TOTP Authenticator',
      'Online Two Factor Authentication',
      'Time Based One Time Password Generator',
    ],
    ogType: 'website',
    robots: 'index, follow, max-image-preview:large',
    pageKind: 'tool',
    applicationCategory: 'SecurityApplication',
    categoryName: 'Security & Dev Tools',
    guide: {
      introHeading: 'What Two-Factor Authentication & TOTP Mean',
      introText:
        'Two-Factor Authentication (2FA) adds a second verification step beyond your password. Time-Based One-Time Passwords (TOTP, defined in RFC 6238) derive temporary 6-digit verification codes from a shared Base32 secret key and your device\'s current 30-second clock window.',
      howItWorksHeading: 'How This Browser TOTP Generator Works',
      howItWorksText:
        'The tool uses standard local HMAC-SHA1 TOTP calculation (via the otpauth library) entirely inside your browser\'s volatile memory. Every 30 seconds, the code rotates automatically alongside a live countdown progress bar.',
      steps: [
        'Obtain the manual Base32 setup secret from your service\'s 2FA enrollment or testing environment (spaces are ignored automatically).',
        'Paste the Base32 key into the Secret Key Input field and click "Generate 2FA Code".',
        'Copy only the temporary 6-digit token using "Copy 6-Digit Code" before the 30-second countdown resets.',
        'Click "Clear Key & Code" immediately when finished so nothing remains on screen.',
      ],
      examples: [
        {
          label: 'Standard 30-second TOTP window',
          input: 'Valid Base32 key entered locally in memory',
          output: '6-digit token formatted as "XXX XXX" + live 30s expiration timer',
          note: 'Tokens automatically regenerate as each 30-second UTC step rolls over.',
        },
      ],
      limitationsHeading: 'Security, Privacy & Operational Limitations',
      limitations: [
        'Secret keys are never transmitted, saved to localStorage, written to URLs, or exported—file downloads and share buttons are intentionally disabled.',
        'Accuracy depends on your computer or phone clock being reasonably synchronized with UTC network time; severe clock drift can cause verification failures.',
        'Use dedicated hardware security keys or local mobile authenticator apps for high-value production accounts rather than shared or untrusted browsers.',
      ],
      relatedLinks: [
        {
          path: '/bin-generator.html',
          anchorText: 'Generate Sandbox Test BINs',
          context: 'Create dummy Luhn-valid numbers for QA authentication/checkout testing.',
        },
        {
          path: '/file-transfer.html',
          anchorText: 'Share Snippets Between Devices',
          context: 'Pass non-sensitive temporary links or notes to another device.',
        },
        {
          path: '/domain-text-toolkit.html',
          anchorText: 'Extract Domains From Text',
          context: 'Audit URLs and domains from logs locally in your browser.',
        },
      ],
    },
  },
  '/file-transfer.html': {
    path: '/file-transfer.html',
    title: 'P2P Share – Easy Peer-to-Peer File Sharing | TollsList.site',
    description:
      'Share text snippets, links, and files up to 50MB between devices using 6-digit passcodes and scannable QR links via temporary cloud relay.',
    h1: 'P2P Share',
    primaryKeyword: 'P2P File Sharing',
    secondaryKeywords: [
      'Peer to Peer File Sharing',
      'Browser File Sharing',
      'Direct File Transfer',
    ],
    ogType: 'website',
    robots: 'index, follow, max-image-preview:large',
    pageKind: 'tool',
    applicationCategory: 'UtilitiesApplication',
    categoryName: 'Security & Dev Tools',
    guide: {
      introHeading: 'Cross-Device Browser File & Snippet Sharing',
      introText:
        'P2P Share lets you move text notes, URLs, code snippets, or files up to 50MB between your phone, tablet, and desktop computer without installing native apps or signing in.',
      howItWorksHeading: 'How Connections & Temporary Cloud Relay Work',
      howItWorksText:
        'Instead of requiring local Wi-Fi discovery or complex pairing setup, P2P Share generates a unique transfer passcode and scannable QR link backed by a temporary HTTPS relay queue (Supabase Storage/DB when configured, or the file.io relay service fallback).',
      steps: [
        'Open the "Send Content" tab and choose either Text/Snippet or File (up to 50MB).',
        'Click publish to receive a transfer passcode and scannable QR code.',
        'On the receiving device, scan the QR link or enter the passcode inside the "Receive Content" tab to download the file or copy the text.',
        'Optionally use the "Pair Devices" tab to link two browsers under a shared channel code for recurring transfers.',
      ],
      examples: [
        {
          label: 'Sending a file from laptop to phone',
          input: 'Upload document (< 50MB) → QR link + passcode generated',
          output: 'Scan QR with phone camera to open the receive link directly',
          note: 'No account login or USB cable required.',
        },
        {
          label: 'Transferring URLs or code snippets',
          input: 'Paste text snippet → Copy 6-digit code',
          output: 'Retrieve plain text on second browser with one-click copy',
          note: 'Ideal for moving commands, links, or notes across devices.',
        },
      ],
      limitationsHeading: 'Supported Sizes, Expiry & Privacy Considerations',
      limitations: [
        'Maximum file size is 50MB per upload; larger video archives or disk images are not supported.',
        'Transfers use temporary HTTPS cloud relay storage rather than direct WebRTC peer-to-peer sockets or client-side zero-knowledge encryption.',
        'Configured Supabase slots expire after 10 minutes, while the fallback relay expires after first download or within 24 hours—do not upload confidential passwords or private keys.',
      ],
      relatedLinks: [
        {
          path: '/domain-text-toolkit.html',
          anchorText: 'Extract Domains & Clean URLs',
          context: 'Clean extracted links before sharing them across devices.',
        },
        {
          path: '/2fa-authenticator.html',
          anchorText: 'Generate TOTP Codes Locally',
          context: 'Keep 2FA secrets strictly local instead of sending them over a relay.',
        },
        {
          path: '/currency-converter.html',
          anchorText: 'Convert Currencies Online',
          context: 'Share live currency conversion figures across devices.',
        },
      ],
    },
  },
  '/domain-text-toolkit.html': {
    path: '/domain-text-toolkit.html',
    title: 'Domain Extractor & Text Toolkit – Extract, Replace & Add HTTPS | TollsList.site',
    description:
      'Extract domains, URLs, and emails from text, find and replace content, and add HTTPS to domain lists with our free online toolkit.',
    h1: 'Domain Extractor & Text Toolkit',
    primaryKeyword: 'Extract Domains From Text',
    secondaryKeywords: [
      'Domain Extractor',
      'Extract URLs From Text',
      'Find and Replace Text Online',
      'Add HTTPS to Domains',
      'Domain List Cleaner',
      'Extract Domains From URLs',
    ],
    ogType: 'website',
    robots: 'index, follow, max-image-preview:large',
    pageKind: 'tool',
    applicationCategory: 'UtilitiesApplication',
    categoryName: 'Text & Domain Tools',
    guide: {
      introHeading: 'All-in-One Workspace for Domain Extraction, Find & Replace & HTTPS Formatting',
      introText:
        'Domain Extractor & Text Toolkit combines three essential local workflows inside a single fast browser workspace—so SEO specialists, developers, and marketers can clean raw text, extract domains or URLs, and prepare HTTPS-ready lists without desktop spreadsheets.',
      howItWorksHeading: 'Three Focused Browser-Based Workflows',
      howItWorksText:
        'Every action executes 100% locally in your browser using JavaScript. Find & Replace maintains its own independent editor state, while Extract stores your extracted results so you can switch directly to Add HTTPS in one click.',
      steps: [
        'Use Tab 1 (Find & Replace) whenever you want to bulk-update strings directly inside the editor.',
        'Use Tab 2 (Extract) to pull clean Domains, Full URLs, Emails, or All items out of mixed prose or HTML.',
        'Use Tab 3 (Add HTTPS) to prepend https:// to the extracted domain list without duplicating existing protocols.',
        'Copy the processed output to your clipboard or download it cleanly as a .txt file.',
      ],
      examples: [
        {
          label: 'Sequential Extract → Add HTTPS pipeline',
          input: 'Visit https://www.example.com/about and support@alpha.org or beta.co.uk',
          output: 'Extract (strip www.) → example.com, beta.co.uk → Add HTTPS → https://example.com, https://beta.co.uk',
          note: 'Runs locally with zero external data transmission.',
        },
      ],
      dedicatedSections: [
        {
          heading: '1. Extract Domains, URLs & Emails From Text',
          body: 'Paste messy paragraphs, copied web pages, server logs, or HTML snippets into the Extract tab. Choose whether to extract raw Domains, Full URLs, Email addresses, or All targets. Duplicate entries are automatically deduplicated by default, with toggles to sort alphabetically (A–Z) or strip www. prefixes.',
          steps: [
            'Select the Extract tab and paste any mixed text or HTML block.',
            'Pick your target type: Domains, Full URLs, Emails, or All.',
            'Click "Extract" to replace the workspace with the cleaned line-by-line list.',
          ],
          example: {
            label: 'Mixed text domain extraction',
            input: 'Check www.siteone.com/pricing, https://docs.sitetwo.org, and sales@sitetwo.org',
            output: 'siteone.com\ndocs.sitetwo.org',
            note: 'With Domains selected and Strip www. enabled.',
          },
        },
        {
          heading: '2. Find and Replace Text Online',
          body: 'Find & Replace operates as an independent workspace so your search-and-replace edits never overwrite your Extract → Add HTTPS queue. Match exact casing with Case Sensitive, isolate standalone tokens with Whole Word, or switch between replacing all occurrences or only the first match.',
          steps: [
            'Open the Find & Replace tab and paste or edit your text in the workspace.',
            'Enter the search phrase in Find and the new value in Replace with.',
            'Configure Case Sensitive, Whole Word, or Replace All, then click "Apply Replace".',
          ],
          example: {
            label: 'Bulk domain environment swap',
            input: 'staging.example.com/api\nstaging.example.com/auth',
            output: 'app.example.com/api\napp.example.com/auth',
            note: 'Find "staging." → Replace with "app.".',
          },
        },
        {
          heading: '3. Add HTTPS to Domain Lists',
          body: 'Once you have extracted domains in the Extract tab, switch straight to Add HTTPS. The formatter prepends https:// to every domain lacking a protocol, trims whitespace, ignores blank lines, and keeps existing http:// or https:// links intact by default.',
          steps: [
            'Run Extract first so your domain list is stored in the active pipeline.',
            'Switch to the Add HTTPS tab and choose whether to keep existing protocols or remove duplicates.',
            'Click "Add HTTPS" to format every eligible domain line and export as TXT or copy.',
          ],
          example: {
            label: 'Formatting extracted domains for crawlers',
            input: 'example.com\nhttps://already-secure.org\nblog.sample.net',
            output: 'https://example.com\nhttps://already-secure.org\nhttps://blog.sample.net',
            note: 'Existing https:// protocol is preserved without double-prefixing.',
          },
        },
      ],
      limitationsHeading: 'Processing Scope & Limitations',
      limitations: [
        'Extraction relies on syntax pattern matching rather than live DNS lookups, so unregistered or internal hostnames formatted as valid domains may still be matched.',
        'Large inputs run within your browser tab memory; multi-megabyte log files may perform faster when split into batches.',
        'Add HTTPS runs from the latest Extract output—run Extract first whenever you paste a fresh list.',
      ],
      relatedLinks: [
        {
          path: '/email-extractor.html',
          anchorText: 'Extract Email Addresses from Text',
          context: 'Pull unique email lists from messy text or HTML and download as TXT.',
        },
        {
          path: '/file-transfer.html',
          anchorText: 'Share Cleaned Lists via P2P Share',
          context: 'Transfer exported domain lists or snippets across devices.',
        },
        {
          path: '/bin-generator.html',
          anchorText: 'Generate Sandbox Test BINs',
          context: 'Create PIPE, CSV, or JSON developer test fixtures locally.',
        },
      ],
    },
  },
  '/email-extractor.html': {
    path: '/email-extractor.html',
    title: 'Free Email Extractor – Extract Email Addresses from Text | TollsList.site',
    description:
      'Extract email addresses from any text instantly. Remove duplicates, copy results, and download email lists for free. No registration required.',
    h1: 'Free Email Extractor',
    primaryKeyword: 'Email Extractor',
    secondaryKeywords: [
      'Free Email Extractor',
      'Extract Email Addresses from Text',
      'Email Address Extractor Online',
      'Remove Duplicate Emails',
      'Download Email List TXT',
    ],
    ogType: 'website',
    robots: 'index, follow, max-image-preview:large',
    pageKind: 'tool',
    schemaType: 'SoftwareApplication',
    applicationCategory: 'UtilitiesApplication',
    categoryName: 'Text & Domain Tools',
    guide: {
      introHeading: 'Extract Clean Email Lists From Any Text Locally in Seconds',
      introText:
        'This Free Email Extractor pulls valid email addresses out of unstructured paragraphs, copied web pages, HTML snippets, URLs, and domain lists directly inside your browser. Duplicate addresses are automatically removed while preserving their original order of first appearance.',
      howItWorksHeading: 'How to Extract Email Addresses Step by Step',
      howItWorksText:
        'Everything runs client-side in your browser memory—no text is uploaded, transmitted, or stored externally:',
      steps: [
        'Paste plain text, copied website content, URLs, domain lists, or HTML source code into the workspace textarea.',
        'Click "Extract Emails" to replace the workspace content with the extracted, deduplicated email addresses (one per line).',
        'Review the live statistics bar showing Total emails found, Unique emails, and Total characters, or click "Restore original input" to return to your raw text.',
        'Click "Copy Results" to copy one email per line or "Download TXT" to save extracted-emails.txt directly to your device.',
      ],
      examples: [
        {
          label: 'Extracting from mixed HTML and copied prose',
          input: 'Contact <a href="mailto:Support@Example.com">Support</a>, sales@company.org, or support@example.com for details.',
          output: 'Support@Example.com\nsales@company.org',
          note: 'Duplicates are removed case-insensitively while preserving the order of first appearance.',
        },
        {
          label: 'Ignoring non-email assets and invalid formats',
          input: 'logo@2x.png, react@18.2.0, bad..email@domain.com, hello@münchen.de',
          output: 'hello@münchen.de',
          note: 'Asset filenames, package versions, and malformed dots are filtered out automatically.',
        },
      ],
      limitationsHeading: 'Matching Scope & Verification Notice',
      limitations: [
        'Extraction validates syntax structure (local part, @ separator, domain labels, and valid TLD) rather than checking whether an inbox actively receives mail.',
        'Quoted local parts with spaces (e.g., "john doe"@example.com) or obfuscated text like "user [at] domain [dot] com" are not altered or guessed.',
        'All extraction happens inside your browser tab; very large multi-megabyte files may perform smoother when processed in smaller batches.',
      ],
      relatedLinks: [
        {
          path: '/domain-text-toolkit.html',
          anchorText: 'Extract Domains & Add HTTPS',
          context: 'Extract domains or URLs, run find & replace, and prepend HTTPS to domain lists.',
        },
        {
          path: '/file-transfer.html',
          anchorText: 'Share Extracted Lists via P2P Share',
          context: 'Send your cleaned email or text snippets across devices quickly.',
        },
        {
          path: '/paypal-fee-calculator.html',
          anchorText: 'Calculate PayPal Invoice Fees',
          context: 'Estimate net payouts and invoice totals when billing clients.',
        },
      ],
    },
  },
  '/privacy-policy.html': {
    path: '/privacy-policy.html',
    title: 'Privacy Policy | TollsList.site',
    description:
      'Learn how TollsList.site processes calculations, domain lists, and 2FA tokens locally in your browser without requiring registration.',
    h1: 'Privacy Policy',
    primaryKeyword: 'TollsList Privacy Policy',
    secondaryKeywords: ['Browser-Side Processing', 'No Registration Online Tools'],
    ogType: 'article',
    robots: 'index, follow',
    pageKind: 'legal',
  },
  '/terms-of-service.html': {
    path: '/terms-of-service.html',
    title: 'Terms of Service | TollsList.site',
    description:
      'Review usage guidelines, financial calculator disclaimers, and sandbox testing rules for all free utilities on TollsList.site.',
    h1: 'Terms of Service',
    primaryKeyword: 'TollsList Terms of Service',
    secondaryKeywords: ['Financial Calculator Disclaimer', 'BIN Generator Sandbox Rules'],
    ogType: 'article',
    robots: 'index, follow',
    pageKind: 'legal',
  },
};

export function getSeoRoute(pathname: string): RouteSeoEntry {
  const normalized = pathname === '' ? '/' : pathname;
  return SEO_ROUTES[normalized] || SEO_ROUTES['/'];
}

export function getCanonicalUrl(pathname: string): string {
  const entry = getSeoRoute(pathname);
  return entry.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${entry.path}`;
}

export function buildStructuredDataForRoute(
  pathname: string,
  faqItems?: { question: string; answer: string }[]
): Record<string, unknown>[] {
  const entry = getSeoRoute(pathname);
  const canonicalUrl = getCanonicalUrl(entry.path);

  if (entry.pageKind === 'home') {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        description: entry.description,
        inLanguage: 'en',
      },
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: SITE_NAME,
        url: `${SITE_URL}/`,
      },
    ];
  }

  if (entry.pageKind === 'tool') {
    const appType = entry.schemaType || 'WebApplication';
    const appSchema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': appType,
      name: entry.h1,
      url: canonicalUrl,
      description: entry.description,
      applicationCategory: entry.applicationCategory || 'UtilitiesApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript',
      isAccessibleForFree: true,
      inLanguage: 'en',
      publisher: {
        '@type': 'Organization',
        name: SITE_NAME,
        url: `${SITE_URL}/`,
      },
    };

    if (appType === 'SoftwareApplication') {
      appSchema.offers = {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      };
    }

    const schemas: Record<string, unknown>[] = [
      appSchema,
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'TollsList.site',
            item: `${SITE_URL}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: entry.categoryName || 'Tools Directory',
            item: `${SITE_URL}/#categories`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: entry.h1,
            item: canonicalUrl,
          },
        ],
      },
    ];

    if (faqItems && faqItems.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqItems.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      });
    }

    return schemas;
  }

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: entry.h1,
      url: canonicalUrl,
      description: entry.description,
      inLanguage: 'en',
      isPartOf: {
        '@type': 'WebSite',
        name: SITE_NAME,
        url: `${SITE_URL}/`,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'TollsList.site',
          item: `${SITE_URL}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: entry.h1,
          item: canonicalUrl,
        },
      ],
    },
  ];
}
