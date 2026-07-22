import { Link, useLocation } from "wouter"
import { Compass, LayoutDashboard, Search, MessageSquare, Map, Users, User, Sun } from "lucide-react"
import { cn } from "@/lib/utils"

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/opportunities", label: "Opportunities", icon: Search },
  { href: "/mentor", label: "AI Mentor", icon: MessageSquare },
  { href: "/roadmap", label: "Roadmap", icon: Map },
  { href: "/community", label: "Community", icon: Users },
  { href: "/profile", label: "Profile", icon: User },
]

export function Sidebar() {
  const [location] = useLocation()

  return (
    <aside className="w-64 border-r bg-sidebar text-sidebar-foreground flex flex-col h-[100dvh] sticky top-0 shrink-0">
      <div className="p-6 flex items-center gap-3">
        <div className="bg-sidebar-primary text-sidebar-primary-foreground p-2 rounded-xl">
          <Sun className="h-6 w-6" />
        </div>
        <span className="font-serif text-2xl font-bold tracking-tight text-sidebar-primary">PathLift</span>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const isActive = location === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-colors text-sm font-medium",
                isActive 
                  ? "bg-sidebar-accent text-sidebar-accent-foreground" 
                  : "hover:bg-sidebar-accent/50 text-sidebar-foreground/80 hover:text-sidebar-foreground"
              )}
            >
              <item.icon className={cn("h-5 w-5", isActive ? "text-sidebar-primary" : "opacity-70")} />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="p-6 border-t border-sidebar-border/50">
        <div className="bg-sidebar-accent/50 p-4 rounded-xl">
          <p className="text-xs text-sidebar-foreground/70 leading-relaxed">
            "Every long journey begins with a single step."
          </p>
        </div>
      </div>
    </aside>
  )
}
