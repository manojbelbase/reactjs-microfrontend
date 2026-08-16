import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message?: string;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Remote failed to load:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center text-gray-500">
          <h3 className="mt-0 font-bold text-red-700">
            😵 Something went wrong loading a remote
          </h3>
          <p>{this.state.message}</p>
          <p className="text-sm">
            Did you start the remotes? Run{" "}
            <code className="rounded bg-gray-100 px-1">pnpm dev</code> from the
            project root so <code className="rounded bg-gray-100 px-1">products</code>{" "}
            (:5001) and{" "}
            <code className="rounded bg-gray-100 px-1">cart</code> (:5002)
            are running.
          </p>
          <button
            className="mt-2 rounded-lg bg-red-700 px-4 py-2 font-semibold text-white hover:bg-red-800"
            onClick={() => this.setState({ hasError: false })}
          >
            Retry
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}