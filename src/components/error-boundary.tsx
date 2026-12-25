import * as React from "react"
import { RefreshCw } from "lucide-react"

import { Button } from "@/components/ui/button"

interface ErrorBoundaryState {
  hasError: boolean
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  private handleReload = () => {
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-svh flex-col items-center justify-center bg-background px-6 text-center font-sans text-foreground">
          <div className="max-w-sm rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-xs">
            <h1 className="text-lg font-semibold">Something went wrong</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Bittu Kirana encountered an unexpected error. Your saved cart and
              orders are safe.
            </p>
            <Button
              className="mt-5 w-full rounded-lg"
              onClick={this.handleReload}
            >
              <RefreshCw className="size-4" />
              <span>Reload App</span>
            </Button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
