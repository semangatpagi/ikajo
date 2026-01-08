import { Link } from "react-router-dom";
import logoIKASMAK from "@/assets/logoIKASMAK.png";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Menu, X, ChevronDown } from "lucide-react";
import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
interface PublicHeaderProps {
  className?: string;
}
const PublicHeader = ({
  className
}: PublicHeaderProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { label: "Home", path: "/" },
    { label: "Kabar IKASMAK", path: "/kabarIKA" },
    { label: "Industrial Relationship", path: "/industrial-relation" },
    { label: "Toko IKASMAK", path: "/products" }
  ];

  const tentangSubmenu = [
    { label: "Tentang IKASMAK", path: "/aboutus" },
    { label: "Contact & Perwakilan", path: "/contactus" }
  ];

  return <nav className={cn("bg-[#0d72c3] backdrop-blur-xl border-b border-white/20 py-3 px-4 sm:px-6 shadow-[0_8px_32px_0_rgba(13,114,195,0.37)] sticky top-0 z-50", className)}>
      <div className="max-w-7xl mx-auto flex items-center justify-between py-0">
        {/* Logo on the left */}
        <Link to="/" className="flex-shrink-0">
          <img src={logoIKASMAK} alt="IKA SMAK Logo" className="h-16 sm:h-20 object-fill" />
        </Link>
        
        {/* Desktop Menu items in the center/left area */}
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
          
          {/* Tentang IKASMAK Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger className="text-white hover:text-white/80 transition-colors text-sm font-medium whitespace-nowrap flex items-center gap-1">
              Tentang IKASMAK
              <ChevronDown className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="bg-background border-border">
              {tentangSubmenu.map((item) => (
                <DropdownMenuItem key={item.path} asChild>
                  <Link to={item.path} className="cursor-pointer">
                    {item.label}
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        
        {/* Desktop Member Area button on the right */}
        <div className="hidden lg:flex items-center">
          <Link to="/alumni">
            <Button className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg font-medium transition-all border border-white/20">
              Member Area
            </Button>
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <div className="flex lg:hidden items-center gap-2">
          <Link to="/alumni">
            <Button size="sm" className="bg-white/10 hover:bg-white/20 text-white px-3 py-1 text-xs rounded-lg font-medium transition-all border border-white/20">
              Member
            </Button>
          </Link>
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
                
                {/* Tentang IKASMAK Submenu */}
                <div className="border-t border-border pt-4">
                  <p className="text-xs text-muted-foreground px-3 mb-2">Tentang IKASMAK</p>
                  {tentangSubmenu.map((item) => (
                    <Link 
                      key={item.path}
                      to={item.path} 
                      onClick={() => setIsOpen(false)}
                      className="text-foreground hover:text-primary transition-colors text-sm py-2 px-3 hover:bg-primary/5 rounded-lg block"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
                
                <Link 
                  to="/alumni" 
                  onClick={() => setIsOpen(false)}
                  className="mt-4"
                >
                  <Button className="w-full bg-primary hover:bg-primary/90 text-white">
                    Member Area
                  </Button>
                </Link>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>;
};
export default PublicHeader;