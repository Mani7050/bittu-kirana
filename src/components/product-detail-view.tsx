import * as React from "react"
import {
  ChevronDown,
  ChevronLeft,
  Clock,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { CATEGORY_IMAGES } from "@/data/catalog"
import type { Product } from "@/types/store"

interface ProductDetailViewProps {
  product: Product
  isFavorite: boolean
  quantityInCart: number
  onBack: () => void
  onToggleFavorite: () => void
  onAddToCart: () => void
  onUpdateQuantity: (delta: number) => void
  onOpenCart: () => void
}

export function ProductDetailView({
  product,
  isFavorite,
  quantityInCart,
  onBack,
  onToggleFavorite,
  onAddToCart,
  onUpdateQuantity,
  onOpenCart,
}: ProductDetailViewProps) {
  const [selectedVariantIdx, setSelectedVariantIdx] = React.useState(0)
  const [descOpen, setDescOpen] = React.useState(true)
  const [copied, setCopied] = React.useState(false)

  const variant = product.variants[selectedVariantIdx] ?? {
    label: product.unit,
    price: product.price,
    mrp: product.mrp,
  }

  const discountPct =
    variant.mrp > variant.price
      ? Math.round(((variant.mrp - variant.price) / variant.mrp) * 100)
      : 0

  const handleShare = async () => {
    const shareText = `${product.name} (${variant.label}) - ₹${variant.price} at Bittu Kirana`
    if (navigator.share) {
      try {
        await navigator.share({ title: product.name, text: shareText })
        return
      } catch {
        // User cancelled share
      }
    }
    try {
      await navigator.clipboard.writeText(shareText)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Ignore clipboard errors
    }
  }

  return (
    <div className="min-h-svh bg-background pb-28 text-foreground">
      {/* Native-style Hero Showcase with Overlaid Top Controls */}
      <div className="relative bg-muted/50">
        <header className="mx-auto flex max-w-2xl items-center justify-between px-4 pt-3 pb-1">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="flex size-9 items-center justify-center rounded-full bg-background/90 text-foreground shadow-xs backdrop-blur hover:bg-background"
          >
            <ChevronLeft className="size-5" />
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleFavorite}
              aria-label={
                isFavorite ? "Remove from favorites" : "Add to favorites"
              }
              className={`flex size-9 items-center justify-center rounded-full bg-background/90 shadow-xs backdrop-blur hover:bg-background ${
                isFavorite ? "text-destructive" : "text-foreground"
              }`}
            >
              <Heart className={`size-4.5 ${isFavorite ? "fill-current" : ""}`} />
            </button>
            <button
              type="button"
              onClick={() => void handleShare()}
              aria-label="Share product"
              className="flex size-9 items-center justify-center rounded-full bg-background/90 text-foreground shadow-xs backdrop-blur hover:bg-background"
            >
              <Share2 className="size-4.5" />
            </button>
          </div>
        </header>

        <div className="mx-auto flex h-56 max-w-2xl flex-col items-center justify-center px-6 pb-4">
          <img
            src={CATEGORY_IMAGES[product.category]}
            alt={product.name}
            className="h-44 w-44 rounded-2xl object-cover shadow-xs"
          />
          {/* Subtle carousel indicator dots */}
          <div className="mt-3 flex items-center gap-1.5">
            <span className="h-1.5 w-4 rounded-full bg-primary" />
            <span className="size-1.5 rounded-full bg-muted-foreground/30" />
            <span className="size-1.5 rounded-full bg-muted-foreground/30" />
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-2xl px-4 pt-4 sm:px-6">
        {copied && (
          <p className="mb-2 text-center text-xs font-medium text-primary">
            Product details copied to clipboard!
          </p>
        )}

        {/* Delivery ETA & Category Row */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
            <Clock className="size-3" />
            15 mins delivery
          </span>

          <div className="flex items-center gap-1 text-xs font-medium">
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
            <span>{product.rating}</span>
            <span className="text-muted-foreground">({product.reviews})</span>
          </div>
        </div>

        {/* Title & Price */}
        <div className="mt-2.5">
          <h1 className="text-xl font-bold tracking-tight">{product.name}</h1>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-xl font-bold text-foreground">
              ₹{variant.price}
            </span>
            <span className="text-sm text-muted-foreground line-through">
              ₹{variant.mrp}
            </span>
            {discountPct > 0 && (
              <span className="rounded-md bg-primary/10 px-1.5 py-0.5 text-[11px] font-semibold text-primary">
                {discountPct}% OFF
              </span>
            )}
          </div>
        </div>

        {/* Select Variants */}
        <div className="mt-5">
          <p className="text-xs font-semibold text-muted-foreground">
            Select Pack Size
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2.5">
            {product.variants.map((item, idx) => {
              const active = idx === selectedVariantIdx
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setSelectedVariantIdx(idx)}
                  className={`rounded-xl border p-3 text-left transition-all ${
                    active
                      ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                      : "border-border bg-card hover:border-primary/40"
                  }`}
                >
                  <p className="text-xs font-semibold text-foreground">
                    {item.label}
                  </p>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="text-sm font-bold text-primary">
                      ₹{item.price}
                    </span>
                    <span className="text-[11px] text-muted-foreground line-through">
                      ₹{item.mrp}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Clean Trust Badges (no heavy boxes) */}
        <div className="mt-6 grid grid-cols-3 gap-3 border-y border-border py-4 text-center">
          <div className="flex flex-col items-center gap-1.5">
            <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
              <RotateCcw className="size-4" />
            </div>
            <span className="text-[11px] font-medium text-muted-foreground">
              Easy Returns
            </span>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
              <ShieldCheck className="size-4" />
            </div>
            <span className="text-[11px] font-medium text-muted-foreground">
              Quality Assured
            </span>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Truck className="size-4" />
            </div>
            <span className="text-[11px] font-medium text-muted-foreground">
              Fast Delivery
            </span>
          </div>
        </div>

        {/* Product Description Accordion */}
        <div className="mt-4 rounded-xl border border-border bg-card">
          <button
            type="button"
            onClick={() => setDescOpen((prev) => !prev)}
            className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold"
          >
            <span>Product Details</span>
            <ChevronDown
              className={`size-4 text-muted-foreground transition-transform ${
                descOpen ? "rotate-180" : ""
              }`}
            />
          </button>
          {descOpen && (
            <div className="space-y-2 border-t border-border px-4 py-3 text-xs leading-relaxed text-muted-foreground">
              <p>{product.description}</p>
              <div className="flex items-center justify-between pt-1 text-[11px]">
                <span>Category</span>
                <span className="font-medium text-foreground">
                  {product.category}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span>Sold by</span>
                <span className="font-medium text-foreground">
                  Bittu Kirana Store
                </span>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Sticky Bottom App Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
          <div>
            <p className="text-[11px] text-muted-foreground">{variant.label}</p>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-bold">₹{variant.price}</span>
              <span className="text-xs text-muted-foreground line-through">
                ₹{variant.mrp}
              </span>
            </div>
          </div>

          {quantityInCart === 0 ? (
            <Button
              size="lg"
              className="flex-1 rounded-xl text-sm font-semibold"
              onClick={onAddToCart}
            >
              Add to Cart
            </Button>
          ) : (
            <div className="flex flex-1 items-center gap-2">
              <div className="flex h-10 items-center gap-2 rounded-xl border border-primary bg-primary/10 px-2">
                <button
                  type="button"
                  onClick={() => onUpdateQuantity(-1)}
                  aria-label="Decrease quantity"
                  className="flex size-7 items-center justify-center rounded-lg text-primary hover:bg-primary hover:text-primary-foreground"
                >
                  <Minus className="size-3.5" />
                </button>
                <span className="min-w-5 text-center text-sm font-bold text-primary">
                  {quantityInCart}
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateQuantity(1)}
                  aria-label="Increase quantity"
                  className="flex size-7 items-center justify-center rounded-lg text-primary hover:bg-primary hover:text-primary-foreground"
                >
                  <Plus className="size-3.5" />
                </button>
              </div>
              <Button
                size="lg"
                className="flex-1 rounded-xl text-sm font-semibold"
                onClick={onOpenCart}
              >
                <ShoppingBag className="size-4" />
                <span>View Cart</span>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
