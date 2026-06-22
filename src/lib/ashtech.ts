// Kash Invest - Ashtech Integration Layer (mirrors Supabase Edge Functions)
import { SUPPORTED_COUNTRIES } from '../types';

export const ASHTECH_BASE = "https://ashtechpay.top";
export const VAULT_PRICE = 2300;

export const COUNTRY_CURRENCY: Record<string, string> = {
  BJ: "XOF", BF: "XOF", CM: "XAF", CF: "XAF", CG: "XAF", CI: "XOF",
  GA: "XAF", GQ: "XAF", GW: "XOF", ML: "XOF", NE: "XOF", SN: "XOF",
  TD: "XAF", TG: "XOF",
};

export function getCurrencyForCountry(countryCode: string): string | null {
  return COUNTRY_CURRENCY[countryCode] || null;
}

export function getCountryInfo(countryCode: string) {
  const curr = COUNTRY_CURRENCY[countryCode];
  if (!curr) return null;
  const country = SUPPORTED_COUNTRIES.find(c => c.code === countryCode);
  return { currency: curr, name: country?.name || countryCode };
}

export interface AshtechCollectResponse {
  success: boolean;
  transaction_id?: string;
  reference: string;
  message?: string;
  status?: string;
  requires_otp?: boolean;
}

export interface AshtechStatusResponse {
  transaction_id: string;
  status: string;
  amount?: number;
  currency?: string;
  phone?: string;
}

// Simulated Ashtech Collect (mirrors /functions/v1/ashtech-deposit + ashtech-checkout)
export async function initiateAshtechCollect(params: {
  amount: number;
  currency: string;
  phone: string;
  operator: string;
  country_code: string;
  reference: string;
  otp?: string;
  type: 'deposit' | 'investment';
}): Promise<AshtechCollectResponse> {
  // Simulate network delay
  await new Promise(r => setTimeout(r, 650));

  // Basic validation mirroring backend
  if (!params.phone || !params.operator || !params.country_code) {
    return { success: false, reference: params.reference, message: "Missing required fields" };
  }

  const validCurrency = getCurrencyForCountry(params.country_code);
  if (!validCurrency || validCurrency !== params.currency) {
    return { success: false, reference: params.reference, message: "Country not supported" };
  }

  // Simulate OTP flow
  if (!params.otp && Math.random() > 0.7) {
    return { 
      success: true, 
      reference: params.reference, 
      requires_otp: true, 
      message: "OTP sent to phone" 
    };
  }

  // Simulate successful initiation
  const txId = "ASH_" + Date.now().toString(36).toUpperCase().slice(2, 12);
  
  // In real: This would hit the backend which calls /v1/collect
  return {
    success: true,
    transaction_id: txId,
    reference: params.reference,
    message: "Payment initiated. Awaiting confirmation.",
  };
}

// Check status (mirrors ashtech-status)
export async function checkAshtechStatus(transactionId: string): Promise<AshtechStatusResponse> {
  await new Promise(r => setTimeout(r, 420));
  
  // Realistic status simulation (mostly succeeds after 15-30s)
  const rand = Math.random();
  let status = 'processing';
  
  if (rand > 0.85) status = 'failed';
  else if (rand > 0.35) status = 'completed';
  
  return {
    transaction_id: transactionId,
    status,
    amount: undefined,
    currency: undefined,
  };
}

// Webhook simulation helper (used internally)
export function simulateWebhookCompletion(reference: string, amount: number) {
  // This is handled in our app state - here just to document
  return { event: "payment.completed", reference, total_amount: amount };
}
