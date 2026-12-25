import * as React from "react"
import {
  Bell,
  Check,
  Clock,
  CreditCard,
  Download,
  HelpCircle,
  LogIn,
  LogOut,
  MapPin,
  Moon,
  Package,
  Pencil,
  Phone,
  Plus,
  RotateCcw,
  ShieldCheck,
  Store,
  Sun,
  Trash2,
  User,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import type {
  CustomerProfile,
  OrderRecord,
  PaymentPreference,
} from "@/types/store"

interface AccountViewProps {
  profile: CustomerProfile
  onUpdateProfile: (next: CustomerProfile) => void
  address: string
  addresses: string[]
  onSelectAddress: (address: string) => void
  onAddAddress: (address: string) => void
  onRemoveAddress: (address: string) => void
  orders: OrderRecord[]
  onReorder: (order: OrderRecord) => void
  favoritesCount: number
  paymentMethod: PaymentPreference
  onChangePaymentMethod: (method: PaymentPreference) => void
  notificationsEnabled: boolean
  onToggleNotifications: () => void
  theme: string
  onToggleTheme: () => void
  canInstall: boolean
  isInstalled: boolean
  onPromptInstall: () => void
  onReplayOnboarding: () => void
  onResetAppData: () => void
  isLoggedIn: boolean
  onOpenLogin: () => void
  onLogout: () => void
}

const PAYMENT_OPTIONS: {
  id: PaymentPreference
  label: string
  desc: string
}[] = [
  {
    id: "upi",
    label: "UPI on Delivery",
    desc: "Pay via GPay, PhonePe, or Paytm at doorstep",
  },
  {
    id: "cod",
    label: "Cash on Delivery",
    desc: "Pay cash when your order arrives",
  },
  {
    id: "khata",
    label: "Monthly Kirana Khata",
    desc: "Settle monthly bill directly with Bittu Kirana",
  },
]

export function AccountView({
  profile,
  onUpdateProfile,
  address,
  addresses,
  onSelectAddress,
  onAddAddress,
  onRemoveAddress,
  orders,
  onReorder,
  favoritesCount,
  paymentMethod,
  onChangePaymentMethod,
  notificationsEnabled,
  onToggleNotifications,
  theme,
  onToggleTheme,
  canInstall,
  isInstalled,
  onPromptInstall,
  onReplayOnboarding,
  onResetAppData,
  isLoggedIn,
  onOpenLogin,
  onLogout,
}: AccountViewProps) {
  const [editingProfile, setEditingProfile] = React.useState(false)
  const [draftProfile, setDraftProfile] = React.useState(profile)
  const [newAddress, setNewAddress] = React.useState("")
  const [confirmReset, setConfirmReset] = React.useState(false)

  const handleToggleEdit = () => {
    if (!editingProfile) {
      setDraftProfile(profile)
    }
    setEditingProfile((prev) => !prev)
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault()
    onUpdateProfile({
      name: draftProfile.name.trim() || "Bittu Kirana Customer",
      phone: draftProfile.phone.trim(),
      email: draftProfile.email.trim(),
    })
    setEditingProfile(false)
  }

  const handleAddAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = newAddress.trim()
    if (!trimmed) return
    onAddAddress(trimmed)
    setNewAddress("")
  }

  return (
    <section className="mx-auto max-w-2xl space-y-5">
      {/* 1. Customer Profile Card */}
      <div className="rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-xs">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <User className="size-7" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold">
                {profile.name}
              </h2>
              <p className="text-xs text-muted-foreground">
                {profile.phone || "Add phone number for order updates"}
              </p>
              {profile.email && (
                <p className="truncate text-xs text-muted-foreground">
                  {profile.email}
                </p>
              )}
            </div>
          </div>

          <Button
            variant="outline"
            size="xs"
            onClick={handleToggleEdit}
            className="rounded-lg"
          >
            <Pencil className="size-3" />
            <span>{editingProfile ? "Cancel" : "Edit"}</span>
          </Button>
        </div>

        {editingProfile && (
          <form
            onSubmit={handleSaveProfile}
            className="mt-4 space-y-2.5 border-t border-border pt-3.5"
          >
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-muted-foreground">
                  Full Name
                </label>
                <input
                  type="text"
                  value={draftProfile.name}
                  onChange={(e) =>
                    setDraftProfile((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="Your name"
                  className="h-9 w-full rounded-lg border border-input bg-background px-3 text-xs text-foreground outline-none focus:border-ring"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-muted-foreground">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  value={draftProfile.phone}
                  onChange={(e) =>
                    setDraftProfile((p) => ({ ...p, phone: e.target.value }))
                  }
                  placeholder="+91 98765 43210"
                  className="h-9 w-full rounded-lg border border-input bg-background px-3 text-xs text-foreground outline-none focus:border-ring"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-muted-foreground">
                Email (optional)
              </label>
              <input
                type="email"
                value={draftProfile.email}
                onChange={(e) =>
                  setDraftProfile((p) => ({ ...p, email: e.target.value }))
                }
                placeholder="customer@example.com"
                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-xs text-foreground outline-none focus:border-ring"
              />
            </div>
            <div className="flex justify-end">
              <Button type="submit" size="sm" className="rounded-lg">
                <Check className="size-3.5" />
                <span>Save Profile</span>
              </Button>
            </div>
          </form>
        )}

        {/* Quick Stats */}
        <div className="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-3 text-center">
          <div className="rounded-xl bg-background p-2.5">
            <p className="text-base font-bold text-primary">{orders.length}</p>
            <p className="text-[11px] text-muted-foreground">Orders</p>
          </div>
          <div className="rounded-xl bg-background p-2.5">
            <p className="text-base font-bold text-primary">{favoritesCount}</p>
            <p className="text-[11px] text-muted-foreground">Favorites</p>
          </div>
          <div className="rounded-xl bg-background p-2.5">
            <p className="text-base font-bold text-primary">
              {addresses.length}
            </p>
            <p className="text-[11px] text-muted-foreground">Addresses</p>
          </div>
        </div>
      </div>

      {/* 2. My Orders */}
      <div className="rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Package className="size-4 text-primary" />
            <h3 className="text-sm font-semibold">My Orders</h3>
          </div>
          <span className="text-xs text-muted-foreground">
            {orders.length} total
          </span>
        </div>

        {orders.length === 0 ? (
          <div className="mt-3 rounded-xl border border-dashed border-border bg-background p-6 text-center">
            <p className="text-xs font-medium">No orders placed yet</p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Your past orders and 1-tap reorder will appear here.
            </p>
          </div>
        ) : (
          <ul className="mt-3 space-y-2.5">
            {orders.map((order) => (
              <li
                key={order.id}
                className="rounded-xl border border-border bg-background p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold">{order.id}</p>
                      <span className="rounded-md bg-secondary px-2 py-0.5 text-[10px] font-medium text-secondary-foreground capitalize">
                        {order.fulfillment}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      {order.createdAt} · {order.itemCount}{" "}
                      {order.itemCount === 1 ? "item" : "items"}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-primary">
                    ₹{order.total}
                  </span>
                </div>
                <p className="mt-2 border-t border-border pt-2 text-xs text-muted-foreground">
                  {order.items
                    .map((i) => `${i.name} × ${i.quantity}`)
                    .join(", ")}
                </p>
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <span className="truncate text-[11px] text-muted-foreground">
                    {order.address}
                  </span>
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={() => onReorder(order)}
                    className="shrink-0 rounded-lg"
                  >
                    <RotateCcw className="size-3" />
                    <span>Reorder</span>
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* 3. Saved Addresses */}
      <div className="rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-xs">
        <div className="flex items-center gap-2">
          <MapPin className="size-4 text-primary" />
          <h3 className="text-sm font-semibold">Saved Addresses</h3>
        </div>

        <ul className="mt-3 space-y-2">
          {addresses.map((item) => {
            const isDefault = item === address
            return (
              <li
                key={item}
                className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 text-xs ${
                  isDefault
                    ? "border-primary bg-primary/5"
                    : "border-border bg-background"
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectAddress(item)}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left"
                >
                  <span
                    className={`size-2 shrink-0 rounded-full ${
                      isDefault ? "bg-primary" : "bg-muted-foreground/30"
                    }`}
                  />
                  <span className="truncate font-medium">{item}</span>
                </button>
                <div className="flex shrink-0 items-center gap-1.5">
                  {isDefault && (
                    <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                      Active
                    </span>
                  )}
                  {addresses.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onRemoveAddress(item)}
                      aria-label={`Remove ${item}`}
                      className="rounded-md p-1 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>

        <form onSubmit={handleAddAddressSubmit} className="mt-3 flex gap-2">
          <input
            type="text"
            value={newAddress}
            onChange={(e) => setNewAddress(e.target.value)}
            placeholder="Add new home / office address..."
            className="h-9 flex-1 rounded-lg border border-input bg-background px-3 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-ring"
          />
          <Button type="submit" size="sm" className="rounded-lg">
            <Plus className="size-3.5" />
            <span>Add</span>
          </Button>
        </form>
      </div>

      {/* 4. Payment Preference */}
      <div className="rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-xs">
        <div className="flex items-center gap-2">
          <CreditCard className="size-4 text-primary" />
          <h3 className="text-sm font-semibold">Payment Preference</h3>
        </div>

        <div className="mt-3 space-y-2">
          {PAYMENT_OPTIONS.map((option) => {
            const selected = paymentMethod === option.id
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onChangePaymentMethod(option.id)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition-colors ${
                  selected
                    ? "border-primary bg-primary/5"
                    : "border-border bg-background hover:border-primary/40"
                }`}
              >
                <div>
                  <p className="text-xs font-semibold">{option.label}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {option.desc}
                  </p>
                </div>
                <div
                  className={`flex size-5 items-center justify-center rounded-full border ${
                    selected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border"
                  }`}
                >
                  {selected && <Check className="size-3" />}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* 5. Store Info & Customer Support */}
      <div className="rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-xs">
        <div className="flex items-center gap-2">
          <Store className="size-4 text-primary" />
          <h3 className="text-sm font-semibold">Store &amp; Support</h3>
        </div>

        <div className="mt-3 space-y-2.5 text-xs">
          <div className="flex items-center justify-between rounded-xl bg-background px-3 py-2.5">
            <span className="flex items-center gap-2 text-muted-foreground">
              <Clock className="size-3.5 text-primary" />
              Store Hours
            </span>
            <span className="font-medium">7:00 AM – 10:00 PM Daily</span>
          </div>
          <div className="flex items-center justify-between rounded-xl bg-background px-3 py-2.5">
            <span className="flex items-center gap-2 text-muted-foreground">
              <Phone className="size-3.5 text-primary" />
              Kirana Helpdesk
            </span>
            <span className="font-medium">+91 98000 12345</span>
          </div>
        </div>
      </div>

      {/* 6. App Preferences & PWA Controls */}
      <div className="rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-xs">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-4 text-primary" />
          <h3 className="text-sm font-semibold">App Settings</h3>
        </div>

        <div className="mt-3 space-y-2">
          <div className="flex items-center justify-between rounded-xl bg-background px-3 py-2.5">
            <div className="flex items-center gap-2 text-xs">
              <Bell className="size-4 text-primary" />
              <span>Order Status Alerts</span>
            </div>
            <Button
              variant={notificationsEnabled ? "default" : "outline"}
              size="xs"
              onClick={onToggleNotifications}
              className="rounded-lg"
            >
              {notificationsEnabled ? "On" : "Off"}
            </Button>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-background px-3 py-2.5">
            <div className="flex items-center gap-2 text-xs">
              {theme === "dark" ? (
                <Sun className="size-4 text-primary" />
              ) : (
                <Moon className="size-4 text-primary" />
              )}
              <span>Appearance</span>
            </div>
            <Button
              variant="outline"
              size="xs"
              onClick={onToggleTheme}
              className="rounded-lg"
            >
              {theme === "dark" ? "Switch to Light" : "Switch to Dark"}
            </Button>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onReplayOnboarding}
              className="rounded-lg"
            >
              <HelpCircle className="size-3.5" />
              <span>App Guide</span>
            </Button>

            {isLoggedIn ? (
              <Button
                variant="outline"
                size="sm"
                onClick={onLogout}
                className="rounded-lg"
              >
                <LogOut className="size-3.5" />
                <span>Log Out</span>
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={onOpenLogin}
                className="rounded-lg"
              >
                <LogIn className="size-3.5" />
                <span>Login</span>
              </Button>
            )}

            {canInstall && (
              <Button
                size="sm"
                onClick={onPromptInstall}
                className="rounded-lg"
              >
                <Download className="size-3.5" />
                <span>Install App</span>
              </Button>
            )}

            {isInstalled && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                <Check className="size-3.5" />
                Installed PWA
              </span>
            )}

            {!confirmReset ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setConfirmReset(true)}
                className="ml-auto rounded-lg text-destructive hover:text-destructive"
              >
                <Trash2 className="size-3.5" />
                <span>Reset Data</span>
              </Button>
            ) : (
              <div className="ml-auto flex items-center gap-1.5">
                <Button
                  variant="destructive"
                  size="xs"
                  onClick={() => {
                    onResetAppData()
                    setConfirmReset(false)
                  }}
                  className="rounded-lg"
                >
                  Confirm Reset
                </Button>
                <Button
                  variant="outline"
                  size="xs"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg"
                >
                  Cancel
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      <p className="pb-2 text-center text-[11px] text-muted-foreground">
        Bittu Kirana PWA · v1.0.0 · Offline-Ready
      </p>
    </section>
  )
}
