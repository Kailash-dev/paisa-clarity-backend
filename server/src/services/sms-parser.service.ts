import crypto from 'crypto';
import { parseIndianNumber } from '../utils/format';

interface ParsedTransaction {
  amount: number;
  type: 'debit' | 'credit';
  merchant: string | null;
  bankName: string | null;
  upiApp: string | null;
  date: Date;
  smsHash: string;
  confidence: 'high' | 'medium' | 'low';
}

const BANK_PATTERNS = [
  {
    name: 'SBI',
    // Example: Your A/c XX1234 debited by Rs.500 on 05-04-26. Info: UPI/GPay/...
    regex: /A\/c.*XX\d+ (debited|credited).*Rs\.? ?([\d,]+\.?\d*).*on (\d{2}-\d{2}-\d{2,4}).*Info: ?([a-zA-Z0-9@\-_]+)?/i,
    extract: (match: RegExpMatchArray) => ({
      type: match[1].toLowerCase() as 'debit' | 'credit',
      amount: parseIndianNumber(match[2]),
      date: new Date(match[3]),
      merchant: match[4] || null,
      bankName: 'SBI',
      upiApp: (match[4] || '').toLowerCase().includes('gpay') ? 'GPay' : 
              (match[4] || '').toLowerCase().includes('paytm') ? 'Paytm' : 
              (match[4] || '').toLowerCase().includes('phonepe') ? 'PhonePe' : null,
    }),
  },
  {
    name: 'HDFC',
    // Example: Rs.1,500.00 debited from a/c **1234 on 05-04-26 VPA abc@okicici
    regex: /Rs\.? ?([\d,]+\.?\d*) (debited|credited).*a\/c \*\*?\d+ on (\d{2}-\d{2}-\d{2,4}).*(VPA|to) ([a-zA-Z0-9@\-_ ]+)/i,
    extract: (match: RegExpMatchArray) => ({
      amount: parseIndianNumber(match[1]),
      type: match[2].toLowerCase() as 'debit' | 'credit',
      date: new Date(match[3]),
      merchant: match[5]?.trim() || null,
      bankName: 'HDFC',
      upiApp: null, // extracted from VPA domain if desired
    }),
  },
  {
    name: 'ICICI',
    // Example: ICICI Bank Acct XX1234 debited for Rs 2000.00 on 05-Apr-26...
    regex: /ICICI Bank.*XX\d+ (debited|credited) for Rs\.? ?([\d,]+\.?\d*) on (\d{2}-[a-zA-Z]{3}-\d{2,4})/i,
    extract: (match: RegExpMatchArray) => ({
      type: match[1].toLowerCase() as 'debit' | 'credit',
      amount: parseIndianNumber(match[2]),
      date: new Date(match[3]),
      merchant: null,
      bankName: 'ICICI',
      upiApp: null,
    }),
  },
  {
    name: 'Axis',
    // Example: INR 3,000.00 debited from Axis Bank Acct XX1234 on 05/04/2026
    regex: /INR ?([\d,]+\.?\d*) (debited|credited).*Axis Bank.*XX\d+ on (\d{2}\/\d{2}\/\d{2,4})/i,
    extract: (match: RegExpMatchArray) => ({
      amount: parseIndianNumber(match[1]),
      type: match[2].toLowerCase() as 'debit' | 'credit',
      date: new Date(match[3].split('/').reverse().join('-')), // simple fixing of DD/MM/YYYY to YYYY-MM-DD
      merchant: null,
      bankName: 'Axis',
      upiApp: null,
    }),
  }
];

const IGNORE_PATTERNS = [
  /OTP/i,
  /failed/i,
  /declined/i,
  /requested/i,
  /blocked/i,
  /balance/i,
];

export const parseSms = (rawSms: string): ParsedTransaction | null => {
  // 1. Skip ignore patterns
  for (const pattern of IGNORE_PATTERNS) {
    if (pattern.test(rawSms)) {
      return null;
    }
  }

  // 2. Hash message for dedup
  const smsHash = crypto.createHash('sha256').update(rawSms.trim()).digest('hex');

  // 3. Try to match bank patterns
  for (const Bank of BANK_PATTERNS) {
    const match = rawSms.match(Bank.regex);
    if (match) {
      try {
        const extracted = Bank.extract(match);
        
        // Calculate confidence based on amount of extracted info
        let confidence: 'high' | 'medium' | 'low' = 'low';
        if (extracted.amount && extracted.date) confidence = 'medium';
        if (extracted.amount && extracted.date && extracted.merchant) confidence = 'high';

        return {
          ...extracted,
          smsHash,
          confidence,
        };
      } catch (error) {
        // If date parsing fails or something goes wrong, fall back to next pattern or fail
        console.warn('Failed to parse matched SMS:', error);
      }
    }
  }

  return null;
};
