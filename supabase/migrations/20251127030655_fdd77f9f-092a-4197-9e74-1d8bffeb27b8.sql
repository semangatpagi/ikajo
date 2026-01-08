-- Add alumni_plus role to app_role enum
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'alumni_plus';