// Endereço da API em ambiente de desenvolvimento
const LOCAL_API_URL = 'http://127.0.0.1:8000/api';

// Endereço da API alojada no Alwaysdata
const PRODUCTION_API_URL = 'https://novolar-api.alwaysdata.net/api';

// Seleciona o endereço da API de acordo com o ambiente
const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? PRODUCTION_API_URL : LOCAL_API_URL);

// Classe utilizada para identificar erros tratados pela aplicação
export class ApiError extends Error {
  constructor(message, status = null) {
    super(message);

    this.name = 'ApiError';
    this.status = status;
  }
}

// Trata os erros de validação devolvidos pelo Laravel
function obterErroValidacao(data, operacao) {
  const erros = data?.errors ?? {};

  // Validação do endereço de email
  if (erros.email) {
    const mensagemEmail = Array.isArray(erros.email)
      ? erros.email[0]
      : erros.email;

    const mensagem = String(mensagemEmail).toLowerCase();

    if (
      operacao === 'register' &&
      (
        mensagem.includes('already been taken') ||
        mensagem.includes('já está') ||
        mensagem.includes('já existe') ||
        mensagem.includes('já foi') ||
        mensagem.includes('unique')
      )
    ) {
      return 'Este endereço de email já se encontra registado.';
    }

    return 'Introduz um endereço de email válido.';
  }

  // Validação da palavra-passe
  if (erros.password) {
    return operacao === 'register'
      ? 'A palavra-passe deve ter pelo menos 6 caracteres.'
      : 'Verifica a palavra-passe introduzida.';
  }

  // Validação do nome
  if (erros.name) {
    return 'Verifica o nome introduzido.';
  }

  // Validação do telefone
  if (erros.phone) {
    return 'Verifica o número de telefone introduzido.';
  }

  return 'Verifica os dados introduzidos e tenta novamente.';
}

// Converte os códigos HTTP em mensagens adequadas ao utilizador
function obterMensagemErro(status, data, operacao) {
    // Erros específicos da submissão de candidaturas
    if (operacao === 'createApplication') {
      const codigo = data?.errors?.code;

      const mensagens = {
        DUPLICATE_APPLICATION:
          'Já tens uma candidatura ativa para este animal.',

        APPLICATION_LIMIT_REACHED:
          'Atingiste o limite de 3 candidaturas ativas.',

        ANIMAL_ADOPTED:
          'Este animal já foi adotado.',

        ANIMAL_UNAVAILABLE:
          'Este animal já não está disponível para adoção.',

        ANIMAL_NOT_FOUND:
          'O animal selecionado não foi encontrado.',

        QUIZ_NOT_COMPLETED:
          'Precisas de realizar a pré-avaliação antes de te candidatares.',

        QUIZ_FAILED:
          'Não obtiveste aprovação na pré-avaliação.',

        QUIZ_EXPIRED:
          'A tua pré-avaliação expirou. Realiza novamente o quiz.',

        QUIZ_INVALID:
          'Não tens uma pré-avaliação válida.',
      };

      if (Object.hasOwn(mensagens, codigo)) {
        return mensagens[codigo];
      }
    }
  switch (status) {
    case 400:
      return 'Não foi possível processar o pedido. Verifica os dados introduzidos.';

    case 401:
      if (operacao === 'login') {
        return 'Email ou palavra-passe incorretos.';
      }

      return 'A tua sessão expirou. Inicia sessão novamente.';

    case 403:
      return 'Não tens permissão para realizar esta ação.';

    case 404:
      return 'Não foi possível encontrar o recurso solicitado.';

    case 422:
      return obterErroValidacao(data, operacao);

    case 429:
      return 'Efetuaste demasiadas tentativas. Aguarda alguns instantes e tenta novamente.';

    default:
      if (status >= 500) {
        return 'O serviço está temporariamente indisponível. Tenta novamente mais tarde.';
      }

      return 'Ocorreu um erro inesperado. Tenta novamente.';
  }
}

