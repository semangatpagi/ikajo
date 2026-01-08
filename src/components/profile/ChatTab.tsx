import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Globe, Users } from "lucide-react";
import ChatRoom from "@/components/chat/ChatRoom";

interface ChatTabProps {
  currentUserId: string;
  userAngkatan: number | null;
}

const ChatTab = ({ currentUserId, userAngkatan }: ChatTabProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Chatroom Alumni
        </CardTitle>
        <CardDescription>
          Berinteraksi dengan sesama alumni IKASMAK
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="global" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="global" className="flex items-center gap-2">
              <Globe className="h-4 w-4" />
              Global
            </TabsTrigger>
            <TabsTrigger 
              value="angkatan" 
              className="flex items-center gap-2"
              disabled={!userAngkatan}
            >
              <Users className="h-4 w-4" />
              Angkatan {userAngkatan ? `'${String(userAngkatan).slice(-2)}` : ''}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="global">
            <ChatRoom 
              roomType="global" 
              currentUserId={currentUserId} 
            />
          </TabsContent>

          <TabsContent value="angkatan">
            {userAngkatan ? (
              <ChatRoom 
                roomType="angkatan" 
                angkatan={userAngkatan}
                currentUserId={currentUserId} 
              />
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <p>Anda belum memiliki data angkatan.</p>
                <p className="text-sm">Silakan lengkapi profil Anda terlebih dahulu.</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default ChatTab;
