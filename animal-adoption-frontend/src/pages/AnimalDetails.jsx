import { useEffect, useState } from 'react';

import {
  Link,
  useLocation,
  useParams,
} from 'react-router-dom';

import {
  ApiError,
  getAnimal,
} from '../services/api';

import {
  obterImagemAnimal,
  obterTituloAnimal,
  obterSexoAnimal,
  traduzirRaca,
  traduzirEspecie,
  traduzirPorte,
  formatarIdade,
  estadosAnimais,
} from '../utils/animalUtils';

import {
  obterPerfilAnimal,
} from '../utils/animalProfiles';

import '../css/animal-details.css';

function AnimalDetails() {
  const { id } = useParams();

  const location = useLocation();

  const [animal, setAnimal] = useState(null);

  const [loading, setLoading] = useState(true);

  const [erro, setErro] = useState('');

  const [erroImagem, setErroImagem] = useState(false);

  const [tentativa, setTentativa] = useState(0);

  const [naoEncontrado, setNaoEncontrado] = useState(false);

  // Recuperar os filtros da listagem anterior
  const pesquisa = location.state?.pesquisa;

  const voltarLista =
    typeof pesquisa === 'string' &&
    pesquisa.startsWith('?')
      ? `/animals${pesquisa}`
      : '/animals';

  // Consultar os detalhes do animal
  useEffect(() => {
    let ativo = true;

    async function carregarAnimal() {
      setLoading(true);
      setErro('');
      setAnimal(null);
      setErroImagem(false);
      setNaoEncontrado(false);

      // Verificar o identificador recebido na rota
      if (
        !/^[1-9]\d*$/.test(id ?? '') ||
        !Number.isSafeInteger(Number(id))
      ) {
        setNaoEncontrado(true);
        setErro('Animal não encontrado.');
        setLoading(false);

        return;
      }

      try {
        const resposta = await getAnimal(id);

        if (!ativo) {
          return;
        }

        const dados = resposta.data;

        if (
          !dados?.id ||
          Number(dados.id) !== Number(id)
        ) {
          throw new ApiError(
            'Não foi possível obter os dados do animal.'
          );
        }

        setAnimal(dados);
      } catch (error) {
        if (!ativo) {
          return;
        }

        if (
          error instanceof ApiError &&
          error.status === 404
        ) {
          setNaoEncontrado(true);

          setErro(
            'Este animal não foi encontrado ou já não está disponível para adoção.'
          );

          return;
        }

        setErro(
          error instanceof ApiError
            ? error.message
            : 'Não foi possível carregar os dados deste animal.'
        );
      } finally {
        if (ativo) {
          setLoading(false);
        }
      }
    }

    carregarAnimal();

    return () => {
      ativo = false;
    };
  }, [id, tentativa]);

  // Estado de carregamento
  if (loading) {
    return (
      <section className="pet-details-page">

        <div
          className="pet-details-message"
          role="status"
        >
          A carregar os detalhes do animal...
        </div>

      </section>
    );
  }

  // Estado de erro
  if (erro || !animal) {
    return (
      <section className="pet-details-page">

        <div className="pet-details-message">

          <h1>
            {naoEncontrado
              ? 'Animal não encontrado'
              : 'Não foi possível carregar o animal'}
          </h1>

          <p role="alert">
            {erro}
          </p>

          <div className="pet-details-actions">

            {!naoEncontrado && (
              <button
                type="button"
                className="btn btn-solid"
                onClick={() =>
                  setTentativa((valor) => valor + 1)
                }
              >
                Tentar novamente
              </button>
            )}

            <Link
              to={voltarLista}
              className="btn btn-outline"
            >
              Voltar aos animais
            </Link>

          </div>

        </div>

      </section>
    );
  }

  // Informação recebida da API
  const nome = obterTituloAnimal(animal);

  const imagem = obterImagemAnimal(animal);

  const raca = traduzirRaca(animal.breed);

  const especie = traduzirEspecie(animal.species);

  const porte = traduzirPorte(animal.size);

  const idade = formatarIdade(animal.age);

  const estado =
    estadosAnimais[animal.status] ??
    'Estado não indicado';

  const disponivel = animal.status === 'available';

  // Informação demonstrativa complementar
  const perfil = obterPerfilAnimal(animal);

  const descricao =
    animal.description ||
    perfil?.descricao ||
    'Ainda não temos uma descrição individual deste animal.';

  return (
    <section
      className="pet-details-page"
      aria-labelledby="pet-details-title"
    >

      {/* Regresso à listagem */}
      <Link
        to={voltarLista}
        className="pet-details-back"
      >
        <span aria-hidden="true">←</span>
        Voltar aos animais
      </Link>

      {/* Apresentação principal */}
      <article className="pet-details-main">

        {/* Fotografia */}
        <div className="pet-details-photo">

          {imagem && !erroImagem ? (
            <img
              src={imagem}
              alt={`Imagem ilustrativa de ${nome}, ${raca}`}
              onError={() => setErroImagem(true)}
            />
          ) : (
            <div className="pet-details-fallback">
              Fotografia não disponível
            </div>
          )}

        </div>

        {/* Informação principal */}
        <div className="pet-details-content">

          <div className="pet-details-heading">

            <div>

              <h1 id="pet-details-title">
                {nome}
              </h1>

              <p className="pet-details-breed">
                {raca}
              </p>

            </div>

            <span
              className={`pet-details-status status-${animal.status}`}
            >
              {estado}
            </span>

          </div>

          {/* Características */}
          <dl className="pet-details-facts">

            <div>
              <dt>Espécie</dt>
              <dd>{especie}</dd>
            </div>

            <div>
              <dt>Sexo</dt>
              <dd>{obterSexoAnimal(animal)}</dd>
            </div>

            <div>
              <dt>Idade</dt>
              <dd>{idade}</dd>
            </div>

            <div>
              <dt>Porte</dt>
              <dd>{porte}</dd>
            </div>

          </dl>

          {/* Descrição individual */}
          <div className="pet-details-about">

            <h2>Sobre mim</h2>

            <p>{descricao}</p>

          </div>

          {/* Características de personalidade */}
          {perfil?.personalidade?.length > 0 && (
            <ul
              className="pet-personality"
              aria-label="Personalidade"
            >

              {perfil.personalidade.map(
                (caracteristica) => (
                  <li key={caracteristica}>
                    {caracteristica}
                  </li>
                )
              )}

            </ul>
          )}

          {/* Ações */}
          <div className="pet-details-actions">

            {disponivel ? (
              <Link
                to={`/candidatura/${animal.id}`}
                className="btn btn-solid"
              >
                Quero candidatar-me
              </Link>
            ) : (
              <button
                type="button"
                className="btn btn-solid"
                disabled
              >
                Adoção indisponível
              </button>
            )}

            <Link
              to={voltarLista}
              className="btn btn-outline"
            >
              Ver outros animais
            </Link>

          </div>

          <p className="pet-details-note">
            A candidatura está sujeita à pré-avaliação
            e à análise da associação.
          </p>

        </div>

      </article>

      {/* Informação complementar em desktop */}
      {perfil && (
        <div className="pet-extra-desktop">

          <section className="pet-extra-card">

            <h2>O que mais gosto</h2>

            <p>{perfil.gostos}</p>

          </section>

          <section className="pet-extra-card">

            <h2>O lar que procuro</h2>

            <p>{perfil.lar}</p>

          </section>

        </div>
      )}

      {/* Informação complementar expansível em mobile */}
      {perfil && (
        <div className="pet-extra-mobile">

          <details>

            <summary>
              O que mais gosto
            </summary>

            <p>{perfil.gostos}</p>

          </details>

          <details>

            <summary>
              O lar que procuro
            </summary>

            <p>{perfil.lar}</p>

          </details>

        </div>
      )}

    </section>
  );
}

export default AnimalDetails;