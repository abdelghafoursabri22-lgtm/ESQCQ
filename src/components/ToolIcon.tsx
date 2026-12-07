import React from 'react';
import {
  CreditCard,
  Send,
  Globe,
  Zap,
  Lock,
  ArrowRightLeft,
  Layers,
  Mail,
} from 'lucide-react';

export function getToolIcon(id: string, className = 'w-5 h-5') {
  switch (id) {
    case 'paypal-fee':
      return <CreditCard className={className} />;
    case 'cash-plus':
      return <Send className={className} />;
    case 'currency-exchange':
      return <Globe className={className} />;
    case 'bin-generator':
      return <Zap className={className} />;
    case '2fa-authenticator':
      return <Lock className={className} />;
    case 'p2p-share':
      return <ArrowRightLeft className={className} />;
    case 'email-extractor':
      return <Mail className={className} />;
    case 'domain-text-toolkit':
    default:
      return <Layers className={className} />;
  }
}
