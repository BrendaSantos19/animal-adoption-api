import { useState } from 'react';

function AnimalFilters({
  filtros,
  onFiltrar,
  onLimpar,
}) {
  const [aberto, setAberto] = useState(false);

  const [species, setSpecies] = useState(
    filtros.species
  );

  const [size, setSize] = useState(
    filtros.size
  );

  const [age, setAge] = useState(
    filtros.age
  );

  // Número de filtros aplicados
  const quantidadeFiltros = [
    filtros.species,
    filtros.size,
    filtros.age,
  ].filter((valor) => valor !== '').length;

  // Aplicar os filtros selecionados
  function handleSubmit(event) {
    event.preventDefault();

    onFiltrar({
      species,
      size,
      age,
    });

    setAberto(false);
  }

  // Limpar os campos e recuperar a lista completa
  function handleLimpar() {
    setSpecies('');
    setSize('');
    setAge('');

    onLimpar();

    setAberto(false);
  }

  return (
    <section
      className="pet-filters"
      aria-label="Filtros de pesquisa"
    >

      {/* Botão apresentado apenas no mobile */}
      <button
        type="button"
        className="pet-filters-toggle"
        aria-expanded={aberto}
        aria-controls="pet-filters-form"
        onClick={() => setAberto(!aberto)}
      >

        <span>
          Filtros
          {quantidadeFiltros > 0 &&
            ` (${quantidadeFiltros})`}
        </span>

        <span aria-hidden="true">
          {aberto ? '−' : '+'}
        </span>

      </button>

      {/* Formulário de filtros */}
      <form
        id="pet-filters-form"
        className={`pet-filters-form ${
          aberto ? 'is-open' : ''
        }`}
        onSubmit={handleSubmit}
      >

        {/* Espécie */}
        <div className="pet-filter-field">

          <label htmlFor="filter-species">
            Espécie
          </label>

          <select
            id="filter-species"
            value={species}
            onChange={(event) =>
              setSpecies(event.target.value)
            }
          >
            <option value="">
              Todas as espécies
            </option>

            <option value="dog">
              Cães
            </option>

            <option value="cat">
              Gatos
            </option>

          </select>

        </div>

        {/* Porte */}
        <div className="pet-filter-field">

          <label htmlFor="filter-size">
            Porte
          </label>

          <select
            id="filter-size"
            value={size}
            onChange={(event) =>
              setSize(event.target.value)
            }
          >

            <option value="">
              Todos os portes
            </option>

            <option value="small">
              Pequeno
            </option>

            <option value="medium">
              Médio
            </option>

            <option value="large">
              Grande
            </option>

          </select>

        </div>

        {/* Idade */}
        <div className="pet-filter-field">

          <label htmlFor="filter-age">
            Idade em anos
          </label>

          <input
            id="filter-age"
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            placeholder="Qualquer idade"
            value={age}
            onChange={(event) =>
              setAge(event.target.value)
            }
          />

        </div>

        {/* Ações */}
        <div className="pet-filter-actions">

          <button
            type="submit"
            className="btn btn-solid"
          >
            Filtrar
          </button>

          <button
            type="button"
            className="btn btn-outline"
            onClick={handleLimpar}
          >
            Limpar
          </button>

        </div>

      </form>

    </section>
  );
}

export default AnimalFilters;