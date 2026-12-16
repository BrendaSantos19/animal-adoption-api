import { Link } from 'react-router-dom';

function Navbar() {
  return (
    <nav className="navbar" aria-label="Navegação principal">

      {/* Logótipo e página inicial HTML */}
      <div className="logo">
        <a href="/landing/index.html">
          NOVO LAR
        </a>
      </div>

      {/* Links de navegação */}
      <div className="nav-links">

        <Link to="/animals">
          Animais
        </Link>

        <a href="/landing/como-adotar.html">
          Como adotar
        </a>

        <a href="/landing/quiz.html">
          Quiz
        </a>

        <a href="/landing/minhas-candidaturas.html">
          Candidaturas
        </a>

        <a href="/landing/index.html#testemunhos">
          Testemunhos
        </a>

      </div>

      {/* Autenticação */}
      <div className="auth-links">

        <Link to="/login">
          Entrar
        </Link>

        <Link to="/register" className="register-btn">
          Registar
        </Link>

      </div>

    </nav>
  );
}

export default Navbar;