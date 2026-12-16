const historias = document.querySelectorAll(".story-card");
const [anterior, seguinte] = document.querySelectorAll(".carousel-controls button");
let atual = 0;

function mostrarHistoria(indice) {
  atual = (indice + historias.length) % historias.length;
  historias.forEach((cartao, posicao) => {
    cartao.classList.toggle("is-active", posicao === atual);
  });
}

anterior.addEventListener("click", () => mostrarHistoria(atual - 1));
seguinte.addEventListener("click", () => mostrarHistoria(atual + 1));
mostrarHistoria(0);
