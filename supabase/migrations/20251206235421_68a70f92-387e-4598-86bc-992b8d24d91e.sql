-- Update default values for privacy_settings to all be enabled
ALTER TABLE public.privacy_settings 
  ALTER COLUMN show_email SET DEFAULT true,
  ALTER COLUMN show_phone SET DEFAULT true,
  ALTER COLUMN show_address SET DEFAULT true;

-- Also update existing records that have false values to true
UPDATE public.privacy_settings 
SET 
  show_email = true,
  show_phone = true,
  show_address = true,
  show_professional_info = true,
  show_education = true,
  show_work_history = true,
  show_skills = true,
  show_social_media = true;