import { useState } from 'react';

import {
  obterTituloAnimal,
  obterImagemAnimal,
  traduzirEspecie,
  traduzirPorte,
  traduzirRaca,
  formatarIdade,
} from '../utils/animalUtils';

// Estados possíveis das candidaturas
const estados = {
  submitted: {
    nome: 'Submetida',
    classe: 'submitted',
    etapa: 1,
  },

  'under-review': {
    nome: 'Em análise',
    classe: 'review',
    etapa: 2,
  },

  approved: {
    nome: 'Aprovada',
    classe: 'approved',
    etapa: 3,
  },

  rejected: {
    nome: 'Rejeitada',
    classe: 'rejected',
    etapa: 3,
  },
};

// Formata a data de submissão
function formatarData(data) {
  if (!data) {
    return 'Data não disponível';
  }

  const dataFormatada = new Date(data);

  if (Number.isNaN(dataFormatada.getTime())) {
    return 'Data não disponível';
  }

  return dataFormatada.toLocaleDateString('pt-PT');
}

// Indicador de progresso da candidatura
function ApplicationProgress({ estado }) {
  const passos = [
    'Submetida',
    'Em análise',
    estado.etapa === 3 ? estado.nome : 'Decisão',
  ];

  return (
    <ol
      className="application-progress"
      aria-label="Progresso da candidatura"
    >
      {passos.map((passo, index) => {
        const numero = index + 1;

        const atual = numero === estado.etapa;
        const concluido = numero < estado.etapa;

        return (
          <li
            key={passo}
            className={[
              'application-step',
              atual ? 'is-current' : '',
              concluido ? 'is-completed' : '',
            ].join(' ')}
            aria-current={atual ? 'step' : undefined}
          >
            <span
              className="application-step-dot"
              aria-hidden="true"
            >
              {concluido ? '✓' : numero}
            </span>

            <span className="application-step-label">
              {passo}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

// Componente reutilizável de candidatura
function ApplicationCard({ candidatura }) {
  const [erroImagem, setErroImagem] = useState(false);

  const animal = candidatura.animal;

  const titulo = animal
    ? obterTituloAnimal(animal)
    : `Animal #${candidatura.animal_id}`;

  const imagem = obterImagemAnimal(animal);

  const raca = traduzirRaca(animal?.breed);

  const estado = estados[candidatura.status] ?? {
    nome: 'Estado desconhecido',
    classe: 'unknown',
    etapa: 0,
  };

  const data = formatarData(candidatura.created_at);

  const especie = traduzirEspecie(animal?.species);

  const porte = traduzirPorte(animal?.size);

  const idade = formatarIdade(animal?.age);

  // Informação adicional da candidatura
  const detalhes = (
    <>
      {animal ? (
        <p className="application-animal-info">
          {especie} · {idade} · Porte {porte.toLowerCase()}
        </p>
      ) : (
        <p className="application-animal-info">
          {raca} · {especie} · {idade} · Porte {porte.toLowerCase()}
        </p>
      )}

      {estado.etapa > 0 && (
        <ApplicationProgress estado={estado} />
      )}
    </>
  );

  return (
    <article
      className={`application-card state-${estado.classe}`}
    >
      {/* Fotografia do animal */}
      <div className="application-photo">

        {imagem && !erroImagem ? (
          <img
            src={imagem}
            alt={`Imagem ilustrativa de ${titulo}`}
            loading="lazy"
            onError={() => setErroImagem(true)}
          />
        ) : (
          <span className="application-photo-fallback">
            Sem fotografia
          </span>
        )}

      </div>

      {/* Informação principal */}
      <div className="application-content">

        <div className="application-card-header">

          <h2>{titulo}</h2>

          <span
            className={`application-badge badge-${estado.classe}`}
          >
            {estado.nome}
          </span>

        </div>

        <p className="application-date">
          <span className="application-date-label">
            Submetida em{' '}
          </span>

          {data}
        </p>

        {/* Informação apresentada no desktop */}
        <div className="application-desktop-details">
          {detalhes}
        </div>

      </div>

      {/* Informação expansível no mobile */}
      <details className="application-mobile-details">

        <summary>
          Ver detalhes da candidatura
        </summary>

        <div className="application-mobile-content">
          {detalhes}
        </div>

      </details>

    </article>
  );
}

export default ApplicationCard;