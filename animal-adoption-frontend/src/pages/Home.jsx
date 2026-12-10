import { useState } from "react";
import { Link } from "react-router-dom";

const HISTORIAS = [
  {
    titulo: "Família Sousa & Bolt",
    texto: "Encontraram o companheiro ideal para os passeios diários.",
    classeAvatar: "avatar-mint",
    tipo: "cao1"
  },
  {
    titulo: "Inês & Mia",
    texto: "A adaptação em casa foi tranquila e cheia de carinho desde o primeiro dia.",
    classeAvatar: "avatar-peach",
    tipo: "gato"
  },
  {
    titulo: "Tiago & Thor",
    texto: "Um amigo fiel que trouxe nova energia à rotina da família.",
    classeAvatar: "avatar-lavender",
    tipo: "cao2"
  }
];

function Home() {
  const [slideAtivo, setSlideAtivo] = useState(0);

  return (
    <>
      <a className="skip-link" href="#conteudo">
        Saltar para o conteúdo
      </a>

      <main id="conteudo">
        {/* HERO + MÉTRICAS */}
        <section className="hero container" aria-labelledby="hero-title">
          <div className="hero-grid">
            <div className="hero-copy">
              <h1 id="hero-title">Dá um lar a quem precisa</h1>
              <p className="hero-lead">Adota, não compres. Conhece os nossos animais no Novo Lar.</p>
              <div className="hero-cta">
                <Link className="btn btn-solid btn-hero-main" to="/animais">
                  Ver animais
                </Link>
                <Link className="btn btn-outline btn-hero-quiz" to="/quiz">
                  Fazer o quiz
                </Link>
              </div>
            </div>

            <div className="hero-illustration" role="img" aria-label="Ilustração de um gato laranja do abrigo Novo Lar">
              <svg viewBox="0 0 220 150" width="180" height="124" aria-hidden="true">
                <polygon points="62,55 76,12 100,45" fill="#e69d5a" />
                <polygon points="158,55 144,12 120,45" fill="#e69d5a" />
                <ellipse cx="110" cy="84" rx="52" ry="44" fill="#e69d5a" />
                <circle cx="91" cy="76" r="4.5" fill="#18181b" />
                <circle cx="129" cy="76" r="4.5" fill="#18181b" />
                <polygon points="110,87 104,94 116,94" fill="#c96f5b" />
                <path d="M101 101 Q110 107 119 101" stroke="#18181b" strokeWidth="2.5" fill="none" />
                <line x1="46" y1="84" x2="76" y2="87" stroke="#18181b" strokeWidth="2" />
                <line x1="46" y1="94" x2="76" y2="93" stroke="#18181b" strokeWidth="2" />
                <line x1="144" y1="87" x2="174" y2="84" stroke="#18181b" strokeWidth="2" />
                <line x1="144" y1="93" x2="174" y2="94" stroke="#18181b" strokeWidth="2" />
              </svg>
            </div>
          </div>

          <dl className="stats-grid" aria-label="Indicadores do abrigo Novo Lar">
            <div className="stat-card">
              <dd>+500</dd>
              <dt>
                <span className="label-mobile">adotados</span>
                <span className="label-desktop">animais adotados</span>
              </dt>
            </div>
            <div className="stat-card">
              <dd>+10</dd>
              <dt>
                <span className="label-mobile">anos</span>
                <span className="label-desktop">anos de atividade</span>
              </dt>
            </div>
            <div className="stat-card">
              <dd>+300</dd>
              <dt>
                <span className="label-mobile">voluntários</span>
                <span className="label-desktop">voluntários</span>
              </dt>
            </div>
          </dl>
        </section>

        {/* HISTÓRIAS DE ADOÇÃO (VÍDEO + WEBVTT) */}
        <section className="container section-space video-section" aria-labelledby="video-title">
          <h2 id="video-title" className="section-heading">
            Histórias de adoção (vídeo)
          </h2>

          <div className="video-layout">
            <div className="video-wrapper">
              <video controls preload="metadata">
                <source src="/media/historia-adocao.mp4" type="video/mp4" />
                <track
                  kind="captions"
                  src="/media/historia-adocao.vtt"
                  srcLang="pt"
                  label="Português"
                  default
                />
                O teu navegador não suporta a reprodução de vídeo HTML5.
              </video>
            </div>

            <aside className="video-notes" aria-labelledby="testemunho-video-title">
              <h3 id="testemunho-video-title">Testemunho de um adotante</h3>
              <p>
                Acompanha a adaptação do Bolt na sua nova família após a adoção responsável no abrigo Novo Lar.
              </p>
              <ul className="video-meta">
                <li>Legendas sincronizadas (WebVTT)</li>
                <li>Controlos acessíveis por teclado</li>
              </ul>
            </aside>
          </div>
        </section>

        {/* FAIXA DO QUIZ */}
        <section id="quiz" className="container section-space" aria-labelledby="quiz-title-desktop">
          <div className="quiz-banner">
            <div>
              <h2 id="quiz-title-desktop" className="quiz-title-desktop">
                Quiz de pré-avaliação: estás pronto para adotar?
              </h2>
              <p className="quiz-title-mobile" aria-hidden="true">
                Quiz: estás pronto?
              </p>
              <p className="quiz-subtitle">5 perguntas · resultado imediato</p>
            </div>

            <Link className="btn btn-solid" id="btn-quiz" to="/quiz">
              <span className="label-mobile">Iniciar</span>
              <span className="label-desktop">Começar</span>
            </Link>
          </div>
        </section>

        {/* HISTÓRIAS DE SUCESSO */}
        <section id="testemunhos" className="container section-space" aria-labelledby="stories-title">
          <h2 id="stories-title" className="section-heading">
            Histórias de sucesso
          </h2>

          <div className="stories-grid" id="stories-list">
            {HISTORIAS.map((item, idx) => (
              <article
                key={item.titulo}
                className={`story-card ${slideAtivo === idx ? "is-active" : ""}`}
              >
                <div className={`story-avatar ${item.classeAvatar}`} aria-hidden="true">
                  {item.tipo === "cao1" && (
                    <svg viewBox="0 0 64 64" width="44" height="44">
                      <circle cx="16" cy="28" r="8" fill="#8c583a" />
                      <circle cx="48" cy="28" r="8" fill="#8c583a" />
                      <circle cx="32" cy="34" r="16" fill="#b3754e" />
                      <circle cx="26" cy="31" r="2.2" fill="#18181b" />
                      <circle cx="38" cy="31" r="2.2" fill="#18181b" />
                      <ellipse cx="32" cy="38" rx="5" ry="4" fill="#f3e6d8" />
                      <circle cx="32" cy="36" r="2" fill="#18181b" />
                    </svg>
                  )}
                  {item.tipo === "gato" && (
                    <svg viewBox="0 0 64 64" width="44" height="44">
                      <polygon points="18,26 22,12 30,22" fill="#e69d5a" />
                      <polygon points="46,26 42,12 34,22" fill="#e69d5a" />
                      <circle cx="32" cy="35" r="15" fill="#e69d5a" />
                      <circle cx="26" cy="32" r="2.2" fill="#18181b" />
                      <circle cx="38" cy="32" r="2.2" fill="#18181b" />
                      <polygon points="32,36 29,40 35,40" fill="#c96f5b" />
                    </svg>
                  )}
                  {item.tipo === "cao2" && (
                    <svg viewBox="0 0 64 64" width="44" height="44">
                      <circle cx="16" cy="28" r="8" fill="#7c828d" />
                      <circle cx="48" cy="28" r="8" fill="#7c828d" />
                      <circle cx="32" cy="34" r="16" fill="#9ca3af" />
                      <circle cx="26" cy="31" r="2.2" fill="#18181b" />
                      <circle cx="38" cy="31" r="2.2" fill="#18181b" />
                      <ellipse cx="32" cy="38" rx="5" ry="4" fill="#e5e7eb" />
                      <circle cx="32" cy="36" r="2" fill="#18181b" />
                    </svg>
                  )}
                </div>
                <div className="story-body">
                  <h3>{item.titulo}</h3>
                  <p>{item.texto}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="story-dots" role="tablist" aria-label="Selecionar história de sucesso">
            {HISTORIAS.map((item, idx) => (
              <button
                key={item.titulo}
                type="button"
                className={`dot ${slideAtivo === idx ? "is-active" : ""}`}
                aria-label={`História ${idx + 1}`}
                aria-selected={slideAtivo === idx}
                onClick={() => setSlideAtivo(idx)}
              />
            ))}
          </div>
        </section>
      </main>

      {/* RODAPÉ */}
      <footer id="contactos" className="site-footer">
        <div className="container footer-grid">
          <div className="footer-mobile-summary">
            <h2>Novo Lar · Morada &amp; Horário</h2>
            <p>Rua exemplo, Lisboa · Ter–Dom · 10h–18h</p>
            <p>
              <a href="mailto:geral@novolar.pt">geral@novolar.pt</a>
            </p>
            <p>
              <a href="/landing/index.html" target="_blank" rel="noopener noreferrer">
                Página de apresentação
              </a>
            </p>
          </div>

          <div className="footer-col">
            <h2>Morada</h2>
            <p>Rua exemplo, Lisboa</p>
          </div>
          <div className="footer-col">
            <h2>Horário</h2>
            <p>Ter–Dom · 10h–18h</p>
          </div>
          <div className="footer-col">
            <h2>Contactos</h2>
            <p>
              <a href="mailto:geral@novolar.pt">geral@novolar.pt</a>
            </p>
            <p>
              <a href="/landing/index.html" target="_blank" rel="noopener noreferrer">
                Página de apresentação
              </a>
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}

export default Home;