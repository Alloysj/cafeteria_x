import { Component, type PropsWithChildren, type ReactNode } from 'react';
import { Button, Card } from './ui';

export function Spinner({ label = 'Loading…' }: { label?: string }) {
  return (
    <div
      role="status"
      className="flex items-center gap-3 text-sm text-slate-600"
    >
      <span className="spinner" aria-hidden="true" />
      {label}
    </div>
  );
}
export function Skeleton() {
  return (
    <div role="status" className="grid gap-4 md:grid-cols-2">
      <span className="sr-only">Loading content…</span>
      {[1, 2].map((n) => (
        <div
          key={n}
          aria-hidden="true"
          className="h-40 animate-pulse rounded-2xl bg-slate-200"
        />
      ))}
    </div>
  );
}
export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <Card className="py-12 text-center">
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="mx-auto mt-3 max-w-lg text-slate-600">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </Card>
  );
}
export function InlineAlert({
  children,
  tone = 'info',
}: PropsWithChildren<{ tone?: 'info' | 'error' | 'success' }>) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`alert ${{ info: 'alert-info', error: 'alert-error', success: 'alert-success' }[tone]}`}
    >
      {children}
    </div>
  );
}
export function ErrorState({
  message,
  retry,
}: {
  message: string;
  retry?: () => void;
}) {
  return (
    <InlineAlert tone="error">
      <p>{message}</p>
      {retry && (
        <Button variant="secondary" className="mt-3" onClick={retry}>
          Try again
        </Button>
      )}
    </InlineAlert>
  );
}
export function UnavailableState({
  title = 'Not available yet',
  description,
}: {
  title?: string;
  description: string;
}) {
  return (
    <Card>
      <h2 className="font-semibold">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
    </Card>
  );
}
export class ErrorBoundary extends Component<
  PropsWithChildren,
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="page-container py-16">
        <EmptyState
          title="Something went wrong"
          description="Reload the page to try again. Your saved cart will still be available."
          action={
            <Button onClick={() => window.location.reload()}>
              Reload page
            </Button>
          }
        />
      </div>
    ) : (
      this.props.children
    );
  }
}
