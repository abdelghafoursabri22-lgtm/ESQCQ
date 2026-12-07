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
    question: "How does the PayPal Fee Calculator estimate transaction fees?",
    answer: "It applies the selected percentage rate plus fixed fee directly in your browser using Fee = (Amount × Percentage) + Fixed Fee, then calculates Net Received = Amount − Fee and Invoice Gross = (Target Net + Fixed Fee) ÷ (1 − Percentage)."
  },
  {
    question: "Are the PayPal fee presets official rates for every country?",
    answer: "No. PayPal fees vary by country, currency conversion, account type, merchant tier, and domestic or cross-border payment rules. Always confirm the final rate inside your PayPal account before billing clients."
  },
  {
    question: "When should I use the 'You Should Ask For' invoice figure?",
    answer: "Use the gross invoice amount when you want to receive a specific net payout after standard processing fees are deducted from the incoming payment."
  }
];

export const CASH_PLUS_FAQ = [
  {
    question: "How does the Cash Plus Fee Calculator estimate transfer costs?",
    answer: "It evaluates your transfer amount in Moroccan Dirhams (DH) against tiered national agency brackets ranging from 5 DH up to 67 DH for transfers up to 10,000 DH, and applies a 0.67% rate above 10,000 DH."
  },
  {
    question: "Are these figures guaranteed official Cash Plus rates?",
    answer: "No. Displayed transfer fees are bracket estimates for planning purposes only and may change based on service type, agency promotions, or updated operator tariffs. Confirm official pricing at a Cash Plus branch before sending."
  },
  {
    question: "Who pays the transfer fee in a standard national transfer?",
    answer: "Under standard national cash transfer workflows, the sender covers the transfer fee upfront in addition to the principal amount so the recipient collects the full principal sent."
  }
];

export const CURRENCY_FAQ = [
  {
    question: "Which currencies are supported in the Currency Converter?",
    answer: "You can convert across five major currencies: Moroccan Dirham (MAD), US Dollar (USD), Euro (EUR), British Pound (GBP), and Saudi Riyal (SAR), with instant swaps and inverse unit rates."
  },
  {
    question: "Where do the exchange rates come from and how fresh are they?",
    answer: "Rates are fetched directly in your browser from the ExchangeRate-API Open Access feed (open.er-api.com). The results card displays the feed's last update timestamp whenever live rates load."
  },
  {
    question: "Why might a bank or exchange office quote a slightly different rate?",
    answer: "Mid-market reference rates reflect global benchmark averages. Commercial banks, card issuers, and currency exchange bureaus typically add a spread or service commission."
  }
];

export const BIN_GENERATOR_FAQ = [
  {
    question: "What does the Free BIN Generator produce?",
    answer: "It generates synthetic 16-digit card numbers matching an optional Bank Identification Number (BIN) prefix and Luhn modulus-10 checksum, formatted in PIPE, CSV, or JSON for QA and UI sandbox testing."
  },
  {
    question: "Can generated BIN numbers be used for real payments?",
    answer: "No. Outputs are purely mock test strings without issuing bank accounts, balances, CVV validation, or network authorization. Attempting to use generated numbers for real purchases or fraud is strictly prohibited."
  },
  {
    question: "Why do developers use Luhn-valid synthetic BIN numbers?",
    answer: "Checkout forms and payment SDK sandboxes commonly check card length, BIN brand formatting, and the Luhn checksum digit before accepting test payloads in staging environments."
  }
];

export const AUTHENTICATOR_FAQ = [
  {
    question: "What is TOTP in an online 2FA Authenticator?",
    answer: "TOTP stands for Time-Based One-Time Password (RFC 6238). It combines a Base32 shared secret with the current 30-second UTC window to compute a temporary 6-digit verification code."
  },
  {
    question: "Are my Base32 secret keys sent to TollsList.site servers?",
    answer: "No. All TOTP calculations run locally inside browser memory using JavaScript. Secret keys are never transmitted over the network, saved to localStorage, or included in exports or URLs."
  },
  {
    question: "What are the security limits of browser-based 2FA tools?",
    answer: "Browser tools should only be used on trusted, malware-free personal devices and never for high-risk production secrets on shared computers. Always clear your key when finished."
  }
];

export const FILE_SHARE_FAQ = [
  {
    question: "How does P2P Share connect two devices?",
    answer: "When you publish text or a file up to 50MB, P2P Share generates a temporary 6-digit passcode and scannable QR link. Opening the link or entering the code on a second device retrieves the payload via a temporary HTTPS cloud relay."
  },
  {
    question: "Is P2P Share direct WebRTC or end-to-end encrypted?",
    answer: "No. Transfers rely on temporary HTTPS cloud storage relay (Supabase when configured, or file.io fallback) rather than direct device-to-device WebRTC or client-side zero-knowledge encryption. Avoid uploading unencrypted sensitive secrets."
  },
  {
    question: "How long do shared files and snippets stay available?",
    answer: "Shared items expire automatically after 10 minutes on configured Supabase channels, or after first download / up to 24 hours on the temporary cloud relay."
  }
];

export const DOMAIN_TEXT_TOOLKIT_FAQ = [
  {
    question: "How does Extract Domains From Text work?",
    answer: "Paste any raw paragraph, log, or HTML snippet in the Extract tab, choose Domains, Full URLs, Email addresses, or All, and click Extract. Duplicates are removed automatically with optional alphabetical sorting and www. stripping."
  },
  {
    question: "Is Find & Replace separate from Extract and Add HTTPS?",
    answer: "Yes. Find & Replace keeps its own independent state inside the shared editor, supporting case-sensitive matching, whole-word boundaries, and single or all-occurrence replacement."
  },
  {
    question: "How does Add HTTPS handle domains that already include http:// or https://?",
    answer: "Add HTTPS prepends https:// to extracted domains without a protocol while keeping existing http:// or https:// URLs unchanged by default so protocols are never duplicated."
  },
  {
    question: "Does any text or domain list leave my browser?",
    answer: "No. Extraction, replacement, HTTPS formatting, clipboard copying, and TXT downloads execute 100% locally in your browser without external requests."
  }
];

export const EMAIL_EXTRACTOR_FAQ = [
  {
    question: "How does the Free Email Extractor work?",
    answer: "Paste any plain text, copied website content, URLs, domain lists, or HTML snippets into the workspace and click Extract Emails. The tool scans your text locally, removes duplicate addresses while keeping the original order of first appearance, and displays the cleaned email list inside the same workspace."
  },
  {
    question: "Are duplicate email addresses removed automatically?",
    answer: "Yes. Duplicate email addresses are removed automatically using case-insensitive matching while preserving the first occurrence's formatting and order. You can also see both Total emails found and Unique emails in the statistics bar."
  },
  {
    question: "Can I restore my original pasted text after extracting emails?",
    answer: "Yes. Click the 'Restore original input' link right above the textarea whenever you want to bring back your exact original text."
  },
  {
    question: "Is my pasted text or extracted email list uploaded to a server?",
    answer: "No. All email matching, deduplication, clipboard copying, and extracted-emails.txt downloads happen 100% locally in your browser without uploading, transmitting, or storing your data."
  }
];

