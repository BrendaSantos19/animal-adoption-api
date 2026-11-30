import { Link } from 'react-router-dom';

function Navbar() {
  return (
    <nav>
      <Link to="/">Início</Link> |{' '}
      <Link to="/animals">Animais</Link> |{' '}
      <Link to="/login">Login</Link> |{' '}
      <Link to="/register">Registo</Link>
    </nav>
  );
}

export default Navbar;