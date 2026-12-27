import { useEffect, useState } from 'react';

import {
  Link,
  Navigate,
  Outlet,
  useLocation,
} from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

import {
  ApiError,
  getProfile,
} from '../services/api';

// Protege páginas destinadas exclusivamente a visitantes,
// como o login e o registo.
export function GuestRoute() {
  return <ProtectedRoute guestsOnly />;
}

// Centraliza a validação da sessão e das permissões de acesso.
function ProtectedRoute({ roles, guestsOnly = false }) {
  const {
    sessao,
    terminarSessao,
    limparSessao,
  } = useAuth();

  const location = useLocation();

  const token = sessao?.token;

  // Estado da validação da sessão
  const [validacao, setValidacao] = useState(null);

  // Permite repetir a validação em caso de erro
  const [tentativa, setTentativa] = useState(0);

  // Identifica quando o utilizador termina a sessão
  const [saindo, setSaindo] = useState(false);

  useEffect(() => {
    if (!token) {
      return;
    }

    let ativo = true;

    async function validarSessao() {
      setValidacao(null);

      try {
        // Confirma a validade do token diretamente na API
        const perfil = await getProfile(token);

        if (!ativo) {
          return;
        }

        setValidacao({
          token,
          perfil,
          erro: '',
        });
      } catch (error) {
        if (!ativo) {
          return;
        }

        // O servidor já não reconhece o token
        if (
          error instanceof ApiError &&
          error.status === 401
        ) {
          limparSessao(token);

          return;
        }

        // Mantém a sessão em caso de falha temporária
        setValidacao({
          token,
          perfil: null,
          erro:
            error instanceof ApiError
              ? error.message
              : 'Não foi possível validar a sessão.',
        });
      }
    }

    validarSessao();

    return () => {
      ativo = false;
    };
  }, [token, tentativa, limparSessao]);

  // Controla o logout iniciado pelo utilizador
  async function sair() {
    setSaindo(true);

    try {
      await terminarSessao();
    } catch (error) {
      setSaindo(false);

      throw error;
    }
  }

  // Permite o acesso de visitantes ao login e registo
  if (guestsOnly && !sessao) {
    return <Outlet />;
  }

  // Redireciona visitantes que tentam aceder
  // a páginas privadas.
  if (!sessao) {
    if (saindo) {
      return <Navigate to="/" replace />;
    }

    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  // Aguarda a confirmação da API para a sessão atual
  if (!validacao || validacao.token !== token) {
    return (
      <section className="container section-space">
        <p role="status">
          A verificar a tua sessão...
        </p>
      </section>
    );
  }

  // Apresenta erros temporários de comunicação
  if (validacao.erro) {
    return (
      <section className="container section-space">

        <h1>Não foi possível validar a sessão</h1>

        <p role="alert">
          {validacao.erro}
        </p>

        <div className="hero-cta">

          <button
            type="button"
            className="btn btn-solid"
            onClick={() => {
              setValidacao(null);
              setTentativa((valor) => valor + 1);
            }}
          >
            Tentar novamente
          </button>

          <Link
            to="/"
            className="btn btn-outline"
          >
            Voltar ao início
          </Link>

        </div>

      </section>
    );
  }

  // Impede o acesso ao login e registo quando
  // o utilizador já possui uma sessão válida.
  if (guestsOnly) {
    return <Navigate to="/" replace />;
  }

  // Verifica se o tipo de conta pode visualizar a página
  if (roles && !roles.includes(sessao.role)) {
    return (
      <section className="container section-space">

        <h1>Acesso restrito</h1>

        <p role="alert">
          Não tens permissão para aceder a esta página.
        </p>

        <Link
          to="/"
          className="btn btn-solid"
        >
          Voltar ao início
        </Link>

      </section>
    );
  }

  // Disponibiliza a página protegida e os dados já obtidos
  return (
    <Outlet
      context={{
        perfil: validacao.perfil,
        sair,
        saindo,
      }}
    />
  );
}

export default ProtectedRoute;