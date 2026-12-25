import * as React from "react"
import { ShoppingBag } from "lucide-react"

interface SplashScreenProps {
  onFinish: () => void
  durationMs?: number
}

export function SplashScreen({
  onFinish,
  durationMs = 1400,
}: SplashScreenProps) {
  const [fading, setFading] = React.useState(false)

  React.useEffect(() => {
    const fadeTimer = window.setTimeout(
      () => setFading(true),
      Math.max(300, durationMs - 250)
    )
    const doneTimer = window.setTimeout(onFinish, durationMs)

    return () => {
      window.clearTimeout(fadeTimer)
      window.clearTimeout(doneTimer)
    }
  }, [durationMs, onFinish])

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-background px-6 text-foreground transition-opacity duration-300 ${
        fading ? "opacity-0" : "opacity-100"
      }`}
      role="status"
      aria-label="Loading Bittu Kirana"
    >
      <div className="flex flex-col items-center text-center">
        <div className="flex size-20 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg">
          <ShoppingBag className="size-10" />
        </div>

        <h1 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">
          Bittu Kirana
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Fresh daily groceries from your neighbourhood store
        </p>

        <div className="mt-8 h-1.5 w-36 overflow-hidden rounded-full bg-muted">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-primary" />
        </div>
      </div>
    </div>
  )
}
