import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

/* ── Types ── */
interface Props {
    children: ReactNode;
    fallback?: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

/* ════════════════════════════════════════════════════
   FULL-PAGE ERROR BOUNDARY
   ════════════════════════════════════════════════════ */
class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, info: ErrorInfo): void {
        console.error('[ErrorBoundary] Caught error:', error, info.componentStack);
    }

    handleReset = (): void => {
        this.setState({ hasError: false, error: null });
    };

    render(): ReactNode {
        if (this.state.hasError) {
            if (this.props.fallback) return this.props.fallback;

            return (
                <div className="min-h-screen bg-lt-primary flex items-center justify-center px-6">
                    <div className="glass-card p-10 max-w-lg text-center">
                        <div className="w-14 h-14 rounded-lt-lg bg-lt-danger/10 border border-lt-danger/20 flex items-center justify-center mx-auto mb-5">
                            <AlertCircle size={24} className="text-lt-danger" />
                        </div>
                        <h2 className="font-heading text-xl font-bold mb-2">Something went wrong</h2>
                        <p className="text-sm text-lt-text-secondary mb-6 leading-relaxed">
                            An unexpected error occurred. Please try refreshing or contact support if the issue persists.
                        </p>
                        {this.state.error && (
                            <pre className="text-xs text-lt-text-muted bg-black/30 p-3 rounded-lt-md mb-6 overflow-x-auto text-left font-code">
                                {this.state.error.message}
                            </pre>
                        )}
                        <button
                            onClick={this.handleReset}
                            className="skeu-btn skeu-btn-primary px-6 py-2.5"
                        >
                            <RefreshCw size={14} />
                            Try Again
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

/* ════════════════════════════════════════════════════
   SECTION-LEVEL ERROR BOUNDARY
   Compact fallback for wrapping individual dashboard
   sections so one crash doesn't take down the page.
   ════════════════════════════════════════════════════ */
interface SectionProps {
    children: ReactNode;
    label?: string;
}

interface SectionState {
    hasError: boolean;
}

export class SectionErrorBoundary extends Component<SectionProps, SectionState> {
    constructor(props: SectionProps) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(): SectionState {
        return { hasError: true };
    }

    componentDidCatch(error: Error, info: ErrorInfo): void {
        console.error(`[SectionErrorBoundary${this.props.label ? `: ${this.props.label}` : ''}]`, error, info.componentStack);
    }

    handleRetry = (): void => {
        this.setState({ hasError: false });
    };

    render(): ReactNode {
        if (this.state.hasError) {
            return (
                <div className="glass-card !p-6 text-center">
                    <div className="w-10 h-10 rounded-lt-md bg-lt-danger/10 border border-lt-danger/20 flex items-center justify-center mx-auto mb-3">
                        <AlertCircle size={16} className="text-lt-danger" />
                    </div>
                    <p className="text-sm font-medium mb-1">
                        {this.props.label ? `${this.props.label} failed to load` : 'Section failed to load'}
                    </p>
                    <p className="text-xs text-lt-text-muted mb-3">An error occurred in this section.</p>
                    <button
                        onClick={this.handleRetry}
                        className="skeu-btn skeu-btn-ghost !px-4 !py-1.5 text-xs gap-1.5"
                    >
                        <RefreshCw size={12} /> Retry
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
