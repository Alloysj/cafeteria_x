import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { Button, Card, FormField, PageHeader } from '../components/ui';
import { InlineAlert } from '../components/feedback';
import {
  DEMO_ACCOUNTS,
  DEMO_PASSWORD,
  ROLE_HOME,
} from '../context/demo-accounts';
export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, isLoading, error } = useAuth();
  const navigate = useNavigate();
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const role = await login(email.trim(), password);
    if (role) navigate(ROLE_HOME[role]);
  };
  return (
    <div className="mx-auto max-w-md">
      <Link
        to="/"
        aria-label="CafeteriaX home"
        className="mb-6 flex justify-center"
      >
        <img
          src="/brand/cafeteriaX-logo-stacked.svg"
          alt="CafeteriaX — your order is brewing"
          className="h-auto w-40"
        />
      </Link>
      <PageHeader
        title="Welcome back"
        description="Sign in to your CafeteriaX account."
      />
      <Card>
        <section
          aria-labelledby="demo-login-heading"
          className="mb-6 rounded-xl border border-blue-100 bg-blue-50 p-4"
        >
          <h2 id="demo-login-heading" className="font-semibold">
            Try a demo account
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Select a role to fill in its demo credentials. Password:{' '}
            <code>{DEMO_PASSWORD}</code>
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map((account) => (
              <Button
                key={account.role}
                variant="secondary"
                onClick={() => {
                  setEmail(account.email);
                  setPassword(DEMO_PASSWORD);
                }}
              >
                {account.label}
              </Button>
            ))}
          </div>
        </section>
        <form onSubmit={submit} className="space-y-5">
          {error && <InlineAlert tone="error">{error}</InlineAlert>}
          <FormField
            label="Email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <FormField
            label="Password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <Button type="submit" loading={isLoading} className="w-full">
            {isLoading ? 'Signing in…' : 'Log in'}
          </Button>
        </form>
        <p className="mt-6 text-sm text-slate-600">
          New to CafeteriaX?{' '}
          <Link className="font-semibold text-blue-700" to="/register">
            Create an account
          </Link>
        </p>
      </Card>
    </div>
  );
}
