import { useState } from 'react';
import { login } from '../services/api';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const data = await login(email, password);

      localStorage.setItem(
        'auth',
        JSON.stringify({
          token: data.data.token,
          user: data.data.user,
          role: data.data.role,
        }),
      );

      setSuccess('Login efetuado com sucesso.');
    } catch {
      setError('Email ou password inválidos.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1>Login</h1>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="email">Email</label>

          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>

        <div>
          <label htmlFor="password">Password</label>

          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'A entrar...' : 'Entrar'}
        </button>
      </form>

      {error && <p>{error}</p>}

      {success && <p>{success}</p>}
    </>
  );
}

export default Login;