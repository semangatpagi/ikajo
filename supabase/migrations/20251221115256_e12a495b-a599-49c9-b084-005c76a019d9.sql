-- Sync existing data: align is_verified with verification_status
UPDATE public.profiles 
SET is_verified = true 
WHERE verification_status = 'verified' AND (is_verified = false OR is_verified IS NULL);

UPDATE public.profiles 
SET is_verified = false 
WHERE verification_status IN ('pending', 'rejected') AND is_verified = true;

-- Add DELETE policy for admins
CREATE POLICY "Admins can delete profiles"
ON public.profiles
FOR DELETE
USING (
  has_role(auth.uid(), 'superadmin'::app_role) OR 
  has_role(auth.uid(), 'admin_membership'::app_role)
);