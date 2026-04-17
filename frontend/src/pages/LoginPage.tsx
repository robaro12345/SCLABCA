import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';

type Props = {
  username: string;
  password: string;
  onUsernameChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: (event: FormEvent) => Promise<void>;
  disabled: boolean;
};

function LoginPage({
  username,
  password,
  onUsernameChange,
  onPasswordChange,
  onSubmit,
  disabled,
}: Props) {
  return (
    <section className="vault-card auth-card">
      <header className="card-head">
        <p className="eyebrow">Security-first workspace</p>
        <h1>Secure Notes Vault</h1>
        <p className="subtitle">Sign in to read and manage your encrypted notes.</p>
      </header>

      <form className="auth-grid" onSubmit={onSubmit}>
        <label className="field">
          Username
          <input value={username} onChange={(e) => onUsernameChange(e.target.value)} maxLength={30} required />
        </label>

        <label className="field">
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => onPasswordChange(e.target.value)}
            minLength={8}
            maxLength={72}
            required
          />
        </label>

        <button className="btn-primary" type="submit" disabled={disabled}>
          Login
        </button>
      </form>

      <p className="page-link-row">
        New user? <Link to="/register">Create account</Link>
      </p>
    </section>
  );
}

export default LoginPage;
