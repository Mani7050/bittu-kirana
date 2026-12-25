import * as React from "react"
import { ChevronDown, ChevronLeft, Search, SlidersHorizontal } from "lucide-react"

import { ProductCard } from "@/components/product-card"
import type { CartMap, Product } from "@/types/store"

type SortOption = "popular" | "price-asc" | "price-desc"
type FilterOption = "all" | "bestseller" | "under-150"

interface CategoryListingViewProps {
  title: string
  products: Product[]
  cart: CartMap
  onBack: () => void
  onSearchClick: () => void
  onSelectProduct: (product: Product) => void
  onUpdateQuantity: (productId: string, delta: number) => void
}

export function CategoryListingView({
  title,
  products,
  cart,
  onBack,
  onSearchClick,
  onSelectProduct,
  onUpdateQuantity,
}: CategoryListingViewProps) {
  const [sortBy, setSortBy] = React.useState<SortOption>("popular")
  const [filterBy, setFilterBy] = React.useState<FilterOption>("all")
  const [openMenu, setOpenMenu] = React.useState<"sort" | "filter" | null>(null)

  const displayedProducts = React.useMemo(() => {
    const filtered = products.filter((p) => {
      if (filterBy === "bestseller") return p.section === "bestseller"
      if (filterBy === "under-150") return p.price <= 150
      return true
    })

    if (sortBy === "price-asc") {
      return [...filtered].sort((a, b) => a.price - b.price)
    }
    if (sortBy === "price-desc") {
      return [...filtered].sort((a, b) => b.price - a.price)
    }
    return filtered
  }, [products, sortBy, filterBy])

  return (
    <div className="min-h-svh bg-background pb-24 text-foreground">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="flex size-9 items-center justify-center rounded-full hover:bg-muted"
          >
            <ChevronLeft className="size-5" />
          </button>

          <h1 className="text-base font-semibold tracking-tight">{title}</h1>

          <button
            type="button"
            onClick={onSearchClick}
            aria-label="Search products"
            className="flex size-9 items-center justify-center rounded-full hover:bg-muted"
          >
            <Search className="size-5" />
          </button>
        </div>

        {/* Sort & Filter Bar */}
        <div className="relative mx-auto grid max-w-4xl grid-cols-2 gap-2.5 px-4 pb-3 sm:px-6">
          <button
            type="button"
            onClick={() =>
              setOpenMenu((prev) => (prev === "sort" ? null : "sort"))
            }
            className="flex h-9 items-center justify-center gap-1.5 rounded-xl border border-border bg-card text-xs font-medium text-card-foreground shadow-xs"
          >
            <span>
              Sort by
              {sortBy === "price-asc"
                ? ": Low–High"
                : sortBy === "price-desc"
                  ? ": High–Low"
                  : ""}
            </span>
            <ChevronDown className="size-3.5 text-muted-foreground" />
          </button>

          <button
            type="button"
            onClick={() =>
              setOpenMenu((prev) => (prev === "filter" ? null : "filter"))
            }
            className="flex h-9 items-center justify-center gap-1.5 rounded-xl border border-border bg-card text-xs font-medium text-card-foreground shadow-xs"
          >
            <SlidersHorizontal className="size-3.5 text-muted-foreground" />
            <span>
              Filters
              {filterBy === "bestseller"
                ? ": Bestsellers"
                : filterBy === "under-150"
                  ? ": Under ₹150"
                  : ""}
            </span>
            <ChevronDown className="size-3.5 text-muted-foreground" />
          </button>

          {openMenu === "sort" && (
            <div className="absolute top-10 left-4 z-40 w-48 rounded-xl border border-border bg-card p-1.5 shadow-md sm:left-6">
              {(
                [
                  { id: "popular", label: "Most Popular" },
                  { id: "price-asc", label: "Price: Low to High" },
                  { id: "price-desc", label: "Price: High to Low" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setSortBy(opt.id)
                    setOpenMenu(null)
                  }}
                  className={`block w-full rounded-lg px-3 py-2 text-left text-xs ${
                    sortBy === opt.id
                      ? "bg-primary/10 font-semibold text-primary"
                      : "hover:bg-muted"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          {openMenu === "filter" && (
            <div className="absolute top-10 right-4 z-40 w-48 rounded-xl border border-border bg-card p-1.5 shadow-md sm:right-6">
              {(
                [
                  { id: "all", label: "All Items" },
                  { id: "bestseller", label: "Best Sellers Only" },
                  { id: "under-150", label: "Under ₹150" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setFilterBy(opt.id)
                    setOpenMenu(null)
                  }}
                  className={`block w-full rounded-lg px-3 py-2 text-left text-xs ${
                    filterBy === opt.id
                      ? "bg-primary/10 font-semibold text-primary"
                      : "hover:bg-muted"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* 2-Column Product Grid */}
      <main className="mx-auto max-w-4xl px-4 py-4 sm:px-6">
        {displayedProducts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
            <p className="text-sm font-medium">No items match this filter</p>
            <button
              type="button"
              onClick={() => setFilterBy("all")}
              className="mt-2 text-xs font-semibold text-primary hover:underline"
            >
              Reset filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {displayedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                quantity={cart[product.id] ?? 0}
                onSelect={() => onSelectProduct(product)}
                onAdd={() => onUpdateQuantity(product.id, 1)}
                onRemove={() => onUpdateQuantity(product.id, -1)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
