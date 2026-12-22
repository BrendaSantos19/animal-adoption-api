import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import { logout } from '../services/api';

const AuthContext = createContext(null);

// Verificar se os dados da sessão são válidos
function sessaoValida(dados) {
  return (
    typeof dados?.token === 'string' &&
    dados.token.trim() !== '' &&
    dados.user?.id != null &&
    ['adopter', 'staff'].includes(dados.role)
  );
}

// Recuperar a sessão guardada no navegador
function lerSessao() {
  try {
    const dados = JSON.parse(localStorage.getItem('auth'));

    return sessaoValida(dados) ? dados : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [sessao, setSessao] = useState(lerSessao);

  // Sincronizar a sessão entre páginas e separadores
  useEffect(() => {
    function sincronizar() {
      setSessao(lerSessao());
    }

    window.addEventListener('storage', sincronizar);
    window.addEventListener('pageshow', sincronizar);

    return () => {
      window.removeEventListener('storage', sincronizar);
      window.removeEventListener('pageshow', sincronizar);
    };
  }, []);

  // Iniciar sessão
  function iniciarSessao({ token, user, role }) {
    const dados = { token, user, role };

    if (!sessaoValida(dados)) {
      throw new Error('Dados de sessão incompletos.');
    }

    localStorage.setItem('auth', JSON.stringify(dados));

    setSessao(dados);
  }

  // Terminar sessão
  async function terminarSessao() {
    if (!sessao) return;

    const tokenAtual = sessao.token;

    // Revogar o token na API Laravel
    await logout(tokenAtual);

    // Evitar apagar uma sessão diferente iniciada entretanto
    if (lerSessao()?.token === tokenAtual) {
      localStorage.removeItem('auth');

      // Limpar a pré-avaliação local do utilizador
      localStorage.removeItem('quizPreAvaliacao');
    }

    // Atualizar o estado da aplicação
    setSessao(lerSessao());
  }

  return (
    <AuthContext.Provider
      value={{
        sessao,
        iniciarSessao,
        terminarSessao,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Permitir o acesso ao contexto pelos componentes
export function useAuth() {
  const contexto = useContext(AuthContext);

  if (!contexto) {
    throw new Error('useAuth requer um AuthProvider.');
  }

  return contexto;
}