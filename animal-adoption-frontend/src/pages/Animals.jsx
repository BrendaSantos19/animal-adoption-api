import { useEffect, useState } from 'react';
import { getAnimals } from '../services/api';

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
    <div>
      <h1>Animais</h1>

      {animals.map((animal) => (
        <p key={animal.id}>
          {animal.name}
        </p>
      ))}
    </div>
  );
}

export default Animals;