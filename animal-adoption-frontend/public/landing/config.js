// Configuração da API para as páginas HTML estáticas do Novo Lar.

// Endereço da API local
const LOCAL_API_URL = "http://127.0.0.1:8000/api";

// Endereço da API alojada no Alwaysdata
const PRODUCTION_API_URL = "https://novolar-api.alwaysdata.net/api";

// Identifica se a página está a ser executada no servidor
// de desenvolvimento local do Vite.
const ambienteDesenvolvimento =
  ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname) &&
  window.location.port === "5173";

// Seleciona o endereço da API de acordo com o ambiente
const API_URL = ambienteDesenvolvimento
  ? LOCAL_API_URL
  : PRODUCTION_API_URL;