-- Remove overly restrictive check constraint on domisili
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_domisili_check;

-- Also remove any similar constraints that might exist
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_kota_check;
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_provinsi_check;