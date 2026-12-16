/* Endereço da aplicação React (SPA).
   Em desenvolvimento: http://localhost:5173
   Depois do deploy, troca só esta linha pelo URL publicado */
const APP_URL = "http://localhost:5173";

document.querySelectorAll("[data-app]").forEach((link) => {
  link.href = APP_URL + link.dataset.app;
});