-- Create board_members table for pengurus
CREATE TABLE public.board_members (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  position TEXT NOT NULL,
  position_order INTEGER NOT NULL DEFAULT 999,
  avatar_url TEXT,
  is_active BOOLEAN DEFAULT true,
  period_start INTEGER NOT NULL DEFAULT 2024,
  period_end INTEGER NOT NULL DEFAULT 2028,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.board_members ENABLE ROW LEVEL SECURITY;

-- Anyone can view active board members
CREATE POLICY "Anyone can view active board members"
ON public.board_members
FOR SELECT
USING (is_active = true);

-- Superadmins can manage all board members
CREATE POLICY "Superadmins can manage all board members"
ON public.board_members
FOR ALL
USING (has_role(auth.uid(), 'superadmin'::app_role));

-- Create trigger for updated_at
CREATE TRIGGER update_board_members_updated_at
BEFORE UPDATE ON public.board_members
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();