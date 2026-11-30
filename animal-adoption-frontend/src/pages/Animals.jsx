import { useEffect, useState } from 'react';
import { getAnimals } from '../services/api';
import AnimalCard from '../components/AnimalCard';

function Animals() {
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadAnimals() {
      try {
        const data = await getAnimals();

        setAnimals(data.data ?? data);
      } catch {
        setError('Erro ao carregar animais');
      } finally {
        setLoading(false);
      }
    }

    loadAnimals();
  }, []);

  if (loading) {
    return <p>A carregar...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  if (animals.length === 0) {
    return <p>Nenhum animal encontrado.</p>;
  }

  return (
    <>
      <h1>Animais para adoção</h1>

      <div className="animals-grid">
        {animals.map((animal) => (
          <AnimalCard
            key={animal.id}
            animal={animal}
          />
        ))}
      </div>
    </>
  );
}

export default Animals;