-- Update RLS policies for profiles table to allow viewing other alumni
-- Drop existing restrictive policy
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;

-- Create new policy that allows authenticated users to view all profiles
CREATE POLICY "Authenticated users can view all profiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (true);

-- Ensure privacy_settings policies allow viewing own settings
-- (already exists, just confirming)

-- Add policy to allow viewing privacy settings when viewing profiles
-- This will be used by the application to respect privacy settings
CREATE POLICY "Users can view privacy settings of profiles they can see"
ON public.privacy_settings
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = privacy_settings.user_id
  )
);