import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getAnimal } from '../services/api';

function AnimalDetails() {
  const { id } = useParams();

  const [animal, setAnimal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Obtém os detalhes do animal selecionado
  useEffect(() => {
    let ativo = true;

    async function loadAnimal() {
      setLoading(true);
      setError('');
      setAnimal(null);

      try {
        const data = await getAnimal(id);

        if (ativo) {
          setAnimal(data.data ?? data);
        }
      } catch {
        if (ativo) {
          setError(
            'Não foi possível carregar os dados deste animal.'
          );
        }
      } finally {
        if (ativo) {
          setLoading(false);
        }
      }
    }

    loadAnimal();

    return () => {
      ativo = false;
    };
  }, [id]);

  // Tradução das espécies
  const especies = {
    dog: 'Cão',
    cat: 'Gato',
  };

  // Tradução dos portes
  const portes = {
    small: 'Pequeno',
    medium: 'Médio',
    large: 'Grande',
  };

  // Tradução dos estados
  const estados = {
    available: 'Disponível',
    unavailable: 'Indisponível',
    adopted: 'Adotado',
  };

  // Estado de carregamento
  if (loading) {
    return (
      <section className="container section-space">
        <p role="status">A carregar os dados do animal...</p>
      </section>
    );
  }

  // Estado de erro
  if (error || !animal) {
    return (
      <section className="container section-space">
        <p role="alert">
          {error || 'Animal não encontrado.'}
        </p>

        <Link
          to="/animals"
          className="btn btn-outline"
        >
          Voltar aos animais
        </Link>
      </section>
    );
  }

  // Verifica a disponibilidade do animal
  const disponivel = animal.status === 'available';

  return (
    <section className="container section-space">

      <p>
        <Link to="/animals">
          ← Voltar à lista de animais
        </Link>
      </p>

      <article className="animal-detail">

        <h1>
          {animal.name || animal.breed || `Animal #${animal.id}`}
        </h1>

        <p>
          <strong>Espécie:</strong>{' '}
          {especies[animal.species] ?? animal.species}
        </p>

        <p>
          <strong>Idade:</strong>{' '}
          {animal.age} {Number(animal.age) === 1 ? 'ano' : 'anos'}
        </p>

        <p>
          <strong>Porte:</strong>{' '}
          {portes[animal.size] ?? animal.size}
        </p>

        <p>
          <strong>Estado:</strong>{' '}
          <span className="status-pill">
            {estados[animal.status] ?? animal.status}
          </span>
        </p>

        {/* Mensagem para animais já adotados */}
        {animal.status === 'adopted' && (
          <p role="status">
            Este animal já encontrou um novo lar!
          </p>
        )}

        {/* Mensagem para animais indisponíveis */}
        {animal.status === 'unavailable' && (
          <p role="status">
            Este animal encontra-se temporariamente
            indisponível para adoção.
          </p>
        )}

        <div className="hero-cta">

          {disponivel ? (
            <a
              className="btn btn-solid"
              href={`/landing/candidatura.html?animalId=${animal.id}`}
            >
              Candidatar-me
            </a>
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
            to="/animals"
            className="btn btn-outline"
          >
            Ver outros animais
          </Link>

        </div>

      </article>
    </section>
  );
}

export default AnimalDetails;