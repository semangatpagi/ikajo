import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import logoIKASMAK from "@/assets/logoIKASMAK.png";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { LogOut, User as UserIcon, Shield, Menu } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

interface UserProfile {
  full_name: string;
  email: string;
  avatar_url: string | null;
}

const Navigation = () => {
  const navigate = useNavigate();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  
  useEffect(() => {
    const fetchUserProfile = async () => {
      const {
        data: {
          user
        }
      } = await supabase.auth.getUser();
      if (user) {
        const {
          data: profile
        } = await supabase.from("profiles").select("full_name, email, avatar_url").eq("id", user.id).single();
        if (profile) {
          setUserProfile(profile);
        }

        // Check if user is admin
        const { data: roles } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", user.id);
        
        if (roles) {
          const hasAdminRole = roles.some(r => r.role === 'superadmin' || r.role === 'admin_membership' || r.role === 'admin_content' || r.role === 'finance');
          setIsAdmin(hasAdminRole);
        }
      }
    };
    fetchUserProfile();
  }, []);

  const handleLogout = async () => {
    const {
      error
    } = await supabase.auth.signOut();
    if (error) {
      toast.error("Gagal logout");
    } else {
      toast.success("Berhasil logout");
      navigate("/login");
    }
  };

  const menuItems = [
    { label: "Home", path: "/profile" },
    { label: "Alumni", path: "/alumni" },
    { label: "Event", path: "/events" },
    { label: "Lowongan Kerja", path: "/lowongan-kerja" },
    { label: "Blog", path: "/blog" },
    { label: "Statistik", path: "/statistik" },
  ];

  return (
    <nav className="bg-[#0d72c3] backdrop-blur-xl border-b border-white/20 py-3 px-4 sm:px-6 shadow-[0_8px_32px_0_rgba(13,114,195,0.37)] sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between py-[4px]">
        {/* Logo on the left */}
        <Link to="/profile" className="flex-shrink-0">
          <img src={logoIKASMAK} alt="IKA SMAK Logo" className="h-12 object-contain" />
        </Link>
        
        {/* Desktop Menu items */}
        <div className="hidden lg:flex items-center space-x-6 ml-8">
          {menuItems.map((item) => (
            <Link 
              key={item.path}
              to={item.path} 
              className="text-white hover:text-white/80 transition-colors text-sm font-medium whitespace-nowrap"
            >
              {item.label}
            </Link>
          ))}
        </div>
        
        {/* Desktop User dropdown */}
        <div className="hidden lg:flex items-center">
          {userProfile ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center space-x-2 hover:opacity-80 transition-opacity focus:outline-none">
                  <Avatar className="h-9 w-9 border-2 border-white/20">
                    <AvatarImage src={userProfile?.avatar_url || undefined} />
                    <AvatarFallback className="bg-white/10 text-white">
                      {userProfile?.full_name?.charAt(0) || "U"}
                    </AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-background border-border">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none text-foreground">
                      {userProfile?.full_name || "User"}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {userProfile?.email || ""}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {isAdmin && (
                  <DropdownMenuItem 
                    onClick={() => navigate("/admin")} 
                    className="cursor-pointer bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary focus:bg-primary/20 focus:text-primary"
                  >
                    <Shield className="mr-2 h-4 w-4" />
                    <span className="font-semibold">Admin Area</span>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => navigate("/profile")} className="cursor-pointer">
                  <UserIcon className="mr-2 h-4 w-4" />
                  <span>Profil Saya</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-destructive focus:text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link to="/login">
              <Button className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg font-medium transition-all border border-white/20">
                Member Area
              </Button>
            </Link>
          )}
        </div>

        {/* Mobile Menu */}
        <div className="flex lg:hidden items-center gap-2">
          {/* Mobile User Avatar */}
          {userProfile && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center hover:opacity-80 transition-opacity focus:outline-none">
                  <Avatar className="h-8 w-8 border-2 border-white/20">
                    <AvatarImage src={userProfile?.avatar_url || undefined} />
                    <AvatarFallback className="bg-white/10 text-white text-xs">
                      {userProfile?.full_name?.charAt(0) || "U"}
                    </AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-background border-border">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none text-foreground">
                      {userProfile?.full_name || "User"}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {userProfile?.email || ""}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {isAdmin && (
                  <DropdownMenuItem 
                    onClick={() => navigate("/admin")} 
                    className="cursor-pointer bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary focus:bg-primary/20 focus:text-primary"
                  >
                    <Shield className="mr-2 h-4 w-4" />
                    <span className="font-semibold">Admin Area</span>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => navigate("/profile")} className="cursor-pointer">
                  <UserIcon className="mr-2 h-4 w-4" />
                  <span>Profil Saya</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-destructive focus:text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* Hamburger Menu */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon"
                className="text-white hover:bg-white/10"
              >
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[280px] bg-background z-[100]">
              <SheetHeader>
                <SheetTitle className="text-left">Menu</SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-4 mt-6">
                {menuItems.map((item) => (
                  <Link 
                    key={item.path}
                    to={item.path} 
                    onClick={() => setIsOpen(false)}
                    className="text-foreground hover:text-primary transition-colors text-base font-medium py-2 px-3 hover:bg-primary/5 rounded-lg"
                  >
                    {item.label}
                  </Link>
                ))}
                
                {/* Admin Area Link for Mobile */}
                {isAdmin && (
                  <div className="border-t border-border pt-4">
                    <Link 
                      to="/admin" 
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-2 text-primary font-semibold py-2 px-3 hover:bg-primary/10 rounded-lg"
                    >
                      <Shield className="h-4 w-4" />
                      Admin Area
                    </Link>
                  </div>
                )}
                
                {/* Logout Button for Mobile */}
                {userProfile && (
                  <div className="border-t border-border pt-4 mt-auto">
                    <Button 
                      variant="destructive" 
                      className="w-full"
                      onClick={() => {
                        handleLogout();
                        setIsOpen(false);
                      }}
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Logout
                    </Button>
                  </div>
                )}

                {/* Login Button for non-authenticated users */}
                {!userProfile && (
                  <Link 
                    to="/login" 
                    onClick={() => setIsOpen(false)}
                    className="mt-4"
                  >
                    <Button className="w-full bg-primary hover:bg-primary/90 text-white">
                      Member Area
                    </Button>
                  </Link>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
