import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { apiGet, apiMutation, type ApiError } from './api';
import NotesPage from './pages/NotesPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import type { AuthState, Note } from './types';
import './App.css';

function formatApiError(err: unknown): string {
  const apiErr = err as ApiError;
  if (apiErr?.details?.length) {
    return apiErr.details.map((item) => `${item.field}: ${item.message}`).join(', ');
  }
  return apiErr?.error ?? 'Unexpected error occurred';
}

function App() {
  const navigate = useNavigate();
  const [auth, setAuth] = useState<AuthState>({ authenticated: false });
  const [notes, setNotes] = useState<Note[]>([]);
  const [csrfToken, setCsrfToken] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const authButtonDisabled = useMemo(() => !username.trim() || !password.trim(), [username, password]);

  async function loadCsrfToken() {
    const result = await apiGet<{ csrfToken: string }>('/api/security/csrf-token');
    setCsrfToken(result.csrfToken);
    return result.csrfToken;
  }

  async function refreshSessionState() {
    const me = await apiGet<AuthState>('/api/auth/me');
    setAuth(me);

    if (me.authenticated) {
      const notesResult = await apiGet<{ notes: Note[] }>('/api/notes');
      setNotes(notesResult.notes);
    } else {
      setNotes([]);
    }
  }

  useEffect(() => {
    async function init() {
      try {
        await loadCsrfToken();
        await refreshSessionState();
      } catch {
        setError('Could not connect to server');
      } finally {
        setLoading(false);
      }
    }

    void init();
  }, []);

  async function runMutation<T>(path: string, method: 'POST' | 'DELETE', data?: unknown): Promise<T> {
    const token = csrfToken || (await loadCsrfToken());

    try {
      return await apiMutation<T>(path, method, token, data);
    } catch (err) {
      const parsed = err as ApiError;
      if (parsed?.error === 'Invalid CSRF token') {
        const freshToken = await loadCsrfToken();
        return apiMutation<T>(path, method, freshToken, data);
      }
      throw err;
    }
  }

  async function handleRegister(event: FormEvent) {
    event.preventDefault();
    setError('');
    setMessage('');

    try {
      await runMutation('/api/auth/register', 'POST', { username: username.trim(), password });
      setMessage('Registration successful. You can now log in.');
      navigate('/login');
    } catch (err) {
      setError(formatApiError(err));
    }
  }

  async function handleLogin(event: FormEvent) {
    event.preventDefault();
    setError('');
    setMessage('');

    try {
      await runMutation('/api/auth/login', 'POST', { username: username.trim(), password });
      await refreshSessionState();
      setPassword('');
      setMessage('Login successful');
      navigate('/notes');
    } catch (err) {
      setError(formatApiError(err));
    }
  }

  async function handleLogout() {
    setError('');
    setMessage('');

    try {
      await runMutation('/api/auth/logout', 'POST');
      await refreshSessionState();
      setMessage('Logged out');
      navigate('/login');
    } catch (err) {
      setError(formatApiError(err));
    }
  }

  async function handleCreateNote(event: FormEvent) {
    event.preventDefault();
    setError('');
    setMessage('');

    try {
      await runMutation('/api/notes', 'POST', { content: noteInput.trim() });
      setNoteInput('');
      await refreshSessionState();
      setMessage('Note created');
    } catch (err) {
      setError(formatApiError(err));
    }
  }

  async function handleDeleteNote(id: number) {
    setError('');
    setMessage('');

    try {
      await runMutation(`/api/notes/${id}`, 'DELETE');
      await refreshSessionState();
      setMessage('Note deleted');
    } catch (err) {
      setError(formatApiError(err));
    }
  }

  if (loading) {
    return (
      <main className="vault-shell">
        <section className="vault-card loading-card">Loading Secure Notes Vault...</section>
      </main>
    );
  }

  return (
    <main className="vault-shell">
      <div className="status-stack">
        {error ? <p className="banner banner-error">{error}</p> : null}
        {message ? <p className="banner banner-ok">{message}</p> : null}
      </div>

      <Routes>
        <Route
          path="/"
          element={<Navigate replace to={auth.authenticated ? '/notes' : '/login'} />}
        />
        <Route
          path="/login"
          element={
            auth.authenticated ? (
              <Navigate replace to="/notes" />
            ) : (
              <LoginPage
                username={username}
                password={password}
                onUsernameChange={setUsername}
                onPasswordChange={setPassword}
                onSubmit={handleLogin}
                disabled={authButtonDisabled}
              />
            )
          }
        />
        <Route
          path="/register"
          element={
            auth.authenticated ? (
              <Navigate replace to="/notes" />
            ) : (
              <RegisterPage
                username={username}
                password={password}
                onUsernameChange={setUsername}
                onPasswordChange={setPassword}
                onSubmit={handleRegister}
                disabled={authButtonDisabled}
              />
            )
          }
        />
        <Route
          path="/notes"
          element={
            auth.authenticated ? (
              <NotesPage
                username={auth.username}
                noteInput={noteInput}
                notes={notes}
                onNoteInputChange={setNoteInput}
                onCreateNote={handleCreateNote}
                onDeleteNote={handleDeleteNote}
                onLogout={handleLogout}
              />
            ) : (
              <Navigate replace to="/login" />
            )
          }
        />
        <Route path="*" element={<Navigate replace to="/" />} />
      </Routes>
    </main>
  );
}

export default App;
