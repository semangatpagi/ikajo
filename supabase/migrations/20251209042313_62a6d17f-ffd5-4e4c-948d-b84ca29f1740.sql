-- Add admin_angkatan role to app_role enum
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'admin_angkatan';

-- Create admin_angkatan_assignments table to track which angkatan each admin can manage
CREATE TABLE IF NOT EXISTS public.admin_angkatan_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  angkatan INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, angkatan)
);

-- Enable RLS
ALTER TABLE public.admin_angkatan_assignments ENABLE ROW LEVEL SECURITY;

-- RLS policies for admin_angkatan_assignments
CREATE POLICY "Superadmins can manage admin angkatan assignments"
  ON public.admin_angkatan_assignments
  FOR ALL
  USING (has_role(auth.uid(), 'superadmin'));

CREATE POLICY "Admin angkatan can view their own assignments"
  ON public.admin_angkatan_assignments
  FOR SELECT
  USING (auth.uid() = user_id);

-- Add email_confirmed_at tracking to profiles for confirmation status
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email_confirmed BOOLEAN DEFAULT false;