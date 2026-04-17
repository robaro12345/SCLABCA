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

function RegisterPage({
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
        <p className="eyebrow">Create your vault</p>
        <h1>Create Secure Account</h1>
        <p className="subtitle">Register with a strong password to start storing encrypted notes.</p>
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
          Register
        </button>
      </form>

      <p className="page-link-row">
        Already registered? <Link to="/login">Back to login</Link>
      </p>
    </section>
  );
}

export default RegisterPage;
