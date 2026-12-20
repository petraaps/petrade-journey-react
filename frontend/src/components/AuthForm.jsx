import { useState } from 'react';
import { authApi } from '../lib/api.js';

export default function AuthForm({ onLogin, sessionMessage }) {
  const [registering, setRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState(sessionMessage);

  async function submit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setMessage('');

    try {
      const credentials = { email, password };
      if (registering) {
        await authApi.register(credentials);
        setRegistering(false);
        setPassword('');
        setMessage('Akun berhasil dibuat. Silakan masuk.');
      } else {
        const { accessToken } = await authApi.login(credentials);
        onLogin(accessToken);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function changeMode() {
    setRegistering(!registering);
    setPassword('');
    setError('');
    setMessage('');
  }

  return (
    <main className="auth-page">
      <h2>{registering ? 'Buat akun' : 'Masuk'}</h2>
      {message && <p role="status">{message}</p>}
      {error && <p className="feedback feedback-error" role="alert">{error}</p>}
      <form className="trade-form auth-form" onSubmit={submit}>
        <label>
          Email
          <input type="email" autoComplete="username" value={email}
            onChange={(event) => setEmail(event.target.value)} required />
        </label>
        <label>
          Kata sandi
          <input type="password" autoComplete={registering ? 'new-password' : 'current-password'}
            minLength={registering ? 8 : undefined} maxLength={72} value={password}
            onChange={(event) => setPassword(event.target.value)} required />
        </label>
        <button className="btn-tambah" type="submit" disabled={submitting}>
          {registering ? 'Daftar' : 'Masuk'}
        </button>
        <button className="btn-secondary" type="button" onClick={changeMode} disabled={submitting}>
          {registering ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar'}
        </button>
      </form>
    </main>
  );
}
