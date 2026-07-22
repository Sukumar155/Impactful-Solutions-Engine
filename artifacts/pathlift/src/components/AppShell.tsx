import { ReactNode } from "react"
import { useLocation } from "wouter"
import { Sidebar } from "./Sidebar"

export function AppShell({ children }: { children: ReactNode }) {
  const [location] = useLocation()
  
  // Onboarding page takes up the full screen
  if (location === "/") {
    return <main className="min-h-[100dvh] bg-background">{children}</main>
  }

  return (
    <div className="flex min-h-[100dvh] bg-background text-foreground">
      <Sidebar />
      <main className="flex-1 overflow-y-auto relative flex flex-col">
        {children}
      </main>
    </div>
  )
}
