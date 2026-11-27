"use client";

import React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface ErrorBoundaryProps {
  fallbackTitle?: string;
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Reusable React Error Boundary that isolates rendering or third-party widget
 * failures (e.g., Leaflet/Recharts) without crashing the application shell.
 */
export default class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: Error): void {
    if (process.env.NODE_ENV !== "production") {
      console.error("AirAware ErrorBoundary caught:", error.message);
    }
  }

  override render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-xs text-amber-950"
        >
          <p className="flex items-center gap-2 font-bold">
            <AlertTriangle className="h-4 w-4 text-amber-700" aria-hidden="true" />
            {this.props.fallbackTitle ?? "Section temporarily unavailable"}
          </p>
          <p className="mt-1 text-amber-900">
            An unexpected display error occurred in this panel. Other modules remain active.
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-amber-800 px-3 py-1.5 font-semibold text-white hover:bg-amber-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry Section
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
