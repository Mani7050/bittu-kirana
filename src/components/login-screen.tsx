import * as React from "react"
import {
  ArrowRight,
  CheckCircle2,
  Mail,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  User,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { sendGmailOtp, verifyGmailOtp } from "@/lib/supabase"

interface LoginScreenProps {
  onSuccess: (data: { name: string; email: string; address?: string }) => void
}

export function LoginScreen({ onSuccess }: LoginScreenProps) {
  const [mode, setMode] = React.useState<"login" | "signup">("login")
  const [step, setStep] = React.useState<"email" | "otp">("email")
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [address, setAddress] = React.useState("")
  const [otp, setOtp] = React.useState("")
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState("")
  const [info, setInfo] = React.useState("")

  const handleModeSwitch = (nextMode: "login" | "signup") => {
    setMode(nextMode)
    setStep("email")
    setOtp("")
    setError("")
    setInfo("")
  }

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setInfo("")

    const trimmedEmail = email.trim().toLowerCase()
    if (mode === "signup" && !name.trim()) {
      setError("Please enter your full name to sign up.")
      return
    }
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setError("Please enter a valid Gmail / email address.")
      return
    }

    setLoading(true)
    try {
      const res = await sendGmailOtp(
        trimmedEmail,
        mode === "signup" ? name.trim() : undefined
      )
      if (res.error) {
        setError(res.error)
        return
      }
      setInfo(`OTP sent to ${trimmedEmail}. Check your inbox or spam.`)
      setStep("otp")
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    const trimmedEmail = email.trim().toLowerCase()
    const cleanOtp = otp.trim()
    if (cleanOtp.length < 6 || cleanOtp.length > 8) {
      setError("Please enter the OTP sent to your Gmail.")
      return
    }

    setLoading(true)
    try {
      const res = await verifyGmailOtp(trimmedEmail, cleanOtp)
      if (res.error) {
        setError(res.error)
        return
      }
      onSuccess({
        name: name.trim() || res.name,
        email: res.email,
        address: address.trim() || undefined,
      })
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    setError("")
    setInfo("")
    setLoading(true)
    try {
      const res = await sendGmailOtp(email.trim().toLowerCase())
      if (res.error) {
        setError(res.error)
      } else {
        setInfo("A new OTP has been sent to your Gmail.")
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-svh flex-col justify-between bg-background px-4 py-6 font-sans text-foreground sm:px-6">
      {/* Top Bar */}
      <div className="mx-auto flex w-full max-w-md items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <ShoppingBag className="size-4" />
          </div>
          <span className="text-sm font-semibold tracking-tight">
            Bittu Kirana
          </span>
        </div>
      </div>

      {/* Main Auth Card */}
      <div className="mx-auto my-auto w-full max-w-md py-6">
        <div className="rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-xs sm:p-7">
          {/* Login / Sign Up Switcher */}
          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-border bg-background p-1">
            <button
              type="button"
              onClick={() => handleModeSwitch("login")}
              className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
                mode === "login"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch("signup")}
              className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
                mode === "signup"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Sign Up
            </button>
          </div>

          <div className="mt-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <ShieldCheck className="size-3.5" />
              {step === "otp"
                ? "Verify Gmail OTP"
                : mode === "login"
                  ? "Gmail OTP Login"
                  : "Create Account"}
            </span>

            <h1 className="mt-3 text-xl font-bold tracking-tight sm:text-2xl">
              {step === "otp"
                ? "Enter Verification OTP"
                : mode === "login"
                  ? "Welcome back"
                  : "Join Bittu Kirana"}
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {step === "otp"
                ? `Enter the OTP code sent to ${email.trim().toLowerCase()}.`
                : mode === "login"
                  ? "Enter your Gmail to receive a one-time login code."
                  : "Sign up with your Gmail for fast 15-min Kirana delivery."}
            </p>
          </div>

          {step === "email" ? (
            <form
              onSubmit={(e) => void handleSendOtp(e)}
              className="mt-5 space-y-3.5"
            >
              {mode === "signup" && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="mb-1 block text-xs font-medium text-muted-foreground"
                  >
                    Full Name
                  </label>
                  <div className="flex h-10 items-center rounded-xl border border-input bg-background px-3 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30">
                    <User className="mr-2 size-4 text-muted-foreground" />
                    <input
                      id="auth-name"
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value)
                        setError("")
                      }}
                      placeholder="e.g., Rahul Sharma"
                      className="h-full w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-1 block text-xs font-medium text-muted-foreground"
                >
                  Gmail Address
                </label>
                <div className="flex h-10 items-center rounded-xl border border-input bg-background px-3 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30">
                  <Mail className="mr-2 size-4 text-muted-foreground" />
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      setError("")
                    }}
                    placeholder="you@gmail.com"
                    className="h-full w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                  />
                </div>
              </div>

              {mode === "signup" && (
                <div>
                  <label
                    htmlFor="auth-address"
                    className="mb-1 block text-xs font-medium text-muted-foreground"
                  >
                    Delivery Address (optional)
                  </label>
                  <div className="flex h-10 items-center rounded-xl border border-input bg-background px-3 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30">
                    <MapPin className="mr-2 size-4 text-muted-foreground" />
                    <input
                      id="auth-address"
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House / Flat, Street, Sector"
                      className="h-full w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                    />
                  </div>
                </div>
              )}

              {error && (
                <p className="text-xs font-medium text-destructive">{error}</p>
              )}

              <Button
                type="submit"
                size="lg"
                disabled={loading}
                className="w-full rounded-xl text-sm font-semibold"
              >
                <span>{loading ? "Sending OTP..." : "Send Gmail OTP"}</span>
                <ArrowRight className="size-4" />
              </Button>
            </form>
          ) : (
            <form
              onSubmit={(e) => void handleVerifyOtp(e)}
              className="mt-5 space-y-3.5"
            >
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label
                    htmlFor="auth-otp"
                    className="text-xs font-medium text-muted-foreground"
                  >
                    Verification OTP
                  </label>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => void handleResend()}
                    className="text-[11px] font-medium text-primary hover:underline"
                  >
                    Resend OTP
                  </button>
                </div>
                <input
                  id="auth-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={8}
                  value={otp}
                  onChange={(e) => {
                    setOtp(e.target.value.replace(/\D/g, ""))
                    setError("")
                  }}
                  placeholder="Enter OTP"
                  className="h-11 w-full rounded-xl border border-input bg-background px-4 text-center text-lg font-bold tracking-[0.3em] text-foreground outline-none placeholder:tracking-normal placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/30"
                />
              </div>

              {error && (
                <p className="text-xs font-medium text-destructive">{error}</p>
              )}
              {info && (
                <p className="rounded-lg bg-primary/10 px-3 py-2 text-xs font-medium text-primary">
                  {info}
                </p>
              )}

              <Button
                type="submit"
                size="lg"
                disabled={loading}
                className="w-full rounded-xl text-sm font-semibold"
              >
                <CheckCircle2 className="size-4" />
                <span>
                  {loading
                    ? "Verifying..."
                    : mode === "login"
                      ? "Verify & Login"
                      : "Verify & Sign Up"}
                </span>
              </Button>

              <button
                type="button"
                onClick={() => {
                  setStep("email")
                  setOtp("")
                  setError("")
                  setInfo("")
                }}
                className="block w-full text-center text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                Change Gmail address
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Footer Note */}
      <p className="mx-auto max-w-md text-center text-[11px] text-muted-foreground">
        Secured with Supabase Gmail OTP · Bittu Kirana
      </p>
    </div>
  )
}
