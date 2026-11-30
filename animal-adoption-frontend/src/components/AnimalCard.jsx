function AnimalCard({ animal }) {
  return (
    <article>
      <h2>{animal.breed}</h2>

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
    </article>
  );
}

export default AnimalCard;