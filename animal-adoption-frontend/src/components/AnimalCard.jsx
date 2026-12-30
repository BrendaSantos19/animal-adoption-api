import { useState } from 'react';

import {
  Link,
  useLocation,
} from 'react-router-dom';

import {
  obterImagemAnimal,
  obterTituloAnimal,
  obterSexoAnimal,
  traduzirRaca,
  estadosAnimais,
} from '../utils/animalUtils';

function AnimalCard({ animal }) {
  const [erroImagem, setErroImagem] = useState(false);

  const location = useLocation();

  const nome = obterTituloAnimal(animal);

  const raca = traduzirRaca(animal.breed);

  const imagem = obterImagemAnimal(animal);

  const estado =
    estadosAnimais[animal.status] ??
    'Estado não indicado';

  return (
    <article className="pet-card">

      {/* Fotografia e disponibilidade */}
      <div className="pet-card-photo">

        {imagem && !erroImagem ? (
          <img
            src={imagem}
            alt={`Imagem ilustrativa de ${nome}, ${raca}`}
            loading="lazy"
            onError={() => setErroImagem(true)}
          />
        ) : (
          <div className="pet-card-fallback">
            Fotografia não disponível
          </div>
        )}

        <span
          className={`pet-status pet-status-${animal.status}`}
        >
          {estado}
        </span>

      </div>

      {/* Identificação do animal */}
      <div className="pet-card-content">

        <h2>{nome}</h2>

        <p className="pet-card-breed">
          {raca} · {obterSexoAnimal(animal)}
        </p>

        <Link
          to={`/animals/${animal.id}`}
          state={{ pesquisa: location.search }}
          className="btn btn-solid pet-card-button"
          aria-label={`Ver detalhes de ${nome}, ${raca}`}
        >
          Ver detalhes

          <span aria-hidden="true">
            →
          </span>
        </Link>

      </div>

    </article>
  );
}

export default AnimalCard;