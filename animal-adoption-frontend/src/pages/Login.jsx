import {useLocation, useNavigate,} from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/AuthLayout';
import { useState } from 'react';
import { login, ApiError } from '../services/api';

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  // Identifica a página protegida que originou o login
  const paginaAnterior = location.state?.from?.pathname;

  // Destinos privados conhecidos
  const destinosPermitidos = [
    '/perfil',
    '/minhas-candidaturas',
  ];

  // Verifica se a página anterior corresponde
  // ao formulário de candidatura de um animal
  const candidaturaValida =
    /^\/candidatura\/[1-9]\d*$/.test(
      paginaAnterior ?? ''
    );

  // Regressa à página pretendida após o login
  const destino =
    destinosPermitidos.includes(paginaAnterior) ||
    candidaturaValida
      ? paginaAnterior
      : '/';
  const { iniciarSessao } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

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
    if (!email.trim() || !password) {
      setError('Preenche o email e a palavra-passe.');
      return;
    }

    setLoading(true);

    try {
      // Envia as credenciais para a API
      const data = await login(email.trim(), password);

      // Guarda a sessão no contexto de autenticação
      iniciarSessao(data.data);

      // Regressa à página protegida ou à página inicial
      navigate(destino, { replace: true });
    } catch (error) {
      // Apresenta apenas mensagens preparadas para o utilizador
      if (error instanceof ApiError) {
        setError(error.message);
      } else {
        setError(
          'Não foi possível iniciar sessão. Tenta novamente mais tarde.'
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <form className="auth-form" onSubmit={handleSubmit}>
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
          <label htmlFor="password">Palavra-passe</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="A tua palavra-passe"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>

        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="btn" type="submit" disabled={loading}>
          {loading ? 'A entrar...' : 'Entrar'}
        </button>
      </form>
    </AuthLayout>
  );
}

export default Login;
