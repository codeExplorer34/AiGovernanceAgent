import { CalendarDays, Search, Moon, Sun, ChevronDown } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback } from "./ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "./ui/dropdown-menu";
import { useTheme } from "./theme-provider";
import { toast } from "sonner";

interface TopBarProps {
  timeFilter: string;
  onTimeFilterChange: (filter: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export function TopBar({ timeFilter, onTimeFilterChange, searchQuery, onSearchChange }: TopBarProps) {
  const { theme, setTheme } = useTheme();

  const timeFilterOptions = [
    { value: "today", label: "Today" },
    { value: "7days", label: "Last 7 Days" },
    { value: "30days", label: "Last 30 Days" }
  ];

  const currentFilterLabel = timeFilterOptions.find(opt => opt.value === timeFilter)?.label || "Last 7 Days";

  return (
    <header className="h-16 border-b border-border bg-card px-4 flex items-center justify-between gap-2 md:gap-6 md:px-6">
      <div className="flex items-center gap-4">
        <div className="hidden items-center gap-2 whitespace-nowrap text-sm text-muted-foreground lg:flex">
          <span>Governance</span>
          <span className="opacity-30">/</span>
          <span className="text-foreground font-medium">{currentFilterLabel}</span>
        </div>
      </div>
      <div className="min-w-0 flex-1 max-w-xl">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search AI events, policies, models..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 md:gap-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" aria-label={`Time range: ${currentFilterLabel}`}>
              <CalendarDays className="w-4 h-4 sm:hidden" />
              <span className="hidden sm:inline">{currentFilterLabel}</span>
              <ChevronDown className="hidden w-4 h-4 ml-2 sm:block" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {timeFilterOptions.map((option) => (
              <DropdownMenuItem

                key={option.value}
                onClick={() => onTimeFilterChange(option.value)}
              >
                {option.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          variant="outline"
          size="icon"
          aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          {theme === "dark" ? (
            <Sun className="w-4 h-4" />
          ) : (
            <Moon className="w-4 h-4" />
          )}
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="gap-2 px-1 md:px-4" aria-label="Account menu">
              <Avatar className="w-8 h-8">
                <AvatarFallback className="bg-primary text-primary-foreground text-xs">CO</AvatarFallback>
              </Avatar>
              <div className="hidden text-left md:block">
                <div className="text-sm">Compliance Officer</div>
                <div className="text-xs text-muted-foreground">admin@company.com</div>
              </div>
              <ChevronDown className="hidden w-4 h-4 md:block" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => toast.info("Opening user profile settings...")}>
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => toast.info("Security and interface preferences loading...")}>
              Preferences
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-blocked-ink"
              onClick={() => toast.warning("Session termination requested...")}
            >
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

