const botaoMenu = document.querySelector(".menu-toggle");
const menu = document.querySelector(".header-menu");

function mostrarMenu(aberto) {
  botaoMenu.setAttribute("aria-expanded", String(aberto));
  menu.classList.toggle("is-open", aberto);
}

botaoMenu.addEventListener("click", () => {
  mostrarMenu(botaoMenu.getAttribute("aria-expanded") !== "true");
});

document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape" && menu.classList.contains("is-open")) {
    mostrarMenu(false);
    botaoMenu.focus();
  }
});
