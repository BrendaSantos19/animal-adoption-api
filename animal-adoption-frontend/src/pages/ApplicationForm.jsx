import { useEffect, useState } from 'react';

import {
  Link,
  useOutletContext,
  useParams,
} from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

import {
  ApiError,
  getAnimal,
  getMyApplications,
  createApplication,
  getProfile,
} from '../services/api';

import {
  obterTituloAnimal,
  obterImagemAnimal,
  traduzirRaca,
  traduzirEspecie,
  traduzirPorte,
  formatarIdade,
} from '../utils/animalUtils';

import '../css/application-form.css';

const LIMITE_CANDIDATURAS = 3;

// Formata as datas da pré-avaliação
function formatarDataQuiz(data) {
  if (!data) {
    return 'Data indisponível';
  }

  return new Date(data).toLocaleDateString('pt-PT');
}

// Formata a data e hora da próxima tentativa
function formatarTentativaQuiz(data) {
  if (!data) {
    return 'Data indisponível';
  }

  return new Date(data).toLocaleString('pt-PT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// O identificador permite reiniciar o formulário
// quando o utilizador escolhe outro animal.
function ApplicationForm() {
  const { id } = useParams();

  if (
    !/^[1-9]\d*$/.test(id ?? '') ||
    !Number.isSafeInteger(Number(id))
  ) {
    return (
      <section className="adoption-page">

        <h1>Animal inválido</h1>

        <p>
          Seleciona um animal disponível para adoção.
        </p>

        <Link
          to="/animals"
          className="btn btn-solid"
        >
          Ver animais
        </Link>

      </section>
    );
  }

  return (
    <ApplicationFormContent
      key={id}
      animalId={Number(id)}
    />
  );
}

function ApplicationFormContent({ animalId }) {
  const { sessao, limparSessao } = useAuth();

  // Dados já validados pela ProtectedRoute
  const { perfil } = useOutletContext();

  const token = sessao?.token;

  // Dados do animal e da consulta
  const [animal, setAnimal] = useState(null);

  const [loading, setLoading] = useState(true);

  const [erroConsulta, setErroConsulta] = useState('');

  const [bloqueio, setBloqueio] = useState(null);

  const [tentativa, setTentativa] = useState(0);

  const [erroImagem, setErroImagem] = useState(false);

  // Dados do formulário
  const [nome, setNome] = useState(perfil?.name ?? '');

  const [telefone, setTelefone] = useState(
    String(perfil?.phone ?? '')
  );

  const [motivo, setMotivo] = useState('');

  const [aceitouTermos, setAceitouTermos] = useState(false);

  // Estado da submissão
  const [enviando, setEnviando] = useState(false);

  const [erro, setErro] = useState('');

  const [sucesso, setSucesso] = useState(false);

  // Dados da pré-avaliação recebidos através da API
  const [quiz, setQuiz] = useState(
    perfil?.quiz ?? null
  );

  // Estado da consulta da pré-avaliação
  const [consultandoQuiz, setConsultandoQuiz] =
    useState(false);

  // Mensagem de erro da consulta
  const [erroQuiz, setErroQuiz] = useState('');

  // Permite repetir a consulta manualmente
  const [tentativaQuiz, setTentativaQuiz] = useState(0);

  // Confirma se a API reconhece uma aprovação válida
  const aptidao =
    quiz?.status === 'valid' &&
    quiz?.approved === true &&
    !consultandoQuiz &&
    !erroQuiz;

  // Atualiza os dados do quiz quando o utilizador
  // regressa à página ou solicita uma nova consulta
  useEffect(() => {
    if (!token) {
      return;
    }

    let ativo = true;
    let pedidoAtual = 0;

    async function atualizarAptidao() {
      const pedido = ++pedidoAtual;

      setConsultandoQuiz(true);
      setErroQuiz('');

      try {
        const perfilAtualizado = await getProfile(token);

        if (!ativo || pedido !== pedidoAtual) {
          return;
        }

        if (!perfilAtualizado?.quiz) {
          throw new Error(
            'Dados da pré-avaliação indisponíveis.'
          );
        }

        setQuiz(perfilAtualizado.quiz);

      } catch (error) {
        if (!ativo || pedido !== pedidoAtual) {
          return;
        }

        if (
          error instanceof ApiError &&
          error.status === 401
        ) {
          limparSessao(token);
          return;
        }

        setQuiz(null);

        setErroQuiz(
          'Não foi possível consultar a tua pré-avaliação.'
        );

      } finally {
        if (ativo && pedido === pedidoAtual) {
          setConsultandoQuiz(false);
        }
      }
    }

    // Consultar novamente se não existirem dados
    // ou se o utilizador solicitar uma nova tentativa
    if (!perfil?.quiz || tentativaQuiz > 0) {
      atualizarAptidao();
    }

    // Atualizar quando regressar do separador do quiz
    window.addEventListener('focus', atualizarAptidao);
    window.addEventListener('pageshow', atualizarAptidao);

    // Remover os eventos quando sair da página
    return () => {
      ativo = false;

      window.removeEventListener(
        'focus',
        atualizarAptidao
      );

      window.removeEventListener(
        'pageshow',
        atualizarAptidao
      );
    };

  }, [
    token,
    limparSessao,
    tentativaQuiz,
    perfil?.quiz,
  ]);

  // Consulta o animal e as candidaturas do adotante
  useEffect(() => {
    if (!token) {
      return;
    }

    let ativo = true;

    async function carregarDados() {
      setLoading(true);
      setErroConsulta('');
      setBloqueio(null);

      try {
        const [respostaAnimal, candidaturas] =
          await Promise.all([
            getAnimal(animalId),
            getMyApplications(token),
          ]);

        if (!ativo) {
          return;
        }

        const animalSelecionado =
          respostaAnimal.data ?? respostaAnimal;

        // Verifica a disponibilidade do animal
        if (
          !animalSelecionado?.id ||
          animalSelecionado.status !== 'available'
        ) {
          setErroConsulta(
            'Este animal não está disponível para adoção.'
          );

          return;
        }

        setAnimal(animalSelecionado);

        // Identifica as candidaturas ativas
        const ativas = candidaturas.filter(
          (item) =>
            item.status === 'submitted' ||
            item.status === 'under-review'
        );

        // Verifica se já existe uma candidatura ao animal
        const duplicada = ativas.some(
          (item) =>
            Number(item.animal_id) === animalId
        );

        // Impede uma segunda candidatura ativa ao mesmo animal
        if (duplicada) {
          setBloqueio({
            tipo: 'duplicada',
            titulo: 'Candidatura já existente',
            mensagem:
              'Já tens uma candidatura ativa para este animal.',
            orientacao:
              'Podes acompanhar o progresso do teu pedido na área das candidaturas.',
          });

          return;
        }

        // Impede novas candidaturas quando o limite é atingido
        if (ativas.length >= LIMITE_CANDIDATURAS) {
          setBloqueio({
            tipo: 'limite',
            titulo: 'Limite de candidaturas atingido',
            mensagem:
              'Já tens 3 candidaturas ativas.',
            orientacao:
              'Podes apresentar uma nova candidatura quando uma das atuais for concluída.',
          });
        }
      } catch (error) {
        if (!ativo) {
          return;
        }

        if (
          error instanceof ApiError &&
          error.status === 401
        ) {
          limparSessao(token);

          return;
        }

        if (
          error instanceof ApiError &&
          error.status === 404
        ) {
          setErroConsulta(
            'Este animal não foi encontrado ou já não está disponível.'
          );

          return;
        }

        setErroConsulta(
          error instanceof ApiError
            ? error.message
            : 'Não foi possível carregar os dados da candidatura.'
        );
      } finally {
        if (ativo) {
          setLoading(false);
        }
      }
    }

    carregarDados();

    return () => {
      ativo = false;
    };
  }, [animalId, token, tentativa, limparSessao]);

  // Validação e submissão do formulário
  async function handleSubmit(event) {
    event.preventDefault();

    if (enviando || sucesso || bloqueio || !animal) {
      return;
    }

    setErro('');

    // Impedir a submissão sem pré-avaliação válida
    if (!aptidao) {
      setErro(
        'Precisas de uma pré-avaliação válida para te candidatares.'
      );

      return;
    }

    // Verifica os campos obrigatórios
    if (
      !nome.trim() ||
      !telefone.trim() ||
      !motivo.trim()
    ) {
      setErro(
        'Preenche todos os campos obrigatórios.'
      );

      return;
    }

    // Validação do número de telefone
    if (!/^\d{9}$/.test(telefone.trim())) {
      setErro(
        'O número de telefone deve conter 9 dígitos.'
      );

      return;
    }

    // Validação dos termos
    if (!aceitouTermos) {
      setErro(
        'Para submeteres a candidatura, precisas de aceitar os termos.'
      );

      return;
    }

    setEnviando(true);

    try {
      await createApplication(token, {
        animalId,
        nome,
        telefone,
        motivo,
      });

      setSucesso(true);
    } catch (error) {
      // Sessão inválida ou expirada
      if (
        error instanceof ApiError &&
        error.status === 401
      ) {
        limparSessao(token);

        return;
      }

      // Atualizar a pré-avaliação caso a API
      // rejeite a submissão por uma regra de validação
      if (
        error instanceof ApiError &&
        error.status === 422
      ) {
        setTentativaQuiz((anterior) => anterior + 1);
      }

      setErro(
        error instanceof ApiError
          ? error.message
          : 'Não foi possível confirmar a candidatura. Consulta as tuas candidaturas antes de tentares novamente.'
      );

    } finally {
      setEnviando(false);
    }
  }

  // Estado de carregamento
  if (loading) {
    return (
      <section className="adoption-page">

        <h1>Candidatura à adoção</h1>

        <p role="status">
          A preparar a tua candidatura...
        </p>

      </section>
    );
  }

  // Erro durante a consulta
  if (erroConsulta || !animal) {
    return (
      <section className="adoption-page">

        <div className="adoption-message-card">

          <h1>Não foi possível iniciar a candidatura</h1>

          <p role="alert">
            {erroConsulta || 'Animal não encontrado.'}
          </p>

          <div className="adoption-actions">

            <button
              type="button"
              className="btn btn-solid"
              onClick={() => {
                setLoading(true);
                setTentativa((valor) => valor + 1);
              }}
            >
              Tentar novamente
            </button>

            <Link
              to="/animals"
              className="btn btn-outline"
            >
              Ver animais
            </Link>

          </div>

        </div>

      </section>
    );
  }

  // Confirmação da candidatura
  if (sucesso) {
    return (
      <section className="adoption-page">

        <div
          className="adoption-message-card"
          role="status"
        >

          <div
            className="adoption-success-icon"
            aria-hidden="true"
          >
            ✓
          </div>

          <h1>Candidatura submetida!</h1>

          <p>
            Recebemos o teu pedido de adoção com sucesso.
          </p>

          <p>
            Podes acompanhar o estado do teu pedido
            na área das candidaturas.
          </p>

          <Link
            to="/minhas-candidaturas"
            className="btn btn-solid"
          >
            Ver as minhas candidaturas
          </Link>

        </div>

      </section>
    );
  }

  const nomeAnimal = obterTituloAnimal(animal);

  const imagem = obterImagemAnimal(animal);

  const raca = traduzirRaca(animal.breed);

  const especie = traduzirEspecie(animal.species);

  const porte = traduzirPorte(animal.size);

  const idade = formatarIdade(animal.age);

  return (
    <section
      className="adoption-page"
      aria-labelledby="adoption-title"
    >

      {/* Cabeçalho */}
      <header className="adoption-heading">

        <h1 id="adoption-title">
          Candidatura à adoção
        </h1>

        <p>
          {bloqueio
            ? 'Consulta a situação da tua candidatura e os próximos passos.'
            : 'Preenche os dados para apresentar o teu pedido de adoção.'}
        </p>

      </header>

      <div className="adoption-layout">

        {/* Informação do animal */}
        <aside
          className="adoption-animal-card"
          aria-label="Animal selecionado"
        >

          <div className="adoption-animal-photo">

            {imagem && !erroImagem ? (
              <img
                src={imagem}
                alt={`Imagem ilustrativa de ${nomeAnimal}, ${raca}`}
                onError={() => setErroImagem(true)}
              />
            ) : (
              <span>Sem fotografia</span>
            )}

          </div>

          <div className="adoption-animal-info">

            <h2>{nomeAnimal}</h2>

            <p>{raca}</p>

            <p>
              {especie} · {idade}
            </p>

            <p className="adoption-animal-size">
              Porte {porte?.toLowerCase()}
            </p>

            <span className="adoption-available">
              Disponível
            </span>

          </div>

          <Link
            to={`/animals/${animal.id}`}
            className="adoption-animal-link"
          >
            Ver detalhes do animal
          </Link>

        </aside>

        {/* Área de candidatura */}
        <div className="adoption-form-card">

          {bloqueio ? (
            <div className="adoption-blocked">

              <div
                className={`adoption-blocked-icon ${bloqueio.tipo}`}
                aria-hidden="true"
              >
                {bloqueio.tipo === 'duplicada' ? '✓' : '!'}
              </div>

              <h2>{bloqueio.titulo}</h2>

              <p role="status">
                {bloqueio.mensagem}
              </p>

              <p>
                {bloqueio.orientacao}
              </p>

              <div className="adoption-actions">

                <Link
                  to="/minhas-candidaturas"
                  className="btn btn-solid"
                >
                  Ver as minhas candidaturas
                </Link>

                <Link
                  to="/animals"
                  className="btn btn-outline"
                >
                  Ver outros animais
                </Link>

              </div>

            </div>
          ) : (
            <>
              <h2>Os teus dados</h2>

              {/* Consulta da pré-avaliação */}
              {consultandoQuiz ? (
                <div
                  className="adoption-quiz-warning"
                  role="status"
                >
                  <strong>A consultar a pré-avaliação...</strong>

                  <p>Aguarda um momento.</p>
                </div>

              ) : erroQuiz ? (
                <div
                  className="adoption-quiz-warning"
                  role="alert"
                >
                  <strong>Não foi possível verificar a aptidão</strong>

                  <p>{erroQuiz}</p>

                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() =>
                      setTentativaQuiz((anterior) => anterior + 1)
                    }
                  >
                    Tentar novamente
                  </button>
                </div>

              ) : aptidao ? (
                <div
                  className="adoption-quiz-valid"
                  role="status"
                >
                  <strong>✓ Pré-avaliação válida</strong>

                  <p>
                    Obtiveste {quiz.score} de {quiz.total} pontos.
                  </p>

                  <p>
                    Válida até {formatarDataQuiz(quiz.valid_until)}.
                  </p>
                </div>

              ) : (
                <div
                  className="adoption-quiz-warning"
                  role="status"
                >

                  {/* Quiz ainda não realizado */}
                  {quiz?.status === 'not_completed' && (
                    <>
                      <strong>Pré-avaliação necessária</strong>

                      <p>
                        Antes de submeteres a candidatura,
                        precisas de concluir o quiz com aprovação.
                      </p>
                    </>
                  )}

                  {/* Quiz reprovado durante o período de espera */}
                  {quiz?.status === 'failed' &&
                    !quiz.can_take_quiz && (
                      <>
                        <strong>Pré-avaliação não aprovada</strong>

                        <p>
                          Obtiveste {quiz.score} de {quiz.total} pontos.
                        </p>

                        <p>
                          Poderás realizar uma nova pré-avaliação
                          a partir de{' '}
                          <strong>
                            {formatarTentativaQuiz(quiz.retry_at)}
                          </strong>.
                        </p>

                        <a
                          href="/landing/como-adotar.html"
                          className="btn btn-outline"
                        >
                          Consultar guia de adoção
                        </a>
                      </>
                    )}

                  {/* Período de espera terminado */}
                  {quiz?.status === 'failed' &&
                    quiz.can_take_quiz && (
                      <>
                        <strong>
                          Já podes repetir a pré-avaliação
                        </strong>

                        <p>
                          O período de espera terminou.
                          Realiza novamente o quiz para te candidatares.
                        </p>
                      </>
                    )}

                  {/* Aprovação expirada */}
                  {quiz?.status === 'expired' && (
                    <>
                      <strong>Pré-avaliação expirada</strong>

                      <p>
                        A tua aprovação terminou em{' '}
                        {formatarDataQuiz(quiz.valid_until)}.
                      </p>

                      <p>
                        Realiza novamente o quiz para renovares
                        a tua aptidão.
                      </p>
                    </>
                  )}

                  {/* Ligação ao quiz apenas quando permitido */}
                  {quiz?.can_take_quiz && (
                    <>
                      <a
                        href="/landing/quiz.html"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-outline"
                      >
                        {quiz.status === 'not_completed'
                          ? 'Realizar quiz'
                          : 'Repetir quiz'}
                      </a>

                      <p className="adoption-quiz-note">
                        O quiz abre num novo separador.
                        Quando terminares, regressa a esta página.
                      </p>
                    </>
                  )}

                </div>
              )}

              <form
                className="adoption-form"
                onSubmit={handleSubmit}
                noValidate
              >

                <div className="adoption-field">

                  <label htmlFor="application-name">
                    Nome completo
                  </label>

                  <input
                    id="application-name"
                    type="text"
                    autoComplete="name"
                    value={nome}
                    onChange={(event) =>
                      setNome(event.target.value)
                    }
                    required
                  />

                </div>

                <div className="adoption-field">

                  <label htmlFor="application-phone">
                    Telefone
                  </label>

                  <input
                    id="application-phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    placeholder="912345678"
                    value={telefone}
                    onChange={(event) =>
                      setTelefone(event.target.value)
                    }
                    required
                  />

                  <small>
                    Introduz um número com 9 dígitos.
                  </small>

                </div>

                <div className="adoption-field">

                  <label htmlFor="application-reason">
                    Porque queres adotar?
                  </label>

                  <textarea
                    id="application-reason"
                    rows={5}
                    placeholder="Conta-nos um pouco sobre a tua motivação..."
                    value={motivo}
                    onChange={(event) =>
                      setMotivo(event.target.value)
                    }
                    required
                  />

                </div>

                <label className="adoption-terms">

                  <input
                    type="checkbox"
                    checked={aceitouTermos}
                    onChange={(event) =>
                      setAceitouTermos(event.target.checked)
                    }
                    required
                  />

                  <span>
                    Aceito os termos e condições
                    de adoção responsável.
                  </span>

                </label>

                {erro && (
                  <p
                    className="adoption-error"
                    role="alert"
                  >
                    {erro}
                  </p>
                )}

                <div className="adoption-actions">

                  <button
                    type="submit"
                    className="btn btn-solid"
                    disabled={!aptidao || enviando}
                  >
                    {enviando
                      ? 'A submeter...'
                      : 'Submeter candidatura'}
                  </button>

                  <Link
                    to={`/animals/${animal.id}`}
                    className="btn btn-outline"
                  >
                    Cancelar
                  </Link>

                </div>

              </form>
            </>
          )}

        </div>

      </div>

    </section>
  );
}

export default ApplicationForm;