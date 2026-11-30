import { Link } from 'react-router-dom';

function AnimalCard({ animal }) {
  return (
    <article>
      <h2>{animal.breed}</h2>

      <Link to={`/animals/${animal.id}`}>
        Ver detalhes
      </Link>
    </article>
  );
}

export default AnimalCard;