import { Bell, Search, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export function Header() {
  return (
    <header className="bg-card border-b border-border h-16 px-6 flex items-center justify-between shadow-sm">
      <div className="flex items-center space-x-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search transactions, contracts..."
            className="pl-10 w-96"
          />
        </div>
      </div>

      <div className="flex items-center space-x-4">
        {/* Language Selector */}
        <Button variant="ghost" size="sm" className="text-muted-foreground">
          <Globe className="h-4 w-4 mr-2" />
          FR
        </Button>

        {/* Notifications */}
        <Button variant="ghost" size="sm" className="relative">
          <Bell className="h-5 w-5" />
          <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 bg-danger text-danger-foreground text-xs flex items-center justify-center">
            3
          </Badge>
        </Button>

        {/* System Status */}
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-success rounded-full animate-pulse-soft"></div>
          <span className="text-sm text-muted-foreground">System Online</span>
        </div>
      </div>
    </header>
  );
}