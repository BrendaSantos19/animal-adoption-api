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