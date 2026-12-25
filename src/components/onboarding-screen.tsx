import * as React from "react"
import { ArrowRight, ChevronLeft } from "lucide-react"

import { Button } from "@/components/ui/button"

interface OnboardingSlide {
  title: string
  description: string
  image: string
}

const SLIDES: OnboardingSlide[] = [
  {
    title: "Your Neighbourhood Kirana Store",
    description:
      "Shop fresh atta, basmati rice, dal, mustard oil, and daily kitchen essentials from Bittu Kirana.",
    image: "/images/store-kirana.jpg",
  },
  {
    title: "Honest Prices on Daily Staples",
    description:
      "Save every day on Chakki Atta, Refine Oil, Desi Ghee, and household sabun & detergent packs.",
    image: "/images/cat-staples.jpg",
  },
  {
    title: "15-Min Delivery & Store Pickup",
    description:
      "Order in seconds—even with weak internet—and choose fast doorstep delivery or counter pickup.",
    image: "/images/cat-household.jpg",
  },
]

interface OnboardingScreenProps {
  onComplete: () => void
}

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [step, setStep] = React.useState(0)
  const slide = SLIDES[step]
  const isLast = step === SLIDES.length - 1

  const handleNext = () => {
    if (isLast) {
      onComplete()
      return
    }
    setStep((prev) => Math.min(prev + 1, SLIDES.length - 1))
  }

  const handleBack = () => {
    setStep((prev) => Math.max(prev - 1, 0))
  }

  return (
    <div className="relative mx-auto flex min-h-svh max-w-md flex-col justify-between overflow-hidden bg-background font-sans text-foreground sm:max-w-lg sm:shadow-xl">
      {/* Full-bleed Kirana Photo */}
      <img
        src={slide.image}
        alt={slide.title}
        className="absolute inset-0 size-full object-cover transition-opacity duration-300"
      />

      {/* Subtle top & bottom gradient scrim for readability */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-foreground/30 via-transparent to-foreground/40" />

      {/* Top Bar: Skip & Progress Pill */}
      <div className="relative z-10 flex items-center justify-between px-5 pt-5">
        <button
          type="button"
          onClick={onComplete}
          className="rounded-full bg-foreground/45 px-3.5 py-1.5 text-xs font-medium text-background backdrop-blur-md transition-colors hover:bg-foreground/60"
        >
          Skip
        </button>

        <div
          className="flex items-center gap-1.5 rounded-full bg-foreground/45 px-3 py-2 backdrop-blur-md"
          aria-label="Onboarding progress"
        >
          {SLIDES.map((item, idx) => (
            <button
              key={item.title}
              type="button"
              onClick={() => setStep(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                idx === step
                  ? "w-5 bg-primary"
                  : "w-1.5 bg-background/60 hover:bg-background/85"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Bottom Overlapping White/Card Sheet */}
      <div className="relative z-10 mt-auto rounded-t-[28px] bg-card px-6 pt-7 pb-7 text-card-foreground shadow-2xl">
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
          {slide.title}
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
          {slide.description}
        </p>

        <div className="mt-6 flex items-center justify-between gap-3">
          {step > 0 ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBack}
              className="rounded-xl text-muted-foreground"
            >
              <ChevronLeft className="size-4" />
              <span>Back</span>
            </Button>
          ) : (
            <span />
          )}

          <Button
            size="lg"
            onClick={handleNext}
            className="h-11 rounded-xl px-6 text-xs font-bold tracking-wider uppercase"
          >
            <span>{isLast ? "Get Started" : "Next"}</span>
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
