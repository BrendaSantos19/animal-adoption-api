// MENU DE NAVEGAÇÃO MOBILE
const menuBtn = document.querySelector(".menu-toggle");
const menuBox = document.querySelector(".header-menu");

if (menuBtn && menuBox) {
  menuBtn.addEventListener("click", () => {
    const aberto = menuBtn.getAttribute("aria-expanded") === "true";

    menuBtn.setAttribute("aria-expanded", String(!aberto));
    menuBox.classList.toggle("is-open", !aberto);
  });
}

// ELEMENTOS DO QUIZ
const form = document.getElementById("quiz-form"); 
const resultadoBox = document.getElementById("resultado-quiz");
const btnLimpar = document.getElementById("btn-limpar-quiz");

// Validade do quiz em milissegundos (180 dias)
const SEIS_MESES_MS = 180 * 24 * 60 * 60 * 1000;

// SUBMISSÃO DO QUIZ
form.addEventListener("submit", (evento) => { 
  evento.preventDefault(); 

  const respostas = [];

  // Verificar se todas as perguntas foram respondidas
  for (let i = 1; i <= 5; i++) {
    const selecionada = form.querySelector(
      `input[name="p${i}"]:checked`
    );

    if (!selecionada) {
      resultadoBox.hidden = false;

      resultadoBox.innerHTML = `
        <p role="alert">
          Por favor, responde a todas as 5 perguntas
          antes de ver o resultado.
        </p>
      `;

      resultadoBox.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
      });

      return;
    }

    respostas.push(Number(selecionada.value));
  }

  // Calcular a pontuação final
  const pontuacao = respostas.reduce( 
    (soma, valor) => soma + valor,
    0
  );

  // O utilizador precisa de pelo menos 4 pontos
  const apto = pontuacao >= 4;

  // Calcular a data de validade
  const agora = Date.now();
  const validoAte = agora + SEIS_MESES_MS;

  // Guardar o resultado no navegador
  localStorage.setItem(
    "quizPreAvaliacao",
    JSON.stringify({
      apto,
      pontuacao,
      total: 5,
      concluidoEm: agora,
      validoAte
    })
  );

  // Apresentar o resultado
  resultadoBox.hidden = false;

  if (apto) {
    const dataValidade = new Date(validoAte)
      .toLocaleDateString("pt-PT");

    resultadoBox.innerHTML = `
      <h2>Resultado: Apto para adotar (${pontuacao}/5)</h2>

      <p>
        A tua pré-avaliação está concluída e é válida
        durante 6 meses (até ${dataValidade}).
      </p>

      <div class="hero-cta" style="margin-top: 1rem;">
        <a class="btn btn-solid" href="animais.html">
          Escolher animal
        </a>

        <a class="btn btn-outline" href="candidatura.html">
          Ir para candidatura
        </a>
      </div>
    `;
  } else {
    resultadoBox.innerHTML = `
      <h2>
        Resultado: Ainda não estás totalmente
        preparado(a) (${pontuacao}/5)
      </h2>

      <p>
        Recomendamos rever as condições de tempo,
        habitação ou compromisso antes de submeter
        uma candidatura.
      </p>

      <div class="hero-cta" style="margin-top: 1rem;">
        <a class="btn btn-outline" href="como-adotar.html">
          Ler guia de adoção
        </a>
      </div>
    `;
  }
});

// LIMPAR RESULTADO DO QUIZ
btnLimpar.addEventListener("click", () => {
  resultadoBox.hidden = true;
  resultadoBox.innerHTML = "";
});