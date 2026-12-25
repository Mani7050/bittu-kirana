import { createClient, type SupabaseClient } from "@supabase/supabase-js"

import type {
  CustomerProfile,
  OrderRecord,
  PaymentPreference,
  Product,
} from "@/types/store"

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as
  | string
  | undefined

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null

export async function sendGmailOtp(email: string, name?: string) {
  if (!supabase) {
    return { error: "Supabase is not configured." }
  }

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: true,
      data: name ? { full_name: name } : undefined,
    },
  })

  return { error: error ? error.message : null }
}

export async function verifyGmailOtp(email: string, token: string) {
  if (!supabase) {
    return { error: "Supabase is not configured.", name: "", email }
  }

  const { data, error } = await supabase.auth.verifyOtp({
    email,
    token,
    type: "email",
  })

  if (error) {
    return { error: error.message, name: "", email }
  }

  const fullName =
    (data.user?.user_metadata?.full_name as string | undefined) ||
    email.split("@")[0] ||
    "Bittu Kirana Customer"

  return { error: null, name: fullName, email: data.user?.email ?? email }
}

export async function signOutFromSupabase(): Promise<void> {
  if (!supabase) return
  try {
    await supabase.auth.signOut()
  } catch {
    // Ignore network errors on sign out
  }
}

export async function syncProfileToSupabase(
  profile: CustomerProfile,
  activeAddress: string,
  paymentMethod: PaymentPreference
): Promise<void> {
  if (!supabase || !profile.email) return

  try {
    await supabase.from("profiles").upsert(
      {
        email: profile.email,
        name: profile.name,
        phone: profile.phone || null,
        active_address: activeAddress,
        payment_method: paymentMethod,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "email" }
    )
  } catch {
    // Offline-first: ignore sync errors
  }
}

export async function saveOrderToSupabase(
  order: OrderRecord,
  profile: CustomerProfile
): Promise<void> {
  if (!supabase) return

  try {
    await supabase.from("orders").insert({
      order_code: order.id,
      customer_name: profile.name,
      customer_email: profile.email || null,
      customer_phone: profile.phone || null,
      fulfillment: order.fulfillment,
      address: order.address,
      note: order.note || null,
      item_count: order.itemCount,
      subtotal: order.subtotal,
      delivery_fee: order.deliveryFee,
      total: order.total,
      items: order.items,
    })
  } catch {
    // Offline-first: order remains saved in localStorage
  }
}

export async function fetchCatalogFromSupabase(): Promise<Product[] | null> {
  if (!supabase) return null

  try {
    const { data, error } = await supabase
      .from("products")
      .select(
        "id, name, unit, price, mrp, category, rating, reviews, description, section, variants"
      )
      .order("name", { ascending: true })

    if (error || !data || data.length === 0) return null
    return data as Product[]
  } catch {
    return null
  }
}
