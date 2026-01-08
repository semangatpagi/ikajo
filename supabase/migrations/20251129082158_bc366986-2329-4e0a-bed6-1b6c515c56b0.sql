-- Create finance settings table
CREATE TABLE IF NOT EXISTS public.finance_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key TEXT UNIQUE NOT NULL,
  setting_value JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_by UUID,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.finance_settings ENABLE ROW LEVEL SECURITY;

-- Finance admins can manage settings
CREATE POLICY "Finance admins can manage settings"
ON public.finance_settings
FOR ALL
USING (has_role(auth.uid(), 'superadmin'::app_role) OR has_role(auth.uid(), 'finance'::app_role));

-- Anyone can view settings (for getting current rates)
CREATE POLICY "Anyone can view settings"
ON public.finance_settings
FOR SELECT
USING (true);

-- Insert default values
INSERT INTO public.finance_settings (setting_key, setting_value)
VALUES 
  ('annual_dues', '{"amount": 60000, "effective_year": 2024}'::jsonb),
  ('alumni_plus_fee', '{"amount": 500000}'::jsonb)
ON CONFLICT (setting_key) DO NOTHING;