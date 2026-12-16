// Estes ficheiros estáticos não têm acesso direto a import.meta.env do Vite.
const API_URL = "http://127.0.0.1:8000/api";

function lerSessao() {
  try {
    return JSON.parse(localStorage.getItem("auth"));
  } catch {
    return null;
  }
}

function tokenAdotante(aviso) {
  const sessao = lerSessao();
  if (typeof sessao?.token !== "string" || !sessao.token.trim()) {
    aviso.innerHTML = '<p role="alert">Inicia sessão para aceder às candidaturas. <a href="/login">Entrar</a></p>';
    return null;
  }
  if (sessao.role !== "adopter") {
    aviso.textContent = "Esta área é exclusiva para adotantes.";
    return null;
  }

  // Não enviar a sessão do site publicado para o computador do visitante.
  const local = ["localhost", "127.0.0.1", "[::1]"];
  if (local.includes(new URL(API_URL).hostname) && !local.includes(location.hostname)) {
    aviso.textContent = "A API de candidaturas ainda não está disponível neste site.";
    return null;
  }
  return sessao.token;
}

function verificarSessao(resposta, token, aviso) {
  if (resposta.status === 401) {
    if (lerSessao()?.token === token) localStorage.removeItem("auth");
    aviso.innerHTML = '<p role="alert">A sessão expirou. <a href="/login">Voltar a entrar</a></p>';
    return false;
  }
  if (resposta.status === 403) {
    aviso.textContent = "Não tens permissão para esta ação.";
    return false;
  }
  return true;
}
