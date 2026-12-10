import { useState } from "react";
import { Link } from "react-router-dom";

const IMAGEM_INICIO = "/img/inicio.jpg";

const HISTORIAS = [
  {
    titulo: "Bolt",
    texto: "Encontrou uma rotina tranquila com passeios diários e muito carinho.",
    tipo: "cao1",
    imagem: "/img/Beagle.jpg",
  },
  {
    titulo: "Mia",
    texto: "Adaptou-se logo nos primeiros dias e tornou-se a companhia inseparável da casa.",
    tipo: "gato",
    imagem: "/img/British Shorthair.jpg",
  },
  {
    titulo: "Thor",
    texto: "Ganhou confiança passo a passo e agora faz parte de todas as viagens em família.",
    tipo: "cao2",
    imagem: "/img/German Shepherd.jpg",
  },
];

function Home() {
  const [slideAtivo, setSlideAtivo] = useState(0);

  const anterior = () => {
    setSlideAtivo((atual) => (atual === 0 ? HISTORIAS.length - 1 : atual - 1));
  };

  const seguinte = () => {
    setSlideAtivo((atual) => (atual === HISTORIAS.length - 1 ? 0 : atual + 1));
  };

  return (
    <main id="conteudo" className="home-page">
      <section className="hero container">
        <div className="hero-content">
          <h1>Dá um lar a quem precisa</h1>
          <p className="hero-subtitle">
            Adota, não compres. Conhece os nossos animais no Novo Lar.
          </p>
          <div className="hero-actions">
            <Link to="/animals" className="btn btn-primary">
              Ver animais
            </Link>
            <Link to="/my-applications" className="btn btn-secondary">
              As minhas candidaturas
            </Link>
          </div>
        </div>

        <div className="hero-media">
          <img
            src={IMAGEM_INICIO}
            alt="Imagem inicial da plataforma de adoção Novo Lar"
            style={{
              width: "100%",
              maxHeight: "320px",
              objectFit: "cover",
              objectPosition: "center 20%",
              borderRadius: "12px",
              display: "block",
            }}
          />
        </div>
      </section>

      <section className="stats container" aria-label="Estatísticas do abrigo">
        <div className="stat-card">
          <strong>+500</strong>
          <span>animais adotados</span>
        </div>
        <div className="stat-card">
          <strong>+10</strong>
          <span>anos de atividade</span>
        </div>
        <div className="stat-card">
          <strong>+300</strong>
          <span>voluntários</span>
        </div>
      </section>
      
      <section aria-labelledby="titulo-video-testemunho">
  <h2 id="titulo-video-testemunho">Histórias de adoção (vídeo)</h2>
  <video controls preload="metadata" style={{ width: '100%', maxWidth: '560px', borderRadius: '12px' }}>
    <source src="/media/testemunho-max.mp4" type="video/mp4" />
    <track
      kind="captions"
      src="/media/testemunho-max.vtt"
      srcLang="pt"
      label="Português"
      default
    />
    O seu navegador não suporta a reprodução de vídeo.
  </video>
</section>

      <section className="stories container" aria-labelledby="titulo-historias">
        <div className="stories-header">
          <h2 id="titulo-historias">Histórias de sucesso</h2>
          <div className="carousel-controls">
            <button
              type="button"
              onClick={anterior}
              aria-label="História anterior"
              className="btn btn-outline"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={seguinte}
              aria-label="Próxima história"
              className="btn btn-outline"
            >
              ›
            </button>
          </div>
        </div>

        <div className="stories-grid">
          {HISTORIAS.map((historia, indice) => {
            const eGermanShepherd = historia.tipo === "cao2";
            const ativa = indice === slideAtivo;

            return (
              <article
                key={historia.titulo}
                className={`story-card ${ativa ? "is-active" : ""}`}
              >
                <div className="story-media">
                  <img
                    src={historia.imagem}
                    alt={historia.titulo}
                    className={eGermanShepherd ? "foto-topo-cima" : undefined}
                  />
                </div>
                <h3 style={{ textAlign: "center", width: "100%" }}>{historia.titulo}</h3>
                <p>{historia.texto}</p>
              </article>
            );
          })}
        </div>
      </section>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <h3>Morada</h3>
            <p>Rua exemplo, Lisboa</p>
          </div>
          <div>
            <h3>Horário</h3>
            <p>Ter–Dom · 10h–18h</p>
          </div>
          <div>
            <h3>Contactos</h3>
            <p>geral@novolar.pt</p>
          </div>
        </div>
      </footer>

      
    </main>
  );
}

export default Home;