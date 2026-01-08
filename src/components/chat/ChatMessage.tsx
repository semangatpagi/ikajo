import { format } from "date-fns";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

interface ChatMessageProps {
  id: string;
  message: string;
  createdAt: string;
  user: {
    id: string;
    full_name: string;
    avatar_url: string | null;
    angkatan: number | null;
  };
  isOwn: boolean;
  onDelete?: (id: string) => void;
}

const ChatMessage = ({ id, message, createdAt, user, isOwn, onDelete }: ChatMessageProps) => {
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className={`flex gap-3 ${isOwn ? "flex-row-reverse" : ""}`}>
      <Avatar className="h-8 w-8 flex-shrink-0">
        <AvatarImage src={user.avatar_url || ""} alt={user.full_name} />
        <AvatarFallback className="text-xs bg-primary/10 text-primary">
          {getInitials(user.full_name)}
        </AvatarFallback>
      </Avatar>
      
      <div className={`flex flex-col max-w-[70%] ${isOwn ? "items-end" : ""}`}>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-medium text-foreground">
            {user.full_name}
          </span>
          {user.angkatan && (
            <span className="text-xs text-muted-foreground">
              '{String(user.angkatan).slice(-2)}
            </span>
          )}
          <span className="text-xs text-muted-foreground">
            {format(new Date(createdAt), "HH:mm")}
          </span>
        </div>
        
        <div className={`group relative rounded-lg px-3 py-2 ${
          isOwn 
            ? "bg-primary text-primary-foreground" 
            : "bg-muted"
        }`}>
          <p className="text-sm whitespace-pre-wrap break-words">{message}</p>
          
          {isOwn && onDelete && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute -right-8 top-0 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => onDelete(id)}
            >
              <Trash2 className="h-3 w-3 text-destructive" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
