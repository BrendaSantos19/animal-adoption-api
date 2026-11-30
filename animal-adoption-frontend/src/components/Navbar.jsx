import { Link } from 'react-router-dom';

function Navbar() {
  return (
    <nav className="navbar">
      <div className="logo">
        <Link to="/">
          NOME DO ABRIGO
        </Link>
      </div>

      <div className="nav-links">
        <Link to="/animals">Animais</Link>

        <Link to="/my-applications">Candidaturas</Link>
        
        <a href="#">Quiz</a>

        <a href="#">Testemunhos</a>

        <a href="#">Contactos</a>
      </div>

      <div className="auth-links">
        <Link to="/login">Entrar</Link>
        <Link to="/register" className="register-btn">
          Registar
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;