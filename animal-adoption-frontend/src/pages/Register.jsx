import { useState } from 'react';
import { register } from '../services/api';

function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const data = await register(
        name,
        email,
        phone,
        password,
        passwordConfirmation,
      );

      localStorage.setItem(
        'auth',
        JSON.stringify({
          token: data.data.token,
          user: data.data.adopter,
          role: 'adopter',
        }),
      );

      setSuccess('Conta criada com sucesso.');
    } catch {
      setError('Não foi possível criar a conta.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1>Registo</h1>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="name">Nome</label>

          <input
            id="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>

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
          <label htmlFor="phone">Telefone</label>

          <input
            id="phone"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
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

        <div>
          <label htmlFor="passwordConfirmation">
            Confirmar Password
          </label>

          <input
            id="passwordConfirmation"
            type="password"
            value={passwordConfirmation}
            onChange={(event) => setPasswordConfirmation(event.target.value)}
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'A criar...' : 'Criar conta'}
        </button>
      </form>

      {error && <p>{error}</p>}
      {success && <p>{success}</p>}
    </>
  );
}

export default Register;