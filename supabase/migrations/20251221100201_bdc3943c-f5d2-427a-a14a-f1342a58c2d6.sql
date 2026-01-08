-- Create event_categories table
CREATE TABLE public.event_categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.event_categories ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Anyone can view event categories" 
ON public.event_categories 
FOR SELECT 
USING (true);

CREATE POLICY "Admins can manage event categories" 
ON public.event_categories 
FOR ALL 
USING (has_role(auth.uid(), 'superadmin'::app_role) OR has_role(auth.uid(), 'admin_content'::app_role));

-- Insert default categories
INSERT INTO public.event_categories (name, slug) VALUES
  ('Reuni', 'reuni'),
  ('Olahraga', 'olahraga'),
  ('Outbond', 'outbond'),
  ('Meeting', 'meeting');

-- Add category column to events table
ALTER TABLE public.events ADD COLUMN category_id UUID REFERENCES public.event_categories(id);