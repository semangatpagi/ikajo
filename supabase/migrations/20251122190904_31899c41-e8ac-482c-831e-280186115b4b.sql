-- Add new columns to profiles table for registration fields
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS angkatan INTEGER,
ADD COLUMN IF NOT EXISTS tahun_masuk INTEGER,
ADD COLUMN IF NOT EXISTS tahun_keluar INTEGER,
ADD COLUMN IF NOT EXISTS alamat TEXT,
ADD COLUMN IF NOT EXISTS domisili TEXT CHECK (domisili IN ('Indonesia', 'Luar Negeri')),
ADD COLUMN IF NOT EXISTS provinsi TEXT,
ADD COLUMN IF NOT EXISTS kota TEXT,
ADD COLUMN IF NOT EXISTS negara TEXT;

-- Update the handle_new_user function to include new fields
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO public.profiles (
    id, 
    full_name, 
    email, 
    graduation_year,
    angkatan,
    tahun_masuk,
    tahun_keluar,
    alamat,
    domisili,
    provinsi,
    kota,
    negara
  )
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    NEW.email,
    (NEW.raw_user_meta_data->>'graduation_year')::INTEGER,
    (NEW.raw_user_meta_data->>'angkatan')::INTEGER,
    (NEW.raw_user_meta_data->>'tahun_masuk')::INTEGER,
    (NEW.raw_user_meta_data->>'tahun_keluar')::INTEGER,
    NEW.raw_user_meta_data->>'alamat',
    NEW.raw_user_meta_data->>'domisili',
    NEW.raw_user_meta_data->>'provinsi',
    NEW.raw_user_meta_data->>'kota',
    NEW.raw_user_meta_data->>'negara'
  );
  
  -- Assign default 'alumni' role
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'alumni');
  
  RETURN NEW;
END;
$function$;