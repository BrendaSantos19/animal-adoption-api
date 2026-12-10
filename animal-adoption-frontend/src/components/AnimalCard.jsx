import { Link } from 'react-router-dom';

const IMAGENS_POR_DEFIEITO = [
  '/img/Labrador Retriever.jpg',
  '/img/Beagle.jpg',
  '/img/German Shepherd.jpg',
  '/img/Poodle.jpg',
  '/img/Siamese.jpg',
  '/img/Persian.jpg',
  '/img/Maine Coon.jpg',
  '/img/British Shorthair.jpg',
];

function obterImagemAnimal(animal, indice = 0) {
  const texto = `${animal?.breed ?? ''} ${animal?.raca ?? ''} ${animal?.name ?? ''} ${animal?.nome ?? ''}`.toLowerCase();

  if (texto.includes('labrador')) return '/img/Labrador Retriever.jpg';
  if (texto.includes('beagle')) return '/img/Beagle.jpg';
  if (texto.includes('german') || texto.includes('pastor')) return '/img/German Shepherd.jpg';
  if (texto.includes('poodle')) return '/img/Poodle.jpg';
  if (texto.includes('siamese') || texto.includes('siam')) return '/img/Siamese.jpg';
  if (texto.includes('persian') || texto.includes('persa')) return '/img/Persian.jpg';
  if (texto.includes('maine')) return '/img/Maine Coon.jpg';
  if (texto.includes('british')) return '/img/British Shorthair.jpg';

  const baseIdx = typeof animal?.id === 'number' ? animal.id - 1 : indice;
  return IMAGENS_POR_DEFIEITO[Math.abs(baseIdx) % IMAGENS_POR_DEFIEITO.length];
}

function AnimalCard({ animal, index = 0 }) {
  const titulo = animal.name ?? animal.nome ?? animal.breed ?? animal.raca ?? `Animal #${animal.id}`;
  const imagemSrc = obterImagemAnimal(animal, index);
  const eGermanShepherd = imagemSrc.includes('German Shepherd');

  return (
    <article className="animal-card">
      <img
        src={imagemSrc}
        alt={titulo}
        style={{
          width: '100%',
          height: '180px',
          objectFit: 'cover',
          objectPosition: eGermanShepherd ? 'center 15%' : 'center 25%',
          display: 'block',
          borderRadius: '8px',
        }}
      />

      <h2>{titulo}</h2>

      <Link to={`/animals/${animal.id}`}>
        Ver detalhes
      </Link>
    </article>
  );
}

export default AnimalCard;