// Realiza um pedido à API e trata a resposta
async function pedidoApi(endpoint, options = {}, operacao = '') {
  let response;

  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        Accept: 'application/json',
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError(
      'Não foi possível estabelecer ligação ao serviço. Verifica a tua ligação à Internet e tenta novamente.'
    );
  }

  // Tenta converter a resposta da API para JSON
  const data = await response.json().catch(() => null);

  // Trata respostas HTTP de erro
  if (!response.ok) {
    const mensagem = obterMensagemErro(
      response.status,
      data,
      operacao
    );

    throw new ApiError(mensagem, response.status);
  }

  // Permite respostas de sucesso sem conteúdo
  if (response.status === 204) {
    return null;
  }

  // Evita aceitar respostas inesperadas como válidas
  if (!data) {
    throw new ApiError(
      'O serviço devolveu uma resposta inválida. Tenta novamente.',
      response.status
    );
  }

  return data;
}

// Consulta animais disponíveis com filtros e paginação
export async function getAnimals(
  filtros = {},
  pagina = 1
) {
  const parametros = new URLSearchParams();

  // Filtrar por espécie
  if (filtros.species) {
    parametros.set('species', filtros.species);
  }

  // Filtrar por porte
  if (filtros.size) {
    parametros.set('size', filtros.size);
  }

  // Filtrar por idade exata
  if (
    filtros.age !== '' &&
    filtros.age != null
  ) {
    parametros.set('age', String(filtros.age));
  }

  // Página atual
  parametros.set('page', String(pagina));

  const resposta = await pedidoApi(
    `/animals?${parametros.toString()}`,
    {
      method: 'GET',
    },
    'animals'
  );

  // Verificar o formato da resposta
  if (
    !Array.isArray(resposta?.data) ||
    !resposta.meta ||
    !Number.isInteger(resposta.meta.total) ||
    !Number.isInteger(resposta.meta.current_page) ||
    !Number.isInteger(resposta.meta.last_page)
  ) {
    throw new ApiError(
      'Não foi possível interpretar a lista de animais.'
    );
  }

  return resposta;
}

// Consulta os detalhes de um animal disponível
export async function getAnimal(id) {
  return pedidoApi(
    `/animals/${id}`,
    {
      method: 'GET',
    },
    'animal'
  );
}

export async function login(email, password) {
  return pedidoApi(
    '/login',
    {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
      },

      body: JSON.stringify({
        email,
        password,
      }),
    },
    'login'
  );
}

export async function register(
  name,
  email,
  phone,
  password,
  passwordConfirmation
) {
  return pedidoApi(
    '/register',
    {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
      },

      body: JSON.stringify({
        name: name.trim(),
        email: email.trim(),
        phone: phone?.trim() || null,
        password,
        password_confirmation: passwordConfirmation,
      }),
    },
    'register'
  );
}

// Obter e validar os dados do utilizador autenticado
export async function getProfile(token) {
  const data = await pedidoApi(
    '/me',
    {
      method: 'GET',

      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
    'profile'
  );

  // Confirma que a API devolveu um utilizador válido
  if (data?.data?.id == null) {
    throw new ApiError(
      'Não foi possível obter os dados do utilizador.'
    );
  }

  return data.data;
}

// Terminar sessão do utilizador
export async function logout(token) {
  const response = await fetch(`${API_URL}/logout`, {
    method: 'POST',

    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  // Se o token já não for válido, podemos limpar a sessão local
  if (response.status === 401) {
    return;
  }

  if (!response.ok) {
    throw new Error('Não foi possível terminar a sessão.');
  }
}

// Consulta as candidaturas do adotante autenticado
export async function getMyApplications(token) {
  const resposta = await pedidoApi(
    '/my-applications',
    {
      method: 'GET',

      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
    'applications'
  );

  // Confirma que a API devolveu uma lista válida
  if (
    !Array.isArray(resposta?.data) ||
    resposta.data.some(
      (item) =>
        item?.id == null ||
        typeof item.status !== 'string'
    )
  ) {
    throw new ApiError(
      'Não foi possível obter as tuas candidaturas.'
    );
  }

  return resposta.data;
}

// Submete uma candidatura à adoção
export async function createApplication(token, dados) {
  const resposta = await pedidoApi(
    '/applications',
    {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },

      body: JSON.stringify({
        animal_id: Number(dados.animalId),
        applicant_name: dados.nome.trim(),
        phone: dados.telefone.trim(),
        notes: dados.motivo.trim(),
      }),
    },
    'createApplication'
  );

  // Confirma que a candidatura foi criada
  if (resposta?.data?.id == null) {
    throw new ApiError(
      'Não foi possível confirmar a submissão. Consulta as tuas candidaturas antes de tentares novamente.'
    );
  }

  return resposta.data;
}