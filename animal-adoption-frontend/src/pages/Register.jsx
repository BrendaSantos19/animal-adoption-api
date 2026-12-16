import AuthLayout from '../components/AuthLayout';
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

    if (password !== passwordConfirmation) {
      setSuccess('');
      setError('As palavras-passe não coincidem.');
      return;
    }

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
    <AuthLayout registo>
      <form className="auth-form" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="name">Nome</label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="O teu nome"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="nome@exemplo.pt"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="phone">Telefone <span>(opcional)</span></label>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="912 345 678"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            maxLength={9}
          />
        </div>

        <div>
          <label htmlFor="password">Palavra-passe</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="Mínimo de 6 caracteres"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={6} required
          />
        </div>

        <div>
          <label htmlFor="passwordConfirmation">Confirmar palavra-passe</label>
          <input
            id="passwordConfirmation"
            name="passwordConfirmation"
            type="password"
            autoComplete="new-password"
            placeholder="Repete a palavra-passe"
            value={passwordConfirmation}
            onChange={(event) => setPasswordConfirmation(event.target.value)}
            required
          />
        </div>

        {error && <p className="auth-error" role="alert">{error}</p>}
        {success && <p className="auth-success" role="status">{success}</p>}
        <button className="btn" type="submit" disabled={loading}>
          {loading ? 'A criar...' : 'Criar conta'}
        </button>
      </form>
    </AuthLayout>
  );
}

export default Register;
