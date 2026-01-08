import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
  Users, 
  DollarSign, 
  FileText, 
  Calendar, 
  Briefcase,
  LayoutDashboard,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Megaphone,
  MessageSquare
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";

interface MenuItem {
  title: string;
  icon: React.ReactNode;
  path: string;
  roles: string[];
}

const menuItems: MenuItem[] = [
  {
    title: "Dashboard",
    icon: <LayoutDashboard className="w-5 h-5" />,
    path: "/admin",
    roles: ["superadmin", "admin_membership", "finance", "admin_content"]
  },
  {
    title: "User Management",
    icon: <Users className="w-5 h-5" />,
    path: "/admin/users",
    roles: ["superadmin", "admin_membership", "admin_angkatan"]
  },
  {
    title: "Finance",
    icon: <DollarSign className="w-5 h-5" />,
    path: "/admin/finance",
    roles: ["superadmin", "finance"]
  },
  {
    title: "News Management",
    icon: <FileText className="w-5 h-5" />,
    path: "/admin/news",
    roles: ["superadmin", "admin_content"]
  },
  {
    title: "Events",
    icon: <Calendar className="w-5 h-5" />,
    path: "/admin/events",
    roles: ["superadmin", "admin_content"]
  },
  {
    title: "Job Listings",
    icon: <Briefcase className="w-5 h-5" />,
    path: "/admin/jobs",
    roles: ["superadmin", "admin_content"]
  },
  {
    title: "Sponsors",
    icon: <Megaphone className="w-5 h-5" />,
    path: "/admin/sponsors",
    roles: ["superadmin", "admin_content"]
  },
  {
    title: "Role & Pengurus",
    icon: <Users className="w-5 h-5" />,
    path: "/admin/roles",
    roles: ["superadmin"]
  },
  {
    title: "Admin Angkatan",
    icon: <Users className="w-5 h-5" />,
    path: "/admin/admin-angkatan",
    roles: ["superadmin"]
  },
  {
    title: "Arsip Chat",
    icon: <MessageSquare className="w-5 h-5" />,
    path: "/admin/chat-archives",
    roles: ["superadmin"]
  }
];

export const AdminSidebar = ({ 
  userRoles, 
  mobile, 
  collapsed, 
  setCollapsed 
}: { 
  userRoles: string[]; 
  mobile?: boolean;
  collapsed?: boolean;
  setCollapsed?: (collapsed: boolean) => void;
}) => {
  const [localCollapsed, setLocalCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  // Use prop collapsed state if provided (desktop), otherwise use local state (mobile)
  const isCollapsed = mobile ? localCollapsed : (collapsed ?? false);
  const toggleCollapsed = mobile ? setLocalCollapsed : setCollapsed;

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast({
      title: "Logged out successfully",
      description: "You have been logged out of your account."
    });
    navigate("/login");
  };

  const filteredMenuItems = menuItems.filter(item => 
    item.roles.some(role => userRoles.includes(role))
  );

  return (
    <aside 
      className={`${mobile ? 'relative h-full' : 'fixed left-0 top-0 h-screen'} bg-sidebar border-r border-sidebar-border/30 shadow-2xl transition-all duration-300 z-50 ${
        mobile ? 'w-full' : isCollapsed ? "w-20" : "w-64"
      }`}
    >
      <div className="flex flex-col h-full">
        {/* Header */}
        {!mobile && (
          <div className="p-6 border-b border-sidebar-border/30">
            <div className="flex items-center justify-between">
              {!isCollapsed && (
                <h2 className="text-xl font-bold text-sidebar-foreground">
                  Admin Panel
                </h2>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => toggleCollapsed?.(!isCollapsed)}
                className="hover:bg-sidebar-accent/30 text-sidebar-foreground"
              >
                {isCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
              </Button>
            </div>
          </div>
        )}
        {mobile && (
          <div className="p-6 border-b border-sidebar-border/30">
            <h2 className="text-xl font-bold text-sidebar-foreground">
              Admin Panel
            </h2>
          </div>
        )}

        {/* Menu Items */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {filteredMenuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-lg shadow-sidebar-primary/30 font-semibold"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent/30 hover:text-sidebar-foreground"
                }`}
              >
                {item.icon}
                {(!isCollapsed || mobile) && <span className="font-medium">{item.title}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Action Buttons */}
        <div className="p-4 border-t border-sidebar-border/30 space-y-2">
          <Button
            variant="ghost"
            asChild
            className={`w-full justify-start gap-3 text-sidebar-foreground/80 hover:bg-sidebar-accent/30 hover:text-sidebar-foreground ${
              isCollapsed && !mobile ? "px-4" : ""
            }`}
          >
            <Link to="/profile">
              <Users className="w-5 h-5" />
              {(!isCollapsed || mobile) && <span>Member Area</span>}
            </Link>
          </Button>
          <Button
            variant="ghost"
            onClick={handleLogout}
            className={`w-full justify-start gap-3 text-sidebar-foreground/80 hover:bg-destructive/20 hover:text-destructive-foreground ${
              isCollapsed && !mobile ? "px-4" : ""
            }`}
          >
            <LogOut className="w-5 h-5" />
            {(!isCollapsed || mobile) && <span>Logout</span>}
          </Button>
        </div>
      </div>
    </aside>
  );
};
