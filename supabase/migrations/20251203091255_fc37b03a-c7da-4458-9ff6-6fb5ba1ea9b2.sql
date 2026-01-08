-- Add tempat_lahir and tanggal_lahir columns to profiles table
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS tempat_lahir text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS tanggal_lahir date;