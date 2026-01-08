-- Add foreign key for alumni_plus_requests to profiles
ALTER TABLE public.alumni_plus_requests 
ADD CONSTRAINT alumni_plus_requests_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;