// Gestão da sessão nas páginas HTML estáticas.

// Permite consultar os dados de autenticação
// guardados pela aplicação React.

// A validação da sessão e das permissões
// é realizada pela API Laravel.

function lerSessao() {
  try {
    return JSON.parse(
      localStorage.getItem("auth")
    );
  } catch {
    return null;
  }
}