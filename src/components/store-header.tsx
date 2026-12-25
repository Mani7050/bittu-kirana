import * as React from "react"
import {
  Mic,
  Navigation,
  Plus,
  Search,
  ShoppingBag,
  WifiOff,
} from "lucide-react"

import { Button } from "@/components/ui/button"

interface StoreHeaderProps {
  address: string
  addresses: string[]
  onSelectAddress: (address: string) => void
  onAddAddress: (address: string) => void
  searchQuery: string
  onSearchChange: (value: string) => void
  totalItems: number
  onOpenCart: () => void
  isOnline: boolean
}

export function StoreHeader({
  address,
  addresses,
  onSelectAddress,
  onAddAddress,
  searchQuery,
  onSearchChange,
  totalItems,
  onOpenCart,
  isOnline,
}: StoreHeaderProps) {
  const [pickerOpen, setPickerOpen] = React.useState(false)
  const [customAddress, setCustomAddress] = React.useState("")

  React.useEffect(() => {
    if (!pickerOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPickerOpen(false)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [pickerOpen])

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = customAddress.trim()
    if (!trimmed) return
    onAddAddress(trimmed)
    setCustomAddress("")
    setPickerOpen(false)
  }

  return (
    <header className="sticky top-0 z-30 bg-primary/15 text-foreground backdrop-blur">
      <div className="mx-auto max-w-4xl px-4 pt-3.5 pb-4 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium text-muted-foreground">
              Current location
            </p>
            <button
              type="button"
              onClick={() => setPickerOpen((prev) => !prev)}
              aria-expanded={pickerOpen}
              className="mt-0.5 flex max-w-full items-center gap-1.5 text-left text-xs font-semibold sm:text-sm"
            >
              <span className="truncate">{address}</span>
              <Navigation className="size-3.5 shrink-0 fill-primary text-primary" />
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open cart (${totalItems} items)`}
            className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-background/80 text-foreground shadow-xs transition-transform hover:bg-background active:scale-95"
          >
            <ShoppingBag className="size-5" />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground">
                {totalItems}
              </span>
            )}
          </button>
        </div>

        {/* Address Picker Dropdown */}
        {pickerOpen && (
          <div className="mt-2.5 rounded-xl border border-border bg-card p-2.5 text-card-foreground shadow-md">
            <p className="px-2 py-1 text-[11px] font-semibold text-muted-foreground">
              Select delivery / pickup location
            </p>
            <div className="space-y-1">
              {addresses.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    onSelectAddress(item)
                    setPickerOpen(false)
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                    address === item
                      ? "bg-primary/10 font-semibold text-primary"
                      : "hover:bg-muted"
                  }`}
                >
                  <span className="truncate">{item}</span>
                </button>
              ))}
            </div>

            <form
              onSubmit={handleAddCustom}
              className="mt-2 flex gap-1.5 border-t border-border pt-2"
            >
              <input
                type="text"
                value={customAddress}
                onChange={(e) => setCustomAddress(e.target.value)}
                placeholder="Add new address..."
                className="h-8 flex-1 rounded-lg border border-input bg-background px-2.5 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-ring"
              />
              <Button type="submit" size="xs" className="h-8 rounded-lg px-2.5">
                <Plus className="size-3.5" />
                <span>Add</span>
              </Button>
            </form>
          </div>
        )}

        {/* Search Bar with Mic Icon */}
        <div className="relative mt-3 flex items-center rounded-xl bg-background shadow-xs">
          <Search className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search products..."
            aria-label="Search products"
            className="h-10 w-full rounded-xl bg-transparent pr-10 pl-10 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring/40"
          />
          <Mic className="pointer-events-none absolute right-3.5 size-4 text-muted-foreground" />
        </div>
      </div>

      {/* Offline Banner */}
      {!isOnline && (
        <div className="flex items-center justify-center gap-1.5 bg-destructive px-4 py-1 text-center text-[11px] font-medium text-primary-foreground">
          <WifiOff className="size-3" />
          <span>Offline mode · Cached catalog &amp; cart active</span>
        </div>
      )}
    </header>
  )
}
