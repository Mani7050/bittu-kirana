import * as React from "react"
import { Heart, Home, LayoutGrid, User } from "lucide-react"

import type { NavTab } from "@/types/store"

interface BottomNavProps {
  activeTab: NavTab
  favoritesCount: number
  onSelectTab: (tab: NavTab) => void
}

export function BottomNav({
  activeTab,
  favoritesCount,
  onSelectTab,
}: BottomNavProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 backdrop-blur"
    >
      <div className="mx-auto grid max-w-4xl grid-cols-4">
        <BottomNavButton
          icon={Home}
          label="Home"
          active={activeTab === "home"}
          onClick={() => onSelectTab("home")}
        />
        <BottomNavButton
          icon={LayoutGrid}
          label="Categories"
          active={activeTab === "categories"}
          onClick={() => onSelectTab("categories")}
        />
        <BottomNavButton
          icon={Heart}
          label="Favorites"
          badge={favoritesCount > 0 ? favoritesCount : undefined}
          active={activeTab === "favorites"}
          onClick={() => onSelectTab("favorites")}
        />
        <BottomNavButton
          icon={User}
          label="Account"
          active={activeTab === "account"}
          onClick={() => onSelectTab("account")}
        />
      </div>
    </nav>
  )
}

interface BottomNavButtonProps {
  icon: React.ComponentType<{ className?: string }>
  label: string
  active: boolean
  badge?: number
  onClick: () => void
}

function BottomNavButton({
  icon: Icon,
  label,
  active,
  badge,
  onClick,
}: BottomNavButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      className={`relative flex flex-col items-center justify-center gap-0.5 py-2.5 text-[11px] font-medium transition-colors ${
        active
          ? "text-primary"
          : "text-muted-foreground hover:text-foreground"
      }`}
    >
      <div className="relative">
        <Icon className="size-5" />
        {badge !== undefined && (
          <span className="absolute -top-1.5 -right-2.5 inline-flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
            {badge}
          </span>
        )}
      </div>
      <span>{label}</span>
    </button>
  )
}
