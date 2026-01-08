-- Add new columns to profiles table
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS nickname TEXT,
ADD COLUMN IF NOT EXISTS professional_info JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS education_history JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS work_history JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS skills JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS social_media JSONB DEFAULT '{}';

-- Create iuran_payments table for payment history
CREATE TABLE IF NOT EXISTS public.iuran_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL DEFAULT 60000,
  payment_date TIMESTAMP WITH TIME ZONE NOT NULL,
  period_month INTEGER NOT NULL,
  period_year INTEGER NOT NULL,
  payment_method TEXT,
  status TEXT DEFAULT 'paid',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, period_month, period_year)
);

-- Create alumni_stores table (only 1 per Alumni+)
CREATE TABLE IF NOT EXISTS public.alumni_stores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  store_name TEXT NOT NULL,
  store_type TEXT, -- 'product' or 'service'
  description TEXT,
  image_url TEXT,
  contact_info JSONB DEFAULT '{}',
  location TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create privacy_settings table
CREATE TABLE IF NOT EXISTS public.privacy_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  show_email BOOLEAN DEFAULT false,
  show_phone BOOLEAN DEFAULT false,
  show_address BOOLEAN DEFAULT false,
  show_professional_info BOOLEAN DEFAULT true,
  show_education BOOLEAN DEFAULT true,
  show_work_history BOOLEAN DEFAULT true,
  show_skills BOOLEAN DEFAULT true,
  show_social_media BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.iuran_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alumni_stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.privacy_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for iuran_payments
CREATE POLICY "Users can view their own payment history"
ON public.iuran_payments FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Finance admins can view all payments"
ON public.iuran_payments FOR SELECT
USING (has_role(auth.uid(), 'superadmin'::app_role) OR has_role(auth.uid(), 'finance'::app_role));

CREATE POLICY "Finance admins can insert payments"
ON public.iuran_payments FOR INSERT
WITH CHECK (has_role(auth.uid(), 'superadmin'::app_role) OR has_role(auth.uid(), 'finance'::app_role));

CREATE POLICY "Finance admins can update payments"
ON public.iuran_payments FOR UPDATE
USING (has_role(auth.uid(), 'superadmin'::app_role) OR has_role(auth.uid(), 'finance'::app_role));

-- RLS Policies for alumni_stores
CREATE POLICY "Anyone can view active stores"
ON public.alumni_stores FOR SELECT
USING (is_active = true);

CREATE POLICY "Alumni+ can create their own store"
ON public.alumni_stores FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own store"
ON public.alumni_stores FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own store"
ON public.alumni_stores FOR DELETE
USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all stores"
ON public.alumni_stores FOR ALL
USING (has_role(auth.uid(), 'superadmin'::app_role) OR has_role(auth.uid(), 'admin_membership'::app_role));

-- RLS Policies for privacy_settings
CREATE POLICY "Users can view their own privacy settings"
ON public.privacy_settings FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own privacy settings"
ON public.privacy_settings FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own privacy settings"
ON public.privacy_settings FOR UPDATE
USING (auth.uid() = user_id);

-- Create trigger for updated_at
CREATE TRIGGER update_iuran_payments_updated_at
BEFORE UPDATE ON public.iuran_payments
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_alumni_stores_updated_at
BEFORE UPDATE ON public.alumni_stores
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_privacy_settings_updated_at
BEFORE UPDATE ON public.privacy_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create default privacy settings for existing users
INSERT INTO public.privacy_settings (user_id)
SELECT id FROM auth.users
ON CONFLICT (user_id) DO NOTHING;