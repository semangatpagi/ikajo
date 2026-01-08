-- Create verification status enum
CREATE TYPE public.verification_status AS ENUM ('pending', 'verified', 'rejected');

-- Add verification_status column to profiles
ALTER TABLE public.profiles 
ADD COLUMN verification_status public.verification_status DEFAULT 'pending';

-- Update existing data: verified users get 'verified', others stay 'pending'
UPDATE public.profiles 
SET verification_status = CASE 
  WHEN is_verified = true THEN 'verified'::public.verification_status
  ELSE 'pending'::public.verification_status
END;