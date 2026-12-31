import { Link } from 'react-router-dom';

// Formatar as datas da pré-avaliação
function formatarData(data, mostrarHora = false) {
  if (!data) {
    return 'Não disponível';
  }

  const dataConvertida = new Date(data);

  if (Number.isNaN(dataConvertida.getTime())) {
    return 'Não disponível';
  }

  if (mostrarHora) {
    return dataConvertida.toLocaleString('pt-PT', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  return dataConvertida.toLocaleDateString('pt-PT');
}

// Definir a apresentação de cada estado do quiz
function obterEstadoQuiz(quiz) {
  switch (quiz.status) {

    case 'valid':
      return {
        tipo: 'valid',
        simbolo: '✓',
        titulo: 'Aptidão válida',
        mensagem:
          'A tua pré-avaliação está aprovada. Podes apresentar candidaturas para adoção.',
        botao: 'Ver animais disponíveis',
        destino: '/animals',
        interno: true,
      };

    case 'failed':

      // Período de espera terminado
      if (quiz.can_take_quiz) {
        return {
          tipo: 'warning',
          simbolo: '!',
          titulo: 'Podes repetir o quiz',
          mensagem:
            'O período de espera terminou. Já podes realizar uma nova pré-avaliação.',
          botao: 'Repetir quiz',
          destino: '/landing/quiz.html',
          interno: false,
        };
      }

      // Ainda dentro do período de espera
      return {
        tipo: 'failed',
        simbolo: '!',
        titulo: 'Pré-avaliação não aprovada',
        mensagem:
          'Aproveita este período para conhecer melhor as responsabilidades de uma adoção.',
        botao: 'Consultar guia de adoção',
        destino: '/landing/como-adotar.html',
        interno: false,
      };

    case 'expired':
      return {
        tipo: 'warning',
        simbolo: '!',
        titulo: 'Aptidão expirada',
        mensagem:
          'A validade da tua pré-avaliação terminou. Realiza novamente o quiz para te candidatares.',
        botao: 'Renovar pré-avaliação',
        destino: '/landing/quiz.html',
        interno: false,
      };

    case 'not_completed':
      return {
        tipo: 'pending',
        simbolo: 'i',
        titulo: 'Pré-avaliação por realizar',
        mensagem:
          'Responde a cinco perguntas para perceberes se reúnes as condições necessárias para adotar.',
        botao: 'Realizar quiz',
        destino: '/landing/quiz.html',
        interno: false,
      };

    default:
      return null;
  }
}

// Informações detalhadas da pré-avaliação
function QuizDetails({ quiz }) {
  return (
    <dl className="profile-quiz-info">

      <div>
        <dt>Pontuação</dt>

        <dd>
          {quiz.score} de {quiz.total}
        </dd>
      </div>

      <div>
        <dt>Realizada em</dt>

        <dd>
          {formatarData(quiz.completed_at)}
        </dd>
      </div>

      {quiz.status === 'valid' && (
        <div>
          <dt>Válida até</dt>

          <dd>
            {formatarData(quiz.valid_until)}
          </dd>
        </div>
      )}

      {quiz.status === 'expired' && (
        <div>
          <dt>Expirou em</dt>

          <dd>
            {formatarData(quiz.valid_until)}
          </dd>
        </div>
      )}

    </dl>
  );
}

// Cartão da pré-avaliação apresentado no perfil
function QuizStatusCard({
  quiz,
  loading,
  erro,
  onRetry,
}) {
  const estado = quiz
    ? obterEstadoQuiz(quiz)
    : null;

  return (
    <section
      className="profile-quiz"
      aria-labelledby="profile-quiz-title"
    >

      <h2 id="profile-quiz-title">
        Pré-avaliação para adoção
      </h2>

      {/* Estado de carregamento */}
      {loading ? (
        <div
          className="profile-quiz-card profile-quiz-pending"
          role="status"
        >
          <p>A consultar a tua pré-avaliação...</p>
        </div>

      ) : erro || !estado ? (

        /* Erro de comunicação */
        <div
          className="profile-quiz-card profile-quiz-failed"
          role="alert"
        >
          <p>
            {erro ||
              'Não foi possível consultar a pré-avaliação.'}
          </p>

          <button
            type="button"
            className="btn btn-outline"
            onClick={onRetry}
          >
            Tentar novamente
          </button>
        </div>

      ) : (

        /* Resultado da pré-avaliação */
        <div
          className={
            `profile-quiz-card profile-quiz-${estado.tipo}`
          }
        >

          <div
            className="profile-quiz-heading"
            role="status"
          >
            <span
              className="profile-quiz-icon"
              aria-hidden="true"
            >
              {estado.simbolo}
            </span>

            <h3>{estado.titulo}</h3>
          </div>

          <p className="profile-quiz-description">
            {estado.mensagem}
          </p>

          {/* Informação importante sempre visível */}
          {quiz.status === 'failed' &&
            !quiz.can_take_quiz &&
            quiz.retry_at && (
              <p className="profile-quiz-retry">
                Nova tentativa disponível a partir de{' '}
                <strong>
                  {formatarData(quiz.retry_at, true)}
                </strong>.
              </p>
            )}

          {/* Informações para desktop e mobile */}
          {quiz.status !== 'not_completed' && (
            <>
              <div className="profile-quiz-desktop">
                <QuizDetails quiz={quiz} />
              </div>

              <details className="profile-quiz-mobile">
                <summary>
                  Ver detalhes da pré-avaliação
                </summary>

                <QuizDetails quiz={quiz} />
              </details>
            </>
          )}

          {/* Ação disponível para cada estado */}
          {estado.interno ? (
            <Link
              to={estado.destino}
              className="btn btn-outline profile-quiz-button"
            >
              {estado.botao}
            </Link>
          ) : (
            <a
              href={estado.destino}
              className="btn btn-outline profile-quiz-button"
            >
              {estado.botao}
            </a>
          )}

        </div>
      )}

    </section>
  );
}

export default QuizStatusCard;