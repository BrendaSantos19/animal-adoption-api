import { useState } from 'react';
import {
  Link,
  useOutletContext,
} from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

import '../css/profile.css';

function Profile() {
  const { sessao } = useAuth();

  // Dados disponibilizados pelo ProtectedRoute
  const {
    perfil,
    sair,
    saindo,
  } = useOutletContext();

  const [erroLogout, setErroLogout] = useState('');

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

      <div className="profile-card">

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

          {/* Ações disponíveis no perfil */}
          <div className="profile-actions">

            {sessao.role === 'adopter' && (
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