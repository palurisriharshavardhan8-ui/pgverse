import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export type LeadStage =
  | 'new'
  | 'contacted'
  | 'visit_scheduled'
  | 'visit_completed'
  | 'negotiation'
  | 'booked'
  | 'lost';

export interface StoredLead {
  id: string;
  referenceCode: string;
  propertyId: string;
  propertyName: string;
  area: string;
  fullName: string;
  phoneE164: string;
  moveInDate: string;
  budgetPaise: number;
  sharingPreference: string;
  message: string;
  consentCaptured: boolean;
  status: LeadStage;
  createdAt: string;
}

const STORAGE_KEY = 'pgverse_hyderabad_leads_v1';
const WHATSAPP_NUMBER_KEY = 'pgverse_owner_whatsapp_v1';
const OWNER_EMAIL_KEY = 'pgverse_owner_email_v1';
const DEFAULT_OWNER_WHATSAPP_E164 = '+918790307739';
const DEFAULT_OWNER_EMAIL = 'vishnuvardhanpaluri88@gmail.com';
let memoryWhatsAppNumber = DEFAULT_OWNER_WHATSAPP_E164;
let memoryOwnerEmail = DEFAULT_OWNER_EMAIL;

export function getOwnerEmail(): string {
  try {
    const raw =
      typeof localStorage !== 'undefined' && typeof localStorage.getItem === 'function'
        ? localStorage.getItem(OWNER_EMAIL_KEY)
        : null;
    if (raw) {
      memoryOwnerEmail = raw;
      return raw;
    }
    return memoryOwnerEmail;
  } catch {
    return memoryOwnerEmail;
  }
}

export function setOwnerEmail(email: string): void {
  memoryOwnerEmail = email.trim();
  try {
    if (typeof localStorage !== 'undefined' && typeof localStorage.setItem === 'function') {
      localStorage.setItem(OWNER_EMAIL_KEY, memoryOwnerEmail);
    }
  } catch {
    // ignore
  }
}

export function buildEmailEnquiryBody(lead: StoredLead): string {
  const rentInr = Math.round(lead.budgetPaise / 100).toLocaleString('en-IN');
  return [
    `New PGVERSE Enquiry (#${lead.referenceCode})`,
    '',
    `Property: ${lead.propertyName} (${lead.area}, Hyderabad)`,
    `Prospect Name: ${lead.fullName}`,
    `Mobile: ${lead.phoneE164}`,
    `Move-in Date: ${lead.moveInDate}`,
    `Sharing Preference: ${lead.sharingPreference} (₹${rentInr}/mo)`,
    `Message: ${lead.message}`,
  ].join('\n');
}

export function buildMailtoEnquiryUrl(lead: StoredLead, ownerEmail: string): string | null {
  const trimmed = ownerEmail.trim();
  if (!trimmed.includes('@')) return null;
  const subject = encodeURIComponent(
    `[PGVERSE #${lead.referenceCode}] New Enquiry for ${lead.propertyName}`,
  );
  const body = encodeURIComponent(buildEmailEnquiryBody(lead));
  return `mailto:${trimmed}?subject=${subject}&body=${body}`;
}

export async function dispatchEnquiryEmail(
  lead: StoredLead,
  ownerEmail: string,
): Promise<{ mode: 'edge_function_sent' | 'mailto_fallback'; detail: string }> {
  if (!isSupabaseConfigured) {
    return {
      mode: 'mailto_fallback',
      detail: 'Local Demo Mode: click "Send Enquiry via Email" to send via your mail client.',
    };
  }

  try {
    const { error } = await supabase.functions.invoke('send-email-enquiry', {
      body: {
        to: ownerEmail.trim(),
        subject: `[PGVERSE #${lead.referenceCode}] New Enquiry for ${lead.propertyName}`,
        text: buildEmailEnquiryBody(lead),
      },
    });
    if (error) {
      return {
        mode: 'mailto_fallback',
        detail: `Edge Function unavailable (${error.message}); use mailto fallback.`,
      };
    }
    return {
      mode: 'edge_function_sent',
      detail: `Email dispatched automatically to ${ownerEmail.trim()}.`,
    };
  } catch {
    return {
      mode: 'mailto_fallback',
      detail: 'Email Edge Function unreachable; use mailto fallback.',
    };
  }
}

