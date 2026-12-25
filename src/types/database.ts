export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type OrgRole = 'owner' | 'org_admin' | 'accountant' | 'staff';
export type PropertyRole =
  | 'property_manager'
  | 'warden'
  | 'front_desk'
  | 'accountant'
  | 'security'
  | 'maintenance';
export type LocaleCode = 'en' | 'te' | 'hi';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          email: string | null;
          phone_e164: string | null;
          avatar_url: string | null;
          preferred_locale: LocaleCode;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string;
          email?: string | null;
          phone_e164?: string | null;
          avatar_url?: string | null;
          preferred_locale?: LocaleCode;
        };
        Update: {
          full_name?: string;
          email?: string | null;
          phone_e164?: string | null;
          avatar_url?: string | null;
          preferred_locale?: LocaleCode;
        };
        Relationships: [];
      };
      organizations: {
        Row: {
          id: string;
          legal_name: string;
          display_name: string;
          slug: string;
          owner_user_id: string;
          contact_email: string | null;
          contact_phone_e164: string | null;
          gstin: string | null;
          pan: string | null;
          timezone: string;
          currency: 'INR';
          financial_year_start_month: number;
          status: 'active' | 'suspended' | 'closed';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          legal_name: string;
          display_name: string;
          slug: string;
          owner_user_id: string;
          contact_email?: string | null;
          contact_phone_e164?: string | null;
          gstin?: string | null;
          pan?: string | null;
          timezone?: string;
          currency?: 'INR';
        };
        Update: {
          legal_name?: string;
          display_name?: string;
          contact_email?: string | null;
          contact_phone_e164?: string | null;
          gstin?: string | null;
          pan?: string | null;
        };
        Relationships: [];
      };
      organization_members: {
        Row: {
          id: string;
          organization_id: string;
          user_id: string;
          role: OrgRole;
          status: 'invited' | 'active' | 'suspended';
          created_at: string;
        };
        Insert: {
          organization_id: string;
          user_id: string;
          role: OrgRole;
          status?: 'invited' | 'active' | 'suspended';
        };
        Update: {
          role?: OrgRole;
          status?: 'invited' | 'active' | 'suspended';
        };
        Relationships: [];
      };
      platform_admins: {
        Row: {
          user_id: string;
          role: 'super_admin' | 'support_agent';
          is_active: boolean;
          created_at: string;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      create_organization_onboarding: {
        Args: {
          p_legal_name: string;
          p_display_name: string;
          p_slug: string;
          p_contact_phone_e164?: string | null;
          p_contact_email?: string | null;
        };
        Returns: string;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
