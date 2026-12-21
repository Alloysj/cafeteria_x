import {
  useId,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type PropsWithChildren,
  type ReactNode,
} from 'react';

export function Button({
  variant = 'primary',
  loading = false,
  children,
  className = '',
  disabled,
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'danger';
  loading?: boolean;
}) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`btn ${{ primary: 'btn-primary', secondary: 'btn-secondary', danger: 'btn-danger' }[variant]} ${className}`}
    >
      {loading && <span aria-hidden="true" className="spinner" />}
      {children}
    </button>
  );
}
export function IconButton({
  label,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <Button variant="secondary" {...props} aria-label={label}>
      {children}
    </Button>
  );
}
export function FormField({
  label,
  help,
  error,
  id: givenId,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  help?: string;
  error?: string;
}) {
  const generatedId = useId();
  const id = givenId ?? generatedId;
  return (
    <div className="space-y-2">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <input
        {...props}
        id={id}
        className="field-input"
        aria-invalid={!!error}
        aria-describedby={error || help ? `${id}-help` : undefined}
      />
      {(error || help) && (
        <p
          id={`${id}-help`}
          className={error ? 'text-sm text-red-700' : 'text-sm text-slate-500'}
        >
          {error || help}
        </p>
      )}
    </div>
  );
}
export function Card({
  children,
  className = '',
}: PropsWithChildren<{ className?: string }>) {
  return <div className={`card ${className}`}>{children}</div>;
}
export function Badge({
  children,
  tone = 'neutral',
}: PropsWithChildren<{ tone?: 'neutral' | 'success' | 'warning' }>) {
  return (
    <span
      className={`badge ${{ neutral: 'badge-neutral', success: 'badge-success', warning: 'badge-warning' }[tone]}`}
    >
      {children}
    </span>
  );
}
export function PageContainer({ children }: PropsWithChildren) {
  return <div className="page-container">{children}</div>;
}
export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-header">
      <div>
        <h1>{title}</h1>
        {description && (
          <p className="mt-2 max-w-2xl text-slate-600">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}
export function QuantityControl({
  label,
  quantity,
  onChange,
}: {
  label: string;
  quantity: number;
  onChange: (quantity: number) => void;
}) {
  return (
    <div className="inline-flex items-center gap-2">
      <IconButton
        label={`Decrease quantity of ${label}`}
        disabled={quantity <= 1}
        onClick={() => onChange(quantity - 1)}
      >
        −
      </IconButton>
      <output
        aria-label={`Quantity of ${label}`}
        className="min-w-6 text-center tabular-nums"
      >
        {quantity}
      </output>
      <IconButton
        label={`Increase quantity of ${label}`}
        disabled={quantity >= 999}
        onClick={() => onChange(quantity + 1)}
      >
        +
      </IconButton>
    </div>
  );
}