export function getOwnerWhatsAppNumber(): string {
  try {
    const raw =
      typeof localStorage !== 'undefined' && typeof localStorage.getItem === 'function'
        ? localStorage.getItem(WHATSAPP_NUMBER_KEY)
        : null;
    if (raw) {
      memoryWhatsAppNumber = raw;
      return raw;
    }
    return memoryWhatsAppNumber;
  } catch {
    return memoryWhatsAppNumber;
  }
}

export function setOwnerWhatsAppNumber(phoneE164: string): void {
  memoryWhatsAppNumber = phoneE164;
  try {
    if (typeof localStorage !== 'undefined' && typeof localStorage.setItem === 'function') {
      localStorage.setItem(WHATSAPP_NUMBER_KEY, phoneE164);
    }
  } catch {
    // ignore
  }
}

export function buildWhatsAppEnquiryText(lead: StoredLead): string {
  const rentInr = Math.round(lead.budgetPaise / 100).toLocaleString('en-IN');
  return [
    `*New PGVERSE Enquiry (#${lead.referenceCode})*`,
    `Property: ${lead.propertyName} (${lead.area}, Hyderabad)`,
    `Name: ${lead.fullName}`,
    `Mobile: ${lead.phoneE164}`,
    `Move-in: ${lead.moveInDate}`,
    `Sharing: ${lead.sharingPreference} (₹${rentInr}/mo)`,
    `Message: ${lead.message}`,
  ].join('\n');
}

export function buildWhatsAppEnquiryUrl(lead: StoredLead, ownerPhoneE164: string): string | null {
  const digits = ownerPhoneE164.replace(/\D/g, '');
  if (digits.length < 10) return null;
  const text = encodeURIComponent(buildWhatsAppEnquiryText(lead));
  return `https://wa.me/${digits}?text=${text}`;
}

const SEED_LEADS: StoredLead[] = [
  {
    id: 'l1',
    referenceCode: 'ENQ-4821',
    propertyId: 'hyd-1',
    propertyName: 'Sri Sai Executive Co-Living',
    area: 'Madhapur',
    fullName: 'Karthik Reddy',
    phoneE164: '+919876543210',
    moveInDate: '2027-01-01',
    budgetPaise: 950000,
    sharingPreference: 'Double',
    message: 'Looking for a double sharing room near Durgam Cheruvu Metro.',
    consentCaptured: true,
    status: 'new',
    createdAt: '2026-12-25T05:15:00.000Z',
  },
  {
    id: 'l2',
    referenceCode: 'ENQ-4819',
    propertyId: 'hyd-2',
    propertyName: 'Sri Kamakshi Women’s Luxury PG',
    area: 'Gachibowli',
    fullName: 'Ananya Sharma',
    phoneE164: '+919811122233',
    moveInDate: '2027-01-05',
    budgetPaise: 1100000,
    sharingPreference: 'Single',
    message: 'Can I visit on Saturday morning?',
    consentCaptured: true,
    status: 'visit_scheduled',
    createdAt: '2026-12-24T14:30:00.000Z',
  },
];

let memoryLeads: StoredLead[] = [...SEED_LEADS];

export function loadLeads(): StoredLead[] {
  try {
    const raw = typeof localStorage !== 'undefined' && typeof localStorage.getItem === 'function'
      ? localStorage.getItem(STORAGE_KEY)
      : null;
    if (!raw) return memoryLeads;
    const parsed = JSON.parse(raw) as StoredLead[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      memoryLeads = parsed;
      return parsed;
    }
    return memoryLeads;
  } catch {
    return memoryLeads;
  }
}

export function saveLead(input: Omit<StoredLead, 'id' | 'referenceCode' | 'status' | 'createdAt'>): StoredLead {
  const existing = loadLeads();
  const ref = `ENQ-${Math.floor(1000 + Math.random() * 9000)}`;
  const created: StoredLead = {
    ...input,
    id: `lead_${Date.now()}`,
    referenceCode: ref,
    status: 'new',
    createdAt: new Date().toISOString(),
  };
  memoryLeads = [created, ...existing];
  try {
    if (typeof localStorage !== 'undefined' && typeof localStorage.setItem === 'function') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryLeads));
    }
  } catch {
    // ignore storage quota errors in restricted environments
  }
  return created;
}

export function updateLeadStatus(id: string, status: LeadStage): StoredLead[] {
  memoryLeads = loadLeads().map((lead) => (lead.id === id ? { ...lead, status } : lead));
  try {
    if (typeof localStorage !== 'undefined' && typeof localStorage.setItem === 'function') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryLeads));
    }
  } catch {
    // ignore
  }
  return memoryLeads;
}
