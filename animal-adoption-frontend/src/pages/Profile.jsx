import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getProfile } from '../services/api';

import '../css/profile.css';

function Profile() {
  const { sessao, terminarSessao } = useAuth();

  const navigate = useNavigate();

  const [perfil, setPerfil] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Estados do logout
  const [saindo, setSaindo] = useState(false);
  const [erroLogout, setErroLogout] = useState('');

  const token = sessao?.token;

  // Carregar os dados do perfil
  useEffect(() => {
    if (!token) return;

    let ativo = true;

    async function carregarPerfil() {
      setLoading(true);
      setError('');
      setPerfil(null);

      try {
        const dados = await getProfile(token);

        if (ativo) {
          setPerfil(dados);
        }
      } catch (erro) {
        if (ativo) {
          setError(erro.message);
        }
      } finally {
        if (ativo) {
          setLoading(false);
        }
      }
    }

    carregarPerfil();

    return () => {
      ativo = false;
    };
  }, [token]);

  // Terminar sessão
  async function handleLogout() {
    setSaindo(true);
    setErroLogout('');

    try {
      await terminarSessao();

      navigate('/', { replace: true });
    } catch {
      setErroLogout(
        'Não foi possível terminar a sessão. Verifica a ligação e tenta novamente.'
      );
    } finally {
      setSaindo(false);
    }
  }

  // Impedir o acesso sem autenticação
  if (!sessao) {
    return <Navigate to="/login" replace />;
  }

  // Estado de carregamento
  if (loading) {
    return (
      <p className="profile-message" role="status">
        A carregar o perfil...
      </p>
    );
  }

  // Botão disponível para adotantes e funcionários
  const botaoLogout = (
    <button
      type="button"
      className="btn btn-logout"
      onClick={handleLogout}
      disabled={saindo}
    >
      {saindo ? 'A terminar sessão...' : 'Terminar sessão'}
    </button>
  );

  // Estado de erro
  if (error || !perfil) {
    return (
      <section className="profile-page">

        <div className="profile-card">

          <div className="profile-content">

            <p className="profile-message" role="alert">
              {error || 'Perfil não encontrado.'}
            </p>

            <div className="profile-actions">
              {botaoLogout}
            </div>

            {erroLogout && (
              <p className="logout-error" role="alert">
                {erroLogout}
              </p>
            )}

          </div>

        </div>

      </section>
    );
  }

  const inicial = perfil.name?.charAt(0).toUpperCase() || '?';

  const tipoUtilizador =
    sessao.role === 'staff' ? 'Funcionário' : 'Adotante';

  return (
    <section
      className="profile-page"
      aria-labelledby="profile-title"
    >

      <div className="profile-card">

        {/* Cabeçalho do perfil */}
        <div className="profile-header">

          <div className="profile-avatar" aria-hidden="true">
            {inicial}
          </div>

          <h1 id="profile-title">
            {perfil.name}
          </h1>

          <span className="profile-role">
            {tipoUtilizador}
          </span>

        </div>

        {/* Informações pessoais */}
        <div className="profile-content">

          <h2>Dados pessoais</h2>

          <dl className="profile-info">

            <div className="profile-field">
              <dt>Nome</dt>
              <dd>{perfil.name}</dd>
            </div>

            <div className="profile-field">
              <dt>Email</dt>
              <dd>{perfil.email}</dd>
            </div>

            {sessao.role === 'adopter' && (
              <div className="profile-field">
                <dt>Telefone</dt>
                <dd>
                  {perfil.phone || 'Não indicado'}
                </dd>
              </div>
            )}

          </dl>

          {/* Ações do utilizador */}
          <div className="profile-actions">

            {sessao.role === 'adopter' && (
              <a
                href="/landing/minhas-candidaturas.html"
                className="btn btn-solid"
              >
                As minhas candidaturas
              </a>
            )}

            {botaoLogout}

          </div>

          {/* Mensagem de erro do logout */}
          {erroLogout && (
            <p className="logout-error" role="alert">
              {erroLogout}
            </p>
          )}

        </div>

      </div>

    </section>
  );
}

export default Profile;