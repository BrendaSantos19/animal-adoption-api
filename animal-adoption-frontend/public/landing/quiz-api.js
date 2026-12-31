// Serviço de comunicação entre o quiz de pré-avaliação
// e a API Laravel.

// A apresentação dos resultados e a manipulação do DOM
// permanecem no ficheiro quiz.js.

// Representa os erros relacionados com o serviço do quiz
class QuizApiError extends Error {
  constructor(message, status = null, code = null, quiz = null) {
    super(message);

    this.name = "QuizApiError";
    this.status = status;
    this.code = code;
    this.quiz = quiz;
  }
}

// Obter o token do adotante autenticado
function obterTokenQuiz() {
  const sessao = lerSessao();

  // Verificar se existe uma sessão iniciada
  if (
    typeof sessao?.token !== "string" ||
    !sessao.token.trim()
  ) {
    throw new QuizApiError(
      "Precisas de iniciar sessão para realizar a pré-avaliação.",
      401,
      "LOGIN_REQUIRED"
    );
  }

  // Apenas os adotantes podem realizar o quiz
  if (sessao.role !== "adopter") {
    throw new QuizApiError(
      "A pré-avaliação está disponível apenas para adotantes.",
      403,
      "ADOPTER_REQUIRED"
    );
  }

  // Impedir a utilização de uma API local no site publicado
  const enderecosLocais = [
    "localhost",
    "127.0.0.1",
    "[::1]"
  ];

  const apiLocal = enderecosLocais.includes(
    new URL(API_URL).hostname
  );

  const siteLocal = enderecosLocais.includes(
    window.location.hostname
  );

  if (apiLocal && !siteLocal) {
    throw new QuizApiError(
      "O serviço de pré-avaliação está temporariamente indisponível.",
      null,
      "INVALID_API_CONFIG"
    );
  }

  return sessao.token;
}

// Executar pedidos autenticados à API
async function pedidoQuiz(endpoint, metodo = "GET", corpo = null) {
  const token = obterTokenQuiz();

  const opcoes = {
    method: metodo,

    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`
    }
  };

  // Acrescentar o corpo aos pedidos de submissão
  if (corpo !== null) {
    opcoes.headers["Content-Type"] = "application/json";
    opcoes.body = JSON.stringify(corpo);
  }

  let resposta;

  try {
    resposta = await fetch(
      `${API_URL}${endpoint}`,
      opcoes
    );
  } catch {
    throw new QuizApiError(
      "Não foi possível comunicar com o servidor. Tenta novamente.",
      null,
      "NETWORK_ERROR"
    );
  }

  // Interpretar a resposta JSON
  const dados = await resposta.json().catch(() => null);

  // Impedir a utilização de uma resposta de outra sessão
  if (lerSessao()?.token !== token) {
    throw new QuizApiError(
      "A sessão foi alterada. Atualiza a página.",
      401,
      "SESSION_CHANGED"
    );
  }

  // Tratar uma sessão inválida ou expirada
  if (resposta.status === 401) {
    localStorage.removeItem("auth");
    localStorage.removeItem("quizPreAvaliacao");

    throw new QuizApiError(
      "A tua sessão expirou. Inicia sessão novamente.",
      401,
      "SESSION_EXPIRED"
    );
  }

  // Tratar os erros devolvidos pelo Laravel
  if (!resposta.ok) {
    const mensagem =
      dados?.errors?.message ??
      dados?.message ??
      "Não foi possível concluir a operação.";

    const codigo =
      dados?.errors?.code ?? "API_ERROR";

    const quiz =
      dados?.errors?.quiz ?? null;

    throw new QuizApiError(
      mensagem,
      resposta.status,
      codigo,
      quiz
    );
  }

  // Confirmar que a API devolveu dados
  if (!dados?.data) {
    throw new QuizApiError(
      "O servidor devolveu uma resposta inválida.",
      resposta.status,
      "INVALID_RESPONSE"
    );
  }

  return dados.data;
}

// Consultar a pré-avaliação associada à conta
async function consultarAptidao() {
  const perfil = await pedidoQuiz("/me");

  if (!perfil.quiz) {
    throw new QuizApiError(
      "Não foi possível consultar a pré-avaliação.",
      null,
      "QUIZ_UNAVAILABLE"
    );
  }

  return perfil.quiz;
}

// Enviar as respostas para avaliação pelo Laravel
async function submeterQuiz(respostas) {
  return pedidoQuiz(
    "/quiz",
    "POST",
    {
      answers: respostas
    }
  );
}