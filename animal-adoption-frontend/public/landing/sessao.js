// Gestão da sessão nas páginas HTML estáticas.
// O endereço da API é definido no ficheiro config.js.

// Obtém os dados da sessão guardados pelo React
function lerSessao() {
  try {
    return JSON.parse(localStorage.getItem("auth"));
  } catch {
    return null;
  }
}

// Verifica se existe uma sessão válida de adotante
function tokenAdotante(aviso) {
  const sessao = lerSessao();

  // Verifica se existe um token de autenticação
  if (typeof sessao?.token !== "string" || !sessao.token.trim()) {
    aviso.innerHTML = `
      <p role="alert">
        Inicia sessão para aceder às candidaturas.
        <a href="/login">Entrar</a>
      </p>
    `;

    return null;
  }

  // Apenas os adotantes podem aceder às candidaturas pessoais
  if (sessao.role !== "adopter") {
    aviso.textContent = "Esta área é exclusiva para adotantes.";
    return null;
  }

  // Impede o envio do token do site publicado para uma API local
  const local = ["localhost", "127.0.0.1", "[::1]"];

  if (
    local.includes(new URL(API_URL).hostname) &&
    !local.includes(window.location.hostname)
  ) {
    aviso.textContent =
      "O serviço de candidaturas está temporariamente indisponível.";

    return null;
  }

  return sessao.token;
}

// Trata os erros de autenticação e autorização devolvidos pela API
function verificarSessao(resposta, token, aviso) {
  // Token inválido ou sessão expirada
  if (resposta.status === 401) {
    if (lerSessao()?.token === token) {
      localStorage.removeItem("auth");
    }

    aviso.innerHTML = `
      <p role="alert">
        A sessão expirou.
        <a href="/login">Voltar a entrar</a>
      </p>
    `;

    return false;
  }

  // Utilizador sem permissão para executar a ação
  if (resposta.status === 403) {
    aviso.textContent = "Não tens permissão para esta ação.";
    return false;
  }

  return true;
}

// Identifica o motivo de um erro devolvido pela API de candidaturas
async function obterErroCandidatura(resposta) {
  // Tenta ler a resposta em formato JSON
  const dados = await resposta.json().catch(() => null);

  // Obtém a mensagem devolvida pelo Laravel
  const mensagemOriginal =
    dados?.errors?.message ??
    dados?.errors?.error ??
    dados?.message ??
    "";

  const mensagem = String(mensagemOriginal).toLowerCase();

  switch (resposta.status) {
    case 400:
      return "Não foi possível processar o pedido. Verifica os dados introduzidos.";

    case 401:
      return "A tua sessão expirou. Inicia sessão novamente.";

    case 403:
      return "Não tens permissão para realizar esta ação.";

    case 404:
      return "A informação solicitada não foi encontrada.";

    case 409:
    case 422:
      // Verifica se o utilizador atingiu o limite de candidaturas
      if (
        mensagem.includes("limite") &&
        mensagem.includes("candidatura")
      ) {
        return "Já atingiste o limite de 3 candidaturas ativas. Podes criar outra quando uma delas for concluída.";
      }

      // Verifica se o animal já foi adotado
      if (
        mensagem.includes("adopted") ||
        mensagem.includes("adotado")
      ) {
        return "Este animal já encontrou um novo lar. Consulta outros animais disponíveis para adoção.";
      }

      // Verifica se o animal está indisponível
      if (
        mensagem.includes("unavailable") ||
        mensagem.includes("indisponível") ||
        mensagem.includes("não está disponível")
      ) {
        return "Este animal encontra-se temporariamente indisponível para adoção.";
      }

      // Preparação para a futura validação de candidaturas duplicadas
      if (
        mensagem.includes("duplicada") ||
        mensagem.includes("já tens uma candidatura") ||
        mensagem.includes("já existe uma candidatura")
      ) {
        return "Já tens uma candidatura ativa para este animal. Consulta as tuas candidaturas para acompanhar o seu estado.";
      }

      // Preparação para a futura validação da aptidão na API
      if (
        mensagem.includes("aptidão") ||
        mensagem.includes("quiz") ||
        mensagem.includes("pré-avaliação")
      ) {
        return "Precisas de uma pré-avaliação válida para submeter uma candidatura.";
      }

      // Verifica erros de validação do identificador do animal
      if (dados?.errors?.animal_id) {
        return "O animal selecionado não foi encontrado. Escolhe outro animal.";
      }

      return "Não foi possível validar os dados da candidatura. Verifica as informações introduzidas.";

    case 429:
      return "Efetuaste demasiadas tentativas. Aguarda alguns instantes e tenta novamente.";

    default:
      if (resposta.status >= 500) {
        return "O serviço está temporariamente indisponível. Tenta novamente mais tarde.";
      }

      return "Ocorreu um erro inesperado. Tenta novamente.";
  }
}

// Apresenta uma mensagem de erro de forma acessível
function mostrarErroCandidatura(elemento, mensagem) {
  elemento.hidden = false;

  const aviso = document.createElement("p");

  aviso.setAttribute("role", "alert");
  aviso.textContent = mensagem;

  elemento.replaceChildren(aviso);
}