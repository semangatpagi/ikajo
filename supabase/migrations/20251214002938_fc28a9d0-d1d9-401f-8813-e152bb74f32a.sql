
-- Create chat_messages table for real-time chat
CREATE TABLE public.chat_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  room_type TEXT NOT NULL CHECK (room_type IN ('global', 'angkatan')),
  angkatan INTEGER NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  is_archived BOOLEAN NOT NULL DEFAULT false
);

-- Create chat_archives table for archived messages
CREATE TABLE public.chat_archives (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  archive_date DATE NOT NULL,
  room_type TEXT NOT NULL,
  angkatan INTEGER NULL,
  messages JSONB NOT NULL DEFAULT '[]'::jsonb,
  message_count INTEGER NOT NULL DEFAULT 0,
  archived_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  archived_by TEXT NULL
);

-- Create chat_settings table for auto-archive configuration
CREATE TABLE public.chat_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  setting_key TEXT NOT NULL UNIQUE,
  setting_value JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_by UUID NULL
);

-- Insert default auto-archive settings
INSERT INTO public.chat_settings (setting_key, setting_value) VALUES 
('auto_archive', '{"enabled": false, "times": ["00:00", "12:00"], "timezone": "Asia/Makassar"}');

-- Enable RLS
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_archives ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for chat_messages
CREATE POLICY "Authenticated users can view non-archived messages"
ON public.chat_messages FOR SELECT
USING (
  auth.uid() IS NOT NULL 
  AND is_archived = false
  AND (
    room_type = 'global' 
    OR (room_type = 'angkatan' AND angkatan = (SELECT angkatan FROM profiles WHERE id = auth.uid()))
  )
);

CREATE POLICY "Authenticated users can insert messages"
ON public.chat_messages FOR INSERT
WITH CHECK (
  auth.uid() = user_id
  AND (
    room_type = 'global'
    OR (room_type = 'angkatan' AND angkatan = (SELECT angkatan FROM profiles WHERE id = auth.uid()))
  )
);

CREATE POLICY "Users can delete their own messages"
ON public.chat_messages FOR DELETE
USING (auth.uid() = user_id);

CREATE POLICY "Superadmins can manage all messages"
ON public.chat_messages FOR ALL
USING (has_role(auth.uid(), 'superadmin'));

-- RLS Policies for chat_archives
CREATE POLICY "Superadmins can view archives"
ON public.chat_archives FOR SELECT
USING (has_role(auth.uid(), 'superadmin'));

CREATE POLICY "Superadmins can manage archives"
ON public.chat_archives FOR ALL
USING (has_role(auth.uid(), 'superadmin'));

-- RLS Policies for chat_settings
CREATE POLICY "Anyone can view chat settings"
ON public.chat_settings FOR SELECT
USING (true);

CREATE POLICY "Superadmins can manage chat settings"
ON public.chat_settings FOR ALL
USING (has_role(auth.uid(), 'superadmin'));

-- Enable realtime for chat_messages
ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages;

-- Create index for better query performance
CREATE INDEX idx_chat_messages_room ON public.chat_messages(room_type, angkatan, is_archived);
CREATE INDEX idx_chat_messages_created ON public.chat_messages(created_at DESC);
CREATE INDEX idx_chat_archives_date ON public.chat_archives(archive_date DESC);
