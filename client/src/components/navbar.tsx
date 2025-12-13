import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { 
  LayoutDashboard, 
  MessageCircle, 
  GraduationCap, 
  LogOut,
  TrendingUp
} from "lucide-react";
import { getStoredUser, clearStoredUser } from "@/lib/auth";
import logoImage from "@assets/image_1765651936704.png";

export function Navbar() {
  const [location, setLocation] = useLocation();
  const user = getStoredUser();

  const handleLogout = () => {
    clearStoredUser();
    setLocation("/");
  };

  const navItems = [
    { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { path: "/chat", label: "Chat", icon: MessageCircle },
    { path: "/progress", label: "Progress", icon: TrendingUp },
    { path: "/academic-history", label: "Results", icon: GraduationCap },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-background/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          <Link href="/dashboard">
            <div className="flex items-center gap-2 cursor-pointer">
              <img src={logoImage} alt="MindSpark" className="h-10 w-auto" />
              <div className="flex flex-col">
                <span className="font-bold text-lg text-white leading-tight" data-testid="text-brand">
                  MINDSPARK
                </span>
                <span className="text-xs text-white/60 tracking-wider">E-LEARNING</span>
              </div>
            </div>
          </Link>

          <div className="flex items-center gap-2 flex-wrap">
            {navItems.map((item) => {
              const isActive = location === item.path;
              return (
                <Link key={item.path} href={item.path}>
                  <Button
                    variant={isActive ? "secondary" : "ghost"}
                    size="sm"
                    className={isActive ? "text-white" : "text-white/70"}
                    data-testid={`link-${item.label.toLowerCase()}`}
                  >
                    <item.icon className="w-4 h-4 mr-2" />
                    <span className="hidden sm:inline">{item.label}</span>
                  </Button>
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            {user && (
              <span className="text-sm text-white/70 hidden md:block" data-testid="text-username">
                {user.userName}
              </span>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={handleLogout}
              className="text-white/70"
              data-testid="button-logout"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}
