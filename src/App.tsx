import * as React from "react"
import { Heart, ShoppingBag } from "lucide-react"

import { AccountView } from "@/components/account-view"
import { BottomNav } from "@/components/bottom-nav"
import { CartDrawer } from "@/components/cart-drawer"
import { CategoryListingView } from "@/components/category-listing-view"
import { LoginScreen } from "@/components/login-screen"
import { OnboardingScreen } from "@/components/onboarding-screen"
import { ProductCard } from "@/components/product-card"
import { ProductDetailView } from "@/components/product-detail-view"
import { SplashScreen } from "@/components/splash-screen"
import { StoreHeader } from "@/components/store-header"
import { Button } from "@/components/ui/button"
import { useTheme } from "@/components/theme-provider"
import { CATEGORIES, CATEGORY_IMAGES, PRODUCTS } from "@/data/catalog"
import {
  readStorage,
  readStorageString,
  writeStorage,
  writeStorageString,
} from "@/lib/storage"
import {
  fetchCatalogFromSupabase,
  saveOrderToSupabase,
  signOutFromSupabase,
  supabase,
  syncProfileToSupabase,
} from "@/lib/supabase"
import { usePWA } from "@/lib/use-pwa"
import type {
  CartMap,
  Category,
  CustomerProfile,
  FulfillmentType,
  NavTab,
  OrderRecord,
  PaymentPreference,
  Product,
} from "@/types/store"

const CART_STORAGE_KEY = "bittu-kirana-cart-v1"
const ONBOARDING_STORAGE_KEY = "bittu-kirana-onboarded-v1"
const ORDERS_STORAGE_KEY = "bittu-kirana-orders-v1"
const FAVORITES_STORAGE_KEY = "bittu-kirana-favorites-v1"
const ADDRESS_STORAGE_KEY = "bittu-kirana-address-v1"
const ADDRESSES_STORAGE_KEY = "bittu-kirana-addresses-v1"
const PROFILE_STORAGE_KEY = "bittu-kirana-profile-v1"
const PAYMENT_STORAGE_KEY = "bittu-kirana-payment-v1"
const NOTIF_STORAGE_KEY = "bittu-kirana-notif-v1"
const AUTH_STORAGE_KEY = "bittu-kirana-auth-v1"

const DEFAULT_ADDRESSES = [
  "Home: Sector 14, Main Market, 4th Floor",
  "Office: Station Road, Block B, Shop 12",
  "Pickup: Bittu Kirana Counter, Main Market",
]

const DEFAULT_PROFILE: CustomerProfile = {
  name: "Bittu Kirana Customer",
  phone: "",
  email: "",
}

const isCartMap = (v: unknown): v is CartMap =>
  typeof v === "object" && v !== null && !Array.isArray(v)

const isStringArray = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((item) => typeof item === "string")

const isOrderArray = (v: unknown): v is OrderRecord[] => Array.isArray(v)

const isProfile = (v: unknown): v is CustomerProfile =>
  typeof v === "object" &&
  v !== null &&
  "name" in v &&
  typeof (v as CustomerProfile).name === "string"

