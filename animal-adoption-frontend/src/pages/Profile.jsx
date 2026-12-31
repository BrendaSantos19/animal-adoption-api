import { useEffect, useState } from 'react';

import {
  Link,
  useOutletContext,
} from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

import {
  ApiError,
  getProfile,
} from '../services/api';

import QuizStatusCard from '../components/QuizStatusCard';

import '../css/profile.css';

function Profile() {
  const { sessao, limparSessao } = useAuth();

  // Dados disponibilizados pelo ProtectedRoute
  const {
    perfil,
    sair,
    saindo,
  } = useOutletContext();

  const token = sessao?.token;

  const adotante = sessao?.role === 'adopter';

  // Estado do logout
  const [erroLogout, setErroLogout] = useState('');

  // Dados da pré-avaliação
  const [quiz, setQuiz] = useState(
    perfil?.quiz ?? null
  );

  const [loadingQuiz, setLoadingQuiz] =
    useState(false);

  const [erroQuiz, setErroQuiz] = useState('');

  const [tentativaQuiz, setTentativaQuiz] =
    useState(0);

  // Atualizar a pré-avaliação quando necessário
  useEffect(() => {
    if (!token || !adotante) {
      return;
    }

    let ativo = true;
    let pedidoAtual = 0;

    async function atualizarQuiz() {
      const pedido = ++pedidoAtual;

      setLoadingQuiz(true);
      setErroQuiz('');

      try {
        const dados = await getProfile(token);

        if (!ativo || pedido !== pedidoAtual) {
          return;
        }

        if (!dados?.quiz) {
          throw new Error(
            'Informação da pré-avaliação indisponível.'
          );
        }

        setQuiz(dados.quiz);

      } catch (error) {
        if (!ativo || pedido !== pedidoAtual) {
          return;
        }

        if (
          error instanceof ApiError &&
          error.status === 401
        ) {
          limparSessao(token);

          return;
        }

        setQuiz(null);

        setErroQuiz(
          'Não foi possível consultar a tua pré-avaliação.'
        );

      } finally {
        if (ativo && pedido === pedidoAtual) {
          setLoadingQuiz(false);
        }
      }
    }

    // Evitar repetir a consulta inicial do ProtectedRoute
    if (!perfil?.quiz || tentativaQuiz > 0) {
      atualizarQuiz();
    }

    // Atualizar ao regressar à página
    window.addEventListener('focus', atualizarQuiz);
    window.addEventListener('pageshow', atualizarQuiz);

    return () => {
      ativo = false;

      window.removeEventListener(
        'focus',
        atualizarQuiz
      );

      window.removeEventListener(
        'pageshow',
        atualizarQuiz
      );
    };

  }, [
    token,
    adotante,
    perfil?.quiz,
    tentativaQuiz,
    limparSessao,
  ]);

  // Terminar a sessão do utilizador
  async function handleLogout() {
    if (saindo) {
      return;
    }

    setErroLogout('');

    try {
      await sair();

    } catch {
      setErroLogout(
        'Não foi possível terminar a sessão. Verifica a ligação e tenta novamente.'
      );
    }
  }

  // Inicial apresentada no avatar
  const inicial = perfil.name
    ?.charAt(0)
    .toUpperCase() || '?';

  // Apresentação do tipo de utilizador
  const tipoUtilizador =
    sessao.role === 'staff'
      ? 'Funcionário'
      : 'Adotante';

  return (
    <section
      className="profile-page"
      aria-labelledby="profile-title"
    >

      <div
        className={
          `profile-card ${
            adotante
              ? 'profile-card-adopter'
              : 'profile-card-staff'
          }`
        }
      >

        {/* Cabeçalho do perfil */}
        <div className="profile-header">

          <div
            className="profile-avatar"
            aria-hidden="true"
          >
            {inicial}
          </div>

          <h1 id="profile-title">
            {perfil.name}
          </h1>

          <span className="profile-role">
            {tipoUtilizador}
          </span>

        </div>

        {/* Conteúdo do perfil */}
        <div className="profile-content">

          {/* Organização dos dados pessoais e da pré-avaliação */}
          <div className="profile-grid">

            {/* Informações pessoais */}
            <section
              className="profile-personal"
              aria-labelledby="profile-personal-title"
            >

              <h2 id="profile-personal-title">
                Dados pessoais
              </h2>

              <dl className="profile-info">

                <div className="profile-field">
                  <dt>Nome</dt>
                  <dd>{perfil.name}</dd>
                </div>

                <div className="profile-field">
                  <dt>Email</dt>
                  <dd>{perfil.email}</dd>
                </div>

                {adotante && (
                  <div className="profile-field">
                    <dt>Telefone</dt>

                    <dd>
                      {perfil.phone || 'Não indicado'}
                    </dd>
                  </div>
                )}

              </dl>

            </section>

            {/* Pré-avaliação exclusiva dos adotantes */}
            {adotante && (
              <QuizStatusCard
                quiz={quiz}
                loading={loadingQuiz}
                erro={erroQuiz}
                onRetry={() =>
                  setTentativaQuiz(
                    (anterior) => anterior + 1
                  )
                }
              />
            )}

          </div>

          {/* Ações disponíveis no perfil */}
          <div className="profile-actions">

            {adotante && (
              <Link
                to="/minhas-candidaturas"
                className="btn btn-solid"
              >
                As minhas candidaturas
              </Link>
            )}

            <button
              type="button"
              className="btn btn-logout"
              onClick={handleLogout}
              disabled={saindo}
            >
              {saindo
                ? 'A terminar sessão...'
                : 'Terminar sessão'}
            </button>

          </div>

          {/* Erro ao terminar sessão */}
          {erroLogout && (
            <p
              className="logout-error"
              role="alert"
            >
              {erroLogout}
            </p>
          )}

        </div>

      </div>

    </section>
  );
}

export default Profile;