import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

function sessaoValida(dados) {
  return typeof dados?.token === 'string' && dados.token.trim() !== '' &&
    dados.user?.id != null && ['adopter', 'staff'].includes(dados.role);
}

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

  // Atualiza o React quando outra aba altera a sessão ou ao voltar do HTML.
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

  function iniciarSessao({ token, user, role }) {
    const dados = { token, user, role };
    if (!sessaoValida(dados)) {
      throw new Error('Dados de sessão incompletos.');
    }
    localStorage.setItem('auth', JSON.stringify(dados));
    setSessao(dados);
  }

  return (
    <AuthContext.Provider value={{ sessao, iniciarSessao }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth requer um AuthProvider.');
  return contexto;
}
