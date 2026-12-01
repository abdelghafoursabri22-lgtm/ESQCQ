/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface FeeRate {
  id: string;
  label: string;
  percentage: number;
  fixed: number;
}

export const FEE_RATES: FeeRate[] = [
  { id: 'default', label: '4.4% + $0.30 (Default)', percentage: 0.044, fixed: 0.30 },
  { id: 'invoicing', label: '3.49% + $0.49 (Invoicing, Checkout, Venmo)', percentage: 0.0349, fixed: 0.49 },
  { id: 'cards', label: '2.99% + $0.49 (Credit and Debit Cards)', percentage: 0.0299, fixed: 0.49 },
  { id: 'goods', label: '2.89% + $0.49 (Goods and Services, Donations)', percentage: 0.0289, fixed: 0.49 },
  { id: 'charity', label: '1.99% + $0.49 (Charity)', percentage: 0.0199, fixed: 0.49 },
  { id: 'micropayment', label: '4.99% + $0.09 (Micropayment)', percentage: 0.0499, fixed: 0.09 },
  { id: 'amex', label: '3.5% (PayPal Guest Checkout - AMEX)', percentage: 0.035, fixed: 0 },
  { id: 'qr_high', label: '1.9% + $0.10 (QR code - >$10.00)', percentage: 0.019, fixed: 0.10 },
  { id: 'qr_low', label: '2.4% + $0.05 (QR code - $10 and below)', percentage: 0.024, fixed: 0.05 },
];

export const FAQ_ITEMS = [
  {
    question: "What is the PayPal fee calculator?",
    answer: "A PayPal fee calculator is a tool that helps users determine the transaction fees charged by PayPal for sending or receiving money. It helps freelancers, sellers, and businesses calculate exactly how much they will receive after fees or how much they should charge to receive a specific amount."
  },
  {
    question: "Why do I need a PayPal calculator?",
    answer: "PayPal's fee structure can be complex, with different rates for invoicing, international transactions, and payment methods. Using a calculator ensures you aren't surprised by deductions and helps you price your services appropriately to cover processing costs."
  },
  {
    question: "How are PayPal fees calculated?",
    answer: "PayPal fees typically consist of a percentage of the total transaction amount plus a small fixed fee. For example, a standard international rate might be 4.4% + $0.30. If you receive $100, PayPal takes $4.40 (percentage) and $0.30 (fixed), leaving you with $95.30."
  }
];

export const CASH_PLUS_FAQ = [
  {
    question: "What is the Cash Plus FEE national transfer fee?",
    answer: "Cash Plus FEE national transfer fees are determined by the amount being sent. They range from a flat 5 DH for small amounts up to 67 DH for transfers up to 10,000 DH. Above 10,000 DH, a percentage rate of 0.67% is applied."
  },
  {
    question: "Who pays the Cash Plus FEE transfer fee?",
    answer: "In a standard national transfer through Cash Plus FEE Morocco, the sender pays the fee at the time of transaction. The recipient receives the exact amount specified by the sender without further deductions."
  },
  {
    question: "How long does a Cash Plus FEE transfer take?",
    answer: "Cash Plus FEE national transfers are instant. As soon as the sender completes the transaction and receives the transfer code, the recipient can withdraw the funds from any Cash Plus agency across Morocco."
  }
];

export const CURRENCY_FAQ = [
  {
    question: "Where do these exchange rates come from?",
    answer: "Our tool uses the Open Exchange Rates API to fetch mid-market rates in real-time. These are the benchmark rates used by banks and financial institutions globally."
  },
  {
    question: "How often are the MAD rates updated?",
    answer: "Exchange rates are updated every hour to ensure accuracy. Please note that the rate you get at a currency exchange office or bank may include a small spread or commission."
  },
  {
    question: "Is there a fee for using the converter?",
    answer: "No, the tollslist.site currency tool is completely free to use. We do not charge any commission or fees for conversion calculations."
  }
];

export const BIN_GENERATOR_FAQ = [
  {
    question: "What is a BIN Generator?",
    answer: "A BIN (Bank Identification Number) generator is a tool used by developers to create dummy credit card numbers for testing UI/UX flows. It generates numbers that are mathematically valid based on the Luhn algorithm but are not real or functional for actual payments."
  },
  {
    question: "Is this tool legal to use?",
    answer: "Yes, this tool is strictly for development and testing purposes. The generated numbers are fake and cannot be used to make real purchases. Using them for fraudulent activities is illegal and impossible since they lack real bank authorization."
  },
  {
    question: "How does the Luhn Algorithm work?",
    answer: "The Luhn algorithm, also known as the 'modulus 10' algorithm, is a simple checksum formula used to validate a variety of identification numbers, such as credit card numbers. Our generator ensures every number produced passes this check correctly."
  }
];

