import { useState } from 'react';
import { Link } from 'react-router-dom';

import {
  obterImagemAnimal,
  obterTituloAnimal,
  formatarIdade,
  traduzirEspecie,
  traduzirPorte,
  estadosAnimais,
} from '../utils/animalUtils';

function AnimalCard({ animal }) {
  const [erroImagem, setErroImagem] = useState(false);

  const titulo = obterTituloAnimal(animal);

  const imagem = obterImagemAnimal(animal);

  const especie = traduzirEspecie(animal.species);

  const porte = traduzirPorte(animal.size);

  const idade = formatarIdade(animal.age);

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
            alt={`Imagem ilustrativa de ${titulo}`}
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

      {/* Características do animal */}
      <div className="pet-card-content">

        <h2>{titulo}</h2>

        <p className="pet-card-info">
          {especie} · {idade}
        </p>

        <p className="pet-card-size">
          Porte {porte.toLowerCase()}
        </p>

        <Link
          to={`/animals/${animal.id}`}
          className="btn btn-solid pet-card-button"
          aria-label={`Ver detalhes de ${titulo}`}
        >
          Ver detalhes
          <span aria-hidden="true">→</span>
        </Link>

      </div>

    </article>
  );
}

export default AnimalCard;