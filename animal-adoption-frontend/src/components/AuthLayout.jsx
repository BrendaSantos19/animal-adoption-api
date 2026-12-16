import { Link } from 'react-router-dom';
import '../css/auth.css';

export default function AuthLayout({ registo = false, children }) {
  const imagem = registo ? 'persa' : 'poodleBranco';

  return (
    <section className="auth-page" aria-labelledby="auth-title">
      <div className="auth-photo">
        <img src={`/img/${imagem}.jpg`} alt="" />
        <p>{registo ? 'Há um novo amigo à tua espera.' : 'Uma casa muda uma vida.'}</p>
      </div>

      <div className="auth-panel">
        <svg className="auth-paw" viewBox="0 0 42 40" fill="currentColor" aria-hidden="true">
          <ellipse cx="6" cy="17" rx="4" ry="6" transform="rotate(-25 6 17)" />
          <ellipse cx="15" cy="8" rx="4.5" ry="6.5" />
          <ellipse cx="27" cy="8" rx="4.5" ry="6.5" />
          <ellipse cx="36" cy="17" rx="4" ry="6" transform="rotate(25 36 17)" />
          <path d="M21 17C15 17 7 28 8 33C9 40 16 36 21 36S33 40 34 33C35 28 27 17 21 17Z" />
        </svg>
        <h1 id="auth-title">{registo ? 'Cria a tua conta' : 'Que bom ter-te de volta!'}</h1>
        <p className="auth-intro">
          {registo
            ? 'Regista-te para te candidatares à adoção.'
            : 'Entra para acompanhar as tuas candidaturas.'}
        </p>

        {children}

        <p className="auth-switch">
          {registo ? 'Já tens conta? ' : 'Ainda não tens conta? '}
          <Link to={registo ? '/login' : '/register'}>
            {registo ? 'Entrar' : 'Criar conta'}
          </Link>
        </p>
      </div>
    </section>
  );
}