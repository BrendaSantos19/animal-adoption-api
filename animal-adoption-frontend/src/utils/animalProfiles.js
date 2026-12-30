// Perfis demonstrativos dos animais do Novo Lar.
// Os dados complementares são fictícios e destinam-se
// à apresentação académica do projeto.

// A espécie, idade, porte, raça e disponibilidade
// continuam a ser obtidos através da API Laravel.

const animalProfiles = {
  1: {
    breed: 'Labrador Retriever',

    nome: 'Marley',
    sexo: 'Macho',

    descricao:
      'Olá! Sou o Marley, um patudo cheio de energia e sempre pronto para uma nova aventura. Adoro estar acompanhado, receber festas e descobrir novos lugares. Depois de um bom passeio, gosto de me deitar perto de quem me faz companhia.',

    personalidade: [
      'Carinhoso',
      'Brincalhão',
      'Sociável',
    ],

    gostos:
      'Adoro correr atrás de bolas, passear ao ar livre e brincar com água. Também nunca recuso um momento de carinho.',

    lar:
      'Procuro uma família que tenha tempo para passeios diários, brincadeiras e muitos momentos de companhia.',
  },

  2: {
    breed: 'Beagle',

    nome: 'Toby',
    sexo: 'Macho',

    descricao:
      'Sou o Toby e tenho um nariz muito curioso! Gosto de explorar cada cantinho durante os passeios e estou sempre atento a novos cheiros. Sou divertido, gosto de companhia e tenho uma maneira muito especial de pedir atenção.',

    personalidade: [
      'Curioso',
      'Divertido',
      'Afetuoso',
    ],

    gostos:
      'Gosto de explorar novos caminhos, procurar brinquedos escondidos e acompanhar a minha família nas pequenas aventuras do dia a dia.',

    lar:
      'Procuro uma família paciente que goste de passear, brincar e dedicar algum tempo a atividades de descoberta.',
  },

  3: {
    breed: 'German Shepherd',

    nome: 'Rex',
    sexo: 'Macho',

    descricao:
      'Sou o Rex, um companheiro atento e dedicado. Gosto de observar tudo à minha volta e de aprender novas tarefas. Quando ganho confiança, procuro estar sempre perto das minhas pessoas favoritas.',

    personalidade: [
      'Atento',
      'Inteligente',
      'Leal',
    ],

    gostos:
      'Gosto de caminhadas, brincadeiras com brinquedos e atividades que me permitam aprender coisas novas.',

    lar:
      'Procuro uma família disponível para criar uma rotina tranquila, com exercício e acompanhamento.',
  },

  4: {
    breed: 'Poodle',

    nome: 'Pipoca',
    sexo: 'Fêmea',

    descricao:
      'Sou a Pipoca, uma pequena companheira com uma personalidade muito divertida. Gosto de chamar a atenção com as minhas brincadeiras e de descansar ao lado de quem gosto.',

    personalidade: [
      'Alegre',
      'Carinhosa',
      'Brincalhona',
    ],

    gostos:
      'Adoro brinquedos pequenos, passeios e momentos de carinho no sofá.',

    lar:
      'Gosto de ambientes familiares onde possa participar nas rotinas do dia a dia.',
  },

  5: {
    breed: 'Siamese',

    nome: 'Luna',
    sexo: 'Fêmea',

    descricao:
      'Olá! Sou a Luna, uma gatinha curiosa e muito comunicativa. Gosto de acompanhar tudo o que acontece em casa e de encontrar um cantinho confortável junto à janela. Quando quero atenção, faço questão de me fazer ouvir.',

    personalidade: [
      'Curiosa',
      'Comunicativa',
      'Meiga',
    ],

    gostos:
      'Adoro observar os pássaros pela janela, brincar com fitas e descansar ao sol durante a tarde.',

    lar:
      'Procuro um lar tranquilo e seguro, com pessoas que gostem de interagir comigo e respeitem os meus momentos de descanso.',
  },

  6: {
    breed: 'Persian',

    nome: 'Nina',
    sexo: 'Fêmea',

    descricao:
      'Sou a Nina e gosto de aproveitar os pequenos prazeres da vida. Prefiro ambientes tranquilos, mantas confortáveis e momentos de carinho sem pressas.',

    personalidade: [
      'Calma',
      'Delicada',
      'Afetuosa',
    ],

    gostos:
      'Gosto de descansar em lugares confortáveis, observar a casa e receber festas ao meu ritmo.',

    lar:
      'Procuro um ambiente sereno, com uma família paciente e disponível para cuidar de mim.',
  },

  7: {
    breed: 'Maine Coon',

    nome: 'Simba',
    sexo: 'Macho',

    descricao:
      'Sou o Simba, um gato de grande porte e coração ainda maior. Gosto de acompanhar as pessoas pela casa e de participar nas suas atividades. Apesar do meu tamanho, consigo encontrar conforto até nas caixas mais pequenas.',

    personalidade: [
      'Gentil',
      'Companheiro',
      'Brincalhão',
    ],

    gostos:
      'Adoro explorar caixas de cartão, subir ao arranhador e brincar com brinquedos que desafiem a minha curiosidade.',

    lar:
      'Procuro uma família que me ofereça companhia, espaço para explorar e locais seguros onde possa descansar.',
  },

  8: {
    breed: 'British Shorthair',

    nome: 'Oliver',
    sexo: 'Macho',

    descricao:
      'Sou o Oliver, um gato tranquilo que gosta de observar o mundo à sua volta. Aprecio a companhia das pessoas e também os meus momentos de independência.',

    personalidade: [
      'Tranquilo',
      'Independente',
      'Observador',
    ],

    gostos:
      'Gosto de sestas ao sol, brinquedos interativos e cantinhos confortáveis.',

    lar:
      'Gosto de espaços tranquilos e de uma rotina previsível, com momentos de interação e descanso.',
  },
};

// Obtém o perfil associado ao animal recebido da API
export function obterPerfilAnimal(animal) {
  if (!animal?.id) {
    return null;
  }

  const perfil = animalProfiles[animal.id];

  // Evita associar o perfil ao animal errado
  // quando o identificador ou a raça não correspondem.
  if (!perfil || perfil.breed !== animal.breed) {
    return null;
  }

  return perfil;
}