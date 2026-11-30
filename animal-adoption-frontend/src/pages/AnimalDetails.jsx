import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getAnimal } from '../services/api';

function AnimalDetails() {
  const { id } = useParams();

  const [animal, setAnimal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadAnimal() {
      try {
        const data = await getAnimal(id);

        setAnimal(data.data ?? data);
      } catch {
        setError('Erro ao carregar animal');
      } finally {
        setLoading(false);
      }
    }

    loadAnimal();
  }, [id]);

  if (loading) {
    return <p>A carregar...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  if (!animal) {
    return <p>Animal não encontrado.</p>;
  }

  return (
    <section>
      <h1>{animal.breed}</h1>

      <p>
        <strong>Espécie:</strong> {animal.species}
      </p>

      <p>
        <strong>Idade:</strong> {animal.age}
      </p>

      <p>
        <strong>Tamanho:</strong> {animal.size}
      </p>

      <p>
        <strong>Estado:</strong> {animal.status}
      </p>
    </section>
  );
}

export default AnimalDetails;