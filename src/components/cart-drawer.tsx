import * as React from "react"
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingCart,
  Store,
  Trash2,
  Truck,
  X,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import type { FulfillmentType, Product } from "@/types/store"

const FREE_DELIVERY_THRESHOLD = 299
const DELIVERY_CHARGE = 20

interface CartItem {
  product: Product
  quantity: number
}

interface CartDrawerProps {
  open: boolean
  onClose: () => void
  items: CartItem[]
  totalItems: number
  subtotal: number
  address: string
  orderPlaced: boolean
  onDismissOrderPlaced: () => void
  onViewOrders: () => void
  onUpdateQuantity: (productId: string, delta: number) => void
  onClearCart: () => void
  onPlaceOrder: (payload: {
    fulfillment: FulfillmentType
    deliveryFee: number
    note: string
  }) => void
}

export function CartDrawer({
  open,
  onClose,
  items,
  totalItems,
  subtotal,
  address,
  orderPlaced,
  onDismissOrderPlaced,
  onViewOrders,
  onUpdateQuantity,
  onClearCart,
  onPlaceOrder,
}: CartDrawerProps) {
  const [fulfillment, setFulfillment] =
    React.useState<FulfillmentType>("delivery")
  const [note, setNote] = React.useState("")

  React.useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, onClose])

  if (!open) return null

  const deliveryFee =
    fulfillment === "pickup" || subtotal >= FREE_DELIVERY_THRESHOLD
      ? 0
      : DELIVERY_CHARGE
  const grandTotal = subtotal + deliveryFee
  const amountForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal)

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-foreground/25 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-border bg-card text-card-foreground shadow-xl"
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Cart"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="text-base font-semibold">Your Basket</h2>
            <p className="text-xs text-muted-foreground">
              {totalItems} {totalItems === 1 ? "item" : "items"} selected
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Close cart"
            className="rounded-lg"
          >
            <X className="size-4" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {orderPlaced ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-background p-8 text-center">
              <CheckCircle2 className="size-10 text-primary" />
              <h3 className="mt-3 text-base font-semibold">Order Confirmed!</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                {fulfillment === "delivery"
                  ? `Delivering to: ${address}`
                  : "Ready for counter pickup at Bittu Kirana"}
              </p>
              <div className="mt-5 flex gap-2">
                <Button
                  variant="outline"
                  className="rounded-lg"
                  onClick={() => {
                    onDismissOrderPlaced()
                    onClose()
                    onViewOrders()
                  }}
                >
                  View Orders
                </Button>
                <Button
                  className="rounded-lg"
                  onClick={() => {
                    onDismissOrderPlaced()
                    onClose()
                  }}
                >
                  Continue
                </Button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <ShoppingCart className="size-10 text-muted-foreground" />
              <p className="mt-3 text-sm font-medium">Your basket is empty</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Add daily essentials from the store to get started.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Fulfillment Switcher */}
              <div className="grid grid-cols-2 gap-2 rounded-xl border border-border bg-background p-1">
                <button
                  type="button"
                  onClick={() => setFulfillment("delivery")}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition-colors ${
                    fulfillment === "delivery"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Truck className="size-3.5" />
                  <span>Home Delivery</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFulfillment("pickup")}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition-colors ${
                    fulfillment === "pickup"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Store className="size-3.5" />
                  <span>Store Pickup</span>
                </button>
              </div>

              {fulfillment === "delivery" && amountForFreeDelivery > 0 && (
                <div className="rounded-lg bg-primary/10 px-3 py-2 text-xs text-primary">
                  Add ₹{amountForFreeDelivery} more for free delivery (₹
                  {FREE_DELIVERY_THRESHOLD}+).
                </div>
              )}

              <ul className="space-y-2.5">
                {items.map(({ product, quantity }) => (
                  <li
                    key={product.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {product.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {product.unit} · ₹{product.price} each
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center rounded-lg border border-border bg-card">
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => onUpdateQuantity(product.id, -1)}
                          aria-label={`Decrease ${product.name}`}
                        >
                          <Minus className="size-3" />
                        </Button>
                        <span className="w-6 text-center text-xs font-medium">
                          {quantity}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => onUpdateQuantity(product.id, 1)}
                          aria-label={`Increase ${product.name}`}
                        >
                          <Plus className="size-3" />
                        </Button>
                      </div>
                      <span className="w-14 text-right text-sm font-semibold">
                        ₹{product.price * quantity}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>

              <div>
                <label
                  htmlFor="order-note"
                  className="mb-1 block text-xs font-medium text-muted-foreground"
                >
                  Delivery / packing note (optional)
                </label>
                <input
                  id="order-note"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g., Call at gate, less ripe tomatoes"
                  className="h-9 w-full rounded-lg border border-input bg-background px-3 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-ring"
                />
              </div>
            </div>
          )}
        </div>

        {items.length > 0 && !orderPlaced && (
          <div className="border-t border-border bg-background p-5">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-muted-foreground">
                <span>Item Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>
                  {fulfillment === "delivery" ? "Delivery Fee" : "Pickup Fee"}
                </span>
                <span>{deliveryFee === 0 ? "Free" : `₹${deliveryFee}`}</span>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-2 text-sm font-semibold">
                <span>Total Payable</span>
                <span className="text-lg text-primary">₹{grandTotal}</span>
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              <Button
                variant="outline"
                onClick={onClearCart}
                className="rounded-lg"
                aria-label="Clear cart"
              >
                <Trash2 className="size-4" />
              </Button>
              <Button
                className="flex-1 rounded-lg"
                size="lg"
                onClick={() => {
                  onPlaceOrder({
                    fulfillment,
                    deliveryFee,
                    note: note.trim(),
                  })
                  setNote("")
                }}
              >
                Place Order · ₹{grandTotal}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
