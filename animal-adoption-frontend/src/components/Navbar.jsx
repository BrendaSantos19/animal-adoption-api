import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const [aberto, setAberto] = useState(false);

  const { sessao } = useAuth();

  // Obtém a inicial do nome do utilizador autenticado
  const inicial = sessao?.user?.name
    ?.charAt(0)
    .toUpperCase() || '?';

  // Fecha o menu de navegação mobile
  function fecharMenu() {
    setAberto(false);
  }

  // Permite fechar o menu através da tecla Escape
  function aoPremirTecla(evento) {
    if (evento.key === 'Escape' && aberto) {
      fecharMenu();

      evento.currentTarget
        .querySelector('.menu-toggle')
        .focus();
    }
  }

  return (
    <header
      className="site-header"
      onKeyDown={aoPremirTecla}
    >
      <div className="container header-bar">

        {/* Logótipo e ligação à página inicial React */}
        <Link
          className="brand"
          to="/"
          onClick={fecharMenu}
        >
          Novo Lar
        </Link>

        {/* Botão do menu mobile */}
        <button
          type="button"
          className="menu-toggle"
          aria-label="Menu de navegação"
          aria-expanded={aberto}
          aria-controls="menu-principal"
          onClick={() => setAberto(!aberto)}
        >
          <span
            className="hamburger-icon"
            aria-hidden="true"
          />
        </button>

        {/* Menu principal */}
        <div
          className={
            aberto
              ? 'header-menu is-open'
              : 'header-menu'
          }
          id="menu-principal"
        >
          <nav aria-label="Navegação principal">
            <ul className="nav-links">

              <li>
                <Link
                  to="/animals"
                  onClick={fecharMenu}
                >
                  Animais
                </Link>
              </li>

              <li>
                <a href="/landing/como-adotar.html">
                  Como adotar
                </a>
              </li>

              <li>
                <a href="/landing/quiz.html">
                  Quiz
                </a>
              </li>

              <li>
                <Link
                  to="/minhas-candidaturas"
                  onClick={fecharMenu}
                >
                  Candidaturas
                </Link>
              </li>

              <li>
                <a href="/landing/index.html#testemunhos">
                  Testemunhos
                </a>
              </li>

            </ul>
          </nav>

          {/* Área de autenticação */}
          <div className="auth-actions">

            {sessao ? (
              <Link
                to="/perfil"
                className="nav-profile"
                onClick={fecharMenu}
              >
                <span
                  className="nav-avatar"
                  aria-hidden="true"
                >
                  {inicial}
                </span>

                <span>Meu perfil</span>
              </Link>
            ) : (
              <>
                <Link
                  className="btn btn-outline"
                  to="/login"
                  onClick={fecharMenu}
                >
                  Entrar
                </Link>

                <Link
                  className="btn btn-solid"
                  to="/register"
                  onClick={fecharMenu}
                >
                  Registar
                </Link>
              </>
            )}

          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;