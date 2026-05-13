import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: false },
});

export type Builder = {
  id: string;
  name: string;
  company: string | null;
  phone: string | null;
  email: string | null;
  linkedin: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type Property = {
  id: string;
  address: string;
  town: string | null;
  builder_id: string | null;
  status: string;
  notes: string | null;
  next_followup: string | null;
  created_at: string;
  updated_at: string;
};

export type Touch = {
  id: string;
  property_id: string;
  channel: string;
  touch_date: string;
  note: string | null;
  created_at: string;
};

export type SiteVisit = {
  id: string;
  property_id: string;
  visit_date: string;
  note: string | null;
  photo_url: string | null;
  photo_path: string | null;
  created_at: string;
};

export type Status = {
  id: string;
  name: string;
  sort_order: number;
};
