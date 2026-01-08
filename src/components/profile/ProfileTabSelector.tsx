import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import * as React from "react";

const TABLET_BREAKPOINT = 1024;

interface TabOption {
  value: string;
  label: string;
  isNew?: boolean;
}

interface ProfileTabSelectorProps {
  tabs: TabOption[];
  currentTab: string;
  onTabChange: (value: string) => void;
}

const ProfileTabSelector = ({ tabs, currentTab, onTabChange }: ProfileTabSelectorProps) => {
  const [isMobileOrTablet, setIsMobileOrTablet] = React.useState<boolean>(false);

  React.useEffect(() => {
    const checkBreakpoint = () => {
      setIsMobileOrTablet(window.innerWidth < TABLET_BREAKPOINT);
    };
    const mql = window.matchMedia(`(max-width: ${TABLET_BREAKPOINT - 1}px)`);
    mql.addEventListener("change", checkBreakpoint);
    checkBreakpoint();
    return () => mql.removeEventListener("change", checkBreakpoint);
  }, []);

  // Mobile/Tablet: Show dropdown
  if (isMobileOrTablet) {
    const currentTabLabel = tabs.find(t => t.value === currentTab)?.label || "Menu";
    
    return (
      <div className="w-full mb-4">
        <Select value={currentTab} onValueChange={onTabChange}>
          <SelectTrigger className="w-full bg-background border-border">
            <SelectValue placeholder="Pilih Menu">
              <div className="flex items-center gap-2">
                <span>{currentTabLabel}</span>
                {tabs.find(t => t.value === currentTab)?.isNew && (
                  <Badge variant="destructive" className="text-[10px]">new</Badge>
                )}
              </div>
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="bg-background border-border z-50">
            {tabs.map((tab) => (
              <SelectItem key={tab.value} value={tab.value}>
                <div className="flex items-center gap-2">
                  <span>{tab.label}</span>
                  {tab.isNew && (
                    <Badge variant="destructive" className="text-[10px]">new</Badge>
                  )}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  }

  // Desktop: Show tabs
  return (
    <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent space-x-1">
      {tabs.map((tab) => (
        <TabsTrigger
          key={tab.value}
          value={tab.value}
          className="rounded-t-md rounded-b-none data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none border-b-2 border-transparent data-[state=active]:border-primary px-6 py-3 text-sm whitespace-nowrap"
        >
          {tab.label}
          {tab.isNew && (
            <Badge variant="destructive" className="ml-2 text-xs">new</Badge>
          )}
        </TabsTrigger>
      ))}
    </TabsList>
  );
};

export default ProfileTabSelector;
