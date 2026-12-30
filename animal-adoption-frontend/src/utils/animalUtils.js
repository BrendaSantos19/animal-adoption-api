import { obterPerfilAnimal } from './animalProfiles';

// Tradução das espécies
export const especies = {
  dog: 'Cão',
  cat: 'Gato',
};

// Tradução dos portes
export const portes = {
  small: 'Pequeno',
  medium: 'Médio',
  large: 'Grande',
};

// Tradução dos estados dos animais
export const estadosAnimais = {
  available: 'Disponível',
  unavailable: 'Indisponível',
  adopted: 'Adotado',
};

// Tradução das raças
const racas = {
  'Labrador Retriever': 'Labrador Retriever',
  Beagle: 'Beagle',
  'German Shepherd': 'Pastor Alemão',
  Poodle: 'Caniche',
  Siamese: 'Siamês',
  Persian: 'Persa',
  'Maine Coon': 'Maine Coon',
  'British Shorthair': 'British Shorthair',
};

// Fotografias ilustrativas existentes no projeto
const imagens = {
  'Labrador Retriever': '/img/Labrador Retriever.jpg',
  Beagle: '/img/Beagle.jpg',
  'German Shepherd': '/img/German Shepherd.jpg',
  Poodle: '/img/Poodle.jpg',
  Siamese: '/img/Siamese.jpg',
  Persian: '/img/Persian.jpg',
  'Maine Coon': '/img/Maine Coon.jpg',
  'British Shorthair': '/img/British Shorthair.jpg',
};

// Obtém a raça em português
export function traduzirRaca(raca) {
  return racas[raca] ?? raca ?? 'Raça não indicada';
}

// Obtém o nome individual do animal
export function obterTituloAnimal(animal) {
  if (!animal) {
    return 'Animal não disponível';
  }

  const perfil = obterPerfilAnimal(animal);

  return (
    animal.name ||
    perfil?.nome ||
    `Animal #${animal.id}`
  );
}

// Obtém a imagem correspondente à raça
export function obterImagemAnimal(animal) {
  return imagens[animal?.breed] ?? null;
}

// Formata a idade do animal
export function formatarIdade(idade) {
  if (idade == null) {
    return 'Idade não indicada';
  }

  if (Number(idade) === 0) {
    return 'Menos de 1 ano';
  }

  return `${idade} ${Number(idade) === 1 ? 'ano' : 'anos'}`;
}

// Traduz a espécie
export function traduzirEspecie(especie) {
  return especies[especie] ?? especie ?? 'Espécie não indicada';
}

// Traduz o porte
export function traduzirPorte(porte) {
  return portes[porte] ?? porte ?? 'Não indicado';
}
// O sexo é demonstrativo enquanto a API não fornecer este campo.
export function obterSexoAnimal(animal) {
  return obterPerfilAnimal(animal)?.sexo ?? 'Não indicado';
}
