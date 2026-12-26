import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import zxcvbn from 'zxcvbn';
import useAuth from '../hooks/useAuth';
import { Button, Card, FormField, PageHeader } from '../components/ui';
import { InlineAlert } from '../components/feedback';
export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [validation, setValidation] = useState('');
  const { register, isLoading, error } = useAuth();
  const navigate = useNavigate();
  const score = password ? zxcvbn(password).score : 0;
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setValidation('');
    if (!name.trim()) {
      setValidation('Please enter your name.');
      return;
    }
    if (password !== confirmation) {
      setValidation('Passwords do not match.');
      return;
    }
    if (score < 3) {
      setValidation('Please choose a stronger password.');
      return;
    }
    if (await register({ name: name.trim(), email: email.trim(), password }))
      navigate('/login');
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
        title="Join CafeteriaX"
        description="Create your account and make yourself at home."
      />
      <Card>
        <form onSubmit={submit} className="space-y-5">
          {(validation || error) && (
            <InlineAlert tone="error">{validation || error}</InlineAlert>
          )}
          <FormField
            label="Name"
            autoComplete="name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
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
            autoComplete="new-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            help={
              password
                ? `Password strength: ${['Weak', 'Fair', 'Good', 'Strong', 'Very strong'][score]}`
                : 'Use a long, unique password.'
            }
          />
          <FormField
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            required
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
          />
          <Button type="submit" loading={isLoading} className="w-full">
            {isLoading ? 'Creating account…' : 'Create account'}
          </Button>
        </form>
        <p className="mt-6 text-sm text-slate-600">
          Already registered?{' '}
          <Link className="font-semibold text-blue-700" to="/login">
            Log in
          </Link>
        </p>
      </Card>
    </div>
  );
}
