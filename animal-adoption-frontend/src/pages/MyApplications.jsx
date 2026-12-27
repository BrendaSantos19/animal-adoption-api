import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

import {
  ApiError,
  getMyApplications,
} from '../services/api';

import ApplicationCard from '../components/ApplicationCard';

import '../css/applications.css';

// Limite de candidaturas ativas por adotante
const LIMITE_CANDIDATURAS = 3;

function MyApplications() {
  const { sessao, limparSessao } = useAuth();

  const token = sessao?.token;

  // Estado da consulta das candidaturas
  const [candidaturas, setCandidaturas] = useState([]);

  const [loading, setLoading] = useState(true);

  const [erro, setErro] = useState('');

  // Permite repetir o pedido em caso de falha
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    if (!token) {
      return;
    }

    let ativo = true;

    async function carregarCandidaturas() {
      setLoading(true);
      setErro('');

      try {
        const dados = await getMyApplications(token);

        if (!ativo) {
          return;
        }

        // Apresenta primeiro as candidaturas mais recentes
        const ordenadas = [...dados].sort(
          (a, b) => b.id - a.id
        );

        setCandidaturas(ordenadas);
      } catch (error) {
        if (!ativo) {
          return;
        }

        // Remove a sessão se o token já não for válido
        if (
          error instanceof ApiError &&
          error.status === 401
        ) {
          limparSessao(token);

          return;
        }

        setErro(
          error instanceof ApiError
            ? error.message
            : 'Não foi possível carregar as candidaturas.'
        );
      } finally {
        if (ativo) {
          setLoading(false);
        }
      }
    }

    carregarCandidaturas();

    return () => {
      ativo = false;
    };
  }, [token, tentativa, limparSessao]);

  // Apenas estes estados contam para o limite
  const ativas = candidaturas.filter(
    (candidatura) =>
      candidatura.status === 'submitted' ||
      candidatura.status === 'under-review'
  ).length;

  const limiteAtingido = ativas >= LIMITE_CANDIDATURAS;

  // Estado de carregamento
  if (loading) {
    return (
      <section className="applications-page">

        <h1>As minhas candidaturas</h1>

        <p role="status">
          A carregar as tuas candidaturas...
        </p>

      </section>
    );
  }

  // Estado de erro
  if (erro) {
    return (
      <section className="applications-page">

        <h1>As minhas candidaturas</h1>

        <div className="applications-message">

          <p role="alert">
            {erro}
          </p>

          <button
            type="button"
            className="btn btn-solid"
            onClick={() => {
              setLoading(true);
              setTentativa((valor) => valor + 1);
            }}
          >
            Tentar novamente
          </button>

        </div>

      </section>
    );
  }

  return (
    <section
      className="applications-page"
      aria-labelledby="applications-title"
    >

      {/* Cabeçalho da página */}
      <header className="applications-heading">

        <h1 id="applications-title">
          As minhas candidaturas
        </h1>

        <p>
          Acompanha o progresso dos teus pedidos de adoção.
        </p>

      </header>

      {/* Resumo das candidaturas ativas */}
      <div className="applications-summary">

        <div className="applications-summary-info">

          <div className="applications-counter">

            <span>Candidaturas ativas</span>

            <strong>
              {ativas} de {LIMITE_CANDIDATURAS}
            </strong>

          </div>

          <progress
            className="applications-limit-progress"
            value={ativas}
            max={LIMITE_CANDIDATURAS}
            aria-label="Candidaturas ativas"
          >
            {ativas} de {LIMITE_CANDIDATURAS}
          </progress>

          {limiteAtingido && (
            <p className="applications-limit-message">
              Atingiste o limite de 3 candidaturas ativas.
              Podes criar outra quando uma delas for concluída.
            </p>
          )}

        </div>

        {/* Botão disponível apenas abaixo do limite */}
        {!limiteAtingido && (
          <Link
            to="/animals"
            className="btn btn-solid applications-new-button"
          >
            + Nova candidatura
          </Link>
        )}

      </div>

      {/* Estado vazio ou listagem de candidaturas */}
      {candidaturas.length === 0 ? (
        <div className="applications-empty">

          <h2>Ainda não tens candidaturas</h2>

          <p>
            Conhece os animais disponíveis e dá o primeiro
            passo para lhes proporcionar um novo lar.
          </p>

        </div>
      ) : (
        <div className="applications-list">

          {candidaturas.map((candidatura) => (
            <ApplicationCard
              key={candidatura.id}
              candidatura={candidatura}
            />
          ))}

        </div>
      )}

    </section>
  );
}

export default MyApplications;