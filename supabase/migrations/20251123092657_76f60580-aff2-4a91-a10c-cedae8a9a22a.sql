-- Create event types enum
CREATE TYPE public.event_type AS ENUM ('angkatan', 'pengurus', 'ikasmak');

-- Create events table
CREATE TABLE public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  event_type public.event_type NOT NULL,
  angkatan INTEGER,
  start_date TIMESTAMP WITH TIME ZONE NOT NULL,
  end_date TIMESTAMP WITH TIME ZONE,
  location TEXT,
  image_url TEXT,
  max_participants INTEGER,
  is_active BOOLEAN DEFAULT true,
  created_by UUID REFERENCES auth.users(id) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create event attendances table
CREATE TABLE public.event_attendances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES public.events(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  status TEXT DEFAULT 'confirmed',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(event_id, user_id)
);

-- Enable RLS
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_attendances ENABLE ROW LEVEL SECURITY;

-- RLS Policies for events
CREATE POLICY "Admins can manage all events"
  ON public.events
  FOR ALL
  USING (has_role(auth.uid(), 'superadmin'::app_role) OR has_role(auth.uid(), 'admin_content'::app_role));

CREATE POLICY "Users can view active events"
  ON public.events
  FOR SELECT
  USING (is_active = true);

-- RLS Policies for event_attendances
CREATE POLICY "Admins can view all attendances"
  ON public.event_attendances
  FOR SELECT
  USING (has_role(auth.uid(), 'superadmin'::app_role) OR has_role(auth.uid(), 'admin_content'::app_role));

CREATE POLICY "Users can view their own attendances"
  ON public.event_attendances
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own attendances"
  ON public.event_attendances
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own attendances"
  ON public.event_attendances
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own attendances"
  ON public.event_attendances
  FOR DELETE
  USING (auth.uid() = user_id);

-- Triggers for updated_at
CREATE TRIGGER update_events_updated_at
  BEFORE UPDATE ON public.events
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();