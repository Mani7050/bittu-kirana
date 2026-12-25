import { Minus, Plus } from "lucide-react"

import { CATEGORY_IMAGES } from "@/data/catalog"
import type { Product } from "@/types/store"

interface ProductCardProps {
  product: Product
  quantity: number
  onSelect: () => void
  onAdd: () => void
  onRemove: () => void
}

export function ProductCard({
  product,
  quantity,
  onSelect,
  onAdd,
  onRemove,
}: ProductCardProps) {
  return (
    <article className="flex flex-col justify-between rounded-2xl border border-border bg-card p-2.5 text-card-foreground shadow-xs transition-colors hover:border-primary/40">
      <button
        type="button"
        onClick={onSelect}
        className="flex flex-col items-center text-center"
      >
        <div className="mb-2 flex h-24 w-full items-center justify-center overflow-hidden rounded-xl bg-muted/40 p-1.5">
          <img
            src={CATEGORY_IMAGES[product.category]}
            alt={product.name}
            loading="lazy"
            className="size-full rounded-lg object-cover"
          />
        </div>

        <span className="text-[11px] text-muted-foreground">
          {product.unit}
        </span>
        <h3 className="mt-0.5 line-clamp-1 w-full text-xs font-semibold leading-snug sm:text-sm">
          {product.name}
        </h3>

        <div className="mt-1 flex items-baseline justify-center gap-1.5">
          <span className="text-sm font-bold text-foreground">
            ₹{product.price}
          </span>
          <span className="text-[11px] text-muted-foreground line-through">
            ₹{product.mrp}
          </span>
        </div>
      </button>

      <div className="mt-2.5">
        {quantity === 0 ? (
          <button
            type="button"
            onClick={onAdd}
            aria-label={`Add ${product.name} to cart`}
            className="flex h-8 w-full items-center justify-center rounded-lg bg-primary text-primary-foreground transition-colors hover:bg-primary/90 active:scale-[0.98]"
          >
            <Plus className="size-4" />
          </button>
        ) : (
          <div className="flex h-8 w-full items-center justify-between rounded-lg bg-primary px-2 text-primary-foreground">
            <button
              type="button"
              onClick={onRemove}
              aria-label={`Remove ${product.name}`}
              className="flex size-6 items-center justify-center rounded-md hover:bg-primary-foreground/15"
            >
              <Minus className="size-3.5" />
            </button>
            <span className="text-xs font-bold">{quantity}</span>
            <button
              type="button"
              onClick={onAdd}
              aria-label={`Add ${product.name}`}
              className="flex size-6 items-center justify-center rounded-md hover:bg-primary-foreground/15"
            >
              <Plus className="size-3.5" />
            </button>
          </div>
        )}
      </div>
    </article>
  )
}
