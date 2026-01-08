import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Loader2 } from "lucide-react";
import { toast } from "sonner";
import ChatMessage from "./ChatMessage";

interface Message {
  id: string;
  user_id: string;
  message: string;
  created_at: string;
  room_type: string;
  angkatan: number | null;
  user: {
    id: string;
    full_name: string;
    avatar_url: string | null;
    angkatan: number | null;
  };
}

interface ChatRoomProps {
  roomType: "global" | "angkatan";
  angkatan?: number | null;
  currentUserId: string;
}

const ChatRoom = ({ roomType, angkatan, currentUserId }: ChatRoomProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    fetchMessages();
    
    // Subscribe to real-time updates
    const channel = supabase
      .channel(`chat-${roomType}-${angkatan || 'all'}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: roomType === 'global' 
            ? `room_type=eq.global`
            : `room_type=eq.angkatan,angkatan=eq.${angkatan}`
        },
        async (payload) => {
          // Fetch user info for the new message
          const { data: userData } = await supabase
            .from('profiles')
            .select('id, full_name, avatar_url, angkatan')
            .eq('id', payload.new.user_id)
            .single();
          
          if (userData) {
            const newMsg: Message = {
              ...(payload.new as any),
              user: userData
            };
            setMessages(prev => [...prev, newMsg]);
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'chat_messages',
        },
        (payload) => {
          setMessages(prev => prev.filter(m => m.id !== payload.old.id));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomType, angkatan]);

  useEffect(() => {
    // Auto scroll to bottom when new messages arrive
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const fetchMessages = async () => {
    try {
      let query = supabase
        .from('chat_messages')
        .select('*')
        .eq('room_type', roomType)
        .eq('is_archived', false)
        .order('created_at', { ascending: true })
        .limit(100);

      if (roomType === 'angkatan' && angkatan) {
        query = query.eq('angkatan', angkatan);
      }

      const { data, error } = await query;
      
      if (error) throw error;

      // Fetch user profiles for all messages
      if (data && data.length > 0) {
        const userIds = [...new Set(data.map(m => m.user_id))];
        const { data: profiles } = await supabase
          .from('profiles')
          .select('id, full_name, avatar_url, angkatan')
          .in('id', userIds);

        const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);
        
        const messagesWithUsers = data.map(m => ({
          ...m,
          user: profileMap.get(m.user_id) || {
            id: m.user_id,
            full_name: 'Unknown',
            avatar_url: null,
            angkatan: null
          }
        }));

        setMessages(messagesWithUsers);
      } else {
        setMessages([]);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast.error('Gagal memuat pesan');
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim()) return;

    setSending(true);
    try {
      const { error } = await supabase.from('chat_messages').insert({
        user_id: currentUserId,
        room_type: roomType,
        angkatan: roomType === 'angkatan' ? angkatan : null,
        message: newMessage.trim()
      });

      if (error) throw error;
      setNewMessage("");
      textareaRef.current?.focus();
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Gagal mengirim pesan');
    } finally {
      setSending(false);
    }
  };

  const deleteMessage = async (messageId: string) => {
    try {
      const { error } = await supabase
        .from('chat_messages')
        .delete()
        .eq('id', messageId);

      if (error) throw error;
      toast.success('Pesan dihapus');
    } catch (error) {
      console.error('Error deleting message:', error);
      toast.error('Gagal menghapus pesan');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[500px] border rounded-lg bg-card">
      {/* Messages area */}
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <p>Belum ada pesan. Mulai percakapan!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg) => (
              <ChatMessage
                key={msg.id}
                id={msg.id}
                message={msg.message}
                createdAt={msg.created_at}
                user={msg.user}
                isOwn={msg.user_id === currentUserId}
                onDelete={msg.user_id === currentUserId ? deleteMessage : undefined}
              />
            ))}
          </div>
        )}
      </ScrollArea>

      {/* Input area */}
      <div className="border-t p-4">
        <div className="flex gap-2">
          <Textarea
            ref={textareaRef}
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ketik pesan..."
            className="min-h-[44px] max-h-[120px] resize-none"
            rows={1}
          />
          <Button 
            onClick={sendMessage} 
            disabled={!newMessage.trim() || sending}
            size="icon"
            className="h-11 w-11 flex-shrink-0"
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          Tekan Enter untuk mengirim, Shift+Enter untuk baris baru
        </p>
      </div>
    </div>
  );
};

export default ChatRoom;