export const AUTHENTICATOR_FAQ = [
  {
    question: "What is a 2FA Authenticator?",
    answer: "A 2FA (Two-Factor Authentication) Authenticator is a tool that generates time-based one-time passwords (TOTP). It adds an extra layer of security to your accounts by requiring a code that changes every 30 seconds."
  },
  {
    question: "Is it safe to use this online tool?",
    answer: "Yes. Our 2FA tool is 100% client-side, meaning all calculations happen locally in your browser. Your secret keys are never sent to any server, stored, or logged."
  },
  {
    question: "How do I use the secret key?",
    answer: "When you enable 2FA on a service (like Google, GitHub, or Discord), they usually provide a 'Manual Entry' or 'Secret Key'. Paste that key into our tool to start generating your codes."
  }
];

export const FILE_SHARE_FAQ = [
  {
    question: "How do I share text, links or files between my phone and computer?",
    answer: "On the sending device (e.g., your phone), choose 'Send Content', paste your text or upload your file, and click 'Start sharing'. You will receive a QR code and a 6-digit passcode. On the receiving device, either scan the QR code using your camera or enter the passcode under 'Receive Content'. The data will retrieve instantly!"
  },
  {
    question: "Is there a limit on sharing size?",
    answer: "Our direct sharing buffers support files up to 50MB. It is designed for fast, seamless cross-platform sharing of photos, PDF documents, compressed archives, and source code."
  },
  {
    question: "Are my shared files private and secure?",
    answer: "Absolutely. All transfers are private and secure. Shared content automatically expires and is permanently deleted after 10 minutes or 24 hours depending on the transmission queue, ensuring your data does not linger online."
  }
];

export const TEXT_EXTRACTOR_FAQ = [
  {
    question: "How does the Text Data Extractor work?",
    answer: "The tool scans your text locally inside your browser using highly optimized regular expressions. It identifies email addresses, complete URLs (with http/https protocols), and raw domain names (e.g., google.com) without sending your data to any external server."
  },
  {
    question: "Is my pasted text secure and private?",
    answer: "Absolutely. The application processes all text, extraction, and replacements entirely client-side. Your inputs never touch our servers, meaning your confidential data, server logs, or email lists remain 100% private."
  },
  {
    question: "Can I replace specific extracted items in the text?",
    answer: "Yes! Beside each extracted result, there is a 'Replace' button. You can click it, enter a new value, and choose to replace only that single specific instance in the text or replace all occurrences of that value instantly. The original text updates automatically."
  },
  {
    question: "How do Undo and Redo work?",
    answer: "Our tool maintains a secure local history stack. Every time you make a change (e.g., typing, performing a find and replace, or clear), you can click 'Undo' to step backward or 'Redo' to step forward. Keyboard shortcuts (Ctrl+Z / Ctrl+Y) are also fully supported."
  }
];

export const DOMAIN_TEXT_TOOLKIT_FAQ = [
  {
    question: "What can I do with the Domain & Text Toolkit?",
    answer: "Domain & Text Toolkit combines five client-side utilities into one workspace: extracting domains, URLs, and emails from raw text; cleaning and validating domain lists (including root-domain extraction and CSV/JSON/Markdown export); deduplicating, sorting, and filtering lines; running plain or RegExp find-and-replace; and applying text case and cleanup transformations."
  },
  {
    question: "Does any of my text or domain data leave my browser?",
    answer: "No. All extraction, validation, sorting, formatting, and file downloads run 100% locally inside your browser. No domains, URLs, emails, or text snippets are ever sent to external servers."
  },
  {
    question: "How does Domain Cleaner handle malformed or duplicate entries?",
    answer: "Domain Cleaner parses each line, strips protocols, ports, paths, and optional www prefixes, validates TLD and hostname syntax, removes duplicates if enabled, and reports the exact count of skipped malformed entries so you can inspect them without polluting your clean output."
  },
  {
    question: "Can I chain multiple operations together?",
    answer: "Yes. After running an operation, click 'Use as Input' in the results header to move the processed output back into the input pane, then run another operation such as sorting, adding https:// prefixes, or exporting to TXT."
  }
];