export function App() {
  const { theme, setTheme } = useTheme()
  const {
    isOnline,
    isInstalled,
    canInstall,
    promptInstall,
  } = usePWA()

  const [showSplash, setShowSplash] = React.useState(true)
  const [hasOnboarded, setHasOnboarded] = React.useState(
    () => readStorageString(ONBOARDING_STORAGE_KEY, "false") === "true"
  )
  const [authState, setAuthState] = React.useState<"logged-in" | "pending">(
    () => {
      const saved = readStorageString(AUTH_STORAGE_KEY, "pending")
      return saved === "logged-in" ? "logged-in" : "pending"
    }
  )
  const [activeTab, setActiveTab] = React.useState<NavTab>("home")
  const [listingState, setListingState] = React.useState<{
    title: string
    category?: Category
    section?: "bestseller" | "trending"
  } | null>(null)
  const [selectedProduct, setSelectedProduct] = React.useState<Product | null>(
    null
  )
  const [searchQuery, setSearchQuery] = React.useState("")
  const [cart, setCart] = React.useState<CartMap>(() =>
    readStorage(CART_STORAGE_KEY, {}, isCartMap)
  )
  const [orders, setOrders] = React.useState<OrderRecord[]>(() =>
    readStorage(ORDERS_STORAGE_KEY, [], isOrderArray)
  )
  const [favorites, setFavorites] = React.useState<string[]>(() =>
    readStorage(FAVORITES_STORAGE_KEY, [], isStringArray)
  )
  const [addresses, setAddresses] = React.useState<string[]>(() =>
    readStorage(ADDRESSES_STORAGE_KEY, DEFAULT_ADDRESSES, isStringArray)
  )
  const [address, setAddress] = React.useState<string>(() =>
    readStorageString(ADDRESS_STORAGE_KEY, DEFAULT_ADDRESSES[0])
  )
  const [profile, setProfile] = React.useState<CustomerProfile>(() =>
    readStorage(PROFILE_STORAGE_KEY, DEFAULT_PROFILE, isProfile)
  )
  const [paymentMethod, setPaymentMethod] = React.useState<PaymentPreference>(
    () => readStorageString(PAYMENT_STORAGE_KEY, "upi") as PaymentPreference
  )
  const [notificationsEnabled, setNotificationsEnabled] = React.useState(
    () => readStorageString(NOTIF_STORAGE_KEY, "true") === "true"
  )
  const [cartOpen, setCartOpen] = React.useState(false)
  const [orderPlaced, setOrderPlaced] = React.useState(false)
  const [catalog, setCatalog] = React.useState<Product[]>(PRODUCTS)

  React.useEffect(() => {
    if (!supabase) return

    void supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user
      if (user?.email) {
        const metaName = user.user_metadata?.full_name as string | undefined
        setProfile((prev) => ({
          ...prev,
          name: metaName || prev.name,
          email: user.email ?? prev.email,
        }))
        writeStorageString(AUTH_STORAGE_KEY, "logged-in")
        setAuthState("logged-in")
      }
    })

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session?.user?.email) {
          writeStorageString(AUTH_STORAGE_KEY, "logged-in")
          setAuthState("logged-in")
        }
      }
    )

    return () => {
      listener.subscription.unsubscribe()
    }
  }, [])

  React.useEffect(() => {
    if (!isOnline) return
    let cancelled = false
    void fetchCatalogFromSupabase().then((remote) => {
      if (!cancelled && remote && remote.length > 0) {
        setCatalog(remote)
      }
    })
    return () => {
      cancelled = true
    }
  }, [isOnline])

  React.useEffect(() => writeStorage(CART_STORAGE_KEY, cart), [cart])
  React.useEffect(() => writeStorage(ORDERS_STORAGE_KEY, orders), [orders])
  React.useEffect(
    () => writeStorage(FAVORITES_STORAGE_KEY, favorites),
    [favorites]
  )
  React.useEffect(
    () => writeStorage(ADDRESSES_STORAGE_KEY, addresses),
    [addresses]
  )
  React.useEffect(
    () => writeStorageString(ADDRESS_STORAGE_KEY, address),
    [address]
  )
  React.useEffect(() => writeStorage(PROFILE_STORAGE_KEY, profile), [profile])
  React.useEffect(
    () => writeStorageString(PAYMENT_STORAGE_KEY, paymentMethod),
    [paymentMethod]
  )
  React.useEffect(
    () =>
      writeStorageString(
        NOTIF_STORAGE_KEY,
        notificationsEnabled ? "true" : "false"
      ),
    [notificationsEnabled]
  )

  const bestSellers = React.useMemo(
    () => catalog.filter((p) => p.section === "bestseller"),
    [catalog]
  )

  const trendingProducts = React.useMemo(
    () => catalog.filter((p) => p.section === "trending"),
    [catalog]
  )

  const searchResults = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return []
    return catalog.filter(
      (product) =>
        product.name.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q)
    )
  }, [catalog, searchQuery])

  const listingProducts = React.useMemo(() => {
    if (!listingState) return []
    if (listingState.section) {
      return catalog.filter((p) => p.section === listingState.section)
    }
    if (listingState.category && listingState.category !== "All") {
      return catalog.filter((p) => p.category === listingState.category)
    }
    return catalog
  }, [catalog, listingState])

  const favoriteProducts = React.useMemo(
    () => catalog.filter((product) => favorites.includes(product.id)),
    [catalog, favorites]
  )

  const cartItems = React.useMemo(
    () =>
      catalog
        .filter((product) => (cart[product.id] ?? 0) > 0)
        .map((product) => ({
          product,
          quantity: cart[product.id] ?? 0,
        })),
    [catalog, cart]
  )

  const totalItems = React.useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  )

  const subtotal = React.useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0
      ),
    [cartItems]
  )

  const updateQuantity = React.useCallback((productId: string, delta: number) => {
    setOrderPlaced(false)
    setCart((prev) => {
      const nextQty = (prev[productId] ?? 0) + delta
      if (nextQty <= 0) {
        const rest = { ...prev }
        delete rest[productId]
        return rest
      }
      return { ...prev, [productId]: nextQty }
    })
  }, [])

  const toggleFavorite = React.useCallback((productId: string) => {
    setFavorites((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    )
  }, [])

  const handleAddAddress = React.useCallback((newAddress: string) => {
    setAddresses((prev) =>
      prev.includes(newAddress) ? prev : [newAddress, ...prev]
    )
    setAddress(newAddress)
  }, [])

  const handleRemoveAddress = React.useCallback(
    (target: string) => {
      setAddresses((prev) => {
        const next = prev.filter((item) => item !== target)
        if (address === target && next.length > 0) {
          setAddress(next[0])
        }
        return next
      })
    },
    [address]
  )

  const handleReorder = React.useCallback(
    (order: OrderRecord) => {
      const nextCart: CartMap = {}
      for (const item of order.items) {
        const match = catalog.find((p) => p.name === item.name)
        if (match) {
          nextCart[match.id] = item.quantity
        }
      }
      setCart(nextCart)
      setOrderPlaced(false)
      setCartOpen(true)
    },
    [catalog]
  )

  const handleResetAppData = React.useCallback(() => {
    setCart({})
    setOrders([])
    setFavorites([])
    setAddresses(DEFAULT_ADDRESSES)
    setAddress(DEFAULT_ADDRESSES[0])
    setProfile(DEFAULT_PROFILE)
    setPaymentMethod("upi")
  }, [])

  const clearCart = React.useCallback(() => {
    setCart({})
    setOrderPlaced(false)
  }, [])

  const handlePlaceOrder = React.useCallback(
    ({
      fulfillment,
      deliveryFee,
      note,
    }: {
      fulfillment: FulfillmentType
      deliveryFee: number
      note: string
    }) => {
      if (cartItems.length === 0) return

      const newOrder: OrderRecord = {
        id: `BK-${Date.now().toString().slice(-5)}`,
        createdAt: new Date().toLocaleString([], {
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        }),
        itemCount: totalItems,
        subtotal,
        deliveryFee,
        total: subtotal + deliveryFee,
        fulfillment,
        address:
          fulfillment === "pickup"
            ? "Pickup: Bittu Kirana Main Store"
            : address,
        note: note || undefined,
        items: cartItems.map(({ product, quantity }) => ({
          name: product.name,
          quantity,
          price: product.price,
        })),
      }

      setOrders((prev) => [newOrder, ...prev])
      setCart({})
      setOrderPlaced(true)
      void saveOrderToSupabase(newOrder, profile)
    },
    [address, cartItems, profile, subtotal, totalItems]
  )

  const toggleTheme = React.useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark")
  }, [theme, setTheme])

  const completeOnboarding = React.useCallback(() => {
    writeStorageString(ONBOARDING_STORAGE_KEY, "true")
    setHasOnboarded(true)
  }, [])

  const replayOnboarding = React.useCallback(() => {
    setHasOnboarded(false)
  }, [])

  const handleLoginSuccess = React.useCallback(
    ({
      name,
      email,
      address: signupAddress,
    }: {
      name: string
      email: string
      address?: string
    }) => {
      const nextProfile = { ...profile, name, email }
      setProfile(nextProfile)
      const nextAddress = signupAddress || address
      if (signupAddress) {
        handleAddAddress(signupAddress)
      }
      writeStorageString(AUTH_STORAGE_KEY, "logged-in")
      setAuthState("logged-in")
      void syncProfileToSupabase(nextProfile, nextAddress, paymentMethod)
    },
    [address, handleAddAddress, paymentMethod, profile]
  )

  const handleLogout = React.useCallback(() => {
    void signOutFromSupabase()
    writeStorageString(AUTH_STORAGE_KEY, "pending")
    setAuthState("pending")
  }, [])

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />
  }

  if (!hasOnboarded) {
    return <OnboardingScreen onComplete={completeOnboarding} />
  }

  if (authState === "pending") {
    return <LoginScreen onSuccess={handleLoginSuccess} />
  }

  // Screen 3: Product Detail View
  if (selectedProduct) {
    return (
      <>
        <ProductDetailView
          product={selectedProduct}
          isFavorite={favorites.includes(selectedProduct.id)}
          quantityInCart={cart[selectedProduct.id] ?? 0}
          onBack={() => setSelectedProduct(null)}
          onToggleFavorite={() => toggleFavorite(selectedProduct.id)}
          onAddToCart={() => updateQuantity(selectedProduct.id, 1)}
          onUpdateQuantity={(delta) =>
            updateQuantity(selectedProduct.id, delta)
          }
          onOpenCart={() => setCartOpen(true)}
        />
        <CartDrawer
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          items={cartItems}
          totalItems={totalItems}
          subtotal={subtotal}
          address={address}
          orderPlaced={orderPlaced}
          onDismissOrderPlaced={() => setOrderPlaced(false)}
          onViewOrders={() => {
            setSelectedProduct(null)
            setListingState(null)
            setActiveTab("account")
          }}
          onUpdateQuantity={updateQuantity}
          onClearCart={clearCart}
          onPlaceOrder={handlePlaceOrder}
        />
      </>
    )
  }

  // Screen 2: Category / Section Listing View
  if (listingState) {
    return (
      <>
        <CategoryListingView
          title={listingState.title}
          products={listingProducts}
          cart={cart}
          onBack={() => setListingState(null)}
          onSearchClick={() => {
            setListingState(null)
            setActiveTab("home")
          }}
          onSelectProduct={setSelectedProduct}
          onUpdateQuantity={updateQuantity}
        />
        <BottomNav
          activeTab={activeTab}
          favoritesCount={favorites.length}
          onSelectTab={(tab) => {
            setListingState(null)
            setActiveTab(tab)
          }}
        />
      </>
    )
  }

  const horizontalCategories = CATEGORIES.filter(
    (c): c is Exclude<Category, "All"> => c !== "All"
  )

  return (
    <div className="min-h-svh bg-background font-sans text-foreground">
      <StoreHeader
        address={address}
        addresses={addresses}
        onSelectAddress={setAddress}
        onAddAddress={handleAddAddress}
        searchQuery={searchQuery}
        onSearchChange={(val) => {
          setSearchQuery(val)
          if (activeTab !== "home") setActiveTab("home")
        }}
        totalItems={totalItems}
        onOpenCart={() => setCartOpen(true)}
        isOnline={isOnline}
      />

      <main className="mx-auto max-w-4xl px-4 py-4 pb-24 sm:px-6">
        {activeTab === "home" && (
          <div className="space-y-6">
            {searchQuery.trim() !== "" ? (
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold tracking-tight">
                    Results for &ldquo;{searchQuery}&rdquo;
                  </h2>
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    Clear
                  </button>
                </div>

                {searchResults.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
                    <p className="text-sm font-medium">No matching products</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {searchResults.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        quantity={cart[product.id] ?? 0}
                        onSelect={() => setSelectedProduct(product)}
                        onAdd={() => updateQuantity(product.id, 1)}
                        onRemove={() => updateQuantity(product.id, -1)}
                      />
                    ))}
                  </div>
                )}
              </section>
            ) : (
              <>
                {/* Circular Category Row matching reference */}
                <section className="flex gap-3.5 overflow-x-auto pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                  {horizontalCategories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() =>
                        setListingState({ title: category, category })
                      }
                      className="group flex w-20 shrink-0 flex-col items-center gap-1.5 text-center"
                    >
                      <div className="size-16 overflow-hidden rounded-full border border-border bg-card p-1 shadow-xs transition-all group-hover:border-primary/50">
                        <img
                          src={CATEGORY_IMAGES[category]}
                          alt={category}
                          className="size-full rounded-full object-cover"
                        />
                      </div>
                      <span className="line-clamp-1 text-xs font-medium text-foreground">
                        {category}
                      </span>
                    </button>
                  ))}
                </section>

                {/* Best Sellers */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold tracking-tight">
                      Best Sellers
                    </h2>
                    <button
                      type="button"
                      onClick={() =>
                        setListingState({
                          title: "Best Sellers",
                          section: "bestseller",
                        })
                      }
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      See more
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {bestSellers.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        quantity={cart[product.id] ?? 0}
                        onSelect={() => setSelectedProduct(product)}
                        onAdd={() => updateQuantity(product.id, 1)}
                        onRemove={() => updateQuantity(product.id, -1)}
                      />
                    ))}
                  </div>
                </section>

                {/* Trending Near You */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold tracking-tight">
                      Trending Near You
                    </h2>
                    <button
                      type="button"
                      onClick={() =>
                        setListingState({
                          title: "Trending Near You",
                          section: "trending",
                        })
                      }
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      See more
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {trendingProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        quantity={cart[product.id] ?? 0}
                        onSelect={() => setSelectedProduct(product)}
                        onAdd={() => updateQuantity(product.id, 1)}
                        onRemove={() => updateQuantity(product.id, -1)}
                      />
                    ))}
                  </div>
                </section>
              </>
            )}
          </div>
        )}

        {activeTab === "categories" && (
          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">
                All Categories
              </h2>
              <p className="text-xs text-muted-foreground">
                Select a Kirana category to browse items
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {CATEGORIES.map((category) => {
                const count =
                  category === "All"
                    ? PRODUCTS.length
                    : PRODUCTS.filter((p) => p.category === category).length
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() =>
                      setListingState({ title: category, category })
                    }
                    className="flex flex-col items-start justify-between rounded-2xl border border-border bg-card p-4 text-left text-card-foreground transition-colors hover:border-primary/40"
                  >
                    <div className="flex w-full items-center justify-between">
                      {category === "All" ? (
                        <div className="flex size-14 items-center justify-center rounded-full border border-border bg-primary/10 text-primary">
                          <ShoppingBag className="size-6" />
                        </div>
                      ) : (
                        <div className="size-14 overflow-hidden rounded-full border border-border bg-background p-0.5">
                          <img
                            src={CATEGORY_IMAGES[category]}
                            alt={category}
                            loading="lazy"
                            className="size-full rounded-full object-cover"
                          />
                        </div>
                      )}
                      <span className="rounded-md bg-secondary px-2 py-0.5 text-[11px] font-medium text-secondary-foreground">
                        {count}
                      </span>
                    </div>
                    <span className="mt-4 text-sm font-semibold">
                      {category}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>
        )}

        {activeTab === "favorites" && (
          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">
                Saved Favorites
              </h2>
              <p className="text-xs text-muted-foreground">
                Quickly reorder your favourite items
              </p>
            </div>

            {favoriteProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card p-12 text-center">
                <Heart className="size-10 text-muted-foreground" />
                <p className="mt-3 text-sm font-medium">No favorites yet</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Open any product and tap the heart icon to save it here.
                </p>
                <Button
                  className="mt-4 rounded-lg"
                  onClick={() => setActiveTab("home")}
                >
                  Browse Store
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {favoriteProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    quantity={cart[product.id] ?? 0}
                    onSelect={() => setSelectedProduct(product)}
                    onAdd={() => updateQuantity(product.id, 1)}
                    onRemove={() => updateQuantity(product.id, -1)}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === "account" && (
          <AccountView
            profile={profile}
            onUpdateProfile={setProfile}
            address={address}
            addresses={addresses}
            onSelectAddress={setAddress}
            onAddAddress={handleAddAddress}
            onRemoveAddress={handleRemoveAddress}
            orders={orders}
            onReorder={handleReorder}
            favoritesCount={favorites.length}
            paymentMethod={paymentMethod}
            onChangePaymentMethod={setPaymentMethod}
            notificationsEnabled={notificationsEnabled}
            onToggleNotifications={() =>
              setNotificationsEnabled((prev) => !prev)
            }
            theme={theme}
            onToggleTheme={toggleTheme}
            canInstall={canInstall}
            isInstalled={isInstalled}
            onPromptInstall={() => void promptInstall()}
            onReplayOnboarding={replayOnboarding}
            onResetAppData={handleResetAppData}
            isLoggedIn={authState === "logged-in"}
            onOpenLogin={() => setAuthState("pending")}
            onLogout={handleLogout}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        favoritesCount={favorites.length}
        onSelectTab={setActiveTab}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cartItems}
        totalItems={totalItems}
        subtotal={subtotal}
        address={address}
        orderPlaced={orderPlaced}
        onDismissOrderPlaced={() => setOrderPlaced(false)}
        onViewOrders={() => setActiveTab("account")}
        onUpdateQuantity={updateQuantity}
        onClearCart={clearCart}
        onPlaceOrder={handlePlaceOrder}
      />
    </div>
  )
}

export default App
