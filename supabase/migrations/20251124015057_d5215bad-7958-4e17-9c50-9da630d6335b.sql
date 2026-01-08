-- Create job_vacancies table for managing lowongan kerja
CREATE TABLE public.job_vacancies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  company_name TEXT NOT NULL,
  description TEXT,
  requirements TEXT,
  location TEXT,
  salary_range TEXT,
  job_type TEXT CHECK (job_type IN ('full-time', 'part-time', 'contract', 'internship', 'freelance')),
  category TEXT,
  contact_info JSONB DEFAULT '{}'::jsonb,
  image_url TEXT,
  is_active BOOLEAN DEFAULT true,
  featured BOOLEAN DEFAULT false,
  posted_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS
ALTER TABLE public.job_vacancies ENABLE ROW LEVEL SECURITY;

-- Anyone can view active job vacancies
CREATE POLICY "Anyone can view active job vacancies"
ON public.job_vacancies
FOR SELECT
USING (is_active = true AND (expires_at IS NULL OR expires_at > NOW()));

-- Admin content can view all job vacancies
CREATE POLICY "Admins can view all job vacancies"
ON public.job_vacancies
FOR SELECT
USING (
  has_role(auth.uid(), 'superadmin'::app_role) OR 
  has_role(auth.uid(), 'admin_content'::app_role)
);

-- Admin content can create job vacancies
CREATE POLICY "Admins can create job vacancies"
ON public.job_vacancies
FOR INSERT
WITH CHECK (
  has_role(auth.uid(), 'superadmin'::app_role) OR 
  has_role(auth.uid(), 'admin_content'::app_role)
);

-- Admin content can update job vacancies
CREATE POLICY "Admins can update job vacancies"
ON public.job_vacancies
FOR UPDATE
USING (
  has_role(auth.uid(), 'superadmin'::app_role) OR 
  has_role(auth.uid(), 'admin_content'::app_role)
);

-- Admin content can delete job vacancies
CREATE POLICY "Admins can delete job vacancies"
ON public.job_vacancies
FOR DELETE
USING (
  has_role(auth.uid(), 'superadmin'::app_role) OR 
  has_role(auth.uid(), 'admin_content'::app_role)
);

-- Trigger for automatic timestamp updates
CREATE TRIGGER update_job_vacancies_updated_at
BEFORE UPDATE ON public.job_vacancies
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create job_categories table
CREATE TABLE public.job_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on job_categories
ALTER TABLE public.job_categories ENABLE ROW LEVEL SECURITY;

-- Anyone can view job categories
CREATE POLICY "Anyone can view job categories"
ON public.job_categories
FOR SELECT
USING (true);

-- Admins can manage job categories
CREATE POLICY "Admins can manage job categories"
ON public.job_categories
FOR ALL
USING (
  has_role(auth.uid(), 'superadmin'::app_role) OR 
  has_role(auth.uid(), 'admin_content'::app_role)
);

-- Insert default job categories
INSERT INTO public.job_categories (name, slug) VALUES
  ('Teknologi Informasi', 'teknologi-informasi'),
  ('Teknik Kimia', 'teknik-kimia'),
  ('Laboratorium', 'laboratorium'),
  ('Quality Control', 'quality-control'),
  ('Research & Development', 'research-development'),
  ('Produksi', 'produksi'),
  ('Pendidikan', 'pendidikan'),
  ('Lainnya', 'lainnya');