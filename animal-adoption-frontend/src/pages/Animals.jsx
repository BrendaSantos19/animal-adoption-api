import { useEffect, useState } from 'react';

import {
  useSearchParams,
} from 'react-router-dom';

import {
  ApiError,
  getAnimals,
} from '../services/api';

import AnimalCard from '../components/AnimalCard';

import AnimalFilters from '../components/AnimalFilters';

import '../css/animals.css';

function Animals() {
  // Parâmetros presentes no endereço da página
  const [searchParams, setSearchParams] =
    useSearchParams();

  // Recuperar e validar os filtros do endereço
  const speciesParam = searchParams.get('species');

  const sizeParam = searchParams.get('size');

  const ageParam = searchParams.get('age');

  const pageParam = searchParams.get('page');

  const species = ['dog', 'cat'].includes(speciesParam)
    ? speciesParam
    : '';

  const size = ['small', 'medium', 'large'].includes(
    sizeParam
  )
    ? sizeParam
    : '';

  const age = /^\d+$/.test(ageParam ?? '')
    ? ageParam
    : '';

  const pagina =
    /^[1-9]\d*$/.test(pageParam ?? '') &&
    Number.isSafeInteger(Number(pageParam))
      ? Number(pageParam)
      : 1;

  // Dados da listagem
  const [animals, setAnimals] = useState([]);

  const [meta, setMeta] = useState(null);

  const [loading, setLoading] = useState(true);

  const [erro, setErro] = useState('');

  const [tentativa, setTentativa] = useState(0);

  // Consultar os animais disponíveis
  useEffect(() => {
    let ativo = true;

    async function carregarAnimais() {
      setLoading(true);
      setErro('');

      try {
        const resposta = await getAnimals(
          {
            species,
            size,
            age,
          },
          pagina
        );

        if (!ativo) {
          return;
        }

        setAnimals(resposta.data);
        setMeta(resposta.meta);
      } catch (error) {
        if (!ativo) {
          return;
        }

        setAnimals([]);
        setMeta(null);

        setErro(
          error instanceof ApiError
            ? error.message
            : 'Não foi possível carregar os animais.'
        );
      } finally {
        if (ativo) {
          setLoading(false);
        }
      }
    }

    carregarAnimais();

    return () => {
      ativo = false;
    };
  }, [species, size, age, pagina, tentativa]);

  // Aplicar novos filtros
  function aplicarFiltros(filtros) {
    const parametros = new URLSearchParams();

    if (filtros.species) {
      parametros.set('species', filtros.species);
    }

    if (filtros.size) {
      parametros.set('size', filtros.size);
    }

    if (filtros.age !== '') {
      parametros.set('age', filtros.age);
    }

    // Uma nova pesquisa começa na primeira página
    setSearchParams(parametros);
  }

  // Remover todos os filtros
  function limparFiltros() {
    setSearchParams({});
  }

  // Alterar a página mantendo os filtros
  function mudarPagina(novaPagina) {
    const parametros = new URLSearchParams(
      searchParams
    );

    if (novaPagina <= 1) {
      parametros.delete('page');
    } else {
      parametros.set('page', String(novaPagina));
    }

    setSearchParams(parametros);

    window.scrollTo({
      top: 0,
    });
  }

  const filtrosAtivos =
    species !== '' ||
    size !== '' ||
    age !== '';

  return (
    <section
      className="pets-page"
      aria-labelledby="pets-title"
    >

      {/* Cabeçalho */}
      <header className="pets-heading">

        <h1 id="pets-title">
          Animais para adoção
        </h1>

        <p>
          Conhece os animais que procuram um novo lar
          e encontra o teu próximo companheiro.
        </p>

      </header>

      {/* Filtros */}
      <AnimalFilters
        key={`${species}-${size}-${age}`}
        filtros={{
          species,
          size,
          age,
        }}
        onFiltrar={aplicarFiltros}
        onLimpar={limparFiltros}
      />

      {/* Estado de carregamento */}
      {loading && (
        <div
          className="pets-message"
          role="status"
        >
          <p>A carregar os animais...</p>
        </div>
      )}

      {/* Estado de erro */}
      {!loading && erro && (
        <div className="pets-message">

          <h2>Não foi possível carregar os animais</h2>

          <p role="alert">
            {erro}
          </p>

          <button
            type="button"
            className="btn btn-solid"
            onClick={() =>
              setTentativa((valor) => valor + 1)
            }
          >
            Tentar novamente
          </button>

        </div>
      )}

      {/* Resultados */}
      {!loading && !erro && meta && (
        <>

          <div className="pets-results-header">

            <p
              className="pets-results-count"
              role="status"
            >
              <strong>{meta.total}</strong>
              {meta.total === 1
                ? ' animal encontrado'
                : ' animais encontrados'}
            </p>

            {filtrosAtivos && (
              <button
                type="button"
                className="pets-clear-link"
                onClick={limparFiltros}
              >
                Limpar filtros
              </button>
            )}

          </div>

          {/* Lista vazia */}
          {animals.length === 0 ? (
            <div className="pets-message">

              <h2>
                {pagina > meta.last_page
                  ? 'Esta página não existe'
                  : 'Não encontrámos animais'}
              </h2>

              <p>
                {pagina > meta.last_page
                  ? 'Regressa à primeira página de resultados.'
                  : 'Experimenta alterar os filtros ou consultar todos os animais disponíveis.'}
              </p>

              <button
                type="button"
                className="btn btn-solid"
                onClick={() => {
                  if (pagina > meta.last_page) {
                    mudarPagina(1);
                  } else {
                    limparFiltros();
                  }
                }}
              >
                {pagina > meta.last_page
                  ? 'Voltar à primeira página'
                  : 'Ver todos os animais'}
              </button>

            </div>
          ) : (
            <div className="pets-grid">

              {animals.map((animal) => (
                <AnimalCard
                  key={animal.id}
                  animal={animal}
                />
              ))}

            </div>
          )}

          {/* Paginação */}
          {meta.last_page > 1 &&
            animals.length > 0 && (
              <nav
                className="pets-pagination"
                aria-label="Paginação dos animais"
              >

                <button
                  type="button"
                  className="btn btn-outline"
                  disabled={meta.current_page <= 1}
                  onClick={() =>
                    mudarPagina(meta.current_page - 1)
                  }
                >
                  Anterior
                </button>

                <span aria-current="page">
                  Página {meta.current_page} de{' '}
                  {meta.last_page}
                </span>

                <button
                  type="button"
                  className="btn btn-outline"
                  disabled={
                    meta.current_page >= meta.last_page
                  }
                  onClick={() =>
                    mudarPagina(meta.current_page + 1)
                  }
                >
                  Seguinte
                </button>

              </nav>
            )}

        </>
      )}

    </section>
  );
}

export default Animals;