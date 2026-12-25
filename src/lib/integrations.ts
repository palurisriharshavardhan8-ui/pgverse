/**
 * Isolated integration adapter registry.
 * Clearly labels integrations as sandbox/mock when live provider credentials are absent.
 */

export interface IntegrationStatus {
  id: 'razorpay_rent' | 'razorpay_saas' | 'whatsapp' | 'email' | 'sms' | 'maps';
  name: string;
  mode: 'sandbox_mock' | 'configured';
  note: string;
}

export function getIntegrationStatuses(): IntegrationStatus[] {
  return [
    {
      id: 'razorpay_rent',
      name: 'Razorpay (Operator Rent Collection)',
      mode: 'sandbox_mock',
      note: 'Isolated adapter; live webhook secret resides in Supabase Edge Function Secrets.',
    },
    {
      id: 'razorpay_saas',
      name: 'Razorpay (PGVERSE SaaS Billing)',
      mode: 'sandbox_mock',
      note: 'Separate merchant flow from resident rent collection.',
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp Business Cloud API',
      mode: 'sandbox_mock',
      note: 'Requires Meta Business verification & approved en/te/hi templates.',
    },
    {
      id: 'email',
      name: 'Transactional Email Provider',
      mode: 'sandbox_mock',
      note: 'Receipts, agreements, and notices.',
    },
    {
      id: 'sms',
      name: 'DLT-Compliant SMS Provider',
      mode: 'sandbox_mock',
      note: 'OTP and critical fallback alerts.',
    },
    {
      id: 'maps',
      name: 'Maps & Geocoding',
      mode: 'sandbox_mock',
      note: 'Public property pin & nearby search.',
    },
  ];
}
