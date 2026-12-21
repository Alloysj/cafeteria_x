import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { Button, Card, FormField, PageHeader } from '../components/ui';
import { InlineAlert } from '../components/feedback';
export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, isLoading, error } = useAuth();
  const navigate = useNavigate();
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (await login(email.trim(), password)) navigate('/cafeteria');
  };
  return (
    <div className="mx-auto max-w-md">
      <PageHeader
        title="Welcome back"
        description="Sign in to your CafeteriaX account."
      />
      <Card>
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
