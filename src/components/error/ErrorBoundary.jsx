import React, { Component } from "react";
import Link from "next/link";

class ErrorBoundary extends Component {
  state = {
    hasError: false,
  };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Error caught by error boundary:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
          <div className="text-center space-y-6 p-8 max-w-2xl w-full rounded-2xl border border-border bg-card text-card-foreground shadow-card">
            <div className="space-y-4">
              <h1 className="text-2xl font-bold text-foreground">
                Something went wrong
              </h1>
              <div className="bg-muted p-4 rounded-xl border border-border">
                <p className="text-muted-foreground font-mono text-sm break-words">
                  {process.env.NODE_ENV === "development"
                    ? this.state.error?.message
                    : "An unexpected error occurred. Please try again or return to the homepage."}
                </p>
              </div>
            </div>
            <div className="flex justify-center gap-4">
              <button
                type="button"
                onClick={() => this.setState({ hasError: false })}
                className="px-5 py-2.5 bg-primary text-primary-foreground font-medium rounded-xl hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Try Again
              </button>
              <Link
                href="/"
                className="px-5 py-2.5 border border-border bg-card text-foreground font-medium rounded-xl hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Go Home
              </Link>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;