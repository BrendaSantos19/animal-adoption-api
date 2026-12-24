import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

import { logout } from '../services/api';

const AuthContext = createContext(null);

// Verifica a estrutura dos dados guardados no navegador
function sessaoValida(dados) {
  return (
    typeof dados?.token === 'string' &&
    dados.token.trim() !== '' &&
    dados.user?.id != null &&
    ['adopter', 'staff'].includes(dados.role)
  );
}

// Recupera a sessão guardada no navegador
function lerSessao() {
  try {
    const dados = JSON.parse(
      localStorage.getItem('auth')
    );

    return sessaoValida(dados) ? dados : null;
  } catch {
    return null;
  }
}

// Disponibiliza a autenticação aos componentes React
export function AuthProvider({ children }) {
  const [sessao, setSessao] = useState(lerSessao);

  // Sincroniza a sessão entre páginas e separadores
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

  // Inicia a sessão do utilizador
  function iniciarSessao({ token, user, role }) {
    const dados = { token, user, role };

    if (!sessaoValida(dados)) {
      throw new Error('Dados de sessão incompletos.');
    }

    localStorage.setItem(
      'auth',
      JSON.stringify(dados)
    );

    setSessao(dados);
  }

  // Limpa a sessão local quando o token deixa de ser válido
  const limparSessao = useCallback((tokenAtual) => {
    const sessaoGuardada = lerSessao();

    // Evita eliminar uma sessão diferente iniciada entretanto
    if (sessaoGuardada?.token === tokenAtual) {
      localStorage.removeItem('auth');

      // Limpeza temporária da aptidão guardada no navegador
      localStorage.removeItem('quizPreAvaliacao');
    }

    // Atualiza o estado de autenticação
    setSessao(lerSessao());
  }, []);

  // Termina a sessão por iniciativa do utilizador
  async function terminarSessao() {
    if (!sessao) {
      return;
    }

    const tokenAtual = sessao.token;

    // Solicita a revogação do token ao Laravel
    await logout(tokenAtual);

    // Remove os dados locais após a resposta da API
    limparSessao(tokenAtual);
  }

  return (
    <AuthContext.Provider
      value={{
        sessao,
        iniciarSessao,
        terminarSessao,
        limparSessao,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Permite o acesso ao contexto pelos componentes
export function useAuth() {
  const contexto = useContext(AuthContext);

  if (!contexto) {
    throw new Error('useAuth requer um AuthProvider.');
  }

  return contexto;
}