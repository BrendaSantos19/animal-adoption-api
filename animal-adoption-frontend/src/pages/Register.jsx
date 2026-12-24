import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/AuthLayout';
import { useState } from 'react';
import { register, ApiError } from '../services/api';

function Register() {
  const navigate = useNavigate();
  const { iniciarSessao } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();

    // Impede o envio repetido do formulário
    if (loading) {
      return;
    }

    // Limpa mensagens de erro anteriores
    setError('');

    // Validação dos campos obrigatórios
    if (
      !name.trim() ||
      !email.trim() ||
      !password ||
      !passwordConfirmation
    ) {
      setError('Preenche todos os campos obrigatórios.');
      return;
    }

    // Verifica o tamanho mínimo da palavra-passe
    if (password.length < 6) {
      setError('A palavra-passe deve ter pelo menos 6 caracteres.');
      return;
    }

    // Verifica se as palavras-passe coincidem
    if (password !== passwordConfirmation) {
      setError('As palavras-passe não coincidem.');
      return;
    }

    // O telefone é opcional, mas deve conter 9 dígitos se preenchido
    if (phone.trim() && !/^\d{9}$/.test(phone.trim())) {
      setError('O número de telefone deve conter 9 dígitos.');
      return;
    }

    setLoading(true);

    try {
      // Envia os dados do novo adotante para a API
      const data = await register(
        name,
        email,
        phone,
        password,
        passwordConfirmation
      );

      // Inicia automaticamente a sessão após o registo
      iniciarSessao({
        token: data.data.token,
        user: data.data.adopter,
        role: 'adopter',
      });

      // Encaminha o utilizador para a página inicial
      navigate('/', { replace: true });
    } catch (error) {
      // Apresenta a mensagem correspondente ao erro recebido
      if (error instanceof ApiError) {
        setError(error.message);
      } else {
        setError(
          'Não foi possível criar a conta. Tenta novamente mais tarde.'
        );
      }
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
        <button className="btn" type="submit" disabled={loading}>
          {loading ? 'A criar...' : 'Criar conta'}
        </button>
      </form>
    </AuthLayout>
  );
}

export default Register;
