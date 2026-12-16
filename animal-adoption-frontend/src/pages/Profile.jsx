import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getProfile } from '../services/api';
import '../css/profile.css';

function Profile() {
  const { sessao } = useAuth();

  const [perfil, setPerfil] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const token = sessao?.token;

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

  // Impedir o acesso sem sessão iniciada
  if (!sessao) {
    return <Navigate to="/login" replace />;
  }

  if (loading) {
    return (
      <p className="profile-message" role="status">
        A carregar o perfil...
      </p>
    );
  }

  if (error) {
    return (
      <p className="profile-message" role="alert">
        {error}
      </p>
    );
  }

  if (!perfil) {
    return (
      <p className="profile-message">
        Perfil não encontrado.
      </p>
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

          {/* Ações disponíveis para adotantes */}
          {sessao.role === 'adopter' && (
            <div className="profile-actions">

              <a
                href="/landing/minhas-candidaturas.html"
                className="btn btn-solid"
              >
                As minhas candidaturas
              </a>

            </div>
          )}

        </div>

      </div>
    </section>
  );
}

export default Profile;